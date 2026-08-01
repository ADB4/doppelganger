import { useCallback, useMemo, useRef, useState } from 'react';
import CodeMirror, { keymap, Prec } from '@uiw/react-codemirror';
import { sql, PostgreSQL } from '@codemirror/lang-sql';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  LinearProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Typography,
} from '@mui/material';
import {
  CheckCircle,
  Delete,
  DeleteSweep,
  ErrorOutlined,
  ExpandMore,
  PlayArrow,
  RestartAlt,
} from '@mui/icons-material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import axios from 'axios';
import { queryApi } from '../api/queryApi';
import { useQueryHistory } from '../hooks/useQueryHistory';
import { useColorMode } from './Layout';
import type { QueryError, QueryResult } from '../types/Query';

const personSchema = {
  person: [
    'id',
    'first_name',
    'middle_name',
    'last_name',
    'email',
    'country',
    'date_of_birth',
    'phone',
    'bio',
    'search_token',
    'created_at',
    'updated_at',
  ],
};

function toQueryError(e: unknown): QueryError {
  if (axios.isAxiosError(e) && e.response?.data && typeof e.response.data === 'object' && 'error' in e.response.data) {
    return e.response.data as QueryError;
  }
  return { error: e instanceof Error ? e.message : 'Request failed' };
}

function relativeTime(ts: number): string {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

/** The offending line with a caret under the error position (1-based char offset). */
function ErrorPointer({ sourceSql, position }: { sourceSql: string; position: number }) {
  const offset = Math.min(Math.max(position - 1, 0), sourceSql.length);
  const lineStart = sourceSql.lastIndexOf('\n', offset - 1) + 1;
  const lineEnd = sourceSql.indexOf('\n', lineStart);
  const line = sourceSql.slice(lineStart, lineEnd === -1 ? undefined : lineEnd);
  const col = offset - lineStart;
  return (
    <Box component="pre" sx={{ m: 0, mt: 1, fontFamily: 'inherit', fontSize: 13, overflowX: 'auto' }}>
      {line + '\n' + ' '.repeat(col) + '^'}
    </Box>
  );
}

const NULL_CELL = (
  <Box component="span" sx={{ opacity: 0.5, fontStyle: 'italic' }}>
    NULL
  </Box>
);

interface QueryPlaygroundProps {
  notify: (message: string, severity?: 'success' | 'error' | 'info') => void;
}

export default function QueryPlayground({ notify }: QueryPlaygroundProps) {
  const mode = useColorMode();
  const { history, record, remove, clearAll } = useQueryHistory();

  const [sqlText, setSqlText] = useState('');
  const [maxRows, setMaxRows] = useState(500);
  const [running, setRunning] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [error, setError] = useState<QueryError | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const lastRunSqlRef = useRef('');

  const handleRun = useCallback(async () => {
    const text = sqlText.trim();
    if (!text || running || resetting) return;
    lastRunSqlRef.current = text;
    setRunning(true);
    try {
      const res = await queryApi.run({ sql: text, maxRows });
      setResult(res);
      setError(null);
      record({
        sql: text,
        ranAt: Date.now(),
        status: 'ok',
        summary:
          res.kind === 'rows'
            ? `${res.rowCount} rows in ${res.executionTimeMs}ms`
            : `${res.affectedRows} rows affected`,
        executionTimeMs: res.executionTimeMs,
      });
    } catch (e) {
      const qe = toQueryError(e);
      setError(qe);
      setResult(null);
      record({
        sql: text,
        ranAt: Date.now(),
        status: 'error',
        summary: qe.sqlState ? `${qe.sqlState}: ${qe.error}` : qe.error,
        executionTimeMs: 0,
      });
    } finally {
      setRunning(false);
    }
  }, [sqlText, maxRows, running, resetting, record]);

  const runRef = useRef(handleRun);
  runRef.current = handleRun;

  const extensions = useMemo(
    () => [
      sql({ dialect: PostgreSQL, schema: personSchema, upperCaseKeywords: true }),
      Prec.highest(
        keymap.of([
          {
            key: 'Mod-Enter',
            preventDefault: true,
            run: () => {
              runRef.current();
              return true;
            },
          },
        ])
      ),
    ],
    []
  );

  const handleReset = useCallback(async () => {
    setResetOpen(false);
    setResetting(true);
    try {
      const res = await queryApi.reset();
      notify(
        `Database reset — ${res.rowsLoaded.toLocaleString()} rows loaded in ${(res.executionTimeMs / 1000).toFixed(1)}s`
      );
    } catch (e) {
      notify(toQueryError(e).error || 'Reset failed', 'error');
    } finally {
      setResetting(false);
    }
  }, [notify]);

  const handleClear = useCallback(() => {
    setSqlText('');
    setResult(null);
    setError(null);
  }, []);

  const gridColumns = useMemo<GridColDef[]>(() => {
    if (result?.kind !== 'rows') return [];
    const { columns, columnTypes, rows } = result;
    return columns.map((name, i) => {
      let maxLen = name.length;
      for (const row of rows.slice(0, 50)) {
        const len = String(row[i] ?? 'NULL').length;
        if (len > maxLen) maxLen = len;
      }
      return {
        field: String(i),
        headerName: name,
        description: columnTypes[i],
        width: Math.min(600, Math.max(110, Math.round(maxLen * 8.5) + 24)),
        renderCell: (params: GridRenderCellParams) =>
          params.value == null ? NULL_CELL : String(params.value),
      };
    });
  }, [result]);

  const gridRows = useMemo(() => {
    if (result?.kind !== 'rows') return [];
    return result.rows.map((row, idx) => {
      const obj: Record<string, unknown> = { id: idx };
      row.forEach((value, i) => {
        obj[String(i)] = value;
      });
      return obj;
    });
  }, [result]);

  return (
    <Box>
      <Box
        sx={{
          resize: 'vertical',
          overflow: 'auto',
          height: 280,
          minHeight: 180,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          '& .cm-editor': { height: '100%' },
          '& .cm-content, & .cm-gutters': { fontFamily: 'inherit', fontSize: 14 },
        }}
      >
        <CodeMirror
          value={sqlText}
          onChange={setSqlText}
          theme={mode}
          extensions={extensions}
          height="100%"
        />
      </Box>

      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 1.5 }}>
        <Button
          variant="contained"
          startIcon={running ? <CircularProgress size={16} color="inherit" /> : <PlayArrow />}
          disabled={running || resetting || !sqlText.trim()}
          onClick={handleRun}
        >
          Run
        </Button>
        <Button variant="outlined" disabled={running} onClick={handleClear}>
          Clear
        </Button>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel id="max-rows-label">Max rows</InputLabel>
          <Select
            labelId="max-rows-label"
            value={maxRows}
            label="Max rows"
            onChange={e => setMaxRows(Number(e.target.value))}
          >
            <MenuItem value={500}>500</MenuItem>
            <MenuItem value={1000}>1000</MenuItem>
            <MenuItem value={2000}>2000</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          color="warning"
          variant="outlined"
          startIcon={<RestartAlt />}
          disabled={running || resetting}
          onClick={() => setResetOpen(true)}
        >
          Reset Database
        </Button>
      </Box>

      {resetting && <LinearProgress color="warning" sx={{ mt: 1.5 }} />}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
            <span>{error.error}</span>
            {error.sqlState && (
              <Chip label={error.sqlState} size="small" sx={{ fontFamily: 'inherit' }} />
            )}
          </Box>
          {error.detail && (
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {error.detail}
            </Typography>
          )}
          {error.hint && (
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              Hint: {error.hint}
            </Typography>
          )}
          {error.position != null && (
            <ErrorPointer sourceSql={lastRunSqlRef.current} position={error.position} />
          )}
        </Alert>
      )}

      {!error && result?.kind === 'update' && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {result.affectedRows} rows affected in {result.executionTimeMs}ms
        </Alert>
      )}

      {!error && result?.kind === 'rows' && (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, mb: 1 }}>
            <Typography variant="body2">
              {result.rowCount} rows in {result.executionTimeMs}ms
            </Typography>
            {result.truncated && (
              <Chip size="small" color="warning" label={`truncated at ${result.rowCount}`} />
            )}
          </Box>
          <DataGrid
            rows={gridRows}
            columns={gridColumns}
            density="compact"
            disableRowSelectionOnClick
            pageSizeOptions={[25, 50, 100]}
            initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
            sx={{ height: 480 }}
          />
        </>
      )}

      {!error && !result && (
        <Paper variant="outlined" sx={{ mt: 2, py: 8, textAlign: 'center' }}>
          <Typography color="text.secondary">Write a query and press ⌘↵</Typography>
        </Paper>
      )}

      <Accordion disableGutters sx={{ mt: 2 }}>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Typography>History{history.length > 0 ? ` (${history.length})` : ''}</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ p: 0 }}>
          {history.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ px: 2, pb: 2 }}>
              No queries yet
            </Typography>
          ) : (
            <>
              <List dense disablePadding>
                {history.map(entry => (
                  <ListItem
                    key={entry.id}
                    disablePadding
                    secondaryAction={
                      <IconButton edge="end" size="small" onClick={() => remove(entry.id)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    }
                  >
                    <ListItemButton onClick={() => setSqlText(entry.sql)}>
                      {entry.status === 'ok' ? (
                        <CheckCircle color="success" fontSize="small" sx={{ mr: 1.5 }} />
                      ) : (
                        <ErrorOutlined color="error" fontSize="small" sx={{ mr: 1.5 }} />
                      )}
                      <ListItemText
                        disableTypography
                        primary={
                          <Typography noWrap sx={{ fontSize: 13 }}>
                            {entry.sql}
                          </Typography>
                        }
                        secondary={
                          <Typography noWrap variant="caption" color="text.secondary" component="div">
                            {relativeTime(entry.ranAt)} — {entry.summary}
                          </Typography>
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
                <Button size="small" startIcon={<DeleteSweep />} onClick={clearAll}>
                  Clear history
                </Button>
              </Box>
            </>
          )}
        </AccordionDetails>
      </Accordion>

      <Dialog open={resetOpen} onClose={() => setResetOpen(false)}>
        <DialogTitle>Reset Database?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This drops and recreates the person table, then reloads all 32,768 rows. Everything
            you have inserted, updated, deleted, or altered will be gone. It takes a few seconds.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetOpen(false)}>Cancel</Button>
          <Button color="warning" variant="contained" onClick={handleReset}>
            Reset Database
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

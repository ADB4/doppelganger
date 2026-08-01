export interface QueryRequest {
  sql: string;
  maxRows?: number;
}

export interface RowsResult {
  kind: 'rows';
  columns: string[];
  columnTypes: string[];
  rows: unknown[][];
  rowCount: number;
  truncated: boolean;
  executionTimeMs: number;
}

export interface UpdateResult {
  kind: 'update';
  affectedRows: number;
  executionTimeMs: number;
}

export type QueryResult = RowsResult | UpdateResult;

export interface QueryError {
  error: string;
  sqlState?: string;
  position?: number;
  hint?: string;
  detail?: string;
}

export interface ResetResult {
  rowsLoaded: number;
  executionTimeMs: number;
}

export interface QueryHistoryEntry {
  id: string;
  sql: string;
  ranAt: number;
  status: 'ok' | 'error';
  summary: string;
  executionTimeMs: number;
}

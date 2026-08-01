import { useState, useEffect, useCallback } from 'react';
import { DataGrid, type GridColDef, type GridPaginationModel } from '@mui/x-data-grid';
import { Button, Box, Chip } from '@mui/material';
import { Add } from '@mui/icons-material';
import { personApi } from '../api/personApi';
import type { Person, PersonSearchResult, SearchResponse } from '../types/Person';

interface PersonTableProps {
  searchResults: SearchResponse | null;
  onRowClick: (person: Person) => void;
  onNewPerson: () => void;
  refreshKey: number;
}

const columns: GridColDef[] = [
  { field: 'id', headerName: 'ID', width: 70 },
  { field: 'firstName', headerName: 'First Name', flex: 1, minWidth: 120 },
  { field: 'middleName', headerName: 'Middle', width: 100 },
  { field: 'lastName', headerName: 'Last Name', flex: 1, minWidth: 120 },
  { field: 'email', headerName: 'Email', flex: 1.5, minWidth: 200 },
  { field: 'country', headerName: 'Country', width: 80 },
  { field: 'dateOfBirth', headerName: 'DOB', width: 110 },
  {
    field: 'phone',
    headerName: 'Phone',
    width: 140,
    valueFormatter: (value: string | null) => value ? (value.length > 16 ? value.slice(0, 16) + '...' : value) : '',
  },
  {
    field: 'bio',
    headerName: 'Bio',
    flex: 1,
    minWidth: 150,
    valueFormatter: (value: string | null) => value ? (value.length > 50 ? value.slice(0, 50) + '...' : value) : '',
  },
  {
    field: 'similarity',
    headerName: 'Score',
    width: 90,
    renderCell: (params) => {
      if (params.value == null) return null;
      const score = (params.value as number).toFixed(2);
      return <Chip label={score} size="small" color="primary" variant="outlined" />;
    },
  },
];

export default function PersonTable({ searchResults, onRowClick, onNewPerson, refreshKey }: PersonTableProps) {
  const [rows, setRows] = useState<any[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [loading, setLoading] = useState(false);

  const isSearch = searchResults !== null;

  const fetchPage = useCallback(async () => {
    if (isSearch) return;
    setLoading(true);
    try {
      const data = await personApi.list({
        page: paginationModel.page,
        size: paginationModel.pageSize,
        sort: 'id,asc',
      });
      setRows(data.content.map(p => ({ ...p, similarity: null })));
      setRowCount(data.totalElements);
    } finally {
      setLoading(false);
    }
  }, [paginationModel, isSearch, refreshKey]);

  useEffect(() => {
    fetchPage();
  }, [fetchPage]);

  useEffect(() => {
    if (searchResults) {
      setRows(
        searchResults.content.map((r: PersonSearchResult) => ({
          ...r.person,
          similarity: r.similarity,
        }))
      );
      setRowCount(searchResults.totalElements);
    }
  }, [searchResults]);

  return (
    <Box>
      <Box sx={{ mb: 1, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" startIcon={<Add />} onClick={onNewPerson}>
          New Person
        </Button>
      </Box>
      <DataGrid
        rows={rows}
        columns={columns}
        rowCount={rowCount}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        paginationMode="server"
        pageSizeOptions={[10, 25, 50, 100]}
        loading={loading}
        onRowClick={(params) => onRowClick(params.row as Person)}
        density="compact"
        disableRowSelectionOnClick
        sx={{ height: 600 }}
      />
    </Box>
  );
}

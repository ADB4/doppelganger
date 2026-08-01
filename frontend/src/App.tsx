import { useState, useCallback } from 'react';
import { Box } from '@mui/material';
import Layout, { type AppTab } from './components/Layout';
import PersonTable from './components/PersonTable';
import PersonSearch from './components/PersonSearch';
import PersonForm from './components/PersonForm';
import PersonDetail from './components/PersonDetail';
import QueryPlayground from './components/QueryPlayground';
import { usePersonSearch, useNotification } from './hooks/usePersonApi';
import { personApi } from './api/personApi';
import type { Person } from './types/Person';
import type { PersonFormValues } from './validation/personSchema';
import type { SearchParams } from './api/personApi';

export default function App() {
  const { data: searchResults, loading: searchLoading, search, clear: clearSearch } = usePersonSearch();
  const { notification, notify, close: closeNotification } = useNotification();

  const [tab, setTab] = useState<AppTab>('search');
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editPerson, setEditPerson] = useState<Person | null>(null);
  const [detailPerson, setDetailPerson] = useState<Person | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [formLoading, setFormLoading] = useState(false);

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  const handleSearch = useCallback(
    (params: SearchParams) => {
      search(params).catch(() => notify('Search failed', 'error'));
    },
    [search, notify]
  );

  const handleRowClick = useCallback((person: Person) => {
    setDetailPerson(person);
    setDetailOpen(true);
  }, []);

  const handleNewPerson = useCallback(() => {
    setEditPerson(null);
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((person: Person) => {
    setDetailOpen(false);
    setEditPerson(person);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await personApi.delete(id);
        notify('Person deleted');
        setDetailOpen(false);
        refresh();
      } catch {
        notify('Delete failed', 'error');
      }
    },
    [notify, refresh]
  );

  const handleFormSubmit = useCallback(
    async (data: PersonFormValues) => {
      setFormLoading(true);
      try {
        if (editPerson) {
          await personApi.update(editPerson.id, data);
          notify('Person updated');
        } else {
          await personApi.create(data);
          notify('Person created');
        }
        setFormOpen(false);
        refresh();
      } catch {
        notify('Save failed', 'error');
      } finally {
        setFormLoading(false);
      }
    },
    [editPerson, notify, refresh]
  );

  return (
    <Layout
      activeTab={tab}
      onTabChange={setTab}
      notification={notification}
      onCloseNotification={closeNotification}
    >
      {/* Both views stay mounted so editor content and results survive tab switches.
          visibility+height instead of display:none keeps the hidden DataGrid's width intact. */}
      <Box sx={tab === 'search' ? undefined : { visibility: 'hidden', height: 0, overflow: 'hidden' }}>
        <PersonSearch onSearch={handleSearch} onClear={clearSearch} loading={searchLoading} />
        <PersonTable
          searchResults={searchResults}
          onRowClick={handleRowClick}
          onNewPerson={handleNewPerson}
          refreshKey={refreshKey}
        />
      </Box>
      <Box sx={tab === 'query' ? undefined : { visibility: 'hidden', height: 0, overflow: 'hidden' }}>
        <QueryPlayground notify={notify} />
      </Box>
      <PersonForm
        open={formOpen}
        person={editPerson}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        loading={formLoading}
      />
      <PersonDetail
        person={detailPerson}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </Layout>
  );
}

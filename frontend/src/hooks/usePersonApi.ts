import { useState, useCallback } from 'react';
import { personApi } from '../api/personApi';
import type { Person, PageResponse, SearchResponse } from '../types/Person';
import type { SearchParams, ListParams } from '../api/personApi';

export function usePersonList() {
  const [data, setData] = useState<PageResponse<Person> | null>(null);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async (params: ListParams) => {
    setLoading(true);
    try {
      const result = await personApi.list(params);
      setData(result);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, fetch };
}

export function usePersonSearch() {
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (params: SearchParams) => {
    setLoading(true);
    try {
      const result = await personApi.search(params);
      setData(result);
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => setData(null), []);

  return { data, loading, search, clear };
}

export function useNotification() {
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  const notify = useCallback((message: string, severity: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ open: true, message, severity });
  }, []);

  const close = useCallback(() => {
    setNotification(prev => ({ ...prev, open: false }));
  }, []);

  return { notification, notify, close };
}

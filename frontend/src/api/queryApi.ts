import axios from 'axios';
import type { QueryRequest, QueryResult, ResetResult } from '../types/Query';

const api = axios.create({
  baseURL: '/api/query',
});

export const queryApi = {
  run: async (req: QueryRequest): Promise<QueryResult> => {
    const { data } = await api.post('', req);
    return data;
  },

  reset: async (): Promise<ResetResult> => {
    // Reset drops, recreates, and reloads 32,768 rows — the default timeout would abort mid-load
    const { data } = await api.post('/reset', null, { timeout: 120_000 });
    return data;
  },
};

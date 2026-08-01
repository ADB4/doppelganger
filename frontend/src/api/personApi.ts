import axios from 'axios';
import type { Person, PersonFormData, PageResponse, SearchResponse, PersonStats } from '../types/Person';

const api = axios.create({
  baseURL: '/api/persons',
});

export interface ListParams {
  page: number;
  size: number;
  sort?: string;
}

export interface SearchParams {
  q?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  country?: string;
  bioQuery?: string;
  phone?: string;
  dobFrom?: string;
  dobTo?: string;
  minSimilarity?: number;
  page: number;
  size: number;
}

export const personApi = {
  list: async (params: ListParams): Promise<PageResponse<Person>> => {
    const { data } = await api.get('', { params });
    return data;
  },

  getById: async (id: number): Promise<Person> => {
    const { data } = await api.get(`/${id}`);
    return data;
  },

  create: async (person: PersonFormData): Promise<Person> => {
    const { data } = await api.post('', person);
    return data;
  },

  update: async (id: number, person: PersonFormData): Promise<Person> => {
    const { data } = await api.put(`/${id}`, person);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/${id}`);
  },

  search: async (params: SearchParams): Promise<SearchResponse> => {
    const filtered = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    );
    const { data } = await api.get('/search', { params: filtered });
    return data;
  },

  stats: async (): Promise<PersonStats> => {
    const { data } = await api.get('/stats');
    return data;
  },
};

export interface Person {
  id: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  country: string | null;
  dateOfBirth: string | null;
  phone: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PersonFormData {
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  country: string | null;
  dateOfBirth: string | null;
  phone: string | null;
  bio: string | null;
}

export interface PersonSearchResult {
  person: Person;
  similarity: number | null;
}

export interface SearchResponse {
  content: PersonSearchResult[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface PersonStats {
  totalCount: number;
  byCountry: Record<string, number>;
}

import { useCallback, useState } from 'react';
import type { QueryHistoryEntry } from '../types/Query';

const STORAGE_KEY = 'doppelganger.queryHistory';
const MAX_ENTRIES = 50;

function load(): QueryHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(entries: QueryHistoryEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Full or unavailable storage must never break the app
  }
}

export function useQueryHistory() {
  const [history, setHistory] = useState<QueryHistoryEntry[]>(load);

  const record = useCallback((entry: Omit<QueryHistoryEntry, 'id'>) => {
    setHistory(prev => {
      let next: QueryHistoryEntry[];
      if (prev.length > 0 && prev[0].sql === entry.sql) {
        // Re-running the same query bumps the existing entry instead of adding a row
        next = [{ ...prev[0], ...entry }, ...prev.slice(1)];
      } else {
        next = [{ ...entry, id: crypto.randomUUID() }, ...prev].slice(0, MAX_ENTRIES);
      }
      save(next);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setHistory(prev => {
      const next = prev.filter(e => e.id !== id);
      save(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setHistory([]);
    save([]);
  }, []);

  return { history, record, remove, clearAll };
}

import { useState, useMemo, useEffect } from 'react';
import type { Credential } from '../types';

/**
 * useSearch — filters credentials by name, username, email, url, notes.
 */
export function useSearch(credentials: Credential[], initialQuery = '') {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 150);
    return () => clearTimeout(handler);
  }, [query]);

  const filtered = useMemo(() => {
    if (!debouncedQuery.trim()) return credentials;
    const q = debouncedQuery.toLowerCase().trim();
    return credentials.filter((c) => {
      const nameMatch = c.name.toLowerCase().includes(q);
      const usernameMatch = c.fields.username?.toLowerCase().includes(q);
      const emailMatch = c.fields.email?.toLowerCase().includes(q);
      const urlMatch = c.fields.url?.toLowerCase().includes(q);
      return nameMatch || usernameMatch || emailMatch || urlMatch;
    });
  }, [credentials, debouncedQuery]);

  return {
    query,
    setQuery,
    debouncedQuery,
    filtered,
    hasActiveSearch: debouncedQuery.trim().length > 0,
    clearSearch: () => setQuery(''),
  };
}

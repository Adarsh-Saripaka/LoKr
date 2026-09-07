import { useState, useMemo } from 'react';
import type { CipherItem } from '../types';

export function useSearch(ciphers: CipherItem[]) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCiphers = useMemo(() => {
    if (!searchQuery.trim()) return ciphers;
    const q = searchQuery.toLowerCase().trim();
    return ciphers.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.username.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.tags?.some(t => t.toLowerCase().includes(q))
    );
  }, [ciphers, searchQuery]);

  return {
    searchQuery,
    setSearchQuery,
    filteredCiphers,
  };
}

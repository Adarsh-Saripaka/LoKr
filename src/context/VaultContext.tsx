import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { CipherItem, VaultPartition, CategoryItem, SecurityAuditSummary, PartitionId, CategoryId } from '../types';
import { vaultService, VAULT_PARTITIONS, VAULT_CATEGORIES } from '../services/mockVaultService';

interface VaultContextValue {
  ciphers: CipherItem[];
  partitions: VaultPartition[];
  categories: CategoryItem[];
  isLocked: boolean;
  lockVault: () => void;
  unlockVault: (passphrase: string) => Promise<boolean>;
  addCipher: (cipherData: any) => CipherItem;
  updateCipher: (id: string, cipherData: any) => CipherItem | undefined;
  deleteCipher: (id: string) => boolean;
  toggleFavorite: (id: string) => boolean;
  auditSummary: SecurityAuditSummary;
  exportVault: () => string;
  importVault: (json: string) => { success: boolean; count: number; error?: string };
  resetVault: () => void;
  refreshVault: () => void;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [ciphers, setCiphers] = useState<CipherItem[]>(() => vaultService.getCiphers());
  const [partitions, setPartitions] = useState<VaultPartition[]>(() => vaultService.getPartitions());
  const [isLocked, setIsLocked] = useState(false);
  const [auditSummary, setAuditSummary] = useState<SecurityAuditSummary>(() =>
    vaultService.getSecurityAuditSummary()
  );

  const refreshVault = useCallback(() => {
    setCiphers([...vaultService.getCiphers()]);
    setPartitions([...vaultService.getPartitions()]);
    setAuditSummary(vaultService.getSecurityAuditSummary());
  }, []);

  const lockVault = useCallback(() => {
    setIsLocked(true);
  }, []);

  const unlockVault = useCallback(async (_passphrase: string) => {
    setIsLocked(false);
    return true;
  }, []);

  const addCipher = useCallback((cipherData: any) => {
    const newCipher = vaultService.addCipher(cipherData);
    refreshVault();
    return newCipher;
  }, [refreshVault]);

  const updateCipher = useCallback((id: string, cipherData: any) => {
    const updated = vaultService.updateCipher(id, cipherData);
    refreshVault();
    return updated;
  }, [refreshVault]);

  const deleteCipher = useCallback((id: string) => {
    const success = vaultService.deleteCipher(id);
    refreshVault();
    return success;
  }, [refreshVault]);

  const toggleFavorite = useCallback((id: string) => {
    const fav = vaultService.toggleFavorite(id);
    refreshVault();
    return fav;
  }, [refreshVault]);

  const exportVault = useCallback(() => {
    return vaultService.exportVaultJson();
  }, []);

  const importVault = useCallback((json: string) => {
    const res = vaultService.importVaultJson(json);
    if (res.success) {
      refreshVault();
    }
    return res;
  }, [refreshVault]);

  const resetVault = useCallback(() => {
    vaultService.resetToDefaults();
    refreshVault();
  }, [refreshVault]);

  // Global shortcut 'Ctrl+L' or 'Cmd+L' to immediately lock
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        lockVault();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lockVault]);

  const value: VaultContextValue = {
    ciphers,
    partitions,
    categories: VAULT_CATEGORIES,
    isLocked,
    lockVault,
    unlockVault,
    addCipher,
    updateCipher,
    deleteCipher,
    toggleFavorite,
    auditSummary,
    exportVault,
    importVault,
    resetVault,
    refreshVault,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within a VaultProvider');
  return ctx;
}

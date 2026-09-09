import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { vaultService, VAULT_CATEGORIES } from '../services/mockVaultService';
const VaultContext = createContext(null);
export function VaultProvider({ children }) {
    const [ciphers, setCiphers] = useState(() => vaultService.getCiphers());
    const [partitions, setPartitions] = useState(() => vaultService.getPartitions());
    const [isLocked, setIsLocked] = useState(false);
    const [auditSummary, setAuditSummary] = useState(() => vaultService.getSecurityAuditSummary());
    const refreshVault = useCallback(() => {
        setCiphers([...vaultService.getCiphers()]);
        setPartitions([...vaultService.getPartitions()]);
        setAuditSummary(vaultService.getSecurityAuditSummary());
    }, []);
    const lockVault = useCallback(() => {
        setIsLocked(true);
    }, []);
    const unlockVault = useCallback(async (_passphrase) => {
        setIsLocked(false);
        return true;
    }, []);
    const addCipher = useCallback((cipherData) => {
        const newCipher = vaultService.addCipher(cipherData);
        refreshVault();
        return newCipher;
    }, [refreshVault]);
    const updateCipher = useCallback((id, cipherData) => {
        const updated = vaultService.updateCipher(id, cipherData);
        refreshVault();
        return updated;
    }, [refreshVault]);
    const deleteCipher = useCallback((id) => {
        const success = vaultService.deleteCipher(id);
        refreshVault();
        return success;
    }, [refreshVault]);
    const toggleFavorite = useCallback((id) => {
        const fav = vaultService.toggleFavorite(id);
        refreshVault();
        return fav;
    }, [refreshVault]);
    const exportVault = useCallback(() => {
        return vaultService.exportVaultJson();
    }, []);
    const importVault = useCallback((json) => {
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
        const handleKey = (e) => {
            if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === 'L')) {
                e.preventDefault();
                lockVault();
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [lockVault]);
    const value = {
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
export function useVault() {
    const ctx = useContext(VaultContext);
    if (!ctx)
        throw new Error('useVault must be used within a VaultProvider');
    return ctx;
}

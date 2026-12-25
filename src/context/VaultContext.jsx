import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { VAULT_CATEGORIES, VAULT_PARTITIONS } from "../constants/vaultConstants";
import { calculateEntropy } from "../services/webCryptoService";
import {vault} from "../crypto/vault"
import {saveVault,loadVault, deleteVault} from "../services/vaultStore"
const VaultContext = createContext(null);

export function VaultProvider({ children }) {
  const [ciphers, setCiphers] = useState([]);
  const [partitions, setPartitions] = useState(VAULT_PARTITIONS);
  const [isLocked, setIsLocked] = useState(true);
  const [isSetup, setIsSetup] = useState(false);
  const [loading, setLoading] = useState(true);

  const calculateAuditSummary = useCallback((currentCiphers) => {
    const total = currentCiphers.length;
    if (total === 0) {
      return {
        overallScore: 100,
        totalCiphers: 0,
        pristineCount: 0,
        weakCount: 0,
        reusedCount: 0,
        missing2faCount: 0,
        breachedCount: 0,
        staleCount: 0,
      };
    }

    let pristineCount = 0;
    let weakCount = 0;
    const passwordCounts = {};
    let missing2faCount = 0;
    let staleCount = 0;
    const now = Date.now();
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;

    for (const c of currentCiphers) {
      if (c.password) {
        passwordCounts[c.password] = (passwordCounts[c.password] || 0) + 1;
        if ((c.securityScore || 0) < 60) weakCount++;
      }
      if (!c.totpSecret) missing2faCount++;
      if (c.updatedAt && now - new Date(c.updatedAt).getTime() > ninetyDaysMs) {
        staleCount++;
      }
      if ((c.securityScore || 0) >= 80 && c.totpSecret) pristineCount++;
    }

    const reusedCount = Object.values(passwordCounts).filter((cnt) => cnt > 1).length;
    const deductions = weakCount * 15 + reusedCount * 25 + missing2faCount * 5 + staleCount * 5;
    const overallScore = Math.max(
      0,
      Math.min(100, 100 - Math.round(deductions / Math.max(1, total / 2)))
    );

    return {
      overallScore,
      totalCiphers: total,
      pristineCount,
      weakCount,
      reusedCount,
      missing2faCount,
      breachedCount: 0,
      staleCount,
    };
  }, []);

  const [auditSummary, setAuditSummary] = useState(() => calculateAuditSummary([]));

  const refreshVault = useCallback(async () => {
    try {
      const data = await apiRequest("/api/vault/ciphers", { method: "GET" });
      setCiphers(data);
      setAuditSummary(calculateAuditSummary(data));
      setPartitions(
        VAULT_PARTITIONS.map((p) => ({
          ...p,
          count: data.filter((c) => c.partitionId === p.id).length,
        }))
      );
    } catch {
      setIsLocked(true);
    }
  }, [calculateAuditSummary]);

  const [vaults, setVaults] = useState([]);

  // Initial authentication & setup validation
  const checkStatus = useCallback(async () => {
    try {
      const res = await apiRequest("/api/auth/status", { method: "GET" });
      setIsSetup(res.isSetup);
      setIsLocked(!res.isUnlocked);
      setVaults(res.vaults || []);
      if (res.isUnlocked) {
        await refreshVault();
      }
    } catch (err) {
      console.error("Failed to check auth status:", err);
    } finally {
      setLoading(false);
    }
  }, [refreshVault]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const unlockVault = useCallback(async (masterPassword, vaultId) => {
    const res = await apiRequest("/api/auth/login", {
      method: "POST",
      body: { masterPassword, vaultId },
    });
    if (res.success) {
      setIsLocked(false);
      await checkStatus();
      await refreshVault();
      return true;
    }
    return false;
  }, [checkStatus, refreshVault]);

  const setupVault = useCallback(async (masterPassword) => {
    const res = await apiRequest("/api/auth/setup", {
      method: "POST",
      body: { masterPassword },
    });
    if (res.success) {
      setIsSetup(true);
      setIsLocked(false);
      await checkStatus();
      await refreshVault();
      return { success: true, shares: res.shares, vaultId: res.vaultId };
    }
    return { success: false, error: res.error };
  }, [checkStatus, refreshVault]);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const res = await apiRequest("/api/auth/change-password", {
      method: "POST",
      body: { currentPassword, newPassword },
    });
    return res;
  }, []);

  const recoverVault = useCallback(async (shares, newMasterPassword, vaultId) => {
    const res = await apiRequest("/api/auth/recover", {
      method: "POST",
      body: { shares, newMasterPassword, vaultId },
    });
    if (res.success) {
      setIsSetup(true);
      setIsLocked(false);
      await checkStatus();
      await refreshVault();
      return res;
    }
    return { success: false, error: res.error };
  }, [checkStatus, refreshVault]);

  const exportVault = useCallback(async () => {
    return await apiRequest("/api/vault/export", { method: "GET" });
  }, []);

  const importVault = useCallback(async (bundle, mac) => {
    const res = await apiRequest("/api/vault/import", {
      method: "POST",
      body: { bundle, mac },
    });
    if (res.success) {
      await refreshVault();
    }
    return res;
  }, [refreshVault]);

  const lockVault = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setIsLocked(true);
      setCiphers([]);
      setVaults((prev) => prev.map((v) => ({ ...v, isUnlocked: false, isActive: false })));
      try {
        const res = await apiRequest("/api/auth/status", { method: "GET" });
        setIsSetup(res.isSetup);
        setIsLocked(!res.isUnlocked);
        setVaults(res.vaults || []);
      } catch (_) {}
    }
  }, []);

  const resetVault = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch (_) {}
    setIsLocked(true);
    setCiphers([]);
    setVaults((prev) => prev.map((v) => ({ ...v, isUnlocked: false, isActive: false })));
    try {
      const res = await apiRequest("/api/auth/status", { method: "GET" });
      setIsSetup(res.isSetup);
      setIsLocked(!res.isUnlocked);
      setVaults(res.vaults || []);
    } catch (_) {}
  }, []);

  const addCipher = useCallback(async (cipherData) => {
    const { bits, score, crackTime } = calculateEntropy(cipherData.password);
    const enriched = {
      ...cipherData,
      securityScore: score,
      entropyBits: bits,
      crackTimeText: crackTime,
    };
    const created = await apiRequest("/api/vault/ciphers", {
      method: "POST",
      body: enriched,
    });
    await refreshVault();
    return created;
  }, [refreshVault]);

  const updateCipher = useCallback(async (id, updates) => {
    let entropyUpdates = {};
    if (updates.password) {
      const calc = calculateEntropy(updates.password);
      entropyUpdates = {
        securityScore: calc.score,
        entropyBits: calc.bits,
        crackTimeText: calc.crackTime,
      };
    }
    const updated = await apiRequest(`/api/vault/ciphers/${id}`, {
      method: "PUT",
      body: { ...updates, ...entropyUpdates },
    });
    await refreshVault();
    return updated;
  }, [refreshVault]);

  const deleteCipher = useCallback(async (id) => {
    const res = await apiRequest(`/api/vault/ciphers/${id}`, { method: "DELETE" });
    await refreshVault();
    return res.success;
  }, [refreshVault]);

  const toggleFavorite = useCallback(async (id) => {
    const res = await apiRequest(`/api/vault/ciphers/${id}/favorite`, { method: "PATCH" });
    await refreshVault();
    return res.isFavorite;
  }, [refreshVault]);

  // Global Shortcut Ctrl+L / Cmd+L
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "l" || e.key === "L")) {
        e.preventDefault();
        lockVault();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lockVault]);

  const value = {
    ciphers,
    partitions,
    categories: VAULT_CATEGORIES,
    isLocked,
    isSetup,
    vaults,
    loading,
    checkStatus,
    lockVault,
    unlockVault,
    setupVault,
    changePassword,
    recoverVault,
    exportVault,
    importVault,
    resetVault,
    addCipher,
    updateCipher,
    deleteCipher,
    toggleFavorite,
    auditSummary,
    refreshVault,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault must be used within a VaultProvider");
  return ctx;
}
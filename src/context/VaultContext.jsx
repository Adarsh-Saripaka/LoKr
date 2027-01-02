import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { VAULT_CATEGORIES, VAULT_PARTITIONS } from "../constants/vaultConstants";
import { calculateEntropy } from "../services/webCryptoService";
import { createVault, unlock, save, reWrapPassword } from "../crypto/vault";
import { saveVault, loadVault, deleteVault } from "../services/vaultStore";
import {recover} from "../crypto/vault";

const scoreOf = (password) => {
  const { bits, score, crackTime } = calculateEntropy(password);
  return { securityScore: score, entropyBits: bits, crackTimeText: crackTime };
};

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

  // Encrypted vault and unlocked key: memory only, never rendered.
  const vaultRef = useRef(null);
  const keyRef = useRef(null);

  const show = useCallback((entries) => {
    setCiphers(entries);
    setAuditSummary(calculateAuditSummary(entries));
    setPartitions(
      VAULT_PARTITIONS.map((p) => ({
        ...p,
        count: entries.filter((c) => c.partitionId === p.id).length,
      }))
    );
  }, [calculateAuditSummary]);

  // Encrypt, write to disk, and only then update the screen.
  const persist = useCallback(async (entries) => {
    if (!keyRef.current) throw new Error("Vault is locked");
    const next = await save(vaultRef.current, keyRef.current, entries);
    await saveVault(next);
    vaultRef.current = next;
    show(entries);
  }, [show]);

  const open = useCallback(({ vault, key, entries }) => {
    vaultRef.current = vault;
    keyRef.current = key;
    show(entries);
    setIsSetup(true);
    setIsLocked(false);
  }, [show]);

  const checkStatus = useCallback(async () => {
    try {
      vaultRef.current = await loadVault();
      setIsSetup(!!vaultRef.current);
      setIsLocked(!keyRef.current);
    } catch (err) {
      console.error("Failed to read vault storage:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const setupVault = useCallback(async (masterPassword) => {
    if (await loadVault()) {
      return { success: false, error: "A vault already exists on this device" };
    }
    const result = await createVault(masterPassword);
    await saveVault(result.vault);
    navigator.storage?.persist?.()
    open(result);
    return { success: true, recoveryKey: result.recoveryKey };
  }, [open]);

  const unlockVault = useCallback(async (masterPassword) => {
    try {
      open(await unlock(await loadVault(), masterPassword));
      return true;
    } catch {
      return false;
    }
  }, [open]);

  const lockVault = useCallback(() => {
    keyRef.current = null;
    show([]);
    setIsLocked(true);
  }, [show]);

  // Real versions come next.
  const notYet = useCallback(async () => ({ success: false, error: "Not yet available" }), []);
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      const stored = await loadVault();
      if (!stored) return { success: false, error: "No vault found on this device" };
      const result = await reWrapPassword(stored, currentPassword, newPassword);
      await saveVault(result.vault);
      vaultRef.current = result.vault;keyRef.current = result.key;
      return { success: true, recoveryKey: result.recoveryKey };
    } catch (err) {
      // AES-GCM throws OperationError when the current password is wrong.
      const error = err.name === "OperationError" ? "Current password is wrong" : "Failed to change password";
      return { success: false, error };
    }
  }, []);


  const exportVault = useCallback(() => {
    return loadVault();
  }, []);

  const recoverVault = useCallback(async (recoveryKey, newPassword)=>{
    try{
      const vault = await loadVault();
      const result = await recover(vault,recoveryKey,newPassword);
      await saveVault(result.vault);
      open(result);
      return {success: true, recoveryKey: result.recoveryKey}
    }
    catch(err){
      const error = "Recovery Key failed you have wrong shares"
      return{success:false, error};
    }
  }, [open]);


  const importVault = useCallback(async (backup, password) => {
    try {
      const result = await unlock(backup, password);
      await saveVault(backup);
      open(result);
      return { success: true, count: result.entries.length };
    } catch (err) {
      const error =
        err.name === "OperationError"
          ? "Backup password is wrong"
          : "Backup file is invalid or damaged";
      return { success: false, error };
    }
  }, [open]);

  const resetVault = useCallback(async () => {
    await deleteVault();
    vaultRef.current = null;
    lockVault();
    setIsSetup(false);
  }, [lockVault]);

  const addCipher = useCallback(async (cipherData) => {
    const now = new Date().toISOString();
    const entry = {
      categoryId: "logins",
      partitionId: "personal",
      ...cipherData,
      ...scoreOf(cipherData.password),
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    await persist([...ciphers, entry]);
    return entry;
  }, [ciphers, persist]);

  const changeEntry = useCallback(async (id, updates) => {
    const next = ciphers.map((c) => (c.id === id ? { ...c, ...updates } : c));
    await persist(next);
    return next.find((c) => c.id === id);
  }, [ciphers, persist]);

  const updateCipher = useCallback((id, updates) => changeEntry(id, {
    ...updates,
    ...(updates.password ? scoreOf(updates.password) : {}),
    updatedAt: new Date().toISOString(),
  }), [changeEntry]);

  const toggleFavorite = useCallback(async (id) => {
    const isFavorite = !ciphers.find((c) => c.id === id)?.isFavorite;
    await changeEntry(id, { isFavorite });
    return isFavorite;
  }, [ciphers, changeEntry]);

  const deleteCipher = useCallback(async (id) => {
    await persist(ciphers.filter((c) => c.id !== id));
    return true;
  }, [ciphers, persist]);


  useEffect (() =>{
    if (isLocked){
      return;
    }
    let timerId;
    const restartTimer = () => {
      clearTimeout(timerId)
      timerId = setTimeout(()=>{
        lockVault();
      },300000)
    }
    const events = ['mousemove','mousedown','scroll','keydown','touchstart']
    events.forEach((event) => window.addEventListener(event,restartTimer));
    restartTimer();


    return ()=>{
      clearTimeout(timerId);
      events.forEach((event) =>  window.removeEventListener(event,restartTimer));
    };
  },[isLocked,lockVault])
  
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
    vaults: [],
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
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault must be used within a VaultProvider");
  return ctx;
}

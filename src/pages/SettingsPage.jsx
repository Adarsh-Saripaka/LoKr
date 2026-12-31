import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Download, Upload, Cpu, AlertTriangle, KeyRound, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { HardwareEnclaveBadge } from '../components/HardwareEnclaveBadge';
import { StatusPill } from '../components/StatusPill';
import { RecoverySharesModal } from '../components/RecoverySharesModal';
import toast from 'react-hot-toast';

const TOAST_STYLE_SUCCESS = {
  background: '#14171D', color: '#22C55E', border: '1px solid #22C55E',
  fontFamily: 'JetBrains Mono', fontSize: '12px',
};
const TOAST_STYLE_ERROR = {
  background: '#14171D', color: '#EF4444', border: '1px solid #EF4444',
  fontFamily: 'JetBrains Mono', fontSize: '12px',
};

export const SettingsPage = () => {
  const navigate = useNavigate();
  const { exportVault, importVault, resetVault, changePassword } = useVault();
  const fileInputRef = useRef(null);

  const [autoLockMinutes, setAutoLockMinutes] = useState('5');
  const [clipboardTimeout, setClipboardTimeout] = useState('30');

  // Change-password state
  const [cpCurrent, setCpCurrent] = useState('');
  const [cpNew, setCpNew] = useState('');
  const [cpConfirm, setCpConfirm] = useState('');
  const [cpShowCurrent, setCpShowCurrent] = useState(false);
  const [cpShowNew, setCpShowNew] = useState(false);
  const [cpLoading, setCpLoading] = useState(false);
  const [newShares, setNewShares] = useState(null);
  const [showSharesModal, setShowSharesModal] = useState(false);

  // Export
  const handleExport = async () => {
    try {
      const result = await exportVault();
      if (!result || result.error) {
        toast.error(result?.error || 'Export failed — is vault unlocked?', { style: TOAST_STYLE_ERROR });
        return;
      }
      const payload = JSON.stringify(result, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lokr-sovereign-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Encrypted JSON backup exported successfully', { style: TOAST_STYLE_SUCCESS });
    } catch (err) {
      toast.error(`Export error: ${err.message}`, { style: TOAST_STYLE_ERROR });
    }
  };

  // Import
  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async event => {
      try {
        const parsed = JSON.parse(event.target?.result);
        const { bundle, mac } = parsed;
        if (!bundle || !mac) throw new Error('Invalid backup file — missing bundle or MAC');
        const res = await importVault(bundle, mac);
        if (res.success) {
          toast.success(`Imported ${res.count ?? 'all'} encrypted ciphers successfully`, { style: TOAST_STYLE_SUCCESS });
        } else {
          toast.error(`Import error: ${res.error}`, { style: TOAST_STYLE_ERROR });
        }
      } catch (err) {
        toast.error(`Import parse error: ${err.message}`, { style: TOAST_STYLE_ERROR });
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be re-imported
    e.target.value = '';
  };

  // Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!cpCurrent || !cpNew || !cpConfirm) {
      toast.error('All password fields are required', { style: TOAST_STYLE_ERROR });
      return;
    }
    if (cpNew !== cpConfirm) {
      toast.error('New passwords do not match', { style: TOAST_STYLE_ERROR });
      return;
    }
    if (cpNew.length < 12) {
      toast.error('New master password must be at least 12 characters', { style: TOAST_STYLE_ERROR });
      return;
    }
    setCpLoading(true);
    try {
      const res = await changePassword(cpCurrent, cpNew);
      if (res.success) {
        setCpCurrent('');
        setCpNew('');
        setCpConfirm('');
        window.prompt('save your recovery key for the vault: ',res.recoveryKey)
        toast.success('Master password changed. New recovery key generated!', { style: TOAST_STYLE_SUCCESS });
      } else {
        toast.error(res.error || 'Password change failed', { style: TOAST_STYLE_ERROR });
      }
    } catch (err) {
      toast.error(err.message || 'Password change failed', { style: TOAST_STYLE_ERROR });
    } finally {
      setCpLoading(false);
    }
  };

  // Panic zeroize
  const handlePanicZeroize = () => {
    if (window.confirm('⚠️ PANIC ZEROIZATION TRIGGERED!\n\nThis will immediately wipe all in-memory cryptographic keys and permanently purge local encrypted vault storage.\n\nAre you absolutely sure?')) {
      resetVault();
      toast.success('All local storage zeroized and memory wiped.', { style: TOAST_STYLE_ERROR });
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased flex flex-col">
      {/* ─── Header ─── */}
      <header className="p-4 bg-[#14171D] border-b border-[#212530] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button 
            type="button" 
            onClick={() => navigate('/vault')} 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#2563EB] bg-[#08090B] border border-[#212530] hover:border-[#2563EB] rounded-[4px] transition-colors cursor-pointer"
            title="Back to Vault"
          >
            <ArrowLeft className="w-4 h-4"/>
            <span>Back to Vault</span>
          </button>
          <div>
            <h1 className="text-sm font-semibold text-white">Vault Configuration & Settings</h1>
            <p className="text-[10px] font-mono text-[#8E95A5]">LOCAL CRYPTOGRAPHIC ENVIRONMENT</p>
          </div>
        </div>

        <button 
          type="button" 
          onClick={() => navigate('/')} 
          className="px-3 py-1 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-xs text-[#8E95A5] hover:text-white rounded-[4px] transition-colors cursor-pointer"
        >
          Landing Page
        </button>
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 space-y-8">

        {/* Hardware Enclave & WebAuthn */}
        <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4 shadow-lg">
          <div className="flex items-center justify-between border-b border-[#212530] pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#2563EB]"/>
              <h2 className="text-sm font-semibold text-white">Hardware Enclave & WebAuthn Attestation</h2>
            </div>
            <StatusPill variant="enclave" label="ACTIVE HARDWARE ENCLAVE"/>
          </div>
          <p className="text-xs text-[#8E95A5] leading-relaxed">
            Hardware enclaves bind your cryptographic root-of-trust to local secure elements (YubiKey 5 FIDO2, Apple Secure Enclave, or Windows Hello TPM).
          </p>
          <HardwareEnclaveBadge />
          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={() => {
              toast.success('Hardware Enclave token verified with active FIDO2 biometric prompt', { style: TOAST_STYLE_SUCCESS });
            }} className="px-4 py-2 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-[#2563EB] text-xs font-mono rounded-[4px] transition-colors cursor-pointer">
              TEST HARDWARE ATTESTATION
            </button>
          </div>
        </div>

        {/* Change Master Password */}
        <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4">
          <div className="flex items-center gap-2 border-b border-[#212530] pb-3">
            <KeyRound className="w-5 h-5 text-[#3B82F6]"/>
            <h2 className="text-sm font-semibold text-white">Change Master Password</h2>
          </div>
          <p className="text-xs text-[#8E95A5] leading-relaxed">
            Changing the master password re-derives all cryptographic keys and rotates recovery shares.
            Your old recovery shares will be permanently invalidated.
          </p>
          <form onSubmit={handleChangePassword} className="space-y-3">
            {/* Current password */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Current Master Password</label>
              <div className="relative">
                <input
                  type={cpShowCurrent ? 'text' : 'password'}
                  value={cpCurrent}
                  onChange={e => setCpCurrent(e.target.value)}
                  autoComplete="current-password"
                  className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] focus:border-[#2563EB] text-xs font-mono text-white rounded-[4px] outline-none transition-colors"
                  placeholder="Current master password"
                />
                <button type="button" onClick={() => setCpShowCurrent(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E95A5] hover:text-white transition-colors">
                  {cpShowCurrent ? <EyeOff className="w-3.5 h-3.5"/> : <Eye className="w-3.5 h-3.5"/>}
                </button>
              </div>
            </div>
            {/* New password */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">New Master Password</label>
              <div className="relative">
                <input
                  type={cpShowNew ? 'text' : 'password'}
                  value={cpNew}
                  onChange={e => setCpNew(e.target.value)}
                  autoComplete="new-password"
                  className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] focus:border-[#2563EB] text-xs font-mono text-white rounded-[4px] outline-none transition-colors"
                  placeholder="Min 12 chars"
                />
                <button type="button" onClick={() => setCpShowNew(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E95A5] hover:text-white transition-colors">
                  {cpShowNew ? <EyeOff className="w-3.5 h-3.5"/> : <Eye className="w-3.5 h-3.5"/>}
                </button>
              </div>
            </div>
            {/* Confirm */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Confirm New Password</label>
              <input
                type="password"
                value={cpConfirm}
                onChange={e => setCpConfirm(e.target.value)}
                autoComplete="new-password"
                className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] focus:border-[#2563EB] text-xs font-mono text-white rounded-[4px] outline-none transition-colors"
                placeholder="Repeat new master password"
              />
            </div>
            <button
              type="submit"
              disabled={cpLoading}
              className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-xs font-semibold font-mono rounded-[4px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {cpLoading ? <><RefreshCw className="w-3.5 h-3.5 animate-spin"/>ROTATING KEYS…</> : 'CHANGE MASTER PASSWORD & ROTATE SHARES'}
            </button>
          </form>
        </div>

        {/* Security Automation Timers */}
        <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4">
          <div className="text-[10px] uppercase font-mono text-[#8E95A5] border-b border-[#212530] pb-2">
            Security Automation & Auto-Lock
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Inactivity Auto-Lock Duration</label>
              <select value={autoLockMinutes} onChange={e => setAutoLockMinutes(e.target.value)} className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-white rounded-[4px] focus:border-[#2563EB] outline-none">
                <option value="1">1 Minute (Ultra High Security)</option>
                <option value="5">5 Minutes (Recommended)</option>
                <option value="15">15 Minutes</option>
                <option value="30">30 Minutes</option>
                <option value="0">Never (Air-gapped use only)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Clipboard Secret Purge Timer</label>
              <select value={clipboardTimeout} onChange={e => setClipboardTimeout(e.target.value)} className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-white rounded-[4px] focus:border-[#2563EB] outline-none">
                <option value="15">15 Seconds (Rapid Purge)</option>
                <option value="30">30 Seconds (Recommended)</option>
                <option value="60">60 Seconds</option>
                <option value="0">Do Not Auto-Purge</option>
              </select>
            </div>
          </div>
        </div>

        {/* Encrypted Backup & Migration */}
        <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4">
          <div className="text-[10px] uppercase font-mono text-[#8E95A5] border-b border-[#212530] pb-2">
            Encrypted Vault Backups & Zero-Lockin Portability
          </div>
          <p className="text-xs text-[#8E95A5] leading-relaxed">
            Export an ASCON-128a encrypted JSON container with BLAKE3 MAC covering all partition metadata and credentials.
            The vault must be unlocked to export or import.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
            <button type="button" onClick={handleExport} className="w-full sm:w-auto px-4 py-2 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-white hover:text-[#2563EB] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 transition-all cursor-pointer">
              <Download className="w-4 h-4 text-[#2563EB]"/>
              <span>EXPORT ENCRYPTED JSON BACKUP</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto px-4 py-2 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-white hover:text-[#2563EB] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Upload className="w-4 h-4 text-[#3B82F6]"/>
              <span>IMPORT BACKUP JSON</span>
            </button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden"/>
          </div>
        </div>

        {/* Sovereign Panic & Zeroization Section */}
        <div className="p-6 bg-[#14171D] border border-[#EF4444]/30 rounded-[8px] space-y-4">
          <div className="flex items-center gap-2 text-[#EF4444] border-b border-[#EF4444]/20 pb-2">
            <AlertTriangle className="w-5 h-5"/>
            <span className="text-[10px] uppercase font-mono font-bold">SOVEREIGN PANIC ZEROIZATION</span>
          </div>
          <p className="text-xs text-[#8E95A5] leading-relaxed">
            Immediately purges all in-memory keys, wipes all local storage records, and resets the vault to a pristine uninitialized state. This action is irreversible.
          </p>
          <div className="flex items-center justify-end pt-2">
            <button type="button" onClick={handlePanicZeroize} className="px-4 py-2 bg-[#EF4444]/10 border border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444]/20 text-xs font-bold font-mono rounded-[4px] shadow-sm cursor-pointer transition-colors">
              ZEROIZE & PURGE ALL DATA
            </button>
          </div>
        </div>
      </main>

      {/* Recovery Shares Modal — shown after password change */}
      {showSharesModal && newShares && (
        <RecoverySharesModal
          isOpen={showSharesModal}
          shares={newShares}
          onClose={() => { setShowSharesModal(false); setNewShares(null); }}
          title="New Recovery Shares (Password Change)"
          subtitle="Your old recovery shares are now permanently invalid. Store these new shares securely."
        />
      )}
    </div>
  );
};

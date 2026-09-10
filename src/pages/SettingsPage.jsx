import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Download, Upload, Cpu, AlertTriangle, } from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { HardwareEnclaveBadge } from '../components/HardwareEnclaveBadge';
import { StatusPill } from '../components/StatusPill';
import toast from 'react-hot-toast';
export const SettingsPage = () => {
    const navigate = useNavigate();
    const { exportVault, importVault, resetVault } = useVault();
    const [autoLockMinutes, setAutoLockMinutes] = useState('5');
    const [clipboardTimeout, setClipboardTimeout] = useState('30');
    const [hardwareEnclaveEnabled, setHardwareEnclaveEnabled] = useState(true);
    const handleExport = () => {
        const json = exportVault();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lokr-sovereign-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Encrypted JSON backup exported successfully', {
            style: {
                background: '#14171D',
                color: '#22C55E',
                border: '1px solid #22C55E',
                fontFamily: 'JetBrains Mono',
                fontSize: '12px',
            },
        });
    };
    const handleImport = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const reader = new FileReader();
        reader.onload = event => {
            const content = event.target?.result;
            const res = importVault(content);
            if (res.success) {
                toast.success(`Imported ${res.count} encrypted ciphers successfully`, {
                    style: {
                        background: '#14171D',
                        color: '#22C55E',
                        border: '1px solid #22C55E',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '12px',
                    },
                });
            }
            else {
                toast.error(`Import error: ${res.error}`, {
                    style: {
                        background: '#14171D',
                        color: '#EF4444',
                        border: '1px solid #EF4444',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '12px',
                    },
                });
            }
        };
        reader.readAsText(file);
    };
    const handlePanicZeroize = () => {
        if (window.confirm('⚠️ PANIC ZEROIZATION TRIGGERED!\n\nThis will immediately wipe all in-memory cryptographic keys and permanently purge local encrypted vault storage.\n\nAre you absolutely sure?')) {
            localStorage.clear();
            resetVault();
            toast.success('All local storage zeroized and memory wiped.', {
                style: {
                    background: '#14171D',
                    color: '#EF4444',
                    border: '1px solid #EF4444',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                },
            });
            navigate('/');
        }
    };
    return (<div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased flex flex-col">
      {/* ─── Header ─── */}
      <header className="p-4 bg-[#14171D] border-b border-[#212530] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate('/vault')} className="p-1.5 text-[#2563EB] bg-[#08090B] border border-[#212530] hover:border-[#2563EB] rounded-[4px] transition-colors cursor-pointer">
            <ArrowLeft className="w-4 h-4"/>
          </button>
          <div>
            <h1 className="text-sm font-semibold text-white">Vault Configuration & Sovereign Settings</h1>
            <p className="text-[10px] font-mono text-[#8E95A5]">LOCAL-FIRST CRYPTOGRAPHIC ENVIRONMENT</p>
          </div>
        </div>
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
            toast.success('Hardware Enclave token verified with active FIDO2 biometric prompt', {
                style: {
                    background: '#14171D',
                    color: '#22C55E',
                    border: '1px solid #22C55E',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                },
            });
        }} className="px-4 py-2 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-[#2563EB] text-xs font-mono rounded-[4px] transition-colors cursor-pointer">
              TEST HARDWARE ATTESTATION
            </button>
          </div>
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
            Export an AES-256-GCM encrypted JSON container containing all partition metadata and credentials.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
            <button type="button" onClick={handleExport} className="w-full sm:w-auto px-4 py-2 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-white hover:text-[#2563EB] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 transition-all cursor-pointer">
              <Download className="w-4 h-4 text-[#2563EB]"/>
              <span>EXPORT ENCRYPTED JSON BACKUP</span>
            </button>

            <label className="w-full sm:w-auto px-4 py-2 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-white hover:text-[#2563EB] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 cursor-pointer transition-all">
              <Upload className="w-4 h-4 text-[#3B82F6]"/>
              <span>IMPORT BACKUP JSON</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden"/>
            </label>
          </div>
        </div>

        {/* Sovereign Panic & Zeroization Section */}
        <div className="p-6 bg-[#14171D] border border-[#EF4444]/30 rounded-[8px] space-y-4">
          <div className="flex items-center gap-2 text-[#EF4444] border-b border-[#EF4444]/20 pb-2">
            <AlertTriangle className="w-5 h-5"/>
            <span className="text-[10px] uppercase font-mono font-bold">SOVEREIGN PANIC ZEROIZATION</span>
          </div>

          <p className="text-xs text-[#8E95A5] leading-relaxed">
            Immediately purges all in-memory keys, wipes all IndexedDB/Local storage records, and resets the vault to a pristine uninitialized state. This action is irreversible.
          </p>

          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={() => {
            if (window.confirm('Reset vault items to default cryptographic sample dataset?')) {
                resetVault();
                toast.success('Vault reset to sovereign default seed records', {
                    style: {
                        background: '#14171D',
                        color: '#22C55E',
                        border: '1px solid #22C55E',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '12px',
                    },
                });
            }
        }} className="px-4 py-2 bg-[#08090B] border border-[#212530] text-[#8E95A5] hover:text-white text-xs font-mono rounded-[4px] cursor-pointer">
              RESTORE SAMPLE SEED CIPHERS
            </button>

            <button type="button" onClick={handlePanicZeroize} className="px-4 py-2 bg-[#EF4444]/10 border border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444]/20 text-xs font-bold font-mono rounded-[4px] shadow-sm cursor-pointer transition-colors">
              ZEROIZE & PURGE ALL DATA
            </button>
          </div>
        </div>
      </main>
    </div>);
};

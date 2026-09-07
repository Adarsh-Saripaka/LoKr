import React, { useState, useRef } from 'react';
import {
  Settings as SettingsIcon,
  Lock,
  Moon,
  Sun,
  Clock,
  ClipboardCheck,
  Download,
  Upload,
  Info,
  Shield,
  KeyRound,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { useSettingsContext } from '../context/SettingsContext';
import { useVault } from '../hooks/useVault';
import { changeMasterPassword } from '../services/mockAuthService';
import { exportVault, importVault } from '../services/mockVaultService';
import { calculatePasswordStrength } from '../services/mockCryptoService';
import { Button } from '../components/Button';
import { PasswordField } from '../components/PasswordField';
import { StrengthMeter } from '../components/StrengthMeter';
import { ConfirmModal } from '../components/ConfirmModal';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const {
    autoLockMinutes,
    clipboardTimeoutSeconds,
    darkMode,
    updateSettings,
  } = useSettingsContext();

  const { refreshAll } = useVault();

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [importData, setImportData] = useState<string | null>(null);

  const newPassStrength = calculatePasswordStrength(newPass);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');

    if (!currentPass) {
      setPassError('Please enter your current master password');
      return;
    }

    if (newPass.length < 8) {
      setPassError('New master password must be at least 8 characters long');
      return;
    }

    if (newPass !== confirmPass) {
      setPassError('New passwords do not match');
      return;
    }

    setIsChangingPass(true);
    try {
      const success = await changeMasterPassword(currentPass, newPass);
      if (success) {
        toast.success('Master password updated successfully', { icon: '🔑' });
        setCurrentPass('');
        setNewPass('');
        setConfirmPass('');
      } else {
        setPassError('Current master password incorrect');
      }
    } catch {
      setPassError('Failed to change master password');
    } finally {
      setIsChangingPass(false);
    }
  };

  const handleExport = async () => {
    try {
      const json = await exportVault();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lokr-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Vault backup exported successfully', { icon: '📦' });
    } catch {
      toast.error('Failed to export vault');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportData(content);
      setShowImportConfirm(true);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (!importData) return;
    try {
      await importVault(importData);
      await refreshAll();
      toast.success('Vault imported and restored successfully!', { icon: '📥' });
      setShowImportConfirm(false);
      setImportData(null);
    } catch {
      toast.error('Failed to parse backup file. Ensure it is a valid loKr JSON export.');
    }
  };

  return (
    <div className="flex-1 p-8 md:p-12 max-w-4xl mx-auto w-full space-y-8 animate-fade-in">
      {/* Header */}
      <div className="space-y-1 pb-2 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-blue-400 shadow-md">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Settings & Security
          </h1>
        </div>
        <p className="text-xs text-slate-400 pl-13">
          Configure inactivity auto-lock, clipboard wiping timeouts, theme, and data backups.
        </p>
      </div>

      <div className="space-y-6">
        {/* Section 1: Security Timeouts */}
        <div className="bg-[#121627]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
            <Clock className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Security & Auto-Lock Timers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Auto-lock timer */}
            <div className="space-y-2">
              <label
                htmlFor="auto-lock"
                className="text-xs font-bold text-slate-300 uppercase tracking-wider block"
              >
                Auto-Lock Inactivity Timeout
              </label>
              <select
                id="auto-lock"
                value={autoLockMinutes}
                onChange={(e) => updateSettings({ autoLockMinutes: Number(e.target.value) })}
                className="w-full bg-white/[0.04] border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-medium text-white cursor-pointer shadow-inner"
              >
                <option value={1} className="bg-[#121627]">1 minute</option>
                <option value={5} className="bg-[#121627]">5 minutes (Recommended)</option>
                <option value={15} className="bg-[#121627]">15 minutes</option>
                <option value={30} className="bg-[#121627]">30 minutes</option>
                <option value={0} className="bg-[#121627]">Never (Not recommended)</option>
              </select>
              <p className="text-xs text-slate-400">
                Locks the vault after keyboard and mouse inactivity.
              </p>
            </div>

            {/* Clipboard timeout */}
            <div className="space-y-2">
              <label
                htmlFor="clipboard-timeout"
                className="text-xs font-bold text-slate-300 uppercase tracking-wider block"
              >
                Clipboard Auto-Clear Timeout
              </label>
              <select
                id="clipboard-timeout"
                value={clipboardTimeoutSeconds}
                onChange={(e) => updateSettings({ clipboardTimeoutSeconds: Number(e.target.value) })}
                className="w-full bg-white/[0.04] border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-medium text-white cursor-pointer shadow-inner"
              >
                <option value={10} className="bg-[#121627]">10 seconds</option>
                <option value={30} className="bg-[#121627]">30 seconds (Standard)</option>
                <option value={60} className="bg-[#121627]">60 seconds</option>
              </select>
              <p className="text-xs text-slate-400">
                Wipes copied passwords from OS clipboard to prevent snooping.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Appearance */}
        <div className="bg-[#121627]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
            <Moon className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Appearance
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-white">
                Dark Mode Theme
              </p>
              <p className="text-xs text-slate-400">
                loKr uses high-contrast dark mode to protect screen privacy and reduce eye fatigue.
              </p>
            </div>

            <Button
              variant="secondary"
              size="md"
              onClick={() => updateSettings({ darkMode: !darkMode })}
              leftIcon={darkMode ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            >
              {darkMode ? 'Dark Theme Active' : 'Light Theme'}
            </Button>
          </div>
        </div>

        {/* Section 3: Change Master Password */}
        <div className="bg-[#121627]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
            <KeyRound className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Change Master Password
            </h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-5">
            <PasswordField
              label="Current Master Password"
              value={currentPass}
              onChange={setCurrentPass}
              placeholder="Enter current password"
            />

            <div className="space-y-2">
              <PasswordField
                label="New Master Password"
                value={newPass}
                onChange={setNewPass}
                placeholder="Enter at least 8 strong characters..."
              />
              {newPass && (
                <div className="pt-1">
                  <StrengthMeter
                    score={newPassStrength.score}
                    label={newPassStrength.label}
                  />
                </div>
              )}
            </div>

            <PasswordField
              label="Confirm New Master Password"
              value={confirmPass}
              onChange={setConfirmPass}
              placeholder="Re-enter new password"
            />

            {passError && (
              <p className="text-xs text-red-400 font-semibold">{passError}</p>
            )}

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isChangingPass}
                disabled={!currentPass || !newPass || !confirmPass}
                className="font-bold"
              >
                Update Master Password
              </Button>
            </div>
          </form>
        </div>

        {/* Section 4: Data Portability (Backup & Restore) */}
        <div className="bg-[#121627]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
            <Download className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Backup & Data Portability
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white">
                Export Encrypted Vault
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Save an encrypted JSON backup file of all credentials and schemas to your local filesystem.
              </p>
              <Button
                variant="secondary"
                size="md"
                className="w-full font-semibold"
                onClick={handleExport}
                leftIcon={<Download className="w-4 h-4" />}
              >
                Export JSON Backup
              </Button>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white">
                Import Vault Backup
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Restore credentials and category schemas from a previously saved JSON backup file.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                variant="secondary"
                size="md"
                className="w-full font-semibold"
                onClick={() => fileInputRef.current?.click()}
                leftIcon={<Upload className="w-4 h-4" />}
              >
                Select Backup File
              </Button>
            </div>
          </div>
        </div>

        {/* Section 5: About */}
        <div className="bg-[#121627]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
            <Info className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              About loKr
            </h2>
          </div>

          <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
            <div className="flex items-center justify-between text-white font-bold">
              <span>loKr Desktop Edition</span>
              <span className="font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-400/20">v1.0.0-offline</span>
            </div>
            <p className="text-slate-400">
              loKr is designed for privacy-conscious users and developers who value strict data sovereignty.
              Zero telemetry, zero external database, and zero cloud sync.
            </p>
            <div className="pt-2 text-slate-400 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Engineered with React 19, TypeScript, Vite & Tailwind CSS.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Import Confirmation Modal */}
      <ConfirmModal
        isOpen={showImportConfirm}
        title="Restore Vault from Backup?"
        message="Importing this backup will replace current credentials and categories with the file's contents. Make sure you have backed up any recent changes."
        confirmLabel="Overwrite & Restore"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmImport}
        onCancel={() => {
          setShowImportConfirm(false);
          setImportData(null);
        }}
      />
    </div>
  );
};

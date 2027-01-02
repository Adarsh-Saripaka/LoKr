import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { ShieldCheck, KeyRound, Upload, ArrowRight, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { EntropyMeter } from '../components/EntropyMeter';
import toast from 'react-hot-toast';

export const RecoveryPage = () => {
  const navigate = useNavigate();
  const { recoverVault } = useVault();

  const [recoveryKeyText, setRecoveryKeyText] = useState('');
  const [newMasterPassword, setNewMasterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setRecoveryKeyText((await file.text()).trim());
  };

  const showError = (message) => toast.error(message, {
    style: { background: '#14171D', color: '#EF4444', border: '1px solid #EF4444', fontFamily: 'JetBrains Mono', fontSize: '12px' },
  });

  const handleRecover = async (e) => {
    e.preventDefault();
    const key = recoveryKeyText.trim();
    if (!key) {
      showError('Recovery key is empty');
      return;
    }
    if (newMasterPassword.length < 12) {
      showError('New master passphrase must be at least 12 characters long');
      return;
    }
    if (newMasterPassword !== confirmPassword) {
      showError('New master passphrase and confirmation do not match');
      return;
    }

    setIsRecovering(true);
    try {
      const res = await recoverVault(key, newMasterPassword);
      if (!res.success) throw new Error(res.error || 'Recovery failed');
      window.prompt('Save your new recovery key:', res.recoveryKey);
      toast.success('Vault recovered. New recovery key generated.');
      navigate('/vault');
    } catch (err) {
      showError(err.message || 'Recovery failed');
    } finally {
      setIsRecovering(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased flex flex-col justify-center items-center p-4">
      {/* Top navigation row */}
      <div className="w-full max-w-xl mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[#14171D] border border-[#212530] hover:border-[#2563EB] text-xs text-[#8E95A5] hover:text-white transition-all cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/unlock')}
          className="text-xs font-mono text-[#8E95A5] hover:text-[#2563EB] transition-colors cursor-pointer"
        >
          Remembered password? Unlock →
        </button>
      </div>

      <div className="w-full max-w-xl bg-[#14171D] border border-[#212530] rounded-[8px] p-8 shadow-lg space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#212530] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] bg-[#08090B] border border-[#2563EB] flex items-center justify-center text-[#2563EB]">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white tracking-tight">Vault Recovery</h1>
              <p className="text-[10px] font-mono text-[#8E95A5]">
                RECOVERY KEY
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/unlock')}
            className="p-2 text-[#8E95A5] hover:text-white bg-[#08090B] border border-[#212530] hover:border-[#2563EB] rounded-[4px] cursor-pointer transition-colors"
            title="Back to Unlock"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#8E95A5] leading-relaxed">
          Paste your recovery key and choose a new master passphrase. A new recovery key will be issued.
        </p>

        <form onSubmit={handleRecover} className="space-y-5">
          {/* Recovery key upload / paste */}
          <div className="space-y-2 bg-[#08090B] border border-[#212530] p-4 rounded-[6px]">
            <div className="flex items-center justify-between text-xs font-mono text-[#8E95A5]">
              <span className="uppercase text-white">RECOVERY KEY</span>
              <label className="flex items-center gap-1.5 text-[#2563EB] hover:text-[#60A5FA] cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>LOAD KEY FILE</span>
                <input type="file" accept=".txt" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            <textarea
              rows={2}
              value={recoveryKeyText}
              onChange={(e) => setRecoveryKeyText(e.target.value)}
              placeholder="Paste your recovery key"
              className="w-full px-3 py-2 bg-[#14171D] border border-[#212530] text-xs font-mono text-[#F1F3F7] rounded-[4px] focus:outline-none focus:border-[#2563EB] transition-colors"
            />
          </div>

          {/* New Master Passphrase */}
          <div className="space-y-3 bg-[#08090B] border border-[#212530] p-4 rounded-[6px]">
            <span className="text-xs font-mono text-white uppercase">NEW MASTER PASSPHRASE</span>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={newMasterPassword}
                onChange={(e) => setNewMasterPassword(e.target.value)}
                placeholder="Enter new sovereign master passphrase (min 12 chars)..."
                className="w-full pl-4 pr-10 py-2.5 bg-[#14171D] border border-[#212530] text-xs font-mono text-[#F1F3F7] rounded-[4px] focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E95A5] hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <EntropyMeter password={newMasterPassword} />

            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new sovereign master passphrase..."
              className="w-full px-4 py-2.5 bg-[#14171D] border border-[#212530] text-xs font-mono text-[#F1F3F7] rounded-[4px] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <button
            type="submit"
            disabled={isRecovering}
            className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs rounded-[4px] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            {isRecovering ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>RE-WRAPPING VAULT KEY...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>RECOVER VAULT</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-2 text-center text-xs">
            <button
              type="button"
              onClick={() => navigate('/unlock')}
              className="text-[#8E95A5] hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              Remembered your master passphrase? <span className="text-[#2563EB]">Return to Unlock →</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};

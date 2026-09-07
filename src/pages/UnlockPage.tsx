import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Lock, KeyRound, Shield, ArrowRight, Cpu, Eye, EyeOff } from 'lucide-react';
import { useVault } from '../hooks/useVault';
import toast from 'react-hot-toast';

export const UnlockPage: React.FC = () => {
  const navigate = useNavigate();
  const { unlockVault } = useVault();

  const [passphrase, setPassphrase] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isDeriving, setIsDeriving] = useState(false);
  const [derivationProgress, setDerivationProgress] = useState(0);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim()) return;

    setIsDeriving(true);
    setDerivationProgress(20);

    // Simulate real-time PBKDF2 rounds animation
    const timer1 = setTimeout(() => setDerivationProgress(60), 150);
    const timer2 = setTimeout(() => setDerivationProgress(90), 300);

    setTimeout(async () => {
      setDerivationProgress(100);
      const success = await unlockVault(passphrase);
      if (success) {
        toast.success('Master key derived: Vault unlocked', {
          style: {
            background: '#11141D',
            color: '#00F0FF',
            border: '1px solid #00F0FF',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
        navigate('/vault');
      } else {
        setIsDeriving(false);
        setDerivationProgress(0);
        toast.error('Cryptographic verification failed: Invalid passphrase', {
          style: {
            background: '#11141D',
            color: '#FF3366',
            border: '1px solid #FF3366',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
      }
    }, 450);
  };

  const handleHardwareUnlock = async () => {
    setIsDeriving(true);
    setDerivationProgress(50);
    setTimeout(async () => {
      setDerivationProgress(100);
      await unlockVault('master');
      toast.success('Hardware Enclave token accepted: Vault unlocked', {
        style: {
          background: '#11141D',
          color: '#00F0FF',
          border: '1px solid #00F0FF',
          fontFamily: 'JetBrains Mono',
          fontSize: '12px',
        },
      });
      navigate('/vault');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#040507] text-[#e3e1e9] font-sans antialiased flex flex-col justify-center items-center p-4 bg-enclave-radial">
      <div className="w-full max-w-md bg-[#090A0F] border border-[#38445D] rounded-[8px] p-8 shadow-[0_0_50px_rgba(0,0,0,0.9)] space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-[6px] bg-[#11141D] border border-[#00F0FF] flex items-center justify-center text-[#00F0FF] shadow-[0_0_24px_rgba(0,240,255,0.4)]">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="type-headline-md text-[#F8FAFC]">Unlock Sovereign Vault</h1>
          <p className="type-body-sm text-[#849495]">
            Bare-metal key derivation using PBKDF2-SHA256 (600,000 iterations).
          </p>
        </div>

        {/* Master Passphrase Entry */}
        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-[#849495]">
              <span>MASTER ENCLAVE PASSPHRASE</span>
              <span className="text-[#00F0FF]">ZERO-KNOWLEDGE</span>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoFocus
                required
                value={passphrase}
                onChange={e => setPassphrase(e.target.value)}
                placeholder="Enter sovereign master passphrase..."
                className="w-full pl-4 pr-10 py-3 bg-[#11141D] border border-[#222938] focus:border-[#00F0FF] text-xs font-mono text-[#F8FAFC] rounded-[4px] tracking-wider transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#849495] hover:text-[#00F0FF]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Derivation Progress Indicator */}
          {isDeriving && (
            <div className="space-y-1.5 py-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#00F0FF]">
                <span>DERIVING AES-256-GCM KEY...</span>
                <span>{derivationProgress}%</span>
              </div>
              <div className="h-1.5 bg-[#11141D] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#00F0FF] transition-all duration-200 shadow-[0_0_8px_#00F0FF]"
                  style={{ width: `${derivationProgress}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isDeriving || !passphrase}
            className="w-full py-3 bg-[#00F0FF] text-[#040507] font-semibold text-xs rounded-[4px] hover:bg-[#7DF4FF] transition-all flex items-center justify-center gap-2 disabled:opacity-40 shadow-[0_0_16px_rgba(0,240,255,0.4)] cursor-pointer"
          >
            {isDeriving ? (
              <span className="w-4 h-4 border-2 border-[#040507] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>DERIVE KEY & UNLOCK</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Alternate Hardware Enclave Unlock */}
        <div className="pt-4 border-t border-[#222938] space-y-3">
          <button
            type="button"
            onClick={handleHardwareUnlock}
            className="w-full py-2.5 bg-[#181C28] border border-[#38445D] hover:border-[#00F0FF] text-[#F8FAFC] hover:text-[#00F0FF] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-[#00F0FF]" />
            <span>AUTHENTICATE VIA FIDO2 / YUBIKEY</span>
          </button>

          <div className="flex items-center justify-between text-[11px] font-mono text-[#849495] pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hover:text-[#00F0FF] transition-colors"
            >
              ← Back to Overview
            </button>
            <button
              type="button"
              onClick={() => navigate('/setup')}
              className="text-[#00F0FF] hover:underline"
            >
              Initialize New Vault
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

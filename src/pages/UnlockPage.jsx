import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Lock, KeyRound, ArrowRight, Eye, EyeOff, ShieldAlert, Loader2, ArrowLeft } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import toast from 'react-hot-toast';

export const UnlockPage = () => {
  const navigate = useNavigate();
  const { unlockVault } = useVault();
  const [passphrase, setPassphrase] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isDeriving, setIsDeriving] = useState(false);
  const [derivationStage, setDerivationStage] = useState('DERIVING K_MASTER (ARGON2ID 256 MiB)...');

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!passphrase.trim()) return;

    setIsDeriving(true);
    setDerivationStage('COMPUTING ARGON2ID MEMORY MATRIX (256 MiB, 4 PASSES)...');

    const timer = setTimeout(() => {
      setDerivationStage('DERIVING BLAKE3 SUBKEYS & UNWRAPPING DEK VIA ASCON-128a...');
    }, 400);

    try {
      const success = await unlockVault(passphrase);
      clearTimeout(timer);
      if (success) {
        toast.success('Master key verified: Vault unlocked', {
          style: {
            background: '#14171D',
            color: '#22C55E',
            border: '1px solid #22C55E',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
        navigate('/vault');
      } else {
        toast.error('Cryptographic verification failed: Invalid master passphrase', {
          style: {
            background: '#14171D',
            color: '#EF4444',
            border: '1px solid #EF4444',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
      }
    } catch (err) {
      toast.error(err.message || 'Unlock failed', {
        style: {
          background: '#14171D',
          color: '#EF4444',
          border: '1px solid #EF4444',
          fontFamily: 'JetBrains Mono',
          fontSize: '12px',
        },
      });
    } finally {
      setIsDeriving(false);
    }
  };

  const handleHardwareUnlock = async () => {
    if (window.PublicKeyCredential) {
      toast.error('Hardware Enclave / FIDO2 token is not registered for this vault. Please authenticate with your Master Passphrase or recover via shares.', {
        style: {
          background: '#14171D',
          color: '#EAB308',
          border: '1px solid #EAB308',
          fontFamily: 'JetBrains Mono',
          fontSize: '12px',
        },
      });
    } else {
      toast.error('WebAuthn / FIDO2 hardware enclave is not supported in this browser.', {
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

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased flex flex-col justify-center items-center p-4">
      {/* Top back button */}
      <div className="w-full max-w-md mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[#14171D] border border-[#212530] hover:border-[#2563EB] text-xs text-[#8E95A5] hover:text-white transition-all cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>
        <span className="text-[11px] font-mono text-[#8E95A5]">AUTHENTICATION</span>
      </div>

      <div className="w-full max-w-md bg-[#14171D] border border-[#212530] rounded-[8px] p-8 shadow-lg space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-[6px] bg-[#08090B] border border-[#2563EB] flex items-center justify-center text-[#2563EB] shadow-sm">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Unlock Sovereign Vault</h1>
          <p className="text-xs text-[#8E95A5]">
            Argon2id Key Derivation (256 MiB RAM, 4 passes) & ASCON-128a Decryption.
          </p>
        </div>

        {/* Master Passphrase Entry */}
        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] uppercase font-mono text-[#8E95A5]">
              <span>MASTER ENCLAVE PASSPHRASE</span>
              <span className="text-[#2563EB]">ZERO-KNOWLEDGE</span>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoFocus
                required
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter sovereign master passphrase..."
                className="w-full pl-4 pr-10 py-3 bg-[#08090B] border border-[#212530] focus:border-[#2563EB] outline-none text-xs font-mono text-white rounded-[4px] tracking-wider transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E95A5] hover:text-[#2563EB] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Derivation Progress Indicator */}
          {isDeriving && (
            <div className="space-y-1.5 py-1">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#2563EB]">
                <span className="animate-pulse">{derivationStage}</span>
              </div>
              <div className="h-1.5 bg-[#08090B] rounded-full overflow-hidden">
                <div className="h-full bg-[#2563EB] animate-pulse shadow-sm w-full" />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isDeriving || !passphrase}
            className="w-full py-3 bg-[#2563EB] text-white font-semibold text-xs rounded-[4px] hover:bg-[#1D4ED8] transition-all flex items-center justify-center gap-2 disabled:opacity-40 shadow-sm cursor-pointer"
          >
            {isDeriving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>AUTHENTICATING CRYPTOGRAPHIC ROOT...</span>
              </>
            ) : (
              <>
                <span>DERIVE KEY & UNLOCK</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Alternate Hardware Enclave Unlock */}
        <div className="pt-4 border-t border-[#212530] space-y-3">
          <button
            type="button"
            onClick={handleHardwareUnlock}
            className="w-full py-2.5 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-white hover:text-[#2563EB] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-[#2563EB]" />
            <span>AUTHENTICATE VIA FIDO2 / YUBIKEY</span>
          </button>

          <div className="flex flex-col gap-2 pt-2 text-center text-xs font-mono">
            <button
              type="button"
              onClick={() => navigate('/recover')}
              className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Forgot Master Passphrase? Recover Vault via Shares</span>
            </button>

            <div className="flex items-center justify-between text-[11px] text-[#8E95A5] pt-2 border-t border-[#212530]">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="hover:text-[#2563EB] transition-colors cursor-pointer flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" /> Back to Home
              </button>
              <button
                type="button"
                onClick={() => navigate('/setup')}
                className="text-[#8E95A5] hover:text-white transition-colors cursor-pointer"
              >
                Initialize New Vault
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


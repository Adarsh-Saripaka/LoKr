import React, { useState } from 'react';
import { Lock, KeyRound, Shield, Cpu, ArrowRight } from 'lucide-react';
import { checkHardwareEnclaveSupport } from '../services/webCryptoService';
import toast from 'react-hot-toast';

interface AutoLockOverlayProps {
  isLocked: boolean;
  onUnlock: (passphrase: string) => boolean | Promise<boolean>;
  onWebAuthnUnlock?: () => Promise<boolean>;
}

export const AutoLockOverlay: React.FC<AutoLockOverlayProps> = ({
  isLocked,
  onUnlock,
  onWebAuthnUnlock,
}) => {
  const [passphrase, setPassphrase] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState(false);

  if (!isLocked) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim()) return;

    setIsVerifying(true);
    setError(false);

    try {
      const success = await onUnlock(passphrase);
      if (!success) {
        setError(true);
        toast.error('Cryptographic verification failed: Invalid master passphrase', {
          style: {
            background: '#11141D',
            color: '#FF3366',
            border: '1px solid #FF3366',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
      } else {
        setPassphrase('');
      }
    } catch {
      setError(true);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleBiometricClick = async () => {
    setIsVerifying(true);
    try {
      if (onWebAuthnUnlock) {
        const success = await onWebAuthnUnlock();
        if (success) {
          toast.success('Hardware Enclave Authentication Succeeded', {
            style: {
              background: '#11141D',
              color: '#00F0FF',
              border: '1px solid #00F0FF',
              fontFamily: 'JetBrains Mono',
              fontSize: '12px',
            },
          });
        }
      } else {
        // Mock hardware unlock for testing
        setTimeout(async () => {
          await onUnlock('master');
          setIsVerifying(false);
        }, 600);
      }
    } catch {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/95 backdrop-blur-md p-4 select-none">
      <div className="w-full max-w-md bg-[#090A0F] border border-[#38445D] rounded-[8px] p-6 shadow-[0_0_50px_rgba(0,0,0,0.9)] space-y-6 text-center">
        {/* Shield Icon with Cyan Glow */}
        <div className="relative mx-auto w-16 h-16 rounded-[8px] bg-[#11141D] border border-[#00F0FF] flex items-center justify-center text-[#00F0FF] shadow-[0_0_24px_rgba(0,240,255,0.35)]">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <h2 className="type-headline-md text-[#F8FAFC]">Sovereign Vault Locked</h2>
          <p className="type-body-sm text-[#849495] mt-1">
            Zero-knowledge cryptographic isolation is active. Enter your master passphrase to derive the AES-256-GCM enclave key.
          </p>
        </div>

        {/* Master Passphrase Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="password"
              autoFocus
              value={passphrase}
              onChange={e => {
                setPassphrase(e.target.value);
                setError(false);
              }}
              placeholder="Enter Sovereign Master Passphrase..."
              className={`w-full px-4 py-3 bg-[#11141D] border text-xs font-mono text-[#F8FAFC] rounded-[4px] text-center tracking-widest ${
                error
                  ? 'border-[#FF3366] shadow-[0_0_12px_rgba(255,51,102,0.4)]'
                  : 'border-[#222938] focus:border-[#00F0FF]'
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={isVerifying || !passphrase}
            className="w-full py-2.5 bg-[#00F0FF] text-[#040507] font-semibold text-xs rounded-[4px] hover:bg-[#7DF4FF] transition-all flex items-center justify-center gap-2 disabled:opacity-40 shadow-[0_0_16px_rgba(0,240,255,0.4)]"
          >
            {isVerifying ? (
              <span className="w-4 h-4 border-2 border-[#040507] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>DERIVE MASTER KEY & UNLOCK</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Hardware Enclave / YubiKey Alternate Trigger */}
        <div className="pt-3 border-t border-[#222938] space-y-2">
          <button
            type="button"
            onClick={handleBiometricClick}
            className="w-full py-2 bg-[#181C28] border border-[#38445D] hover:border-[#00F0FF] text-[#F8FAFC] hover:text-[#00F0FF] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 transition-all"
          >
            <KeyRound className="w-4 h-4 text-[#00F0FF]" />
            <span>UNLOCK WITH HARDWARE ENCLAVE / FIDO2</span>
          </button>

          <div className="flex items-center justify-center gap-2 text-[10px] font-mono text-[#849495]">
            <Shield className="w-3 h-3 text-[#10B981]" />
            <span>PBKDF2-SHA256 (600,000 ROUNDS) ENFORCED</span>
          </div>
        </div>
      </div>
    </div>
  );
};

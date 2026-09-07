import React, { useState } from 'react';
import { Lock, AlertCircle, ShieldAlert } from 'lucide-react';
import { unlock } from '../services/mockAuthService';
import { Button } from '../components/Button';
import { PasswordField } from '../components/PasswordField';

interface AutoLockOverlayProps {
  isOpen: boolean;
  onUnlock: () => void;
}

export const AutoLockOverlay: React.FC<AutoLockOverlayProps> = ({
  isOpen,
  onUnlock,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  if (!isOpen) return null;

  const handleUnlock = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!password) {
      setError('Please enter your master password');
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      const success = await unlock(password);
      if (success) {
        setPassword('');
        setError('');
        onUnlock();
      } else {
        setError('Incorrect master password');
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 600);
      }
    } catch {
      setError('Failed to verify password');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-xl animate-fade-in select-none">
      <div
        className={`w-full max-w-lg bg-[#111524]/95 border ${
          error ? 'border-red-500/50' : 'border-white/10'
        } rounded-3xl shadow-2xl p-8 sm:p-10 text-center space-y-8 animate-slide-up backdrop-blur-2xl ${
          isShaking ? 'animate-shake' : ''
        }`}
      >
        {/* Lock Icon */}
        <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-2xl shadow-blue-500/40 border border-white/25">
          <Lock className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Vault Locked
          </h2>
          <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
            Your session was locked for security. Re-enter your master password to resume right where you left off.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-6 text-left">
          <PasswordField
            label="Master Password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              if (error) setError('');
            }}
            placeholder="Enter your master password"
            autoFocus
            error={error}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full text-base py-3.5 font-bold shadow-xl shadow-blue-500/30"
            isLoading={isVerifying}
            disabled={!password}
            rightIcon={<Lock className="w-5 h-5" />}
          >
            {isVerifying ? 'Decrypting Vault...' : 'Unlock Vault Session'}
          </Button>
        </form>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-3 border-t border-white/5">
          <ShieldAlert className="w-4 h-4 text-emerald-400" />
          <span>Offline state preserved. No data was wiped or lost.</span>
        </div>
      </div>
    </div>
  );
};

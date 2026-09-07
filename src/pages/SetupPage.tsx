import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { ShieldAlert, ArrowLeft, KeyRound, Check, Shield } from 'lucide-react';
import { createMasterPassword } from '../services/mockAuthService';
import { calculatePasswordStrength } from '../services/mockCryptoService';
import { Button } from '../components/Button';
import { PasswordField } from '../components/PasswordField';
import { StrengthMeter } from '../components/StrengthMeter';
import toast from 'react-hot-toast';

export const SetupPage: React.FC = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const strength = calculatePasswordStrength(password);
  const isMatch = password.length > 0 && password === confirmPassword;
  const isStrongEnough = strength.score >= 2;
  const canSubmit = isMatch && isStrongEnough && acknowledged && !isLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsLoading(true);
    setError('');

    try {
      await createMasterPassword(password);
      toast.success('Master password set! Vault initialized.', { icon: '🛡️' });
      navigate('/vault');
    } catch {
      setError('Failed to create master password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-[#080a0f] p-6 relative select-none bg-mesh-dark">
      {/* Ambient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-8 left-8 flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="w-full max-w-lg bg-[#111524]/90 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl p-8 sm:p-10 space-y-8 animate-slide-up z-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/30 border border-white/20 mb-2">
            <KeyRound className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Create Master Password
          </h1>
          <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
            This password is the master encryption key to your entire local database.
          </p>
        </div>

        {/* Warning Callout */}
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs space-y-2 flex items-start gap-3.5 shadow-sm">
          <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-sm text-amber-300 block">
              Zero-Knowledge Warning: No Recovery
            </span>
            <p className="text-xs text-amber-200/90 leading-relaxed">
              loKr never transmits your password. If you lose or forget it, your encrypted credentials cannot be recovered by anyone.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <PasswordField
              label="Master Password"
              value={password}
              onChange={(val) => {
                setPassword(val);
                if (error) setError('');
              }}
              placeholder="Enter at least 8 strong characters..."
              autoFocus
            />
            {password && (
              <div className="pt-1">
                <StrengthMeter score={strength.score} label={strength.label} />
              </div>
            )}
          </div>

          <PasswordField
            label="Confirm Master Password"
            value={confirmPassword}
            onChange={(val) => {
              setConfirmPassword(val);
              if (error) setError('');
            }}
            placeholder="Re-enter your master password"
            error={
              confirmPassword && !isMatch
                ? 'Passwords do not match'
                : undefined
            }
          />

          {/* Acknowledgment Checkbox */}
          <label className="flex items-start gap-3.5 p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/20 cursor-pointer select-none transition-all">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-800 text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
            <span className="text-xs text-slate-300 font-medium leading-relaxed">
              I understand that loKr cannot recover my vault if I lose this master password.
            </span>
          </label>

          {error && (
            <p className="text-xs text-red-400 font-semibold text-center">{error}</p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full text-base py-3.5 font-bold"
            disabled={!canSubmit}
            isLoading={isLoading}
            rightIcon={<Check className="w-5 h-5" />}
          >
            {isLoading ? 'Generating Keys & Initializing...' : 'Create Master Vault'}
          </Button>
        </form>
      </div>
    </div>
  );
};

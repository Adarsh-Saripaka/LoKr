import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Lock, ArrowLeft, Shield, KeyRound } from 'lucide-react';
import { unlock } from '../services/mockAuthService';
import { Button } from '../components/Button';
import { PasswordField } from '../components/PasswordField';
import toast from 'react-hot-toast';

export const UnlockPage: React.FC = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [rememberSession, setRememberSession] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isShaking, setIsShaking] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Please enter your master password');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const success = await unlock(password);
      if (success) {
        if (rememberSession) {
          sessionStorage.setItem('lokr_remember_session', 'true');
        }
        toast.success('Vault unlocked successfully', { icon: '🔓' });
        navigate('/vault');
      } else {
        setError('Incorrect master password. Please verify and try again.');
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
      }
    } catch {
      setError('An error occurred while verifying the vault');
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

      <div
        className={`w-full max-w-lg bg-[#111524]/90 backdrop-blur-2xl border ${
          error ? 'border-red-500/50 shadow-red-500/10' : 'border-white/10 shadow-2xl'
        } rounded-3xl p-8 sm:p-10 space-y-8 transition-all z-10 ${
          isShaking ? 'animate-shake' : 'animate-slide-up'
        }`}
      >
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/30 border border-white/20 mb-2">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Unlock Your Vault
          </h1>
          <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
            Enter your master password to decrypt your offline credentials.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleUnlock} className="space-y-6">
          <PasswordField
            label="Master Password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              if (error) setError('');
            }}
            placeholder="Enter master password"
            autoFocus
            error={error}
          />

          {/* Remember session checkbox */}
          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer select-none font-medium">
              <input
                type="checkbox"
                checked={rememberSession}
                onChange={(e) => setRememberSession(e.target.checked)}
                className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>Remember session on this browser tab</span>
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full text-base py-3.5 font-bold"
            isLoading={isLoading}
            disabled={!password || isLoading}
            rightIcon={<Lock className="w-5 h-5" />}
          >
            {isLoading ? 'Decrypting Vault Database...' : 'Unlock Vault'}
          </Button>
        </form>

        {/* Demo Credentials Hint */}
        <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-slate-400 space-y-1.5">
          <div className="flex items-center gap-2 font-semibold text-slate-200">
            <KeyRound className="w-4 h-4 text-blue-400" />
            <span>Default Master Password:</span>
          </div>
          <p className="font-mono text-xs text-blue-300 pl-6">
            masterpass123 <span className="text-slate-500">(or your newly created password)</span>
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-2 border-t border-white/5">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>AES-256 local decryption simulation</span>
        </div>
      </div>
    </div>
  );
};

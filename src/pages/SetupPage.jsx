import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, RefreshCw, ArrowRight, Loader2 } from 'lucide-react';
import { generatePassword } from '../services/webCryptoService';
import { useVault } from '../context/VaultContext';
import { EntropyMeter } from '../components/EntropyMeter';
import toast from 'react-hot-toast';

export const SetupPage = () => {
  const navigate = useNavigate();
  const { setupVault } = useVault();
  
  const [masterPassword, setMasterPassword] = useState(() => 
    generatePassword({ length: 28, symbols: true, digits: true })
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCompleteSetup = async () => {
    if (!masterPassword || masterPassword.length < 8) {
      toast.error('Master passphrase must be at least 8 characters long');
      return;
    }

    setIsSubmitting(true);
    try {
      // Calls the real backend /api/auth/setup endpoint via VaultContext
      const success = await setupVault(masterPassword);
      if (success) {
        toast.success('Vault initialized successfully.', {
          style: {
            background: '#14171D',
            color: '#22C55E',
            border: '1px solid #22C55E',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
        navigate('/vault');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to initialize vault', {
        style: {
          background: '#14171D',
          color: '#EF4444',
          border: '1px solid #EF4444',
          fontFamily: 'JetBrains Mono',
          fontSize: '12px',
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-xl bg-[#14171D] border border-[#212530] rounded-[8px] p-8 shadow-lg space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-[#212530] pb-4">
          <div className="w-10 h-10 rounded-[4px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-white">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white tracking-tight">Initialize Vault</h1>
            <p className="text-[10px] font-mono text-[#8E95A5]">
              DEFINE MASTER PASSPHRASE
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <p className="text-sm text-[#8E95A5]">
            Generate or define your high-entropy master passphrase. This passphrase is used to derive your Argon2id hash and AES-256-GCM encryption key.
          </p>

          {/* Master passphrase box */}
          <div className="space-y-2 bg-[#08090B] border border-[#212530] p-4 rounded-[6px]">
            <div className="flex items-center justify-between text-xs font-mono text-[#8E95A5]">
              <span className="uppercase text-white">MASTER PASSPHRASE</span>
              <button
                type="button"
                onClick={() => setMasterPassword(generatePassword({ length: 28, symbols: true, digits: true }))}
                className="flex items-center gap-1 text-[#2563EB] hover:text-[#60A5FA] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>REGENERATE</span>
              </button>
            </div>

            <input
              type="text"
              value={masterPassword}
              onChange={(e) => setMasterPassword(e.target.value)}
              className="w-full px-3 py-2 bg-[#14171D] border border-[#212530] text-sm font-mono text-[#F1F3F7] rounded-[4px] tracking-wider focus:outline-none focus:border-white transition-colors"
            />

            <EntropyMeter password={masterPassword} />
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleCompleteSetup}
            className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            <span>{isSubmitting ? 'INITIALIZING VAULT...' : 'CREATE VAULT'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
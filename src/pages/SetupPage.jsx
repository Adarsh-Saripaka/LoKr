import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, RefreshCw, Loader2, KeyRound, ArrowLeft } from 'lucide-react';
import { generatePassword } from '../services/webCryptoService';
import { useVault } from '../context/VaultContext';
import { EntropyMeter } from '../components/EntropyMeter';
import { RecoverySharesModal } from '../components/RecoverySharesModal';
import toast from 'react-hot-toast';

export const SetupPage = () => {
  const navigate = useNavigate();
  const { setupVault } = useVault();
  
  const [masterPassword, setMasterPassword] = useState(() => 
    generatePassword({ length: 28, symbols: true, digits: true })
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sharesModalOpen, setSharesModalOpen] = useState(false);
  const [generatedShares, setGeneratedShares] = useState([]);

  const handleCompleteSetup = async () => {
    if (!masterPassword || masterPassword.length < 8) {
      toast.error('Master passphrase must be at least 8 characters long');
      return;
    }

    setIsSubmitting(true);
    try {
      // Calls the real backend /api/auth/setup endpoint via VaultContext
      const res = await setupVault(masterPassword);
      if (res.success && res.shares) {
        setGeneratedShares(res.shares);
        setSharesModalOpen(true);
        toast.success('Vault initialized: Recovery shares generated.', {
          style: {
            background: '#14171D',
            color: '#22C55E',
            border: '1px solid #22C55E',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
      } else {
        throw new Error(res.error || 'Failed to initialize vault');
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

  const handleSharesConfirmed = () => {
    setSharesModalOpen(false);
    navigate('/vault');
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased flex flex-col justify-center items-center p-4">
      {/* Top back button */}
      <div className="w-full max-w-xl mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[#14171D] border border-[#212530] hover:border-[#2563EB] text-xs text-[#8E95A5] hover:text-white transition-all cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>
        <span className="text-[11px] font-mono text-[#8E95A5]">STEP 1 OF 1: MASTER SETUP</span>
      </div>

      <div className="w-full max-w-xl bg-[#14171D] border border-[#212530] rounded-[8px] p-8 shadow-lg space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#212530] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-white">
              <Shield className="w-6 h-6 text-[#2563EB]" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white tracking-tight">Initialize Vault</h1>
              <p className="text-[10px] font-mono text-[#8E95A5]">
                DEFINE MASTER PASSPHRASE & GENERATE ENCLAVE
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="p-2 text-[#8E95A5] hover:text-white bg-[#08090B] border border-[#212530] hover:border-[#2563EB] rounded-[4px] transition-colors cursor-pointer"
            title="Back to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5">
          <p className="text-xs text-[#8E95A5] leading-relaxed">
            Generate or define your high-entropy master passphrase. This passphrase derives your <strong className="text-white">Argon2id (256 MiB RAM, 4 passes)</strong> root key and wraps your Data Encryption Key via <strong className="text-white">ASCON-128a (NIST SP 800-232 AEAD)</strong>.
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

          <div className="p-3 bg-[#08090B] border border-[#212530] rounded-[6px] space-y-1 text-xs text-[#8E95A5]">
            <div className="flex items-center gap-2 text-white font-semibold">
              <KeyRound className="w-4 h-4 text-[#2563EB]" />
              <span>Offline Threshold Disaster Recovery</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Upon initialization, an independent 16-byte Recovery Key will be split into 3 Asmuth-Bloom shares using the Chinese Remainder Theorem. You will be prompted to save them immediately.
            </p>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleCompleteSetup}
            className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            <span>{isSubmitting ? 'DERIVING ARGON2ID & GENERATING VAULT...' : 'CREATE VAULT'}</span>
          </button>

          <div className="pt-2 text-center text-xs">
            <button
              type="button"
              onClick={() => navigate('/unlock')}
              className="text-[#8E95A5] hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              Already have an initialized vault on this device? <span className="text-[#2563EB] font-medium">Unlock it here →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recovery Shares Display Modal */}
      <RecoverySharesModal
        isOpen={sharesModalOpen}
        onClose={handleSharesConfirmed}
        shares={generatedShares}
        title="Emergency Recovery Shares Generated"
        subtitle="Asmuth-Bloom 2-of-3 Threshold Secret Sharing"
      />
    </div>
  );
};
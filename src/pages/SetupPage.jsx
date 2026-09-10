import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, RefreshCw, Copy, Check, ArrowRight, Download, Loader2 } from 'lucide-react';
import { generatePassword, generateSeedPhrase } from '../services/webCryptoService';
import { useVault } from '../context/VaultContext';
import { EntropyMeter } from '../components/EntropyMeter';
import toast from 'react-hot-toast';

export const SetupPage = () => {
  const navigate = useNavigate();
  const { setupVault } = useVault();
  
  const [step, setStep] = useState(1);
  const [masterPassword, setMasterPassword] = useState(() => 
    generatePassword({ length: 28, symbols: true, digits: true })
  );
  const [seedPhrase] = useState(() => generateSeedPhrase(12));
  const [confirmedBackup, setConfirmedBackup] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCopySeed = () => {
    navigator.clipboard.writeText(seedPhrase.join(' '));
    setIsCopied(true);
    toast.success('12-word recovery phrase copied', {
      style: {
        background: '#11141D',
        color: '#00F0FF',
        border: '1px solid #00F0FF',
        fontFamily: 'JetBrains Mono',
        fontSize: '12px',
      },
    });
    setTimeout(() => setIsCopied(false), 1500);
  };

  const handleDownloadEmergencyKit = () => {
    const kitText = `═══════════════════════════════════════════════════════════════
LOKR SOVEREIGN CRYPTOGRAPHIC VAULT — EMERGENCY RECOVERY KIT
═══════════════════════════════════════════════════════════════
Generated: ${new Date().toISOString()}

MASTER PASSPHRASE:
${masterPassword}

12-WORD BIP-39 EMERGENCY RECOVERY SEED:
${seedPhrase.join(' ')}

SECURITY NOTICE:
Store this document in an offline, air-gapped physical location.
loKr is zero-knowledge: no central servers can recover this seed.
═══════════════════════════════════════════════════════════════`;

    const blob = new Blob([kitText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lokr-emergency-kit-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setConfirmedBackup(true);
  };

  const handleCompleteSetup = async () => {
    if (!masterPassword || masterPassword.length < 8) {
      toast.error('Master passphrase must be at least 8 characters long');
      setStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      // Calls the real backend /api/auth/setup endpoint via VaultContext
      const success = await setupVault(masterPassword);
      if (success) {
        toast.success('Sovereign Vault initialized and sealed.', {
          style: {
            background: '#11141D',
            color: '#10B981',
            border: '1px solid #10B981',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
        navigate('/vault');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to initialize vault', {
        style: {
          background: '#11141D',
          color: '#FF3366',
          border: '1px solid #FF3366',
          fontFamily: 'JetBrains Mono',
          fontSize: '12px',
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040507] text-[#e3e1e9] font-sans antialiased flex flex-col justify-center items-center p-4 bg-enclave-radial">
      <div className="w-full max-w-xl bg-[#090A0F] border border-[#38445D] rounded-[8px] p-8 shadow-[0_0_50px_rgba(0,0,0,0.9)] space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-[#222938] pb-4">
          <div className="w-10 h-10 rounded-[4px] bg-[#11141D] border border-[#00F0FF] flex items-center justify-center text-[#00F0FF]">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="type-headline-md text-[#F8FAFC]">Initialize Sovereign Enclave</h1>
            <p className="text-[10px] font-mono text-[#849495]">
              STEP {step} OF 2: {step === 1 ? 'MASTER PASSPHRASE' : 'EMERGENCY RECOVERY KIT'}
            </p>
          </div>
        </div>

        {step === 1 ? (
          <div className="space-y-5">
            <p className="type-body-sm text-[#849495]">
              Generate or define your high-entropy master passphrase. This passphrase is used to derive your Argon2id hash and AES-256-GCM encryption key.
            </p>

            {/* Master passphrase box */}
            <div className="space-y-2 bg-[#11141D] border border-[#222938] p-4 rounded-[6px]">
              <div className="flex items-center justify-between text-xs font-mono text-[#849495]">
                <span className="type-label-caps text-[#00F0FF]">MASTER PASSPHRASE</span>
                <button
                  type="button"
                  onClick={() => setMasterPassword(generatePassword({ length: 28, symbols: true, digits: true }))}
                  className="flex items-center gap-1 text-[#00F0FF] hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>REGENERATE</span>
                </button>
              </div>

              <input
                type="text"
                value={masterPassword}
                onChange={(e) => setMasterPassword(e.target.value)}
                className="w-full px-3 py-2 bg-[#090A0F] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[4px] tracking-wider focus:outline-none focus:border-[#00F0FF]"
              />

              <EntropyMeter password={masterPassword} />
            </div>

            <button
              type="button"
              onClick={() => {
                if (masterPassword.length < 8) {
                  toast.error('Passphrase must be at least 8 characters');
                  return;
                }
                setStep(2);
              }}
              className="w-full py-3 bg-[#00F0FF] text-[#040507] font-semibold text-xs rounded-[4px] hover:bg-[#7DF4FF] transition-all flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(0,240,255,0.4)] cursor-pointer"
            >
              <span>PROCEED TO RECOVERY KIT</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <p className="type-body-sm text-[#849495]">
              Write down your 12-word emergency recovery seed. If you ever lose your master passphrase, this seed is your offline safeguard.
            </p>

            {/* Seed Phrase Grid */}
            <div className="p-4 bg-[#11141D] border border-[#222938] rounded-[6px] space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-[#849495]">
                <span className="type-label-caps text-[#10B981]">12-WORD BIP-39 MNEMONIC</span>
                <button
                  type="button"
                  onClick={handleCopySeed}
                  className="flex items-center gap-1 text-[#00F0FF] hover:underline cursor-pointer"
                >
                  {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{isCopied ? 'COPIED' : 'COPY ALL'}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {seedPhrase.map((word, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-[#090A0F] border border-[#222938] rounded-[4px] text-xs font-mono flex items-center gap-2 text-[#F8FAFC]"
                  >
                    <span className="text-[#849495] text-[10px] w-4">{idx + 1}.</span>
                    <span className="font-semibold text-[#00F0FF]">{word}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Download Emergency Kit Button */}
            <button
              type="button"
              onClick={handleDownloadEmergencyKit}
              className="w-full py-2.5 bg-[#181C28] border border-[#38445D] hover:border-[#00F0FF] text-[#F8FAFC] hover:text-[#00F0FF] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00F0FF]" />
              <span>DOWNLOAD EMERGENCY RECOVERY KIT (.TXT)</span>
            </button>

            {/* Confirmation Checkbox */}
            <label className="flex items-start gap-2.5 text-xs font-mono text-[#b9cacb] cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={confirmedBackup}
                onChange={(e) => setConfirmedBackup(e.target.checked)}
                className="mt-0.5 accent-[#00F0FF]"
              />
              <span>
                I have securely saved my master passphrase and emergency recovery seed offline.
              </span>
            </label>

            {/* Finalization Action */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStep(1)}
                className="text-xs font-mono text-[#849495] hover:text-[#e3e1e9] cursor-pointer disabled:opacity-50"
              >
                ← Back
              </button>

              <button
                type="button"
                disabled={!confirmedBackup || isSubmitting}
                onClick={handleCompleteSetup}
                className="px-6 py-2.5 bg-[#00F0FF] text-[#040507] font-semibold text-xs rounded-[4px] hover:bg-[#7DF4FF] transition-all disabled:opacity-30 shadow-[0_0_16px_rgba(0,240,255,0.4)] cursor-pointer flex items-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isSubmitting ? 'SEALING VAULT...' : 'SEAL ENCLAVE & LAUNCH VAULT'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
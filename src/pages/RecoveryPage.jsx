import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { ShieldCheck, KeyRound, Upload, ArrowRight, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { EntropyMeter } from '../components/EntropyMeter';
import { RecoverySharesModal } from '../components/RecoverySharesModal';
import toast from 'react-hot-toast';

export const RecoveryPage = () => {
  const navigate = useNavigate();
  const { recoverVault } = useVault();

  const [sharesJsonText, setSharesJsonText] = useState('');
  const [newMasterPassword, setNewMasterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);

  const [newRotatedShares, setNewRotatedShares] = useState([]);
  const [sharesModalOpen, setSharesModalOpen] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        const parsed = JSON.parse(text);
        const sharesArray = Array.isArray(parsed) ? parsed : (parsed.shares || []);
        if (sharesArray.length >= 2) {
          setSharesJsonText(JSON.stringify(sharesArray, null, 2));
          toast.success(`Loaded ${sharesArray.length} recovery shares from file`);
        } else {
          toast.error('Invalid recovery file: at least 2 shares required');
        }
      } catch (err) {
        toast.error('Could not parse JSON recovery file');
      }
    };
    reader.readAsText(file);
  };

  const handleRecover = async (e) => {
    e.preventDefault();

    if (!sharesJsonText.trim()) {
      toast.error('Please provide at least 2 recovery shares');
      return;
    }

    let parsedShares;
    try {
      const parsed = JSON.parse(sharesJsonText);
      parsedShares = Array.isArray(parsed) ? parsed : (parsed.shares || []);
      if (!Array.isArray(parsedShares) || parsedShares.length < 2) {
        throw new Error('At least 2 shares required');
      }
    } catch (err) {
      toast.error('Invalid shares format. Must contain an array of at least 2 shares.');
      return;
    }

    if (!newMasterPassword || newMasterPassword.length < 8) {
      toast.error('New master passphrase must be at least 8 characters long');
      return;
    }

    if (newMasterPassword !== confirmPassword) {
      toast.error('New master passphrase and confirmation do not match');
      return;
    }

    setIsRecovering(true);
    try {
      const res = await recoverVault(parsedShares, newMasterPassword);
      if (res.success && res.shares) {
        setNewRotatedShares(res.shares);
        setSharesModalOpen(true);
        toast.success('Vault reconstructed! New recovery shares generated.', {
          style: {
            background: '#14171D',
            color: '#22C55E',
            border: '1px solid #22C55E',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
      } else {
        throw new Error(res.error || 'Recovery failed — invalid or mismatched shares');
      }
    } catch (err) {
      toast.error(err.message || 'Recovery failed', {
        style: {
          background: '#14171D',
          color: '#EF4444',
          border: '1px solid #EF4444',
          fontFamily: 'JetBrains Mono',
          fontSize: '12px',
        },
      });
    } finally {
      setIsRecovering(false);
    }
  };

  const handleSharesConfirmed = () => {
    setSharesModalOpen(false);
    navigate('/vault');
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
              <h1 className="text-xl font-semibold text-white tracking-tight">Offline Threshold Recovery</h1>
              <p className="text-[10px] font-mono text-[#8E95A5]">
                ASMUTH-BLOOM CHINESE REMAINDER THEOREM RECONSTRUCTION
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
          Provide any 2 of your 3 Asmuth-Bloom recovery shares to reconstruct the Recovery Key, unwrap your Data Encryption Key, and re-bind your vault under a new Master Passphrase.
        </p>

        <form onSubmit={handleRecover} className="space-y-5">
          {/* Recovery Shares Upload / Paste */}
          <div className="space-y-2 bg-[#08090B] border border-[#212530] p-4 rounded-[6px]">
            <div className="flex items-center justify-between text-xs font-mono text-[#8E95A5]">
              <span className="uppercase text-white">RECOVERY SHARES (JSON ARRAY)</span>
              <label className="flex items-center gap-1.5 text-[#2563EB] hover:text-[#60A5FA] cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>LOAD SHARES FILE</span>
                <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            <textarea
              rows={5}
              value={sharesJsonText}
              onChange={(e) => setSharesJsonText(e.target.value)}
              placeholder={`[\n  { "index": 0, "modulus": "...", "residue": "..." },\n  { "index": 1, "modulus": "...", "residue": "..." }\n]`}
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
                placeholder="Enter new sovereign master passphrase (min 8 chars)..."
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
                <span>SOLVING CRT CONGRUENCE & RE-WRAPPING VAULT...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>EXECUTE THRESHOLD RECOVERY</span>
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

      <RecoverySharesModal
        isOpen={sharesModalOpen}
        onClose={handleSharesConfirmed}
        shares={newRotatedShares}
        title="Vault Restored: Fresh Recovery Shares"
        subtitle="Your old recovery shares have been permanently revoked"
      />
    </div>
  );
};

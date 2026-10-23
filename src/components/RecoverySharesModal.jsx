import React, { useState } from 'react';
import { Shield, KeyRound, Copy, Check, Download, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export const RecoverySharesModal = ({ isOpen, onClose, shares = [], title = "Recovery Shares Generated", subtitle = "Asmuth-Bloom (2-of-3) Threshold Secret Sharing" }) => {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen || !shares || shares.length === 0) return null;

  const sharesJson = JSON.stringify(shares, null, 2);

  const handleCopyAll = () => {
    navigator.clipboard.writeText(sharesJson);
    setCopiedAll(true);
    toast.success('All 3 recovery shares copied to clipboard');
    setTimeout(() => setCopiedAll(false), 1500);
  };

  const handleCopyShare = (share, idx) => {
    navigator.clipboard.writeText(JSON.stringify(share));
    setCopiedIndex(idx);
    toast.success(`Share #${idx + 1} copied`);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([sharesJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lokr-recovery-shares-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Recovery shares downloaded to file');
  };

  const handleProceed = () => {
    if (!confirmed) {
      toast.error('Please confirm that you have saved your recovery shares');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#14171D] border border-[#212530] rounded-[8px] p-6 shadow-2xl space-y-5 text-[#F1F3F7]">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#212530] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#2563EB] flex items-center justify-center text-[#2563EB]">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white tracking-tight">{title}</h2>
              <p className="text-[11px] font-mono text-[#8E95A5]">{subtitle}</p>
            </div>
          </div>
        </div>

        {/* Warning Banner */}
        <div className="p-3.5 bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-[6px] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
          <div className="text-xs text-[#F1F3F7] space-y-1">
            <p className="font-semibold text-[#EF4444]">SAVE THESE SHARES NOW — THEY WILL NOT BE SHOWN AGAIN</p>
            <p className="text-[#8E95A5] leading-relaxed">
              If you forget your Master Passphrase, <strong className="text-white">any 2 of these 3 shares</strong> can reconstruct your Recovery Key via the Chinese Remainder Theorem. Store each share in separate, secure locations. Prior shares are permanently invalid.
            </p>
          </div>
        </div>

        {/* Shares List */}
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {shares.map((share, idx) => (
            <div key={idx} className="p-3 bg-[#08090B] border border-[#212530] rounded-[6px] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#2563EB] font-bold">SHARE #{idx + 1} (Modulus Index: {share.index})</span>
                <button
                  type="button"
                  onClick={() => handleCopyShare(share, idx)}
                  className="flex items-center gap-1 text-[11px] font-mono text-[#8E95A5] hover:text-white transition-colors cursor-pointer"
                >
                  {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedIndex === idx ? 'COPIED' : 'COPY SHARE'}</span>
                </button>
              </div>
              <div className="space-y-1 text-[10px] font-mono text-[#8E95A5] break-all">
                <div><span className="text-slate-400">Modulus (m):</span> {share.modulus}</div>
                <div><span className="text-slate-400">Residue (s):</span> {share.residue}</div>
                {share.hash && (
                  <div><span className="text-slate-400">SHA-256 Tag:</span> <span className="text-[#38BDF8]">{share.hash}</span></div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons: Copy All & Download */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex-1 py-2.5 px-4 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-xs font-mono text-white rounded-[4px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {copiedAll ? <Check className="w-4 h-4 text-[#22C55E]" /> : <Copy className="w-4 h-4 text-[#2563EB]" />}
            <span>{copiedAll ? 'COPIED TO CLIPBOARD' : 'COPY ALL SHARES (JSON)'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 py-2.5 px-4 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-xs font-mono text-white rounded-[4px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#3B82F6]" />
            <span>DOWNLOAD SHARES FILE</span>
          </button>
        </div>

        {/* Confirmation Checkbox & Proceed */}
        <div className="border-t border-[#212530] pt-4 space-y-4">
          <label className="flex items-center gap-2.5 text-xs text-[#8E95A5] cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="rounded border-[#212530] bg-[#08090B] text-[#2563EB] focus:ring-0"
            />
            <span>I have securely saved all 3 recovery shares in an offline, safe location.</span>
          </label>

          <button
            type="button"
            disabled={!confirmed}
            onClick={handleProceed}
            className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 text-white font-medium text-xs rounded-[4px] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Shield className="w-4 h-4" />
            <span>CONFIRM & PROCEED TO VAULT</span>
          </button>
        </div>
      </div>
    </div>
  );
};

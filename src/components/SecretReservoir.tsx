import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check, RefreshCw, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';

interface SecretReservoirProps {
  value: string;
  label?: string;
  isMaskedDefault?: boolean;
  allowRegenerate?: boolean;
  onRegenerate?: () => void;
  showQr?: boolean;
  onShowQr?: () => void;
  multiline?: boolean;
  className?: string;
}

export const SecretReservoir: React.FC<SecretReservoirProps> = ({
  value,
  label,
  isMaskedDefault = true,
  allowRegenerate = false,
  onRegenerate,
  showQr = false,
  onShowQr,
  multiline = false,
  className = '',
}) => {
  const [isMasked, setIsMasked] = useState(isMaskedDefault);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(value);
    setIsCopied(true);
    toast.success('Secret committed to clipboard', {
      style: {
        background: '#11141D',
        color: '#00F0FF',
        border: '1px solid #00F0FF',
        boxShadow: '0 0 16px -2px rgba(0, 240, 255, 0.3)',
        fontFamily: 'JetBrains Mono',
        fontSize: '12px',
        letterSpacing: '0.04em',
      },
    });
    setTimeout(() => setIsCopied(false), 500);
  };

  // Split string into 4-character chunks for unmasked visual grouping
  const formatSecretGroups = (str: string) => {
    if (!str) return '—';
    const chunks: string[] = [];
    for (let i = 0; i < str.length; i += 4) {
      chunks.push(str.slice(i, i + 4));
    }
    return chunks.map((chunk, idx) => (
      <React.Fragment key={idx}>
        <span className="text-[#F8FAFC] font-medium tracking-[0.04em]">{chunk}</span>
        {idx < chunks.length - 1 && <span className="secret-group-pipe">|</span>}
      </React.Fragment>
    ));
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="type-label-caps text-[#849495]">{label}</span>
          <span className="type-mono-sm text-[#38445D]">{value ? `${value.length} chars` : 'empty'}</span>
        </div>
      )}

      <div
        className={`relative flex items-center bg-[#11141D] border border-[#222938] hover:border-[#38445D] focus-within:border-[#00F0FF] rounded-[4px] transition-all duration-150 ${
          isCopied ? 'border-[#00F0FF] shadow-[0_0_12px_rgba(0,240,255,0.3)]' : ''
        }`}
      >
        {/* Secret Value Area */}
        <div className="flex-1 px-3 py-2.5 overflow-x-auto select-all font-mono">
          {multiline ? (
            <pre className="type-mono-sm text-[#F8FAFC] whitespace-pre-wrap break-all leading-relaxed max-h-36 overflow-y-auto">
              {isMasked ? '••••••••••••••••••••••••••••••••••••••••••••••••' : value}
            </pre>
          ) : isMasked ? (
            <span className="type-mono-md text-[#849495] tracking-[0.2em] select-none font-bold">
              ••••••••••••••••••••
            </span>
          ) : (
            <div className="type-mono-md leading-tight whitespace-nowrap overflow-x-auto py-0.5">
              {formatSecretGroups(value)}
            </div>
          )}
        </div>

        {/* Integrated Action Ends (Copy, Reveal, Regenerate, QR) */}
        <div className="flex items-center gap-1 pr-1.5 shrink-0 bg-[#11141D] border-l border-[#222938] pl-1.5 py-1">
          {showQr && onShowQr && (
            <button
              type="button"
              onClick={onShowQr}
              className="p-1.5 text-[#b9cacb] hover:text-[#00F0FF] hover:bg-[#181C28] rounded-[2px] transition-colors"
              title="View Encrypted QR Code"
            >
              <QrCode className="w-4 h-4" />
            </button>
          )}

          {allowRegenerate && onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              className="p-1.5 text-[#b9cacb] hover:text-[#00F0FF] hover:bg-[#181C28] rounded-[2px] transition-colors"
              title="Regenerate High-Entropy Secret"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsMasked(!isMasked)}
            className="p-1.5 text-[#b9cacb] hover:text-[#00F0FF] hover:bg-[#181C28] rounded-[2px] transition-colors"
            title={isMasked ? 'Reveal Secret Payload' : 'Mask Secret Payload'}
          >
            {isMasked ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`p-1.5 rounded-[2px] transition-all duration-150 ${
              isCopied
                ? 'bg-[#00F0FF] text-[#040507] shadow-[0_0_8px_rgba(0,240,255,0.8)]'
                : 'text-[#b9cacb] hover:text-[#00F0FF] hover:bg-[#181C28]'
            }`}
            title="Copy Secret"
          >
            {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

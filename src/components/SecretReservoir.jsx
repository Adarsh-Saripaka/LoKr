import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check, RefreshCw, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import {copySecret} from '../services/clipboard';

export const SecretReservoir = ({ value, label, isMaskedDefault = true, allowRegenerate = false, onRegenerate, showQr = false, onShowQr, multiline = false, className = '', }) => {
    const [isMasked, setIsMasked] = useState(isMaskedDefault);
    const [isCopied, setIsCopied] = useState(false);
    const handleCopy = (e) => {
        e.stopPropagation();
        copySecret(value);
        setIsCopied(true);
        toast.success('Secret committed to clipboard', {
            style: {
                background: '#14171D',
                color: '#22C55E',
                border: '1px solid #22C55E',
                fontFamily: 'JetBrains Mono',
                fontSize: '12px',
                letterSpacing: '0.04em',
            },
        });
        setTimeout(() => setIsCopied(false), 500);
    };
    // Split string into 4-character chunks for unmasked visual grouping
    const formatSecretGroups = (str) => {
        if (!str)
            return '—';
        const chunks = [];
        for (let i = 0; i < str.length; i += 4) {
            chunks.push(str.slice(i, i + 4));
        }
        return chunks.map((chunk, idx) => (<React.Fragment key={idx}>
        <span className="text-white font-medium tracking-[0.04em]">{chunk}</span>
        {idx < chunks.length - 1 && <span className="text-[#8E95A5] mx-1">|</span>}
      </React.Fragment>));
    };
    return (<div className={`space-y-1.5 ${className}`}>
      {label && (<div className="flex items-center justify-between text-xs">
          <span className="text-[10px] uppercase font-mono text-[#8E95A5]">{label}</span>
          <span className="text-[10px] font-mono text-[#8E95A5]">{value ? `${value.length} chars` : 'empty'}</span>
        </div>)}

      <div className={`relative flex items-center bg-[#08090B] border border-[#212530] hover:border-[#2563EB] focus-within:border-[#2563EB] rounded-[4px] transition-all duration-150 ${isCopied ? 'border-[#2563EB] shadow-sm' : ''}`}>
        {/* Secret Value Area */}
        <div className="flex-1 px-3 py-2.5 overflow-x-auto select-all font-mono">
          {multiline ? (<pre className="text-xs font-mono text-white whitespace-pre-wrap break-all leading-relaxed max-h-36 overflow-y-auto">
              {isMasked ? '••••••••••••••••••••••••••••••••••••••••••••••••' : value}
            </pre>) : isMasked ? (<span className="text-sm font-mono text-[#8E95A5] tracking-[0.2em] select-none font-bold">
              ••••••••••••••••••••
            </span>) : (<div className="text-sm font-mono leading-tight whitespace-nowrap overflow-x-auto py-0.5">
              {formatSecretGroups(value)}
            </div>)}
        </div>

        {/* Integrated Action Ends (Copy, Reveal, Regenerate, QR) */}
        <div className="flex items-center gap-1 pr-1.5 shrink-0 bg-[#08090B] border-l border-[#212530] pl-1.5 py-1">
          {showQr && onShowQr && (<button type="button" onClick={onShowQr} className="p-1.5 text-[#8E95A5] hover:text-[#2563EB] hover:bg-[#14171D] rounded-[2px] transition-colors cursor-pointer" title="View Encrypted QR Code">
              <QrCode className="w-4 h-4"/>
            </button>)}

          {allowRegenerate && onRegenerate && (<button type="button" onClick={onRegenerate} className="p-1.5 text-[#8E95A5] hover:text-[#2563EB] hover:bg-[#14171D] rounded-[2px] transition-colors cursor-pointer" title="Regenerate High-Entropy Secret">
              <RefreshCw className="w-4 h-4"/>
            </button>)}

          <button type="button" onClick={() => setIsMasked(!isMasked)} className="p-1.5 text-[#8E95A5] hover:text-[#2563EB] hover:bg-[#14171D] rounded-[2px] transition-colors cursor-pointer" title={isMasked ? 'Reveal Secret Payload' : 'Mask Secret Payload'}>
            {isMasked ? <Eye className="w-4 h-4"/> : <EyeOff className="w-4 h-4"/>}
          </button>

          <button type="button" onClick={handleCopy} className={`p-1.5 rounded-[2px] transition-all duration-150 cursor-pointer ${isCopied
            ? 'bg-[#2563EB] text-white shadow-sm'
            : 'text-[#8E95A5] hover:text-[#2563EB] hover:bg-[#14171D]'}`} title="Copy Secret">
            {isCopied ? <Check className="w-4 h-4"/> : <Copy className="w-4 h-4"/>}
          </button>
        </div>
      </div>
    </div>);
};

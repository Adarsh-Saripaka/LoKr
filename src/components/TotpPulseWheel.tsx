import React, { useState, useEffect } from 'react';
import { Copy, Check, Shield } from 'lucide-react';
import { generateTOTP } from '../services/webCryptoService';
import toast from 'react-hot-toast';

interface TotpPulseWheelProps {
  secretKey?: string;
  size?: 'sm' | 'md' | 'lg';
  showCode?: boolean;
  inline?: boolean;
  className?: string;
}

export const TotpPulseWheel: React.FC<TotpPulseWheelProps> = ({
  secretKey = 'JBSWY3DPEHPK3PXP',
  size = 'md',
  showCode = true,
  inline = false,
  className = '',
}) => {
  const [totpData, setTotpData] = useState(() => generateTOTP(secretKey));
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    // Update every second
    const interval = setInterval(() => {
      setTotpData(generateTOTP(secretKey));
    }, 1000);

    return () => clearInterval(interval);
  }, [secretKey]);

  const { code, secondsRemaining, period } = totpData;
  const isUrgent = secondsRemaining <= 5;
  const strokeColor = isUrgent ? '#F59E0B' : '#00F0FF';
  const progressRatio = secondsRemaining / period;

  // SVG parameters
  const dimensions = size === 'sm' ? 18 : size === 'lg' ? 32 : 24;
  const strokeWidth = size === 'sm' ? 2.5 : size === 'lg' ? 3.5 : 3;
  const radius = (dimensions - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const formattedCode = `${code.slice(0, 3)} ${code.slice(3, 6)}`;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    toast.success('TOTP code copied to clipboard', {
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

  if (inline) {
    return (
      <div
        className={`inline-flex items-center gap-2 px-2 py-1 bg-[#11141D] border border-[#222938] hover:border-[#00F0FF] rounded-[4px] cursor-pointer transition-colors ${className}`}
        onClick={handleCopy}
        title="Click to copy 2FA TOTP code"
      >
        <svg width={dimensions} height={dimensions} className="transform -rotate-90 shrink-0">
          <circle
            cx={dimensions / 2}
            cy={dimensions / 2}
            r={radius}
            stroke="#222938"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={dimensions / 2}
            cy={dimensions / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <span className="type-mono-sm font-semibold tracking-[0.06em] text-[#00F0FF]">
          {formattedCode}
        </span>
        <span className="text-[10px] font-mono text-[#849495]">{secondsRemaining}s</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-between p-3 bg-[#11141D] border border-[#222938] hover:border-[#38445D] rounded-[6px] transition-all group ${
        isCopied ? 'border-[#00F0FF] shadow-[0_0_16px_-2px_rgba(0,240,255,0.3)]' : ''
      } ${className}`}
    >
      <div className="flex items-center gap-3">
        {/* SVG Pulse Wheel */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg width={dimensions} height={dimensions} className="transform -rotate-90">
            <circle
              cx={dimensions / 2}
              cy={dimensions / 2}
              r={radius}
              stroke="#222938"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            <circle
              cx={dimensions / 2}
              cy={dimensions / 2}
              r={radius}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          <span className="absolute text-[10px] font-mono font-semibold text-[#849495]">
            {secondsRemaining}
          </span>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#849495] mb-0.5">
            <Shield className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span className="type-label-caps">TIME-BASED OTP (RFC 6238)</span>
          </div>
          {showCode && (
            <div className="type-mono-lg font-bold tracking-[0.1em] text-[#00F0FF] select-all">
              {formattedCode}
            </div>
          )}
        </div>
      </div>

      {/* Copy Action */}
      <button
        type="button"
        onClick={handleCopy}
        className={`px-3 py-1.5 rounded-[4px] type-label-caps font-semibold flex items-center gap-1.5 transition-all ${
          isCopied
            ? 'bg-[#00F0FF] text-[#040507]'
            : 'bg-[#181C28] text-[#b9cacb] border border-[#222938] hover:border-[#00F0FF] hover:text-[#00F0FF]'
        }`}
      >
        {isCopied ? (
          <>
            <Check className="w-3.5 h-3.5" />
            <span>COPIED</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>COPY TOTP</span>
          </>
        )}
      </button>
    </div>
  );
};

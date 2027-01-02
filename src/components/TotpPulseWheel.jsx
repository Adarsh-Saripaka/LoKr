import React, { useState, useEffect } from 'react';
import { Copy, Check, Shield } from 'lucide-react';
import { generateTOTP } from '../services/webCryptoService';
import toast from 'react-hot-toast';
import {copySecret} from '../services/clipboard';

export const TotpPulseWheel = ({ secretKey, period: initialPeriod = 30, size = 'md', showCode = true, inline = false, className = '', }) => {
    const [totpData, setTotpData] = useState({
        code: '------',
        secondsRemaining: initialPeriod - (Math.floor(Date.now() / 1000) % initialPeriod),
        period: initialPeriod
    });
    const [isCopied, setIsCopied] = useState(false);
    useEffect(() => {
        let isMounted = true;
        const update = async () => {
            const data = await generateTOTP(secretKey, initialPeriod);
            if (isMounted) {
                setTotpData(data);
            }
        };

        update();
        const interval = setInterval(update, 1000);
        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, [secretKey, initialPeriod]);
    const { code, secondsRemaining, period } = totpData;
    const isUrgent = secondsRemaining <= 5;
    const strokeColor = isUrgent ? '#F59E0B' : '#2563EB';
    const progressRatio = secondsRemaining / period;
    // SVG parameters
    const dimensions = size === 'sm' ? 18 : size === 'lg' ? 32 : 24;
    const strokeWidth = size === 'sm' ? 2.5 : size === 'lg' ? 3.5 : 3;
    const radius = (dimensions - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference * (1 - progressRatio);
    const formattedCode = code && code.length === 6 
        ? `${code.slice(0, 3)} ${code.slice(3, 6)}` 
        : code && code.length === 8 
        ? `${code.slice(0, 4)} ${code.slice(4, 8)}` 
        : code;
    const handleCopy = (e) => {
        e.stopPropagation();
        copySecret(code);
        setIsCopied(true);
        toast.success('TOTP code copied to clipboard', {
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
    if (inline) {
        return (<div className={`inline-flex items-center gap-2 px-2 py-1 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] rounded-[4px] cursor-pointer transition-colors ${className}`} onClick={handleCopy} title="Click to copy 2FA TOTP code">
        <svg width={dimensions} height={dimensions} className="transform -rotate-90 shrink-0">
          <circle cx={dimensions / 2} cy={dimensions / 2} r={radius} stroke="#212530" strokeWidth={strokeWidth} fill="transparent"/>
          <circle cx={dimensions / 2} cy={dimensions / 2} r={radius} stroke={strokeColor} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" fill="transparent" className="transition-all duration-1000 ease-linear"/>
        </svg>
        <span className="text-xs font-mono font-semibold tracking-[0.06em] text-[#2563EB]">
          {formattedCode}
        </span>
        <span className="text-[10px] font-mono text-[#8E95A5]">{secondsRemaining}s</span>
      </div>);
    }
    return (<div className={`flex items-center justify-between p-3 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] rounded-[6px] transition-all group ${isCopied ? 'border-[#2563EB] shadow-sm' : ''} ${className}`}>
      <div className="flex items-center gap-3">
        {/* SVG Pulse Wheel */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg width={dimensions} height={dimensions} className="transform -rotate-90">
            <circle cx={dimensions / 2} cy={dimensions / 2} r={radius} stroke="#212530" strokeWidth={strokeWidth} fill="transparent"/>
            <circle cx={dimensions / 2} cy={dimensions / 2} r={radius} stroke={strokeColor} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" fill="transparent" className="transition-all duration-1000 ease-linear"/>
          </svg>
          <span className="absolute text-[10px] font-mono font-semibold text-[#8E95A5]">
            {secondsRemaining}
          </span>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#8E95A5] mb-0.5">
            <Shield className="w-3.5 h-3.5 text-[#2563EB]"/>
            <span className="text-[10px] uppercase font-mono">TIME-BASED OTP (RFC 6238)</span>
          </div>
          {showCode && (<div className="text-lg font-mono font-bold tracking-[0.1em] text-[#2563EB] select-all">
              {formattedCode}
            </div>)}
        </div>
      </div>

      {/* Copy Action */}
      <button type="button" onClick={handleCopy} className={`px-3 py-1.5 rounded-[4px] text-[10px] uppercase font-mono font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${isCopied
            ? 'bg-[#2563EB] text-white'
            : 'bg-[#14171D] text-[#8E95A5] border border-[#212530] hover:border-[#2563EB] hover:text-[#2563EB]'}`}>
        {isCopied ? (<>
            <Check className="w-3.5 h-3.5"/>
            <span>COPIED</span>
          </>) : (<>
            <Copy className="w-3.5 h-3.5"/>
            <span>COPY TOTP</span>
          </>)}
      </button>
    </div>);
};

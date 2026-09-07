import React from 'react';
import { ShieldCheck, ShieldAlert, Zap, Clock } from 'lucide-react';
import { calculateEntropy } from '../services/webCryptoService';

interface EntropyMeterProps {
  password: string;
  showDetails?: boolean;
  compact?: boolean;
  className?: string;
}

export const EntropyMeter: React.FC<EntropyMeterProps> = ({
  password,
  showDetails = true,
  compact = false,
  className = '',
}) => {
  const { bits, score, label, crackTime } = calculateEntropy(password);

  // Determine active segments (0 to 4)
  let activeSegments = 0;
  let segmentColor = 'bg-[#FF3366] shadow-[0_0_8px_rgba(255,51,102,0.5)]';
  let textColor = 'text-[#FF3366]';

  if (bits >= 90) {
    activeSegments = 4;
    segmentColor = 'bg-[#00F0FF] shadow-[0_0_10px_rgba(0,240,255,0.6)]';
    textColor = 'text-[#00F0FF]';
  } else if (bits >= 70) {
    activeSegments = 3;
    segmentColor = 'bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.5)]';
    textColor = 'text-[#10B981]';
  } else if (bits >= 45) {
    activeSegments = 2;
    segmentColor = 'bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.5)]';
    textColor = 'text-[#F59E0B]';
  } else if (bits > 0) {
    activeSegments = 1;
    segmentColor = 'bg-[#FF3366] shadow-[0_0_8px_rgba(255,51,102,0.5)]';
    textColor = 'text-[#FF3366]';
  }

  if (compact) {
    return (
      <div className={`flex items-center gap-1.5 ${className}`}>
        <div className="flex gap-1">
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className={`w-3.5 h-1.5 rounded-[1px] transition-all duration-300 ${
                i < activeSegments ? segmentColor : 'bg-[#181C28] border border-[#222938]'
              }`}
            />
          ))}
        </div>
        <span className={`type-label-caps ${textColor}`}>{label}</span>
      </div>
    );
  }

  return (
    <div className={`p-3 bg-[#11141D] border border-[#222938] rounded-[6px] ${className}`}>
      {/* Header telemetry */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {activeSegments >= 3 ? (
            <ShieldCheck className="w-4 h-4 text-[#00F0FF]" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-[#FF3366]" />
          )}
          <span className="type-label-caps text-[#b9cacb]">ENTROPY TELEMETRY</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`type-mono-sm font-semibold ${textColor}`}>{bits} BITS</span>
          <span className="text-[#38445D]">/</span>
          <span className={`type-label-caps ${textColor}`}>{label}</span>
        </div>
      </div>

      {/* 4-bar segmented horizontal track */}
      <div className="grid grid-cols-4 gap-1.5 mb-2">
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className={`h-2 rounded-[2px] transition-all duration-300 ${
              i < activeSegments ? segmentColor : 'bg-[#090A0F] border border-[#222938]'
            }`}
          />
        ))}
      </div>

      {/* Detailed metrics */}
      {showDetails && (
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#222938] text-[11px]">
          <div className="flex items-center gap-1.5 text-[#849495]">
            <Clock className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span>Crack Resistance:</span>
            <span className="font-mono text-[#e3e1e9] ml-auto">{crackTime}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#849495]">
            <Zap className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Entropy Pool:</span>
            <span className="font-mono text-[#e3e1e9] ml-auto">{score}%</span>
          </div>
        </div>
      )}
    </div>
  );
};

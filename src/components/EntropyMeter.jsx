import React from 'react';
import { ShieldCheck, ShieldAlert, Zap, Clock } from 'lucide-react';
import { calculateEntropy } from '../services/webCryptoService';
export const EntropyMeter = ({ password, showDetails = true, compact = false, className = '', }) => {
    const { bits, score, label, crackTime } = calculateEntropy(password);
    // Determine active segments (0 to 4)
    let activeSegments = 0;
    let segmentColor = 'bg-[#FF3366] shadow-[0_0_8px_rgba(255,51,102,0.5)]';
    let textColor = 'text-[#FF3366]';
    if (bits >= 90) {
        activeSegments = 4;
        segmentColor = 'bg-[#2563EB] shadow-[0_0_10px_rgba(37,99,235,0.4)]';
        textColor = 'text-[#2563EB]';
    }
    else if (bits >= 70) {
        activeSegments = 3;
        segmentColor = 'bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.4)]';
        textColor = 'text-[#22C55E]';
    }
    else if (bits >= 45) {
        activeSegments = 2;
        segmentColor = 'bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.5)]';
        textColor = 'text-[#F59E0B]';
    }
    else if (bits > 0) {
        activeSegments = 1;
        segmentColor = 'bg-[#EF4444] shadow-[0_0_8px_rgba(239,68,68,0.4)]';
        textColor = 'text-[#EF4444]';
    }
    if (compact) {
        return (<div className={`flex items-center gap-1.5 ${className}`}>
        <div className="flex gap-1">
          {[0, 1, 2, 3].map(i => (<div key={i} className={`w-3.5 h-1.5 rounded-[1px] transition-all duration-300 ${i < activeSegments ? segmentColor : 'bg-[#181C28] border border-[#222938]'}`}/>))}
        </div>
        <span className={`type-label-caps ${textColor}`}>{label}</span>
      </div>);
    }
    return (<div className={`p-3 bg-[#08090B] border border-[#212530] rounded-[6px] ${className}`}>
      {/* Header telemetry */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {activeSegments >= 3 ? (<ShieldCheck className="w-4 h-4 text-[#2563EB]"/>) : (<ShieldAlert className="w-4 h-4 text-[#EF4444]"/>)}
          <span className="text-[10px] uppercase font-mono text-[#8E95A5]">ENTROPY TELEMETRY</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-mono font-semibold ${textColor}`}>{bits} BITS</span>
          <span className="text-[#212530]">/</span>
          <span className={`text-[10px] font-mono uppercase ${textColor}`}>{label}</span>
        </div>
      </div>

      {/* 4-bar segmented horizontal track */}
      <div className="grid grid-cols-4 gap-1.5 mb-2">
        {[0, 1, 2, 3].map(i => (<div key={i} className={`h-2 rounded-[2px] transition-all duration-300 ${i < activeSegments ? segmentColor : 'bg-[#14171D] border border-[#212530]'}`}/>))}
      </div>

      {/* Detailed metrics */}
      {showDetails && (<div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#212530] text-[11px]">
          <div className="flex items-center gap-1.5 text-[#8E95A5]">
            <Clock className="w-3.5 h-3.5 text-[#2563EB]"/>
            <span>Crack Resistance:</span>
            <span className="font-mono text-[#F1F3F7] ml-auto">{crackTime}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#8E95A5]">
            <Zap className="w-3.5 h-3.5 text-[#22C55E]"/>
            <span>Entropy Pool:</span>
            <span className="font-mono text-[#F1F3F7] ml-auto">{score}%</span>
          </div>
        </div>)}
    </div>);
};

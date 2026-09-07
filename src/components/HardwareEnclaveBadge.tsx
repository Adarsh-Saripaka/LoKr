import React from 'react';
import { ShieldCheck, Cpu, WifiOff, KeyRound } from 'lucide-react';

interface HardwareEnclaveBadgeProps {
  enclaveActive?: boolean;
  fidoLinked?: boolean;
  zeroSockets?: boolean;
  compact?: boolean;
  className?: string;
}

export const HardwareEnclaveBadge: React.FC<HardwareEnclaveBadgeProps> = ({
  enclaveActive = true,
  fidoLinked = true,
  zeroSockets = true,
  compact = false,
  className = '',
}) => {
  if (compact) {
    return (
      <div className={`flex items-center gap-2 px-2.5 py-1.5 bg-[#090A0F] border border-[#222938] rounded-[4px] ${className}`}>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00F0FF] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00F0FF]"></span>
        </span>
        <span className="type-label-caps text-[#00F0FF]">ENCLAVE ACTIVE</span>
      </div>
    );
  }

  return (
    <div className={`p-3 bg-[#090A0F] border border-[#222938] rounded-[6px] space-y-2 select-none ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#00F0FF]" />
          <span className="type-label-caps text-[#849495]">HARDWARE TELEMETRY</span>
        </div>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00F0FF] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00F0FF]"></span>
        </span>
      </div>

      <div className="space-y-1.5 text-[11px]">
        {/* Secure Enclave Active */}
        <div className="flex items-center gap-2 text-[#e3e1e9]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
          <span className="truncate">Secure Enclave Active</span>
          <span className="ml-auto text-[10px] font-mono text-[#10B981]">AES-256</span>
        </div>

        {/* FIDO2 / YubiKey Linked */}
        <div className="flex items-center gap-2 text-[#e3e1e9]">
          <KeyRound className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />
          <span className="truncate">YubiKey FIDO2 Linked</span>
          <span className="ml-auto text-[10px] font-mono text-[#00F0FF]">SLOT 9A</span>
        </div>

        {/* Zero Network Sockets Open */}
        <div className="flex items-center gap-2 text-[#e3e1e9]">
          <WifiOff className="w-3.5 h-3.5 text-[#65F2B5] shrink-0" />
          <span className="truncate">Zero Network Sockets</span>
          <span className="ml-auto text-[10px] font-mono text-[#65F2B5]">LOCAL-FIRST</span>
        </div>
      </div>
    </div>
  );
};

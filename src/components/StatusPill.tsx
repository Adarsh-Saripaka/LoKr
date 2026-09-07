import React from 'react';
import { LucideIcon } from 'lucide-react';

export type StatusPillVariant =
  | 'pristine'
  | 'military'
  | 'vulnerable'
  | 'enclave'
  | 'warning'
  | 'cobalt'
  | 'neutral';

interface StatusPillProps {
  variant?: StatusPillVariant;
  label?: string;
  icon?: LucideIcon;
  pulse?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({
  variant = 'enclave',
  label,
  icon: Icon,
  pulse = false,
  children,
  className = '',
}) => {
  const variantStyles: Record<StatusPillVariant, string> = {
    pristine: 'bg-[rgba(16,185,129,0.12)] text-[#10B981] border border-[rgba(16,185,129,0.3)] shadow-[0_0_12px_-2px_rgba(16,185,129,0.25)]',
    military: 'bg-[rgba(16,185,129,0.12)] text-[#10B981] border border-[rgba(16,185,129,0.3)] shadow-[0_0_12px_-2px_rgba(16,185,129,0.25)]',
    vulnerable: 'bg-[rgba(255,51,102,0.12)] text-[#FF3366] border border-[rgba(255,51,102,0.3)] shadow-[0_0_12px_-2px_rgba(255,51,102,0.25)]',
    enclave: 'bg-[rgba(0,240,255,0.08)] text-[#00F0FF] border border-[rgba(0,240,255,0.3)] shadow-[0_0_12px_-2px_rgba(0,240,255,0.2)]',
    warning: 'bg-[rgba(245,158,11,0.12)] text-[#F59E0B] border border-[rgba(245,158,11,0.3)] shadow-[0_0_12px_-2px_rgba(245,158,11,0.2)]',
    cobalt: 'bg-[rgba(0,114,255,0.12)] text-[#548DFF] border border-[rgba(0,114,255,0.3)]',
    neutral: 'bg-[#181C28] text-[#b9cacb] border border-[#222938]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full type-label-caps tracking-[0.08em] whitespace-nowrap select-none ${variantStyles[variant]} ${className}`}
    >
      {pulse && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-cyan shrink-0" />
      )}
      {Icon && <Icon className="w-3 h-3 shrink-0" />}
      <span>{label || children}</span>
    </span>
  );
};

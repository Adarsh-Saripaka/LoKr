import React from 'react';
import { WifiOff, ShieldCheck, Database } from 'lucide-react';

interface StatusBarProps {
  count: number;
  totalCount?: number;
  className?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  count,
  totalCount,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 py-3 px-4 rounded-2xl bg-white/[0.02] border border-white/5 select-none gap-3 ${className}`}
    >
      <div className="flex items-center gap-2 font-medium">
        <span className="font-bold text-white text-sm">
          {count} {count === 1 ? 'Credential' : 'Credentials'}
        </span>
        {totalCount !== undefined && totalCount !== count && (
          <span className="text-slate-400 font-normal">
            (filtered from {totalCount} total)
          </span>
        )}
      </div>

      <div className="flex items-center gap-5 font-semibold">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <Database className="w-4 h-4" />
          <span>Local Storage</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-300">
          <WifiOff className="w-4 h-4 text-emerald-400" />
          <span>Offline Ready</span>
        </div>
        <div className="flex items-center gap-1.5 text-blue-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Encrypted Vault</span>
        </div>
      </div>
    </div>
  );
};

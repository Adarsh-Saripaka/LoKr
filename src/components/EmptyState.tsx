import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-10 sm:p-14 rounded-3xl border border-dashed border-white/10 bg-white/[0.02] backdrop-blur-md max-w-xl mx-auto ${className}`}
    >
      <div className="w-18 h-18 rounded-3xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-blue-400 mb-6 shadow-xl">
        {icon || <ShieldAlert className="w-9 h-9" />}
      </div>
      <h2 className="text-xl sm:text-2xl font-black text-white mb-2 tracking-tight">
        {title}
      </h2>
      <p className="text-sm text-slate-400 max-w-md mb-8 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction} className="font-bold px-8 shadow-xl shadow-blue-500/25">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

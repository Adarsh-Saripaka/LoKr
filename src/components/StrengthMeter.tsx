import React from 'react';
import type { PasswordStrength } from '../types';

interface StrengthMeterProps {
  score: number; // 0 - 4
  label?: PasswordStrength;
  className?: string;
}

export const StrengthMeter: React.FC<StrengthMeterProps> = ({
  score,
  label = 'weak',
  className = '',
}) => {
  const getSegmentColor = (segmentIndex: number) => {
    if (segmentIndex > score) return 'bg-[var(--color-bg-elevated)]';
    if (score <= 1) return 'bg-red-500';
    if (score === 2) return 'bg-amber-500';
    if (score === 3) return 'bg-blue-500';
    return 'bg-emerald-500';
  };

  const labelColors = {
    weak: 'text-red-400',
    fair: 'text-amber-400',
    good: 'text-blue-400',
    strong: 'text-emerald-400',
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex justify-between items-center text-xs">
        <span className="text-[var(--color-text-secondary)] font-medium">Password strength</span>
        <span className={`font-semibold capitalize ${labelColors[label] || 'text-[var(--color-text-muted)]'}`}>
          {label}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
        {[1, 2, 3, 4].map((index) => (
          <div
            key={index}
            className={`h-full rounded-full transition-colors duration-300 ${getSegmentColor(index)}`}
          />
        ))}
      </div>
    </div>
  );
};

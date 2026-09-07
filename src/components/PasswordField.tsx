import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check, RefreshCw } from 'lucide-react';
import { useClipboard } from '../hooks/useClipboard';

interface PasswordFieldProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  placeholder?: string;
  showCopy?: boolean;
  showGenerate?: boolean;
  onGenerate?: () => void;
  label?: string;
  error?: string;
  className?: string;
  autoFocus?: boolean;
}

export const PasswordField: React.FC<PasswordFieldProps> = ({
  value,
  onChange,
  readOnly = false,
  placeholder = '••••••••••••••••',
  showCopy = false,
  showGenerate = false,
  onGenerate,
  label,
  error,
  className = '',
  autoFocus = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const { copy, isCopied } = useClipboard();

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-xs font-bold text-slate-300 tracking-wider uppercase">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          type={isVisible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          readOnly={readOnly}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={`w-full bg-white/[0.04] hover:bg-white/[0.06] border ${
            error ? 'border-red-500' : 'border-white/10'
          } focus:border-blue-500 rounded-xl px-4 py-3 text-sm text-white font-mono font-medium placeholder:font-sans placeholder:text-slate-400 transition-all pr-28 select-all shadow-inner`}
        />
        <div className="absolute right-1.5 flex items-center gap-1">
          {showGenerate && (
            <button
              type="button"
              onClick={onGenerate}
              title="Generate new password"
              className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-blue-400 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsVisible(!isVisible)}
            title={isVisible ? 'Hide password' : 'Show password'}
            className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
          >
            {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          {showCopy && (
            <button
              type="button"
              onClick={() => copy(value, label || 'Password')}
              title="Copy password"
              className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-blue-400 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>
      {error && <p className="text-xs text-red-400 font-semibold">{error}</p>}
    </div>
  );
};

import React from 'react';
import type { ButtonVariant } from '../types';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant | 'ghost' | 'icon' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-xl tracking-tight';

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-2 min-h-[38px] gap-2',
    md: 'text-sm px-5 py-2.5 min-h-[44px] gap-2.5 shadow-sm',
    lg: 'text-base px-7 py-3.5 min-h-[52px] gap-3 shadow-md',
  };

  const variantStyles = {
    primary:
      'bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:via-blue-600 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 border border-blue-400/30 active:scale-[0.98]',
    secondary:
      'bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/10 hover:border-white/20 backdrop-blur-md active:scale-[0.98]',
    outline:
      'bg-transparent hover:bg-white/5 text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 active:scale-[0.98]',
    ghost:
      'bg-transparent hover:bg-white/5 text-slate-400 hover:text-white active:scale-[0.98]',
    danger:
      'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-lg shadow-red-500/25 hover:shadow-red-500/40 border border-red-400/30 active:scale-[0.98]',
    icon:
      'min-w-[42px] min-h-[42px] w-[42px] h-[42px] p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 hover:border-white/20 flex items-center justify-center transition-all cursor-pointer active:scale-[0.96]',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${
        variant === 'icon' ? variantStyles.icon : `${sizeStyles[size]} ${variantStyles[variant]}`
      } ${className}`}
      {...props}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
};

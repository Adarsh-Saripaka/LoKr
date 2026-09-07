import React, { useState } from 'react';
import { LucideIcon } from 'lucide-react';
import toast from 'react-hot-toast';

export type CyberButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost' | 'icon-trigger';
export type CyberButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: CyberButtonVariant;
  size?: CyberButtonSize;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
  copyValue?: string;
  copySuccessLabel?: string;
  children?: React.ReactNode;
}

export const CyberButton: React.FC<CyberButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  isLoading = false,
  copyValue,
  copySuccessLabel = 'Secret committed to clipboard',
  children,
  className = '',
  onClick,
  ...props
}) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (copyValue !== undefined) {
      e.stopPropagation();
      navigator.clipboard.writeText(copyValue);
      setIsCopied(true);
      toast.success(copySuccessLabel, {
        style: {
          background: '#11141D',
          color: '#00F0FF',
          border: '1px solid #00F0FF',
          boxShadow: '0 0 16px -2px rgba(0, 240, 255, 0.3)',
          fontFamily: 'JetBrains Mono',
          fontSize: '12px',
          letterSpacing: '0.04em',
        },
      });
      setTimeout(() => setIsCopied(false), 500);
    }
    if (onClick) {
      onClick(e);
    }
  };

  // Base styles
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-150 select-none cursor-pointer focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed';

  // Variant styles
  const variantStyles = {
    primary:
      'bg-[#00F0FF] text-[#040507] font-semibold border-none rounded-[4px] hover:bg-[#7DF4FF] active:scale-[0.98] shadow-[0_0_16px_-2px_rgba(0,240,255,0.35)] hover:shadow-[0_0_24px_0px_rgba(0,240,255,0.55)]',
    secondary:
      'bg-[#181C28] text-[#F8FAFC] border border-[#38445D] rounded-[4px] hover:border-[#00F0FF] hover:bg-[#222938] hover:text-[#00F0FF] active:scale-[0.98]',
    destructive:
      'bg-[rgba(255,51,102,0.1)] text-[#FF3366] border border-[#FF3366] rounded-[4px] hover:bg-[rgba(255,51,102,0.2)] hover:shadow-[0_0_16px_-2px_rgba(255,51,102,0.3)] active:scale-[0.98]',
    ghost:
      'bg-transparent text-[#e3e1e9] border border-transparent rounded-[4px] hover:bg-[#181C28] hover:border-[#222938] hover:text-[#00F0FF] active:scale-[0.98]',
    'icon-trigger':
      'w-[36px] h-[36px] min-w-[36px] min-h-[36px] bg-[#11141D] text-[#b9cacb] border border-[#222938] rounded-[4px] hover:border-[#00F0FF] hover:text-[#00F0FF] hover:bg-[#181C28] active:scale-[0.94]',
  };

  // Size styles
  const sizeStyles = {
    sm: 'text-[12px] px-2.5 py-1 gap-1.5 h-[28px]',
    md: 'text-[13px] px-3.5 py-2 gap-2 h-[36px]',
    lg: 'text-[14px] px-5 py-2.5 gap-2.5 h-[42px]',
    icon: 'p-0 w-[36px] h-[36px]',
  };

  const finalSize = variant === 'icon-trigger' ? sizeStyles.icon : sizeStyles[size];

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${finalSize} ${isCopied ? 'flash-copied border-[#00F0FF] text-[#00F0FF]' : ''} ${className}`}
      onClick={handleClick}
      disabled={props.disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
          {children}
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
        </>
      )}
    </button>
  );
};

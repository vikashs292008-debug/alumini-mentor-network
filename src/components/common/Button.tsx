import React from 'react';
import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'link';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClasses =
      'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#C7FF4A]/40 disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer tracking-[-0.01em]';

    const variants = {
      primary:
        'bg-[#C7FF4A] text-[#09090B] hover:bg-[#d2ff6e] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_2px_10px_rgba(199,255,74,0.16)] active:scale-[0.98]',
      secondary:
        'bg-[#18181C] text-[#FAFAFA] border border-white/[0.1] hover:bg-[#222228] hover:border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]',
      outline:
        'border border-white/[0.1] bg-[#111114] text-[#E4E4E7] hover:bg-[#18181C] hover:border-white/[0.2] hover:text-white',
      danger:
        'bg-rose-500/12 text-rose-400 border border-rose-500/25 hover:bg-rose-500/20 hover:text-rose-300',
      ghost:
        'text-[#A1A1AA] hover:bg-white/[0.06] hover:text-white',
      link:
        'text-[#C7FF4A] hover:text-[#d2ff6e] underline-offset-4 hover:underline p-0 h-auto',
    };

    const sizes = {
      sm: 'text-xs px-3 py-1.5 h-8 gap-1.5',
      md: 'text-sm px-4 py-2 h-10 gap-2',
      lg: 'text-base px-5 py-2.5 h-12 gap-2.5',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={twMerge(clsx(baseClasses, variants[variant], sizes[size], className))}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-current" />}
        {!isLoading && leftIcon}
        {children}
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';

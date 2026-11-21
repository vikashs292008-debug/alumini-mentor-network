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
      'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#C7FF4A]/40 disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer';

    const variants = {
      primary:
        'bg-[#C7FF4A] text-[#050505] hover:bg-[#b8f53a] shadow-[0_0_20px_rgba(199,255,74,0.18)] active:scale-[0.98]',
      secondary:
        'bg-[#1C1C1C] text-[#F5F5F5] border border-[#262626] hover:bg-[#262626] hover:border-[#C7FF4A]/40 hover:text-white',
      outline:
        'border border-[#262626] bg-[#141414] text-[#F5F5F5] hover:bg-[#1C1C1C] hover:border-[#C7FF4A]/50 hover:text-[#C7FF4A]',
      danger:
        'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 hover:text-red-300',
      ghost:
        'text-[#A1A1AA] hover:bg-[#141414] hover:text-white',
      link:
        'text-[#C7FF4A] hover:text-[#b8f53a] underline-offset-4 hover:underline p-0 h-auto',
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

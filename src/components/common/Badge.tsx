import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}) => {
  const base = 'inline-flex items-center font-mono font-medium rounded-md tracking-tight';

  const variants = {
    default: 'bg-[#C7FF4A]/12 text-[#C7FF4A] border border-[#C7FF4A]/25',
    success: 'bg-emerald-500/12 text-emerald-400 border border-emerald-500/25',
    warning: 'bg-amber-500/12 text-amber-400 border border-amber-500/25',
    danger: 'bg-rose-500/12 text-rose-400 border border-rose-500/25',
    info: 'bg-sky-500/12 text-sky-300 border border-sky-500/25',
    purple: 'bg-indigo-500/12 text-indigo-300 border border-indigo-500/25',
    neutral: 'bg-white/[0.05] text-[#A1A1AA] border border-white/[0.08]',
  };

  const sizes = {
    sm: 'text-[10px] px-2.5 py-0.5 gap-1',
    md: 'text-xs px-3 py-1 gap-1.5',
  };

  return (
    <span className={twMerge(clsx(base, variants[variant], sizes[size], className))} {...props}>
      {children}
    </span>
  );
};

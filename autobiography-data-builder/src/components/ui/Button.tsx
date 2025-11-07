'use client';

import { ButtonHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

type ButtonVariant = 'primary' | 'outline' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center rounded-md px-4 py-2 font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50';

    const variantStyles: Record<ButtonVariant, string> = {
      primary: 'bg-blue-500 hover:bg-blue-400 text-white focus-visible:outline-blue-300',
      outline:
        'border border-slate-700 bg-transparent text-slate-100 hover:bg-slate-800/60 focus-visible:outline-blue-300',
      ghost: 'text-slate-300 hover:bg-slate-800/60 focus-visible:outline-blue-300',
    };

    return (
      <button
        ref={ref}
        className={clsx(baseStyles, variantStyles[variant], className)}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';

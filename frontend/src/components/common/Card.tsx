import React, { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'default' | 'flat' | 'bordered' | 'accent' | 'subtle';
  hoverEffect?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  hoverEffect = false,
  padding = 'md',
  className = '',
  ...props
}) => {
  const baseStyles = 'rounded-2xl transition-all duration-200';

  const paddingStyles = {
    none: 'p-0',
    sm: 'p-4 sm:p-5',
    md: 'p-6 sm:p-7',
    lg: 'p-8 sm:p-10',
  };

  const variantStyles = {
    default: 'bg-white border border-gray-100 shadow-sm shadow-brand-deep/5',
    flat: 'bg-gray-50/80 border border-gray-100',
    bordered: 'bg-white border-2 border-brand-soft shadow-none',
    accent: 'bg-gradient-to-br from-brand-soft/60 to-white border border-brand-pale',
    subtle: 'bg-white/80 backdrop-blur-sm border border-emerald-100/80',
  };

  const hoverClass = hoverEffect
    ? 'hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-deep/10 hover:border-brand-pale cursor-pointer'
    : '';

  return (
    <div
      className={`${baseStyles} ${variantStyles[variant]} ${paddingStyles[padding]} ${hoverClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
};


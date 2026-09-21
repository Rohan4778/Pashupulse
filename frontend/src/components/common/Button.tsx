import React, { ButtonHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'white' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  to?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  to,
  icon,
  iconPosition = 'right',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98] select-none touch-manipulation disabled:opacity-50 disabled:pointer-events-none';

  const sizeStyles = {
    sm: 'px-3.5 py-2 text-sm min-h-[38px] gap-1.5',
    md: 'px-5 py-2.5 text-sm md:text-base min-h-[44px] gap-2',
    lg: 'px-7 py-3.5 text-base md:text-lg min-h-[50px] font-semibold gap-2.5 shadow-sm',
  };

  const variantStyles = {
    primary:
      'bg-brand-deep text-white hover:bg-brand-medium focus:ring-brand-light shadow-md shadow-brand-deep/20 hover:shadow-lg hover:shadow-brand-deep/25',
    secondary:
      'bg-brand-soft text-brand-deep hover:bg-brand-pale focus:ring-brand-teal font-semibold',
    outline:
      'border-2 border-brand-medium/30 text-brand-deep hover:bg-brand-soft/50 hover:border-brand-medium focus:ring-brand-teal',
    white:
      'bg-white text-brand-deep hover:bg-brand-soft focus:ring-brand-light shadow-md shadow-black/10 font-semibold',
    ghost:
      'text-brand-deep hover:bg-brand-soft/60 focus:ring-brand-teal',
  };

  const widthStyle = fullWidth ? 'w-full' : '';
  const combinedClasses = `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${widthStyle} ${className}`.trim();

  const content = (
    <>
      {icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={combinedClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button className={combinedClasses} disabled={disabled} {...props}>
      {content}
    </button>
  );
};


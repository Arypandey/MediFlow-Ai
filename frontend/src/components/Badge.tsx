import React from 'react';

type Variant = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'outline';
type Size = 'sm' | 'md';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  default: 'bg-border text-secondaryText',
  primary: 'bg-blue-100 text-blue-700',
  secondary: 'bg-navy/10 text-navy',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
  error: 'bg-red-100 text-red-700',
  outline: 'border border-border text-secondaryText bg-transparent',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-2 py-1 text-xs rounded-md',
  md: 'px-2.5 py-1.5 text-sm rounded-md',
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', children, ...props }, ref) => (
    <span ref={ref} className={`inline-flex items-center ${variantClasses[variant]} ${sizeClasses[size]} ${className}`} {...props}>
      {children}
    </span>
  )
);

Badge.displayName = 'Badge';

import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circle' | 'block' | 'avatar';
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ variant = 'text', className, ...props }) => {
  const base = 'animate-pulse bg-border rounded';
  const variants: Record<string, string> = {
    text: 'h-4 w-full animate-pulse',
    circle: 'h-8 w-8 rounded-full animate-pulse',
    block: 'h-16 w-full animate-pulse',
    avatar: 'h-10 w-10 rounded-full animate-pulse',
  };
  return (
    <div data-testid="skeleton" className={`${base} ${variants[variant]} ${className}`} {...props} />
  );
};

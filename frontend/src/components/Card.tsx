import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'sm' | 'md' | 'lg';
  hover?: boolean;
  bordered?: boolean;
}

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {}
interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'md', hover = false, bordered = true, children, ...props }, ref) => {
    const padding = { sm: 'p-4', md: 'p-6', lg: 'p-8' }[variant];
    return (
      <div
        ref={ref}
        className={`card ${bordered ? 'border border-border' : 'border-transparent'} ${padding} ${hover ? 'hover:shadow-md transition-shadow duration-200' : ''} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader: React.FC<CardHeaderProps> = ({ className, children, ...props }) => (
  <div className={`mb-6 ${className}`} {...props}>
    {children}
  </div>
);

CardHeader.displayName = 'CardHeader';

export const CardBody: React.FC<CardBodyProps> = ({ className, children, ...props }) => (
  <div className={className} {...props}>
    {children}
  </div>
);

CardBody.displayName = 'CardBody';

export const CardFooter: React.FC<CardFooterProps> = ({ className, children, ...props }) => (
  <div className={`mt-6 flex items-center justify-between gap-3 ${className}`} {...props}>
    {children}
  </div>
);

CardFooter.displayName = 'CardFooter';

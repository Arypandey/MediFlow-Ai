import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skeleton } from '@/components/Skeleton';

describe('Skeleton', () => {
  it('renders text variant by default', () => {
    render(<Skeleton />);
    expect(screen.getByTestId('skeleton')).toHaveClass('h-4');
    expect(screen.getByTestId('skeleton')).toHaveClass('animate-pulse');
  });

  it('renders circle variant', () => {
    render(<Skeleton variant="circle" />);
    expect(screen.getByTestId('skeleton')).toHaveClass('rounded-full');
    expect(screen.getByTestId('skeleton')).toHaveClass('h-8');
    expect(screen.getByTestId('skeleton')).toHaveClass('w-8');
  });

  it('renders block variant', () => {
    render(<Skeleton variant="block" />);
    expect(screen.getByTestId('skeleton')).toHaveClass('h-16');
    expect(screen.getByTestId('skeleton')).toHaveClass('w-full');
  });

  it('renders avatar variant', () => {
    render(<Skeleton variant="avatar" />);
    expect(screen.getByTestId('skeleton')).toHaveClass('rounded-full');
    expect(screen.getByTestId('skeleton')).toHaveClass('h-10');
    expect(screen.getByTestId('skeleton')).toHaveClass('w-10');
  });

  it('applies additional className', () => {
    render(<Skeleton className="mt-4" />);
    expect(screen.getByTestId('skeleton')).toHaveClass('mt-4');
  });
});

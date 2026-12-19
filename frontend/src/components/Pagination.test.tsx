import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Pagination } from '@/components/Pagination';

describe('Pagination', () => {
  it('returns null when totalPages is 1 or less', () => {
    const { container } = render(<Pagination page={1} totalPages={1} total={10} onPageChange={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders pagination controls when totalPages > 1', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} totalPages={5} total={50} onPageChange={onPageChange} />);
    expect(screen.getByText(/Showing.*results/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
  });

  it('disables Previous button on first page', () => {
    render(<Pagination page={1} totalPages={5} total={50} onPageChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
  });

  it('disables Next button on last page', () => {
    render(<Pagination page={5} totalPages={5} total={50} onPageChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('calls onPageChange when clicking a page number', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} totalPages={5} total={50} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('calls onPageChange when clicking Previous', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={3} totalPages={5} total={50} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('calls onPageChange when clicking Next', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={3} totalPages={5} total={50} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it('shows dots when there are hidden pages', () => {
    render(<Pagination page={1} totalPages={10} total={100} onPageChange={vi.fn()} />);
    expect(screen.getByText('...')).toBeInTheDocument();
  });
});

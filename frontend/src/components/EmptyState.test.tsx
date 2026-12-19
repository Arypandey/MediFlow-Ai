import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from '@/components/EmptyState';

describe('EmptyState', () => {
  it('renders title', () => {
    render(<EmptyState title="No data" />);
    expect(screen.getByText('No data')).toBeInTheDocument();
  });

  it('renders message when provided', () => {
    render(<EmptyState title="No data" message="There are no records" />);
    expect(screen.getByText('There are no records')).toBeInTheDocument();
  });

  it('renders default icon', () => {
    render(<EmptyState title="No data" />);
    expect(screen.getByTestId('empty-state-icon')).toBeInTheDocument();
  });

  it('renders users variant icon', () => {
    render(<EmptyState title="Users" variant="users" />);
    expect(screen.getByText('Users')).toBeInTheDocument();
  });

  it('renders calendar variant icon', () => {
    render(<EmptyState title="Appointments" variant="calendar" />);
    expect(screen.getByText('Appointments')).toBeInTheDocument();
  });

  it('renders file variant icon', () => {
    render(<EmptyState title="Files" variant="file" />);
    expect(screen.getByText('Files')).toBeInTheDocument();
  });

  it('renders billing variant icon', () => {
    render(<EmptyState title="Payments" variant="billing" />);
    expect(screen.getByText('Payments')).toBeInTheDocument();
  });

  it('renders alert variant icon', () => {
    render(<EmptyState title="Alert" variant="alert" />);
    expect(screen.getByText('Alert')).toBeInTheDocument();
  });

  it('renders custom icon when provided', () => {
    render(<EmptyState title="Custom" icon={<span data-testid="custom-empty-icon" />} />);
    expect(screen.getByTestId('custom-empty-icon')).toBeInTheDocument();
  });

  it('renders action when provided', () => {
    render(<EmptyState title="Empty" action={<button data-testid="empty-action">Add</button>} />);
    expect(screen.getByTestId('empty-action')).toBeInTheDocument();
  });
});

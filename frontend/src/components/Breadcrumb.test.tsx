import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Breadcrumb } from '@/components/Breadcrumb';

describe('Breadcrumb', () => {
  it('renders breadcrumb items', () => {
    render(
      <Breadcrumb items={[{ label: 'Home' }, { label: 'Patients' }]} />
    );
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Patients')).toBeInTheDocument();
  });

  it('renders chevron separators between items', () => {
    render(
      <Breadcrumb items={[{ label: 'Home' }, { label: 'Patients' }, { label: 'Profile' }]} />
    );
    const chevrons = screen.getAllByTestId('breadcrumb-chevron');
    expect(chevrons).toHaveLength(2);
  });

  it('renders link for items with href', () => {
    render(
      <Breadcrumb items={[{ label: 'Home', href: '/' }]} />
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('renders span for items without href', () => {
    render(
      <Breadcrumb items={[{ label: 'Patients' }]} />
    );
    expect(screen.getByText('Patients')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Patients' })).not.toBeInTheDocument();
  });

  it('handles single item without chevron', () => {
    render(
      <Breadcrumb items={[{ label: 'Home' }]} />
    );
    expect(screen.queryByTestId('breadcrumb-chevron')).not.toBeInTheDocument();
  });

  it('renders empty breadcrumb when no items', () => {
    render(<Breadcrumb items={[]} />);
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });
});

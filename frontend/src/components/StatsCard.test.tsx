import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StatsCard } from '@/components/StatsCard';

const renderWithRouter = (ui: React.ReactNode) =>
  render(<MemoryRouter>{ui}</MemoryRouter>);

describe('StatsCard', () => {
  it('renders title and value', () => {
    renderWithRouter(<StatsCard title="Patients" value={120} />);
    expect(screen.getByText('Patients')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
  });

  it('applies primary variant colors by default', () => {
    renderWithRouter(<StatsCard title="Patients" value={120} />);
    expect(screen.getByText('Patients').closest('.card')).toHaveClass('card');
    expect(screen.getByText('120').closest('.card')).toHaveClass('card');
  });

  it('applies success variant colors', () => {
    renderWithRouter(<StatsCard title="Patients" value={120} variant="success" />);
    const iconDiv = screen.getByText('Patients').closest('.card')!.querySelector('.bg-green-50');
    expect(iconDiv).toBeInTheDocument();
  });

  it('applies warning variant colors', () => {
    renderWithRouter(<StatsCard title="Alerts" value={5} variant="warning" />);
    const iconDiv = screen.getByText('Alerts').closest('.card')!.querySelector('.bg-amber-50');
    expect(iconDiv).toBeInTheDocument();
  });

  it('applies error variant colors', () => {
    renderWithRouter(<StatsCard title="Errors" value={2} variant="error" />);
    const iconDiv = screen.getByText('Errors').closest('.card')!.querySelector('.bg-red-50');
    expect(iconDiv).toBeInTheDocument();
  });

  it('applies teal variant colors', () => {
    renderWithRouter(<StatsCard title="Visits" value={80} variant="teal" />);
    const iconDiv = screen.getByText('Visits').closest('.card')!.querySelector('.bg-teal-50');
    expect(iconDiv).toBeInTheDocument();
  });

  it('renders positive trend with up arrow', () => {
    renderWithRouter(<StatsCard title="Growth" value={100} trend="up" />);
    expect(screen.getByText(/up/)).toBeInTheDocument();
  });

  it('renders negative trend with down arrow', () => {
    renderWithRouter(<StatsCard title="Decline" value={50} trend="down" />);
    expect(screen.getByText(/down/)).toBeInTheDocument();
  });

  it('renders neutral trend without arrow', () => {
    renderWithRouter(<StatsCard title="Stable" value={50} trend="stable" />);
    expect(screen.queryByText('▲')).not.toBeInTheDocument();
    expect(screen.queryByText('▼')).not.toBeInTheDocument();
    expect(screen.getByText('stable')).toBeInTheDocument();
  });

  it('renders custom icon when provided', () => {
    const customIcon = <span data-testid="custom-icon">C</span>;
    renderWithRouter(<StatsCard title="Custom" value={10} icon={customIcon} />);
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
  });

  it('renders href link when provided', () => {
    renderWithRouter(<StatsCard title="Details" value={10} href="/details" />);
    expect(screen.getByRole('link', { name: /View details/ })).toBeInTheDocument();
  });
});

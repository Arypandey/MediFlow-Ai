import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Select } from '@/components/Select';

describe('Select', () => {
  const options = [
    { label: 'Option 1', value: '1' },
    { label: 'Option 2', value: '2' },
    { label: 'Option 3', value: '3' },
  ];

  it('renders select field with options', () => {
    render(<Select label="Choose" id="choose-select" options={options} />);
    expect(screen.getByLabelText('Choose')).toBeInTheDocument();
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
    expect(screen.getByText('Option 3')).toBeInTheDocument();
  });

  it('renders a disabled placeholder when provided', () => {
    render(<Select label="Choose" id="choose-select" placeholder="Select an option" options={options} />);
    expect(screen.getByRole('option', { name: 'Select an option' })).toBeDisabled();
  });

  it('renders label when provided', () => {
    render(<Select label="Department" id="department-select" options={options} />);
    expect(screen.getByText('Department')).toBeInTheDocument();
  });

  it('shows error state with red border and error text', () => {
    render(<Select label="Department" id="department-select" options={options} error="Required" />);
    const select = screen.getByLabelText('Department');
    expect(select).toHaveClass('border-red-500');
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('renders left icon when provided', () => {
    render(<Select label="Department" id="department-select" options={options} leftIcon={<span data-testid="left-icon" />} />);
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
  });

  it('calls onChange when value changes', () => {
    const handleChange = vi.fn();
    render(<Select label="Department" id="department-select" options={options} onChange={handleChange} />);
    fireEvent.change(screen.getByLabelText('Department'), { target: { value: '2' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });
});

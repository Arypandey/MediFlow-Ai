import { createRef } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Input } from '@/components/Input';

describe('Input', () => {
  it('renders input field', () => {
    render(<Input label="Email" id="email-input" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(<Input label="Full Name" id="full-name" />);
    expect(screen.getByText('Full Name')).toBeInTheDocument();
  });

  it('shows error state with red border and error text', () => {
    render(<Input label="Email" id="email-input" error="Invalid email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveClass('border-red-500');
    expect(screen.getByText('Invalid email')).toBeInTheDocument();
  });

  it('shows helper text when no error', () => {
    render(<Input label="Email" id="email-input" helperText="We never share your email" />);
    expect(screen.getByText('We never share your email')).toBeInTheDocument();
  });

  it('hides helper text when error is present', () => {
    render(<Input label="Email" id="email-input" error="Invalid" helperText="Helper" />);
    expect(screen.queryByText('Helper')).not.toBeInTheDocument();
  });

  it('renders left icon when provided', () => {
    render(<Input label="Search" id="search" leftIcon={<span data-testid="left-icon" />} />);
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
  });

  it('renders right icon when provided', () => {
    render(<Input label="Search" id="search" rightIcon={<span data-testid="right-icon" />} />);
    expect(screen.getByTestId('right-icon')).toBeInTheDocument();
  });

  it('passes through additional props to input', () => {
    render(<Input id="custom-input" data-testid="custom-input" placeholder="Enter text" />);
    expect(screen.getByTestId('custom-input')).toHaveAttribute('placeholder', 'Enter text');
  });

  it('forwards refs to the native input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} id="ref-input" />);
    expect(ref.current).toBe(screen.getByRole('textbox'));
  });
});

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Register } from './Register';

const authMocks = vi.hoisted(() => ({
  register: vi.fn(),
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ register: authMocks.register, loading: false }),
}));

vi.mock('../components/Toast', () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

describe('Register', () => {
  beforeEach(() => {
    authMocks.register.mockReset().mockResolvedValue({});
  });

  it('creates a patient account with the profile details required for booking', async () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    expect(screen.getByText('Patient account')).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /account type/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Test Patient' } });
    fireEvent.change(screen.getByPlaceholderText('you@clinic.com'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'SecurePass123!' } });
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1990-05-10' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Gender' }), { target: { value: 'other' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Blood group' }), { target: { value: 'O+' } });
    fireEvent.change(screen.getByLabelText('Address'), { target: { value: '12 Test Street' } });
    fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Test City' } });
    fireEvent.change(screen.getByLabelText('State'), { target: { value: 'Test State' } });
    fireEvent.change(screen.getByLabelText('Postal code'), { target: { value: '12345' } });
    fireEvent.change(screen.getByLabelText('Emergency contact name'), { target: { value: 'Test Contact' } });
    fireEvent.change(screen.getByLabelText('Emergency contact phone'), { target: { value: '5550100100' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(authMocks.register).toHaveBeenCalledWith({
        name: 'Test Patient',
        email: 'test@example.com',
        password: 'SecurePass123!',
        dateOfBirth: '1990-05-10',
        gender: 'other',
        bloodGroup: 'O+',
        address: '12 Test Street',
        city: 'Test City',
        state: 'Test State',
        pincode: '12345',
        emergencyContactName: 'Test Contact',
        emergencyContactPhone: '5550100100',
      });
    });
  });
});

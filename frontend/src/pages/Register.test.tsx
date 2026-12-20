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

  it('offers all five account types and submits selected role', async () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    const roleSelect = screen.getByRole('combobox', { name: /account type/i });
    expect(roleSelect).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Admin' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Doctor' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Patient' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Receptionist' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Staff' })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Test Doctor' } });
    fireEvent.change(screen.getByPlaceholderText('you@clinic.com'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'SecurePass123!' } });
    fireEvent.change(screen.getByRole('combobox', { name: /account type/i }), { target: { value: 'doctor' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(authMocks.register).toHaveBeenCalledWith({
        name: 'Test Doctor',
        email: 'test@example.com',
        password: 'SecurePass123!',
        role: 'doctor',
      });
    });
  });
});

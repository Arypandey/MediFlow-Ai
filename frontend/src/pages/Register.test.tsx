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

  it('only offers patient registration and submits no client-selected role', async () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    // Only patient registration is offered publicly — no privileged role selection
    const roleSelect = screen.getByRole('combobox', { name: /account type/i });
    expect(roleSelect).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Patient' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /admin|doctor|receptionist|staff/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Test Patient' } });
    fireEvent.change(screen.getByPlaceholderText('you@clinic.com'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'SecurePass123!' } });
    fireEvent.change(screen.getByRole('combobox', { name: /account type/i }), { target: { value: 'patient' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(authMocks.register).toHaveBeenCalledWith({
        name: 'Test Patient',
        email: 'test@example.com',
        password: 'SecurePass123!',
        role: 'patient',
      });
    });
  });
});

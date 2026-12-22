import { AxiosHeaders, type AxiosResponse } from 'axios';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { userApi } from '../../api/services';
import { AdminUsers } from './Users';

const { toastMock } = vi.hoisted(() => ({ toastMock: vi.fn() }));

vi.mock('../../api/services', () => ({
  userApi: {
    list: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('../../components/Toast', () => ({
  useToast: () => ({ toast: toastMock }),
}));

interface UserListResponse {
  success: boolean;
  data: {
    items: Array<{
      _id: string;
      name: string;
      email: string;
      role: string;
      status: string;
    }>;
    total: number;
    page: number;
    limit: number;
  };
}

const usersResponse: AxiosResponse<UserListResponse> = {
  data: {
    success: true,
    data: {
      items: [{
        _id: 'user-1',
        name: 'Ana Patel',
        email: 'ana@example.com',
        role: 'patient',
        status: 'active',
      }],
      total: 1,
      page: 1,
      limit: 10,
    },
  },
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
};

const deleteResponse: AxiosResponse<{ success: boolean }> = {
  data: { success: true },
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
};

describe('AdminUsers', () => {
  beforeEach(() => {
    vi.mocked(userApi.list).mockReset().mockResolvedValue(usersResponse);
    vi.mocked(userApi.delete).mockReset().mockResolvedValue(deleteResponse);
    toastMock.mockReset();
  });

  it('requires confirmation before deleting a user and removes it after success', async () => {
    const user = userEvent.setup();
    render(<AdminUsers />);

    await screen.findByText('Ana Patel');
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Delete Ana Patel' }));
    });

    expect(screen.getByText(/Delete Ana Patel/)).toBeInTheDocument();
    expect(userApi.delete).not.toHaveBeenCalled();

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Delete user' }));
    });

    await waitFor(() => {
      expect(userApi.delete).toHaveBeenCalledWith('user-1');
      expect(screen.queryByText('ana@example.com')).not.toBeInTheDocument();
    });
    expect(toastMock).toHaveBeenCalledWith('success', 'Ana Patel deleted');
  });
});

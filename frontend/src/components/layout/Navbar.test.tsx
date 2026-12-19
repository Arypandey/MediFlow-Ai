import { AxiosHeaders, type AxiosResponse } from 'axios';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appointmentApi, doctorApi, patientApi } from '../../api/services';
import { Navbar } from './Navbar';

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    user: { name: 'Admin User', role: 'admin' },
    logout: vi.fn(),
    loading: false,
  }),
}));

vi.mock('../../api/services', () => ({
  appointmentApi: { list: vi.fn() },
  doctorApi: { list: vi.fn() },
  patientApi: { list: vi.fn() },
}));

interface ApiListResponse {
  success: boolean;
  data: { items: unknown[] };
}

const listResponse = (items: unknown[]): AxiosResponse<ApiListResponse> => ({
  data: { success: true, data: { items } },
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
});

describe('Navbar search', () => {
  beforeEach(() => {
    vi.mocked(doctorApi.list).mockReset();
    vi.mocked(patientApi.list).mockReset();
    vi.mocked(appointmentApi.list).mockReset();
  });

  it('searches records when the search button is clicked', async () => {
    const user = userEvent.setup();
    vi.mocked(doctorApi.list).mockResolvedValue(listResponse([
      {
        doctorId: 'DOC-001',
        department: 'General Medicine',
        specialization: 'General Medicine',
        userId: { name: 'Anita Sharma' },
      },
    ]));
    vi.mocked(patientApi.list).mockResolvedValue(listResponse([]));
    vi.mocked(appointmentApi.list).mockResolvedValue(listResponse([]));

    render(
      <MemoryRouter>
        <Navbar collapsed={false} setCollapsed={vi.fn()} />
      </MemoryRouter>
    );

    await user.type(screen.getByRole('searchbox', { name: 'Search patients, doctors, and appointments' }), 'DOC-001');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    const result = await screen.findByRole('link', { name: /Dr\. Anita Sharma/ });
    expect(result).toHaveAttribute('href', '/admin/doctors');
    expect(doctorApi.list).toHaveBeenCalledWith({ page: 1, limit: 20, search: 'doc-001' });
  });
});

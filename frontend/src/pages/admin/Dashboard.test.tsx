import { AxiosHeaders, type AxiosResponse } from 'axios';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dashboardApi, type DashboardStatsResponse } from '../../api/services';
import { AdminDashboard } from './Dashboard';

vi.mock('../../api/services', () => ({
  dashboardApi: {
    stats: vi.fn(),
  },
}));

const statsResponse = (): AxiosResponse<DashboardStatsResponse> => ({
  data: {
    success: true,
    data: {
      stats: {
        totalUsers: 5,
        totalDoctors: 2,
        totalPatients: 2,
        totalAppointments: 3,
      },
    },
  },
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
});

describe('AdminDashboard', () => {
  beforeEach(() => {
    vi.mocked(dashboardApi.stats).mockReset();
  });

  it('displays the dashboard counts from the API stats payload', async () => {
    vi.mocked(dashboardApi.stats).mockResolvedValue(statsResponse());

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Total Users').closest('.card')?.querySelector('.tabular-nums')).toHaveTextContent('5');
      expect(screen.getByText('Doctors').closest('.card')?.querySelector('.tabular-nums')).toHaveTextContent('2');
      expect(screen.getByText('Patients').closest('.card')?.querySelector('.tabular-nums')).toHaveTextContent('2');
      expect(screen.getByText('Appointments').closest('.card')?.querySelector('.tabular-nums')).toHaveTextContent('3');
    });
  });

  it('shows an error and allows retry when statistics fail to load', async () => {
    vi.mocked(dashboardApi.stats).mockRejectedValueOnce(new Error('Request failed'));
    vi.mocked(dashboardApi.stats).mockResolvedValueOnce(statsResponse());

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));

    await waitFor(() => {
      expect(screen.getByText('Total Users')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
    });
  });
});

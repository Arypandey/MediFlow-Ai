import { AxiosHeaders, type AxiosResponse } from 'axios';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dashboardApi, type DashboardStatsResponse } from '../../api/services';
import { PatientDashboard } from './Dashboard';

vi.mock('../../api/services', () => ({
  dashboardApi: {
    stats: vi.fn(),
  },
}));

const dashboardResponse: AxiosResponse<DashboardStatsResponse> = {
  data: {
    success: true,
    data: {
      stats: {
        totalAppointments: 7,
        medicalRecords: 5,
        prescriptions: 2,
        labReports: 1,
      },
    },
  },
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
};

describe('PatientDashboard', () => {
  beforeEach(() => {
    vi.mocked(dashboardApi.stats).mockReset();
  });

  it('displays counts returned by the patient dashboard API', async () => {
    vi.mocked(dashboardApi.stats).mockResolvedValue(dashboardResponse);

    render(
      <MemoryRouter>
        <PatientDashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('My Appointments').closest('.card')).toHaveTextContent('7');
      expect(screen.getByText('Medical Records').closest('.card')).toHaveTextContent('5');
      expect(screen.getByText('Prescriptions').closest('.card')).toHaveTextContent('2');
      expect(screen.getByText('Lab Reports').closest('.card')).toHaveTextContent('1');
    });

    expect(screen.getAllByRole('link', { name: /View details/ })[0]).toHaveAttribute('href', '/patient/appointments');
  });
});

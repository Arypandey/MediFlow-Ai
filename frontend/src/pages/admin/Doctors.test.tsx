import { AxiosHeaders, type AxiosResponse } from 'axios';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { departmentApi, doctorApi } from '../../api/services';
import { AdminDoctors } from './Doctors';

const { toastMock } = vi.hoisted(() => ({ toastMock: vi.fn() }));

vi.mock('../../api/services', () => ({
  doctorApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  departmentApi: {
    list: vi.fn(),
  },
}));

vi.mock('../../components/Toast', () => ({
  useToast: () => ({ toast: toastMock }),
}));

const response = (data: unknown): AxiosResponse => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
});

let resolveInitialDoctors: ((value: AxiosResponse) => void) | undefined;
let resolveInitialDepartments: ((value: AxiosResponse) => void) | undefined;

describe('AdminDoctors', () => {
  beforeEach(() => {
    vi.mocked(doctorApi.list)
      .mockReset()
      .mockReturnValueOnce(new Promise((resolve) => { resolveInitialDoctors = resolve; }))
      .mockResolvedValue(response({ success: true, data: { items: [], total: 0, page: 1, limit: 10 } }));
    vi.mocked(doctorApi.create).mockReset().mockResolvedValue(response({ success: true }));
    vi.mocked(doctorApi.update).mockReset().mockResolvedValue(response({ success: true }));
    vi.mocked(doctorApi.delete).mockReset().mockResolvedValue(response({ success: true }));
    vi.mocked(departmentApi.list)
      .mockReset()
      .mockReturnValueOnce(new Promise((resolve) => { resolveInitialDepartments = resolve; }));
    toastMock.mockReset();
  });

  it('creates a doctor account and assigns the selected department', async () => {
    const user = userEvent.setup();
    await act(async () => {
      render(<AdminDoctors />);
      resolveInitialDoctors?.(response({
        success: true,
        data: { items: [], total: 0, page: 1, limit: 10 },
      }));
      resolveInitialDepartments?.(response({
        success: true,
        data: { items: [{ _id: 'dept-1', name: 'Cardiology' }] },
      }));
      await Promise.resolve();
    });
    await screen.findByText('No doctors found');
    await waitFor(() => expect(departmentApi.list).toHaveBeenCalled());
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Add Doctor' }));
    });
    await screen.findByRole('option', { name: 'Cardiology' });
    await act(async () => {
      fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Alex Doctor' } });
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alex@example.com' } });
      fireEvent.change(screen.getByLabelText('Initial password'), { target: { value: 'SecurePass123!' } });
      fireEvent.change(screen.getByLabelText('Department'), { target: { value: 'Cardiology' } });
      fireEvent.change(screen.getByLabelText('Specialization'), { target: { value: 'Cardiology' } });
      fireEvent.change(screen.getByLabelText('Available Days'), { target: { value: 'Mon, Tue, Fri' } });
      fireEvent.change(screen.getByLabelText('Available Time Slots'), { target: { value: '09:00, 14:00' } });
      fireEvent.change(screen.getByLabelText('Experience (years)'), { target: { value: '5' } });
      fireEvent.change(screen.getByLabelText('Consultation Fee (₹)'), { target: { value: '200' } });
    });

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Create Doctor' }));
    });

    await waitFor(() => {
      expect(doctorApi.create).toHaveBeenCalledWith(expect.objectContaining({
        name: 'Alex Doctor',
        email: 'alex@example.com',
        department: 'Cardiology',
        specialization: 'Cardiology',
        experience: 5,
        consultationFee: 200,
        availableDays: ['Mon', 'Tue', 'Fri'],
        availableSlots: ['09:00', '14:00'],
      }));
      expect(doctorApi.list).toHaveBeenCalledTimes(2);
    });
    expect(toastMock).toHaveBeenCalledWith('success', 'Doctor added successfully');
  });
});

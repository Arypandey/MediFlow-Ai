import { AxiosHeaders, type AxiosResponse } from 'axios';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appointmentApi, doctorApi } from '../../api/services';
import { PatientBook } from './Book';

vi.mock('../../api/services', () => ({
  doctorApi: { list: vi.fn() },
  appointmentApi: { create: vi.fn() },
}));

interface DoctorListResponse {
  success: boolean;
  data: {
    items: Array<{
      _id: string;
      doctorId: string;
      userId: { name: string };
      availableSlots: string[];
    }>;
  };
}

const doctorsResponse: AxiosResponse<DoctorListResponse> = {
  data: {
    success: true,
    data: {
      items: [{
        _id: 'doctor-id',
        doctorId: 'DOC-001',
        userId: { name: 'Dr. Maya Rao' },
        availableSlots: ['09:00', '14:00'],
      }],
    },
  },
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
};

describe('PatientBook', () => {
  beforeEach(() => {
    vi.mocked(doctorApi.list).mockReset();
    vi.mocked(appointmentApi.create).mockReset();
  });

  it('renders populated doctor names as option labels', async () => {
    vi.mocked(doctorApi.list).mockResolvedValue(doctorsResponse);

    render(<PatientBook />);

    expect(await screen.findByRole('option', { name: 'Dr. Maya Rao' })).toBeInTheDocument();
  });

  it('shows only the selected doctor available slots as visit times', async () => {
    const user = userEvent.setup();
    vi.mocked(doctorApi.list).mockResolvedValue(doctorsResponse);

    render(<PatientBook />);

    await screen.findByRole('option', { name: 'Dr. Maya Rao' });
    await act(async () => {
      await user.selectOptions(screen.getByLabelText('Doctor'), 'doctor-id');
    });

    const visitTime = screen.getByLabelText('Visit Time');
    expect(visitTime).toHaveValue('');
    expect(screen.getByRole('option', { name: '9:00 AM' })).toHaveValue('09:00');
    expect(screen.getByRole('option', { name: '2:00 PM' })).toHaveValue('14:00');
  });

  it('explains when the selected doctor has no configured appointment times', async () => {
    const user = userEvent.setup();
    vi.mocked(doctorApi.list).mockResolvedValue({
      ...doctorsResponse,
      data: {
        ...doctorsResponse.data,
        data: { items: [{ ...doctorsResponse.data.data.items[0], availableSlots: [] }] },
      },
    });

    render(<PatientBook />);

    await screen.findByRole('option', { name: 'Dr. Maya Rao' });
    await act(async () => {
      await user.selectOptions(screen.getByLabelText('Doctor'), 'doctor-id');
    });

    expect(screen.getByRole('status')).toHaveTextContent('no appointment times configured');
  });

  it('submits the booking fields without sending a client-supplied patient ID', async () => {
    const user = userEvent.setup();
    vi.mocked(doctorApi.list).mockResolvedValue(doctorsResponse);
    vi.mocked(appointmentApi.create).mockResolvedValue({
      data: { success: true },
      status: 201,
      statusText: 'Created',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
    });

    render(<PatientBook />);

    await screen.findByRole('option', { name: 'Dr. Maya Rao' });
    await act(async () => {
      await user.selectOptions(screen.getByLabelText('Doctor'), 'doctor-id');
    });
    fireEvent.change(screen.getByLabelText('Appointment Date'), { target: { value: '2030-02-01' } });
    fireEvent.change(screen.getByLabelText('Visit Time'), { target: { value: '09:00' } });
    await user.type(screen.getByLabelText('Reason for Visit'), 'Checkup');
    fireEvent.change(screen.getByLabelText('Previous Medical History (optional)'), {
      target: { value: 'Asthma treatment in 2024' },
    });
    fireEvent.change(screen.getByLabelText('Known Allergies (optional)'), {
      target: { value: 'penicillin, peanuts' },
    });
    await user.selectOptions(screen.getByLabelText('Blood Group (optional)'), 'O+');
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Book Appointment' }));
    });

    await waitFor(() => {
      expect(appointmentApi.create).toHaveBeenCalledWith({
        doctorId: 'doctor-id',
        appointmentDate: '2030-02-01',
        startTime: '09:00',
        reason: 'Checkup',
        bloodGroup: 'O+',
        medicalHistory: 'Asthma treatment in 2024',
        allergies: 'penicillin, peanuts',
      });
    });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Book Appointment' })).not.toBeDisabled();
    });
  });
});

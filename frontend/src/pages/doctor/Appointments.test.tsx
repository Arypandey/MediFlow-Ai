import { AxiosHeaders, type AxiosResponse } from 'axios';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appointmentApi, medicalRecordApi } from '../../api/services';
import { DoctorAppointments } from './Appointments';

vi.mock('../../api/services', () => ({
  appointmentApi: { list: vi.fn(), get: vi.fn() },
  medicalRecordApi: { list: vi.fn(), create: vi.fn(), update: vi.fn() },
}));

const response = <T,>(data: T): AxiosResponse<T> => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
});

const appointment = {
  _id: 'appointment-id',
  appointmentDate: '2026-12-22T00:00:00.000Z',
  startTime: '10:00',
  status: 'scheduled',
  reason: 'Check up',
  patientId: {
    _id: 'patient-object-id',
    patientId: 'PAT-001',
  },
};

const patientAppointment = {
  ...appointment,
  patientId: {
    _id: 'patient-object-id',
    patientId: 'PAT-001',
    dateOfBirth: '1990-05-15T00:00:00.000Z',
    gender: 'male',
    bloodGroup: 'O+',
    address: '123 MG Road',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110001',
    emergencyContactName: 'Sunita Patient',
    emergencyContactPhone: '9000000099',
    medicalHistory: 'No prior conditions',
    allergies: ['Penicillin'],
    userId: { name: 'Rahul Patient', email: 'patient@example.com', phone: '9000000003' },
  },
};

describe('DoctorAppointments', () => {
  beforeEach(() => {
    vi.mocked(appointmentApi.list).mockReset();
    vi.mocked(appointmentApi.get).mockReset();
    vi.mocked(medicalRecordApi.list).mockReset();
    vi.mocked(medicalRecordApi.create).mockReset();
    vi.mocked(medicalRecordApi.update).mockReset();
  });

  it('shows patient details and saves clinical visit notes for the appointment', async () => {
    const user = userEvent.setup();
    vi.mocked(appointmentApi.list).mockResolvedValue(response({
      success: true,
      data: { items: [appointment], total: 1, page: 1, limit: 10 },
    }));
    vi.mocked(appointmentApi.get).mockResolvedValue(response({
      success: true,
      data: { appointment: patientAppointment },
    }));
    vi.mocked(medicalRecordApi.list).mockResolvedValue(response({
      success: true,
      data: { items: [], total: 0, page: 1, limit: 100 },
    }));
    vi.mocked(medicalRecordApi.create).mockResolvedValue(response({
      success: true,
      data: { record: { _id: 'record-id' } },
    }));

    render(
      <MemoryRouter>
        <DoctorAppointments />
      </MemoryRouter>
    );

    await user.click(await screen.findByRole('button', { name: 'View patient and add visit notes' }));

    expect(await screen.findByText('Rahul Patient')).toBeInTheDocument();
    expect(screen.getByText(/male \/ O\+/)).toBeInTheDocument();
    expect(screen.getByText('No prior conditions')).toBeInTheDocument();
    expect(screen.getByText('Penicillin')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Diagnosis / What happened'), 'Seasonal flu');
    await user.type(screen.getByLabelText('Treatment / Further course'), 'Rest and fluids');
    await user.click(screen.getByRole('button', { name: 'Save visit notes' }));

    await waitFor(() => {
      expect(medicalRecordApi.create).toHaveBeenCalledWith(expect.objectContaining({
        patientId: 'patient-object-id',
        appointmentId: 'appointment-id',
        diagnosis: 'Seasonal flu',
        treatment: 'Rest and fluids',
      }));
    });
  });
});

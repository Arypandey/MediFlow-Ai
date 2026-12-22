import { AxiosHeaders, type AxiosResponse } from 'axios';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { medicalRecordApi, patientApi, prescriptionApi } from '../../api/services';
import { DoctorCreatePrescription } from './CreatePrescription';

vi.mock('../../api/services', () => ({
  patientApi: { list: vi.fn() },
  medicalRecordApi: { list: vi.fn() },
  prescriptionApi: { create: vi.fn() },
}));

interface PatientListResponse {
  success: boolean;
  data: {
    items: Array<{
      _id: string;
      patientId: string;
      userId: { name: string };
      bloodGroup: string;
      medicalHistory: string;
      allergies: string[];
    }>;
  };
}

const patientsResponse: AxiosResponse<PatientListResponse> = {
  data: {
    success: true,
    data: {
      items: [{
        _id: 'patient-object-id',
        patientId: 'PAT-001',
        userId: { name: 'Rahul Patient' },
        bloodGroup: 'O+',
        medicalHistory: 'Prior history',
        allergies: ['Pollen'],
      }],
    },
  },
  status: 200,
  statusText: 'OK',
  headers: new AxiosHeaders(),
  config: { headers: new AxiosHeaders() },
};

describe('DoctorCreatePrescription', () => {
  beforeEach(() => {
    vi.mocked(patientApi.list).mockReset();
    vi.mocked(medicalRecordApi.list).mockReset();
    vi.mocked(prescriptionApi.create).mockReset();
  });

  it('loads patients from the patient list for selection', async () => {
    vi.mocked(patientApi.list).mockResolvedValue(patientsResponse);

    render(
      <MemoryRouter>
        <DoctorCreatePrescription />
      </MemoryRouter>
    );

    expect(await screen.findByRole('option', { name: 'Rahul Patient (PAT-001)' })).toBeInTheDocument();
    expect(patientApi.list).toHaveBeenCalledWith({ page: 1, limit: 100 });
  });

  it('loads the selected patient history and prefills diagnosis from the latest medical record', async () => {
    const user = userEvent.setup();
    vi.mocked(patientApi.list).mockResolvedValue(patientsResponse);
    vi.mocked(medicalRecordApi.list).mockResolvedValue({
      data: {
        success: true,
        data: {
          items: [{ diagnosis: 'Previously saved diagnosis', treatment: 'Previous treatment' }],
        },
      },
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
    });

    render(
      <MemoryRouter>
        <DoctorCreatePrescription />
      </MemoryRouter>
    );

    const patientSelect = await screen.findByLabelText('Patient');
    await screen.findByRole('option', { name: 'Rahul Patient (PAT-001)' });
    await waitFor(() => expect(patientSelect).not.toBeDisabled());
    await act(async () => {
      await user.selectOptions(patientSelect, 'patient-object-id');
    });

    expect(await screen.findByText('Latest saved diagnosis: Previously saved diagnosis')).toBeInTheDocument();
    expect(screen.getByLabelText('Diagnosis')).toHaveValue('Previously saved diagnosis');
    expect(screen.getByText('Medical history: Prior history')).toBeInTheDocument();
    expect(screen.getByText('Allergies: Pollen')).toBeInTheDocument();
    expect(medicalRecordApi.list).toHaveBeenCalledWith({
      page: 1,
      limit: 100,
      patientId: 'patient-object-id',
    });
  });
});

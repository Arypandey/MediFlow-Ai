import React, { useEffect, useState } from 'react';
import { appointmentApi, medicalRecordApi } from '../../api/services';
import { Badge } from '../../components/Badge';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Modal } from '../../components/Modal';
import { Pagination } from '../../components/Pagination';
import { Table } from '../../components/Table';
import { useToast } from '../../components/Toast';

const STATUS_BADGE: Record<string, 'primary' | 'success' | 'warning' | 'error'> = {
  scheduled: 'primary',
  completed: 'success',
  cancelled: 'error',
  pending: 'warning',
};

interface MedicalRecordForm {
  diagnosis: string;
  treatment: string;
  prescription: string;
  followUpDate: string;
  notes: string;
}

const emptyMedicalRecord: MedicalRecordForm = {
  diagnosis: '',
  treatment: '',
  prescription: '',
  followUpDate: '',
  notes: '',
};

const displayValue = (value: unknown) => {
  if (value === undefined || value === null || value === '') return 'Not provided';
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'None recorded';
  return String(value);
};

export const DoctorAppointments: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [medicalRecordId, setMedicalRecordId] = useState<string | null>(null);
  const [medicalRecord, setMedicalRecord] = useState<MedicalRecordForm>(emptyMedicalRecord);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');
  const [savingRecord, setSavingRecord] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    appointmentApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => {
        if (active) setData((current: any) => ({ ...res.data.data, page: current.page, limit: current.limit }));
      })
      .catch(() => {
        if (active) setLoadError('Unable to load appointments. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((current: any) => ({ ...current, page }));

  const openAppointmentDetails = async (appointment: any) => {
    const appointmentId = appointment._id || appointment.id;
    setSelectedAppointment(appointment);
    setMedicalRecordId(null);
    setMedicalRecord(emptyMedicalRecord);
    setDetailsError('');
    setDetailsLoading(true);
    setModalOpen(true);

    try {
      const [appointmentResponse, recordsResponse] = await Promise.all([
        appointmentApi.get(appointmentId),
        medicalRecordApi.list({ page: 1, limit: 100, appointmentId }),
      ]);
      const fullAppointment = appointmentResponse.data.data?.appointment;
      const records = recordsResponse.data.data?.items;
      if (!fullAppointment || !Array.isArray(records)) {
        throw new Error('Invalid appointment details response');
      }

      setSelectedAppointment(fullAppointment);
      const existingRecord = records[0];
      if (existingRecord) {
        setMedicalRecordId(existingRecord._id || existingRecord.id);
        setMedicalRecord({
          diagnosis: existingRecord.diagnosis || '',
          treatment: existingRecord.treatment || '',
          prescription: existingRecord.prescription || '',
          followUpDate: existingRecord.followUpDate
            ? new Date(existingRecord.followUpDate).toISOString().slice(0, 10)
            : '',
          notes: existingRecord.notes || '',
        });
      }
    } catch {
      setDetailsError('Unable to load patient details or visit notes. Please try again.');
    } finally {
      setDetailsLoading(false);
    }
  };

  const saveMedicalRecord = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const patient = selectedAppointment?.patientId;
    const appointmentId = selectedAppointment?._id || selectedAppointment?.id;
    const patientId = typeof patient === 'object' ? patient?._id || patient?.id : undefined;
    if (!patientId || !appointmentId) {
      setDetailsError('Patient or appointment details are missing.');
      return;
    }

    setSavingRecord(true);
    setDetailsError('');
    const recordData = {
      ...medicalRecord,
      patientId,
      appointmentId,
      followUpDate: medicalRecord.followUpDate || undefined,
    };

    try {
      if (medicalRecordId) {
        await medicalRecordApi.update(medicalRecordId, recordData);
      } else {
        const response = await medicalRecordApi.create(recordData);
        const createdRecord = response.data.data?.record;
        if (createdRecord?._id || createdRecord?.id) {
          setMedicalRecordId(createdRecord._id || createdRecord.id);
        }
      }
      toast('success', 'Visit notes saved to the medical record.');
    } catch (error: any) {
      setDetailsError(error.response?.data?.message || 'Unable to save visit notes. Please try again.');
    } finally {
      setSavingRecord(false);
    }
  };

  const patient = selectedAppointment?.patientId;
  const patientUser = patient?.userId && typeof patient.userId === 'object' ? patient.userId : null;
  const patientName = patientUser?.name || patient?.patientId || 'Patient';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Appointments</h1>
          <p className="text-secondaryText">Manage appointments and document patient visits</p>
        </div>
        <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Appointments' }]} />
      </div>

      {loadError && <p role="alert" className="text-sm text-red-600">{loadError}</p>}

      <Table
        loading={loading}
        columns={[
          { key: 'patientId', header: 'Patient' },
          {
            key: 'appointmentDate',
            header: 'Date',
            render: (item: any) => new Date(item.appointmentDate).toLocaleDateString(),
          },
          { key: 'startTime', header: 'Time' },
          { key: 'status', header: 'Status', render: (item: any) => <Badge variant={STATUS_BADGE[item.status] || 'default'}>{item.status}</Badge> },
          { key: 'reason', header: 'Reason' },
        ]}
        data={data.items}
        emptyMessage="No appointments found"
        rowActions={(appointment: any) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => void openAppointmentDetails(appointment)}
          >
            View patient and add visit notes
          </Button>
        )}
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${patientName} — Appointment details`}
      >
        {detailsLoading ? (
          <p role="status" className="text-secondaryText">Loading appointment and patient details...</p>
        ) : detailsError && !patient ? (
          <p role="alert" className="text-sm text-red-600">{detailsError}</p>
        ) : (
          <div className="space-y-6">
            {detailsError && <p role="alert" className="text-sm text-red-600">{detailsError}</p>}
            <section>
              <h3 className="text-base font-semibold text-primaryText mb-3">Patient details</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div><dt className="font-medium text-secondaryText">Name</dt><dd>{displayValue(patientUser?.name)}</dd></div>
                <div><dt className="font-medium text-secondaryText">Patient ID</dt><dd>{displayValue(patient?.patientId)}</dd></div>
                <div><dt className="font-medium text-secondaryText">Email</dt><dd>{displayValue(patientUser?.email)}</dd></div>
                <div><dt className="font-medium text-secondaryText">Phone</dt><dd>{displayValue(patientUser?.phone)}</dd></div>
                <div><dt className="font-medium text-secondaryText">Date of birth</dt><dd>{patient?.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : 'Not provided'}</dd></div>
                <div><dt className="font-medium text-secondaryText">Gender / Blood group</dt><dd>{displayValue(patient?.gender)} / {displayValue(patient?.bloodGroup)}</dd></div>
                <div><dt className="font-medium text-secondaryText">Address</dt><dd>{[patient?.address, patient?.city, patient?.state, patient?.pincode].filter(Boolean).join(', ') || 'Not provided'}</dd></div>
                <div><dt className="font-medium text-secondaryText">Emergency contact</dt><dd>{[patient?.emergencyContactName, patient?.emergencyContactPhone].filter(Boolean).join(' · ') || 'Not provided'}</dd></div>
                <div><dt className="font-medium text-secondaryText">Medical history</dt><dd>{displayValue(patient?.medicalHistory)}</dd></div>
                <div><dt className="font-medium text-secondaryText">Allergies</dt><dd>{displayValue(patient?.allergies)}</dd></div>
              </dl>
              <p className="mt-3 text-sm text-secondaryText">
                Appointment: {selectedAppointment?.reason || '—'} · {selectedAppointment?.appointmentDate ? new Date(selectedAppointment.appointmentDate).toLocaleDateString() : '—'} at {selectedAppointment?.startTime || '—'}
              </p>
            </section>

            <form onSubmit={saveMedicalRecord} className="space-y-3 border-t border-border pt-5">
              <h3 className="text-base font-semibold text-primaryText">
                {medicalRecordId ? 'Update visit notes' : 'Record this visit'}
              </h3>
              <Input
                id="visit-diagnosis"
                label="Diagnosis / What happened"
                required
                value={medicalRecord.diagnosis}
                onChange={(event) => setMedicalRecord((current) => ({ ...current, diagnosis: event.target.value }))}
              />
              <label className="block text-sm font-medium text-primaryText" htmlFor="visit-treatment">
                Treatment / Further course
              </label>
              <textarea
                id="visit-treatment"
                required
                rows={3}
                className="w-full rounded-xl border border-border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Treatment provided and next steps"
                value={medicalRecord.treatment}
                onChange={(event) => setMedicalRecord((current) => ({ ...current, treatment: event.target.value }))}
              />
              <label className="block text-sm font-medium text-primaryText" htmlFor="visit-prescription">
                Prescription details
              </label>
              <textarea
                id="visit-prescription"
                rows={2}
                className="w-full rounded-xl border border-border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={medicalRecord.prescription}
                onChange={(event) => setMedicalRecord((current) => ({ ...current, prescription: event.target.value }))}
              />
              <Input
                label="Follow-up date"
                type="date"
                value={medicalRecord.followUpDate}
                onChange={(event) => setMedicalRecord((current) => ({ ...current, followUpDate: event.target.value }))}
              />
              <label className="block text-sm font-medium text-primaryText" htmlFor="visit-notes">
                Additional notes
              </label>
              <textarea
                id="visit-notes"
                rows={2}
                className="w-full rounded-xl border border-border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={medicalRecord.notes}
                onChange={(event) => setMedicalRecord((current) => ({ ...current, notes: event.target.value }))}
              />
              <Button type="submit" loading={savingRecord}>
                {medicalRecordId ? 'Save changes' : 'Save visit notes'}
              </Button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DoctorAppointments;

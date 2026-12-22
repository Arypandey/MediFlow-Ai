import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { medicalRecordApi, patientApi, prescriptionApi } from '../../api/services';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { useToast } from '../../components/Toast';
import { Breadcrumb } from '../../components/Breadcrumb';

const medicineSchema = z.object({
  name: z.string().min(1, 'Medicine name is required'),
  dosage: z.string().min(1, 'Dosage is required'),
  frequency: z.string().min(1, 'Frequency is required'),
  duration: z.string().min(1, 'Duration is required'),
  instructions: z.string().optional(),
});

const schema = z.object({
  patientId: z.string().min(1, 'Select a patient'),
  diagnosis: z.string().min(1, 'Diagnosis is required'),
  medicines: z.array(medicineSchema).min(1, 'At least one medicine is required'),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface PrescriptionPatient {
  _id?: string;
  id?: string;
  patientId: string;
  userId?: { name?: string } | string | null;
  bloodGroup?: string;
  medicalHistory?: string;
  allergies?: string[];
}

interface PatientMedicalRecord {
  diagnosis?: string;
  treatment?: string;
  followUpDate?: string;
  createdAt?: string;
}

export const DoctorCreatePrescription: React.FC = () => {
  const [patients, setPatients] = useState<PrescriptionPatient[]>([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState('');
  const [patientRecords, setPatientRecords] = useState<PatientMedicalRecord[]>([]);
  const [patientRecordsLoading, setPatientRecordsLoading] = useState(false);
  const [patientRecordsError, setPatientRecordsError] = useState('');
  const [medicines, setMedicines] = useState<{ name: string; dosage: string; frequency: string; duration: string; instructions: string }[]>([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { patientId: '', diagnosis: '', medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }], notes: '' },
  });
  const patientField = register('patientId');
  const selectedPatientId = watch('patientId');
  const selectedPatient = patients.find((patient) =>
    (patient._id || patient.id || patient.patientId) === selectedPatientId
  );

  useEffect(() => {
    patientApi.list({ page: 1, limit: 100 })
      .then((res: any) => {
        const items = res.data.data?.items;
        if (!Array.isArray(items)) throw new Error('Invalid patients response');
        setPatients(items);
      })
      .catch(() => setPatientsError('Unable to load patients. Please try again.'))
      .finally(() => setPatientsLoading(false));
  }, []);

  const addMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
    setValue('medicines', [...medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
  };

  const removeMedicine = (index: number) => {
    if (medicines.length <= 1) return;
    const updated = medicines.filter((_, i) => i !== index);
    setMedicines(updated);
    setValue('medicines', updated);
  };

  const handlePatientChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    patientField.onChange(event);
    const patientId = event.target.value;
    setPatientRecords([]);
    setPatientRecordsError('');
    setValue('diagnosis', '');
    if (!patientId) return;

    setPatientRecordsLoading(true);
    try {
      const response = await medicalRecordApi.list({ page: 1, limit: 100, patientId });
      const records = response.data.data?.items;
      if (!Array.isArray(records)) throw new Error('Invalid patient medical records response');
      setPatientRecords(records);
      if (records[0]?.diagnosis) {
        setValue('diagnosis', records[0].diagnosis);
      }
    } catch {
      setPatientRecordsError("Unable to load this patient's medical history. Please try again.");
    } finally {
      setPatientRecordsLoading(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await prescriptionApi.create({
        patientId: data.patientId,
        diagnosis: data.diagnosis,
        medicines: data.medicines,
        notes: data.notes || '',
      });
      toast('success', 'Prescription created successfully');
    } catch (error: any) {
      const validationMessages = error.response?.data?.errors
        ?.map((validationError: { msg?: string }) => validationError.msg)
        .filter(Boolean);
      toast('error', error.response?.data?.message || validationMessages?.join(', ') || 'Failed to create prescription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Create Prescription</h1>
          <p className="text-secondaryText">Write a new prescription for a patient</p>
        </div>
        <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Prescriptions' }, { label: 'Create' }]} />
      </div>

      <div className="card p-6 max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Select
            label="Patient"
            {...patientField}
            onChange={(event) => void handlePatientChange(event)}
            placeholder={patientsLoading ? 'Loading patients...' : 'Select a patient'}
            options={patients.map((patient) => {
              const patientName = typeof patient.userId === 'object' && patient.userId
                ? patient.userId.name
                : undefined;
              return {
                label: patientName ? `${patientName} (${patient.patientId})` : patient.patientId,
                value: patient._id || patient.id || patient.patientId,
              };
            })}
            disabled={patientsLoading || Boolean(patientsError) || patients.length === 0}
            error={errors.patientId?.message}
          />
          {patientsError && <p className="text-sm text-red-600">{patientsError}</p>}
          {!patientsLoading && !patientsError && patients.length === 0 && (
            <p className="text-sm text-secondaryText">No patients are available.</p>
          )}
          {selectedPatient && (
            <section className="rounded-xl border border-border bg-background p-4 space-y-2">
              <h3 className="font-semibold text-primaryText">Patient medical history</h3>
              <p className="text-sm text-secondaryText">
                Blood group: {selectedPatient.bloodGroup || 'Not provided'}
              </p>
              <p className="text-sm text-secondaryText">
                Medical history: {selectedPatient.medicalHistory || 'None recorded'}
              </p>
              <p className="text-sm text-secondaryText">
                Allergies: {selectedPatient.allergies?.length ? selectedPatient.allergies.join(', ') : 'None recorded'}
              </p>
              {patientRecordsLoading && (
                <p role="status" className="text-sm text-secondaryText">Loading previous diagnoses...</p>
              )}
              {patientRecordsError && <p role="alert" className="text-sm text-red-600">{patientRecordsError}</p>}
              {!patientRecordsLoading && !patientRecordsError && patientRecords.length > 0 && (
                <div className="border-t border-border pt-2">
                  <p className="text-sm font-medium text-primaryText">
                    Latest saved diagnosis: {patientRecords[0].diagnosis || 'Not recorded'}
                  </p>
                  {patientRecords[0].treatment && (
                    <p className="text-sm text-secondaryText">Previous treatment: {patientRecords[0].treatment}</p>
                  )}
                  {patientRecords[0].followUpDate && (
                    <p className="text-sm text-secondaryText">
                      Follow-up: {new Date(patientRecords[0].followUpDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}
              {!patientRecordsLoading && !patientRecordsError && patientRecords.length === 0 && (
                <p className="text-sm text-secondaryText">No previous medical-record diagnosis was found.</p>
              )}
            </section>
          )}
          <Input
            {...register('diagnosis')}
            label="Diagnosis"
            placeholder="e.g. Type 2 Diabetes"
            error={errors.diagnosis?.message}
          />

          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold text-primaryText mb-4">Medicines</h3>
            <div className="space-y-3">
              {medicines.map((med, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  <Input
                    value={med.name}
                    onChange={(e) => {
                      const updated = [...medicines];
                      updated[index].name = e.target.value;
                      setMedicines(updated);
                      setValue('medicines', updated);
                    }}
                    label={`Medicine ${index + 1} Name`}
                    placeholder="e.g. Metformin"
                  />
                  <Input
                    value={med.dosage}
                    onChange={(e) => {
                      const updated = [...medicines];
                      updated[index].dosage = e.target.value;
                      setMedicines(updated);
                      setValue('medicines', updated);
                    }}
                    label="Dosage"
                    placeholder="e.g. 500mg"
                  />
                  <Input
                    value={med.frequency}
                    onChange={(e) => {
                      const updated = [...medicines];
                      updated[index].frequency = e.target.value;
                      setMedicines(updated);
                      setValue('medicines', updated);
                    }}
                    label="Frequency"
                    placeholder="e.g. Twice daily"
                  />
                  <Input
                    value={med.duration}
                    onChange={(e) => {
                      const updated = [...medicines];
                      updated[index].duration = e.target.value;
                      setMedicines(updated);
                      setValue('medicines', updated);
                    }}
                    label="Duration"
                    placeholder="e.g. 7 days"
                  />
                  <Input
                    value={med.instructions}
                    onChange={(e) => {
                      const updated = [...medicines];
                      updated[index].instructions = e.target.value;
                      setMedicines(updated);
                      setValue('medicines', updated);
                    }}
                    label="Instructions"
                    placeholder="e.g. After meals"
                  />
                  {medicines.length > 1 && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => removeMedicine(index)}
                      className="md:self-end"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addMedicine}>
                + Add Medicine
              </Button>
            </div>
          </div>

          <Input
            {...register('notes')}
            label="Notes"
            placeholder="Additional instructions..."
            error={errors.notes?.message}
          />

          <Button type="submit" variant="primary" className="w-full" loading={loading}>
            Create Prescription
          </Button>
        </form>
      </div>
    </div>
  );
};

export default DoctorCreatePrescription;

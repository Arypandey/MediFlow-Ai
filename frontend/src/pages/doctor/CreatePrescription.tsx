import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { appointmentApi, patientApi, prescriptionApi } from '../../api/services';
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

export const DoctorCreatePrescription: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<{ name: string; dosage: string; frequency: string; duration: string; instructions: string }[]>([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { patientId: '', diagnosis: '', medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }], notes: '' },
  });

  const selectedPatientId = watch('patientId');

  useEffect(() => {
    appointmentApi.list({ page: 1, limit: 100 })
      .then((res: any) => {
        const data = res.data.data?.items || [];
        setAppointments(data);
      })
      .catch(() => setAppointments([]));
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
            {...register('patientId') as any}
            placeholder="Select a patient"
            options={appointments.map((a) => ({
              label: typeof a.patientId === 'object' ? a.patientId.patientId || 'Patient' : String(a.patientId),
              value: typeof a.patientId === 'object' ? a.patientId._id || a.patientId.patientId : a.patientId,
            }))}
            error={errors.patientId?.message}
          />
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

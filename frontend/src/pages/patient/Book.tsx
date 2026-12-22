import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { appointmentApi, doctorApi } from '../../api/services';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { useToast } from '../../components/Toast';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

const schema = z.object({
  doctorId: z.string().min(1, 'Select a doctor'),
  appointmentDate: z.string().min(1, 'Select a date'),
  startTime: z.string().min(1, 'Select a visit time'),
  reason: z.string().min(1, 'Reason is required'),
  bloodGroup: z.union([z.enum(bloodGroups), z.literal('')]).optional(),
  medicalHistory: z.string().max(2000, 'Medical history must be 2000 characters or fewer').optional(),
  allergies: z.string().max(500, 'Allergies must be 500 characters or fewer').optional(),
});

type FormData = z.infer<typeof schema>;

const formatTimeSlot = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;
  const period = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${period}`;
};

export const PatientBook: React.FC = () => {
  const [doctors, setDoctors] = useState<any[]>([]);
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
    defaultValues: {
      doctorId: '',
      appointmentDate: '',
      startTime: '',
      reason: '',
      bloodGroup: '',
      medicalHistory: '',
      allergies: '',
    },
  });
  const doctorField = register('doctorId');
  const selectedDoctorId = watch('doctorId');
  const selectedDoctor = doctors.find((doctor) => (doctor._id || doctor.id) === selectedDoctorId);
  const availableSlots: string[] = selectedDoctor?.availableSlots || [];

  useEffect(() => {
    doctorApi.list({ limit: 100 })
      .then((res: any) => {
        const data = res.data.data?.items || res.data.data || [];
        setDoctors(Array.isArray(data) ? data : []);
      })
      .catch(() => setDoctors([]));
  }, []);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const { bloodGroup, medicalHistory, allergies, ...bookingData } = data;
      await appointmentApi.create({
        ...bookingData,
        ...(bloodGroup ? { bloodGroup } : {}),
        ...(medicalHistory?.trim() ? { medicalHistory: medicalHistory.trim() } : {}),
        ...(allergies?.trim() ? { allergies: allergies.trim() } : {}),
      });
      toast('success', 'Appointment booked successfully');
    } catch (error: any) {
      const validationMessages = error.response?.data?.errors
        ?.map((validationError: { msg?: string }) => validationError.msg)
        .filter(Boolean);
      toast('error', error.response?.data?.message || validationMessages?.join(', ') || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Book Appointment</h1>
        <p className="text-secondaryText">Schedule an appointment with a doctor</p>
      </div>

      <div className="card p-6 max-w-xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Doctor"
            {...doctorField}
            placeholder="Select a doctor"
            onChange={(event) => {
              doctorField.onChange(event);
              setValue('startTime', '');
            }}
            options={doctors.map((doctor) => {
              const user = doctor.userId;
              const hasName = user && typeof user === 'object' && !Array.isArray(user) && typeof user.name === 'string';
              const label = hasName ? user.name : (doctor.doctorId || doctor._id || doctor.id || '');
              return { label, value: doctor._id || doctor.id };
            })}
            error={errors.doctorId?.message}
          />
          <Input
            {...register('appointmentDate')}
            type="date"
            label="Appointment Date"
            error={errors.appointmentDate?.message}
          />
          <Select
            label="Visit Time"
            {...register('startTime')}
            placeholder={
              !selectedDoctor ? 'Select a doctor first' :
              availableSlots.length ? 'Select a time slot' : 'No slots available'
            }
            options={availableSlots.map((time) => ({ label: formatTimeSlot(time), value: time }))}
            error={errors.startTime?.message}
          />
          {selectedDoctor && availableSlots.length === 0 && (
            <p className="-mt-3 text-sm text-amber-700" role="status">
              This doctor has no appointment times configured. Please choose another doctor or contact reception.
            </p>
          )}
          <Input
            {...register('reason')}
            label="Reason for Visit"
            placeholder="e.g. General checkup"
            error={errors.reason?.message}
          />
          <div>
            <label htmlFor="medicalHistory" className="block text-sm font-medium text-primaryText mb-1.5">
              Previous Medical History (optional)
            </label>
            <textarea
              id="medicalHistory"
              {...register('medicalHistory')}
              rows={3}
              maxLength={2000}
              placeholder="Previous conditions, treatments, or surgeries"
              className="w-full px-3 py-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-invalid={Boolean(errors.medicalHistory)}
            />
            {errors.medicalHistory && <p className="mt-1.5 text-xs text-red-600">{errors.medicalHistory.message}</p>}
          </div>
          <Input
            {...register('allergies')}
            label="Known Allergies (optional)"
            placeholder="e.g. penicillin, peanuts"
            helperText="Separate multiple allergies with commas."
            error={errors.allergies?.message}
          />
          <div>
            <Select
              label="Blood Group (optional)"
              {...register('bloodGroup')}
              placeholder="Keep current blood group"
              options={bloodGroups.map((bloodGroup) => ({ label: bloodGroup, value: bloodGroup }))}
            />
          </div>
          <p className="text-xs text-secondaryText -mt-3">
            Medical history, allergies, and blood group are saved to your patient profile; existing details are preserved.
          </p>
          <Button type="submit" variant="primary" className="w-full" loading={loading}>
            Book Appointment
          </Button>
        </form>
      </div>
    </div>
  );
};

export default PatientBook;

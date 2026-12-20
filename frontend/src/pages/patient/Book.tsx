import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { appointmentApi, doctorApi } from '../../api/services';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { useToast } from '../../components/Toast';

const schema = z.object({
  doctorId: z.string().min(1, 'Select a doctor'),
  appointmentDate: z.string().min(1, 'Select a date'),
  startTime: z.string().min(1, 'Select a visit time'),
  reason: z.string().min(1, 'Reason is required'),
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
    defaultValues: { doctorId: '', appointmentDate: '', startTime: '', reason: '' },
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
      await appointmentApi.create(data);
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
          <Input
            {...register('reason')}
            label="Reason for Visit"
            placeholder="e.g. General checkup"
            error={errors.reason?.message}
          />
          <Button type="submit" variant="primary" className="w-full" loading={loading}>
            Book Appointment
          </Button>
        </form>
      </div>
    </div>
  );
};

export default PatientBook;

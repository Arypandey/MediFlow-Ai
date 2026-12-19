import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { doctorApi } from '../../api/services';
import { appointmentApi } from '../../api/services';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { useToast } from '../../components/Toast';

const schema = z.object({
  doctorId: z.string().min(1, 'Select a doctor'),
  appointmentDate: z.string().min(1, 'Select a date'),
  startTime: z.string().min(1, 'Select a time'),
  reason: z.string().min(1, 'Reason is required'),
});

type FormData = z.infer<typeof schema>;

export const PatientBook: React.FC = () => {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    doctorApi.list()
      .then((res: any) => setDoctors(res.data.data?.items || res.data.data || []))
      .catch(() => setDoctors([]));
  }, []);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await appointmentApi.create(data);
      toast('success', 'Appointment booked successfully');
    } catch (error: any) {
      toast('error', error.response?.data?.message || 'Booking failed');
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
          <Select label="Doctor" {...register('doctorId')} options={doctors.map((d) => ({ label: d.userId || d.doctorId, value: d._id || d.id }))} error={errors.doctorId?.message} />
          <Input
            {...register('appointmentDate')}
            type="date"
            label="Appointment Date"
            error={errors.appointmentDate?.message}
          />
          <Input
            {...register('startTime')}
            type="time"
            label="Time"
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

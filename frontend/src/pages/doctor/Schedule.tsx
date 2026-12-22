import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { StatsCard } from '../../components/StatsCard';
import { doctorApi } from '../../api/services';

const DAYS = [
  { label: 'Monday', value: 'Mon' },
  { label: 'Tuesday', value: 'Tue' },
  { label: 'Wednesday', value: 'Wed' },
  { label: 'Thursday', value: 'Thu' },
  { label: 'Friday', value: 'Fri' },
  { label: 'Saturday', value: 'Sat' },
  { label: 'Sunday', value: 'Sun' },
];

export const DoctorSchedule: React.FC = () => {
  const [doctor, setDoctor] = useState<{ doctorId?: string; department?: string; specialization?: string; status?: string; availableDays?: string[]; availableSlots?: string[] } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDoctor = useCallback(async () => {
    try {
      const res = await doctorApi.me();
      setDoctor(res.data.data?.doctor || null);
    } catch {
      setDoctor(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDoctor();
  }, [loadDoctor]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  const availableDays = doctor?.availableDays || [];
  const availableSlots = doctor?.availableSlots || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Schedule</h1>
          <p className="text-secondaryText">Manage your availability and schedule</p>
        </div>
        <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Schedule' }]} />
      </div>

      {!doctor && (
        <div className="card p-6">
          <p className="text-secondaryText">No doctor profile found for the logged-in user.</p>
        </div>
      )}

      {doctor && (
        <>
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-primaryText mb-4">Doctor Availability</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatsCard title="Doctor ID" value={doctor.doctorId || '—'} trend="neutral" variant="primary" />
              <StatsCard title="Department" value={doctor.department || '—'} trend="neutral" variant="success" />
              <StatsCard title="Status" value={doctor.status ? doctor.status.charAt(0).toUpperCase() + doctor.status.slice(1) : '—'} trend="neutral" variant="warning" />
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-semibold text-primaryText mb-4">Weekly Schedule</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-2 text-sm font-medium text-secondaryText">Day</th>
                    <th className="pb-2 text-sm font-medium text-secondaryText">Available Slots</th>
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map((day) => {
                    const isAvailable = availableDays.includes(day.value) || availableDays.includes(day.label);
                    return (
                      <tr key={day.value} className="border-b border-border/50 hover:bg-blue-50 transition-colors">
                        <td className="py-3 text-sm text-primaryText">
                          {isAvailable ? day.label : <span className="text-secondaryText">{day.label}</span>}
                        </td>
                        <td className="py-3 text-sm">
                          {isAvailable
                            ? (availableSlots.length > 0 ? availableSlots.join(', ') : 'No slots configured').toString()
                            : <span className="text-secondaryText">Not available</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {!availableDays.length && (
              <p className="mt-3 text-sm text-secondaryText">No availability days configured. Ask an administrator to set your schedule.</p>
            )}
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-semibold text-primaryText mb-4">Specialization</h3>
            <p className="text-secondaryText">{doctor.specialization || 'Not set'}</p>
          </div>
        </>
      )}
    </div>
  );
};

export default DoctorSchedule;

import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { StatsCard } from '../../components/StatsCard';
import { dashboardApi } from '../../api/services';
import { useAuth } from '../../hooks/useAuth';

export const DoctorProfile: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<{ totalPatients: number; totalAppointments: number }>({ totalPatients: 0, totalAppointments: 0 });
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const response = await dashboardApi.stats();
      const data = response.data.data.stats;
      setStats({
        totalPatients: data.totalPatients ?? 0,
        totalAppointments: data.totalAppointments ?? 0,
      });
    } catch {
      setStats({ totalPatients: 0, totalAppointments: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const name = user?.name || 'Doctor';
  const email = user?.email || '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Profile</h1>
          <p className="text-secondaryText">Your doctor profile settings</p>
        </div>
        <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Profile' }]} />
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-4xl font-bold">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-primaryText">
              {name} {email ? `(${email})` : ''}
            </h2>
            <p className="text-secondaryText">Doctor</p>
          </div>
        </div>
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <StatsCard title="Patients" value={stats.totalPatients} trend="neutral" variant="primary" href="/doctor/patients" />
            <StatsCard title="Appointments" value={stats.totalAppointments} trend="neutral" variant="success" href="/doctor/appointments" />
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorProfile;

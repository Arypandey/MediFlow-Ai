import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { StatsCard } from '../../components/StatsCard';
import { useAuth } from '../../hooks/useAuth';
import { dashboardApi } from '../../api/services';

export const PatientProfile: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<{ totalAppointments: number; medicalRecords: number }>({ totalAppointments: 0, medicalRecords: 0 });
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const response = await dashboardApi.stats();
      const data = response.data.data.stats;
      setStats({
        totalAppointments: data.totalAppointments ?? 0,
        medicalRecords: data.medicalRecords ?? 0,
      });
    } catch {
      setStats({ totalAppointments: 0, medicalRecords: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const name = user?.name || 'Patient';
  const email = user?.email || '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Profile</h1>
          <p className="text-secondaryText">Your patient profile settings</p>
        </div>
        <Breadcrumb items={[{ label: 'Patient' }, { label: 'Profile' }]} />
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
            <p className="text-secondaryText">Patient</p>
          </div>
        </div>
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <StatsCard title="Appointments" value={stats.totalAppointments} trend="neutral" variant="primary" href="/patient/appointments" />
            <StatsCard title="Medical Records" value={stats.medicalRecords} trend="neutral" variant="success" href="/patient/medical-records" />
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientProfile;

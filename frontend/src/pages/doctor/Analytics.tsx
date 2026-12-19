import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { StatsCard } from '../../components/StatsCard';
import { dashboardApi } from '../../api/services';

export const DoctorAnalytics: React.FC = () => {
  const [stats, setStats] = useState<{ totalPatients?: number; totalAppointments?: number; pendingAppointments?: number; pendingPrescriptions?: number; medicalRecords?: number; todayAppointments?: number }>({});
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const res = await dashboardApi.stats();
      setStats(res.data.data.stats || {});
    } catch {
      setStats({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Analytics</h1>
          <p className="text-secondaryText">View your practice analytics</p>
        </div>
        <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Analytics' }]} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Patients" value={stats.totalPatients ?? 0} trend="neutral" variant="success" href="/doctor/patients" />
        <StatsCard title="Total Appointments" value={stats.totalAppointments ?? 0} trend="neutral" variant="primary" href="/doctor/appointments" />
        <StatsCard title="Today's Appointments" value={stats.todayAppointments ?? 0} trend="up" variant="primary" href="/doctor/appointments" />
        <StatsCard title="Pending Appointments" value={stats.pendingAppointments ?? 0} trend="down" variant="warning" href="/doctor/appointments" />
        <StatsCard title="Pending Prescriptions" value={stats.pendingPrescriptions ?? 0} trend="down" variant="warning" href="/doctor/prescriptions" />
        <StatsCard title="Medical Records" value={stats.medicalRecords ?? 0} trend="up" variant="primary" href="/doctor/medical-records" />
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold text-primaryText mb-4">Practice Overview</h3>
        <p className="text-secondaryText">
          Analytics are computed from your appointments, prescriptions, and medical records. Use the cards above to navigate to each section.
        </p>
      </div>
    </div>
  );
};

export default DoctorAnalytics;

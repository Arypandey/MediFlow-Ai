import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatsCard } from '../../components/StatsCard';
import { Breadcrumb } from '../../components/Breadcrumb';
import { dashboardApi } from '../../api/services';

interface PatientDashboardStats {
  totalAppointments: number;
  medicalRecords: number;
  prescriptions: number;
  labReports: number;
}

export const PatientDashboard: React.FC = () => {
  const [stats, setStats] = useState<PatientDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await dashboardApi.stats();
      const data = response.data.data.stats;
      setStats({
        totalAppointments: data.totalAppointments ?? 0,
        medicalRecords: data.medicalRecords ?? 0,
        prescriptions: data.prescriptions ?? 0,
        labReports: data.labReports ?? 0,
      });
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-primaryText">Patient Dashboard</h1>
        <div role="alert" className="card p-6">
          <p className="text-primaryText">Unable to load your health summary.</p>
          <button type="button" onClick={() => void loadStats()} className="mt-4 text-blue-600 hover:underline">
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Patient Dashboard</h1>
          <p className="text-secondaryText">Manage your health and appointments</p>
        </div>
        <Breadcrumb items={[{ label: 'Patient' }, { label: 'Dashboard' }]} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="My Appointments" value={stats?.totalAppointments ?? 0} trend="neutral" variant="primary" href="/patient/appointments" />
        <StatsCard title="Medical Records" value={stats?.medicalRecords ?? 0} trend="neutral" variant="success" href="/patient/medical-records" />
        <StatsCard title="Prescriptions" value={stats?.prescriptions ?? 0} trend="neutral" variant="warning" href="/patient/prescriptions" />
        <StatsCard title="Lab Reports" value={stats?.labReports ?? 0} trend="neutral" variant="primary" href="/patient/lab-reports" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link to="/patient/book" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Book Appointment
            </Link>
            <Link to="/patient/appointments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              View Appointments
            </Link>
            <Link to="/patient/medical-records" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              View Medical Records
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;

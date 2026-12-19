import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatsCard } from '../../components/StatsCard';
import { dashboardApi } from '../../api/services';

interface AdminDashboardStats {
  users: number;
  doctors: number;
  patients: number;
  appointments: number;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await dashboardApi.stats();
      const { stats: data } = response.data.data;
      setStats({
        users: data.totalUsers ?? 0,
        doctors: data.totalDoctors ?? 0,
        patients: data.totalPatients ?? 0,
        appointments: data.totalAppointments ?? 0,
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
        <h1 className="text-2xl font-bold text-primaryText">Admin Dashboard</h1>
        <div role="alert" className="card p-6">
          <p className="text-primaryText">Unable to load dashboard statistics.</p>
          <button type="button" onClick={() => void loadStats()} className="mt-4 text-blue-600 hover:underline">
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Admin Dashboard</h1>
        <p className="text-secondaryText">Overview of your hospital management system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Users" value={stats?.users ?? 0} trend="up" variant="primary" href="/admin/users" />
        <StatsCard title="Doctors" value={stats?.doctors ?? 0} trend="up" variant="success" href="/admin/doctors" />
        <StatsCard title="Patients" value={stats?.patients ?? 0} trend="up" variant="warning" href="/admin/patients" />
        <StatsCard title="Appointments" value={stats?.appointments ?? 0} trend="neutral" variant="primary" href="/admin/appointments" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link to="/admin/doctors" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Manage Doctors
            </Link>
            <Link to="/admin/patients" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Manage Patients
            </Link>
            <Link to="/admin/appointments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              View Appointments
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

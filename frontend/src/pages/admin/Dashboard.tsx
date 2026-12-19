import React, { useEffect, useState } from 'react';
import { StatsCard } from '../../components/StatsCard';
import { dashboardApi } from '../../api/services';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats()
      .then((res: any) => setStats(res.data.data))
      .catch(() => setStats({}))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Admin Dashboard</h1>
        <p className="text-secondaryText">Overview of your hospital management system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Users" value={stats?.users || 0} trend="up" variant="primary" href="/admin/users" />
        <StatsCard title="Doctors" value={stats?.doctors || 0} trend="up" variant="success" href="/admin/doctors" />
        <StatsCard title="Patients" value={stats?.patients || 0} trend="up" variant="warning" href="/admin/patients" />
        <StatsCard title="Appointments" value={stats?.appointments || 0} trend="neutral" variant="primary" href="/admin/appointments" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a href="/admin/doctors" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Manage Doctors
            </a>
            <a href="/admin/patients" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Manage Patients
            </a>
            <a href="/admin/appointments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              View Appointments
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

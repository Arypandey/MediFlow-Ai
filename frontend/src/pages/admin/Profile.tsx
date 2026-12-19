import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { StatsCard } from '../../components/StatsCard';
import { useAuth } from '../../hooks/useAuth';
import { dashboardApi } from '../../api/services';

export const AdminProfile: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<{ totalUsers: number; totalDoctors: number; totalPatients: number }>({ totalUsers: 0, totalDoctors: 0, totalPatients: 0 });
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const response = await dashboardApi.stats();
      const data = response.data.data.stats;
      setStats({
        totalUsers: data.totalUsers ?? 0,
        totalDoctors: data.totalDoctors ?? 0,
        totalPatients: data.totalPatients ?? 0,
      });
    } catch {
      setStats({ totalUsers: 0, totalDoctors: 0, totalPatients: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const name = user?.name || 'Admin User';
  const email = user?.email || '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Profile</h1>
          <p className="text-secondaryText">Your admin profile settings</p>
        </div>
        <Breadcrumb items={[{ label: 'Admin' }, { label: 'Profile' }]} />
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
            <p className="text-secondaryText">System Administrator</p>
          </div>
        </div>
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatsCard title="Total Users" value={stats.totalUsers} trend="neutral" variant="primary" href="/admin/users" />
            <StatsCard title="Total Doctors" value={stats.totalDoctors} trend="neutral" variant="success" href="/admin/doctors" />
            <StatsCard title="Total Patients" value={stats.totalPatients} trend="neutral" variant="warning" href="/admin/patients" />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProfile;

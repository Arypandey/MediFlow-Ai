import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatsCard } from '../../components/StatsCard';
import { Breadcrumb } from '../../components/Breadcrumb';
import { dashboardApi } from '../../api/services';

interface StaffStats {
  totalUsers: number;
  totalAppointments: number;
  pendingPayments: number;
}

export const StaffDashboard: React.FC = () => {
  const [stats, setStats] = useState<StaffStats | null>(null);
  const [, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const response = await dashboardApi.stats();
      const data = response.data.data.stats;
      setStats({
        totalUsers: data.totalUsers ?? 0,
        totalAppointments: data.totalAppointments ?? 0,
        pendingPayments: data.pendingPayments ?? 0,
      });
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const s = stats || { totalUsers: 0, totalAppointments: 0, pendingPayments: 0 };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Staff Dashboard</h1>
          <p className="text-secondaryText">System administration and department management</p>
        </div>
        <Breadcrumb items={[{ label: 'Staff' }, { label: 'Dashboard' }]} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Users" value={s.totalUsers} trend="up" variant="primary" href="/staff/users" />
        <StatsCard title="Departments" value={s.totalAppointments} trend="neutral" variant="success" href="/staff/departments" />
        <StatsCard title="Pending Billing" value={s.pendingPayments} trend="warning" variant="warning" href="/staff/billing" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link to="/staff/users" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Manage Users
            </Link>
            <Link to="/staff/departments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Manage Departments
            </Link>
            <Link to="/staff/billing" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Process Billing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;

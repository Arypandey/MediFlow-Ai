import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatsCard } from '../../components/StatsCard';
import { Breadcrumb } from '../../components/Breadcrumb';
import { dashboardApi } from '../../api/services';

interface ReceptionistStats {
  totalAppointments: number;
  todayAppointments: number;
  pendingAppointments: number;
  totalPatients: number;
  pendingPayments: number;
}

export const ReceptionistDashboard: React.FC = () => {
  const [stats, setStats] = useState<ReceptionistStats | null>(null);
  const [, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const response = await dashboardApi.stats();
      const data = response.data.data.stats;
      setStats({
        totalAppointments: data.totalAppointments ?? 0,
        todayAppointments: data.todayAppointments ?? 0,
        pendingAppointments: data.pendingAppointments ?? 0,
        totalPatients: data.totalPatients ?? 0,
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

  const s = stats || {
    totalAppointments: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    totalPatients: 0,
    pendingPayments: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Receptionist Dashboard</h1>
          <p className="text-secondaryText">Manage appointments and patient check-ins</p>
        </div>
        <Breadcrumb items={[{ label: 'Receptionist' }, { label: 'Dashboard' }]} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Today's Appointments" value={s.todayAppointments} trend="up" variant="primary" href="/receptionist/appointments" />
        <StatsCard title="Scheduled Appointments" value={s.pendingAppointments} trend="neutral" variant="success" href="/receptionist/appointments" />
        <StatsCard title="Pending Billing" value={s.pendingPayments} trend="warning" variant="warning" href="/receptionist/billing" />
        <StatsCard title="Registered Patients" value={s.totalPatients} trend="up" variant="primary" href="/receptionist/patients" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link to="/receptionist/appointments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Manage Appointments
            </Link>
            <Link to="/receptionist/patients" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Register Patient
            </Link>
            <Link to="/receptionist/billing" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Process Billing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;

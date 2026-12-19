import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatsCard } from '../../components/StatsCard';
import { dashboardApi } from '../../api/services';

export const DoctorDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats()
      .then((res: any) => setStats(res.data.data.stats))
      .catch(() => setStats({}))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Doctor Dashboard</h1>
        <p className="text-secondaryText">Manage your appointments and patients</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Today's Appointments" value={stats?.todayAppointments ?? 0} trend="up" variant="primary" href="/doctor/appointments" />
        <StatsCard title="My Patients" value={stats?.totalPatients ?? 0} trend="neutral" variant="success" href="/doctor/patients" />
        <StatsCard title="Pending Prescriptions" value={stats?.pendingPrescriptions ?? 0} trend="down" variant="warning" href="/doctor/prescriptions" />
        <StatsCard title="Medical Records" value={stats?.medicalRecords ?? 0} trend="up" variant="primary" href="/doctor/medical-records" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link to="/doctor/appointments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              View Appointments
            </Link>
            <Link to="/doctor/patients" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Manage Patients
            </Link>
            <Link to="/doctor/prescriptions" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
              Write Prescriptions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;

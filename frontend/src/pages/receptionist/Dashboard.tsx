import React from 'react';
import { StatsCard } from '../../components/StatsCard';
import { Breadcrumb } from '../../components/Breadcrumb';

export const ReceptionistDashboard: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Receptionist Dashboard</h1>
        <p className="text-secondaryText">Manage appointments and patient check-ins</p>
      </div>
      <Breadcrumb items={[{ label: 'Receptionist' }, { label: 'Dashboard' }]} />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard title="Today's Appointments" value="8" trend="up" variant="primary" href="/receptionist/appointments" />
      <StatsCard title="Check-ins" value="5" trend="neutral" variant="success" href="/receptionist/appointments" />
      <StatsCard title="Pending Billing" value="3" trend="warning" variant="warning" href="/receptionist/billing" />
      <StatsCard title="Registered Patients" value="124" trend="up" variant="primary" href="/receptionist/patients" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
        <div className="space-y-3">
          <a href="/receptionist/appointments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            Manage Appointments
          </a>
          <a href="/receptionist/patients" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            Register Patient
          </a>
          <a href="/receptionist/billing" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            Process Billing
          </a>
        </div>
      </div>
    </div>
  </div>
);

export default ReceptionistDashboard;

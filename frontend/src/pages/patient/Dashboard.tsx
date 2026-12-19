import React from 'react';
import { StatsCard } from '../../components/StatsCard';
import { Breadcrumb } from '../../components/Breadcrumb';

export const PatientDashboard: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Patient Dashboard</h1>
        <p className="text-secondaryText">Manage your health and appointments</p>
      </div>
      <Breadcrumb items={[{ label: 'Patient' }, { label: 'Dashboard' }]} />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard title="Upcoming Appointments" value="3" trend="up" variant="primary" href="/patient/appointments" />
      <StatsCard title="Medical Records" value="5" trend="neutral" variant="success" href="/patient/medical-records" />
      <StatsCard title="Prescriptions" value="2" trend="neutral" variant="warning" href="/patient/prescriptions" />
      <StatsCard title="Lab Reports" value="1" trend="neutral" variant="primary" href="/patient/lab-reports" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
        <div className="space-y-3">
          <a href="/patient/book" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            Book Appointment
          </a>
          <a href="/patient/appointments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            View Appointments
          </a>
          <a href="/patient/medical-records" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            View Medical Records
          </a>
        </div>
      </div>
    </div>
  </div>
);

export default PatientDashboard;

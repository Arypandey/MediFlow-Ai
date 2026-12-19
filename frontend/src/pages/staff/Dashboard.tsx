import React from 'react';
import { StatsCard } from '../../components/StatsCard';
import { Breadcrumb } from '../../components/Breadcrumb';

export const StaffDashboard: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Staff Dashboard</h1>
        <p className="text-secondaryText">System administration and department management</p>
      </div>
      <Breadcrumb items={[{ label: 'Staff' }, { label: 'Dashboard' }]} />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard title="Users" value="45" trend="up" variant="primary" href="/staff/users" />
      <StatsCard title="Departments" value="6" trend="neutral" variant="success" href="/staff/departments" />
      <StatsCard title="Pending Billing" value="12" trend="warning" variant="warning" href="/staff/billing" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-primaryText mb-4">Quick Actions</h3>
        <div className="space-y-3">
          <a href="/staff/users" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            Manage Users
          </a>
          <a href="/staff/departments" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            Manage Departments
          </a>
          <a href="/staff/billing" className="block px-4 py-3 border border-border rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm text-primaryText">
            Process Billing
          </a>
        </div>
      </div>
    </div>
  </div>
);

export default StaffDashboard;

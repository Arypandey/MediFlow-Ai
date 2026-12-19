import React from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';

export const StaffDepartments: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Departments</h1>
        <p className="text-secondaryText">Manage hospital departments</p>
      </div>
      <Breadcrumb items={[{ label: 'Staff' }, { label: 'Departments' }]} />
    </div>

    <div className="card p-6">
      <h3 className="text-lg font-semibold text-primaryText mb-4">Departments</h3>
      <p className="text-secondaryText">Department management coming soon.</p>
    </div>
  </div>
);

export default StaffDepartments;

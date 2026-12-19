import React from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';

export const StaffBilling: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Billing</h1>
        <p className="text-secondaryText">Process billing and payments</p>
      </div>
      <Breadcrumb items={[{ label: 'Staff' }, { label: 'Billing' }]} />
    </div>

    <div className="card p-6">
      <h3 className="text-lg font-semibold text-primaryText mb-4">Billing</h3>
      <p className="text-secondaryText">Billing management coming soon.</p>
    </div>
  </div>
);

export default StaffBilling;

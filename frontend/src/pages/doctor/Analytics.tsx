import React from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';

export const DoctorAnalytics: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Analytics</h1>
        <p className="text-secondaryText">View your practice analytics</p>
      </div>
      <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Analytics' }]} />
    </div>

    <div className="card p-6">
      <h3 className="text-lg font-semibold text-primaryText mb-4">Practice Analytics</h3>
      <p className="text-secondaryText">Analytics coming soon.</p>
    </div>
  </div>
);

export default DoctorAnalytics;

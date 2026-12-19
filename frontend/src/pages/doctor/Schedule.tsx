import React from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';

export const DoctorSchedule: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Schedule</h1>
        <p className="text-secondaryText">Manage your availability and schedule</p>
      </div>
      <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Schedule' }]} />
    </div>

    <div className="card p-6">
      <h3 className="text-lg font-semibold text-primaryText mb-4">Weekly Schedule</h3>
      <p className="text-secondaryText">Schedule management coming soon.</p>
    </div>
  </div>
);

export default DoctorSchedule;

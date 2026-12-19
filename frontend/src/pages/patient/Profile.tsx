import React from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { StatsCard } from '../../components/StatsCard';

export const PatientProfile: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Profile</h1>
        <p className="text-secondaryText">Your patient profile settings</p>
      </div>
      <Breadcrumb items={[{ label: 'Patient' }, { label: 'Profile' }]} />
    </div>

    <div className="card p-6">
      <div className="flex items-center gap-6 mb-6">
        <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-4xl font-bold">
          P
        </div>
        <div>
          <h2 className="text-xl font-bold text-primaryText">John Doe</h2>
          <p className="text-secondaryText">Patient</p>
        </div>
      </div>
      <StatsCard title="Appointments" value="3" trend="neutral" variant="primary" />
      <StatsCard title="Medical Records" value="5" trend="neutral" variant="success" />
    </div>
  </div>
);

export default PatientProfile;

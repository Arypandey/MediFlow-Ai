import React from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';

export const DoctorMessages: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Messages</h1>
        <p className="text-secondaryText">Communicate with patients and staff</p>
      </div>
      <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Messages' }]} />
    </div>

    <div className="card p-6">
      <h3 className="text-lg font-semibold text-primaryText mb-4">Inbox</h3>
      <p className="text-secondaryText">No new messages.</p>
    </div>
  </div>
);

export default DoctorMessages;

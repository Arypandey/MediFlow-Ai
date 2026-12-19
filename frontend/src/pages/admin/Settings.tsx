import React from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';

export const AdminSettings: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">Settings</h1>
        <p className="text-secondaryText">System configuration and preferences</p>
      </div>
      <Breadcrumb items={[{ label: 'Admin' }, { label: 'Settings' }]} />
    </div>

    <div className="card p-6">
      <h3 className="text-lg font-semibold text-primaryText mb-4">General Settings</h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-primaryText">System Name</p>
            <p className="text-xs text-secondaryText">Display name across the platform</p>
          </div>
          <input className="border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" defaultValue="MediFlow" onChange={() => {}} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-primaryText">Timezone</p>
            <p className="text-xs text-secondaryText">UTC+5:30 (IST)</p>
          </div>
          <select className="border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-card">
            <option>UTC+5:30 (IST)</option>
            <option>UTC+0</option>
            <option>UTC-5 (EST)</option>
          </select>
        </div>
      </div>
    </div>
  </div>
);

export default AdminSettings;

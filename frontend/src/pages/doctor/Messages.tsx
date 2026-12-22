import React from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { ChatComponent } from '../../components/ChatComponent';

export const DoctorMessages: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">AI Chat Assistant</h1>
          <p className="text-secondaryText">Look up records for patients assigned to you</p>
        </div>
        <Breadcrumb items={[{ label: 'Doctor' }, { label: 'AI Chat' }]} />
      </div>

      <ChatComponent context="doctor" />
    </div>
  );
};

export default DoctorMessages;

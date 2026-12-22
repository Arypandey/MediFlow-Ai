import React from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { ChatComponent } from '../components/ChatComponent';

type ChatRole = 'patient' | 'receptionist';

const roleLabels: Record<ChatRole, string> = {
  patient: 'Patient',
  receptionist: 'Receptionist',
};

export const ChatAssistantPage: React.FC<{ context: ChatRole }> = ({ context }) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-primaryText">AI Chat Assistant</h1>
        <p className="text-secondaryText">Get help with information available to your account</p>
      </div>
      <Breadcrumb items={[{ label: roleLabels[context] }, { label: 'AI Assistant' }]} />
    </div>
    <ChatComponent context={context} />
  </div>
);

export default ChatAssistantPage;

import React from 'react';
import { BookOpen, Users, CalendarX, FileText, CreditCard, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  message?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  variant?: 'default' | 'users' | 'calendar' | 'file' | 'billing' | 'alert';
}

const iconMap: Record<string, React.ElementType> = {
  users: Users,
  calendar: CalendarX,
  file: FileText,
  billing: CreditCard,
  alert: AlertCircle,
  default: BookOpen,
};

export const EmptyState: React.FC<EmptyStateProps> = ({ title, message, action, icon, variant = 'default' }) => {
  const Icon = iconMap[variant];
  return (
    <div className="card p-12 text-center">
      {icon || (
        <div className={`w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mx-auto mb-4 mx-auto`}>
          <Icon data-testid="empty-state-icon" className="w-8 h-8" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-primaryText mb-2">{title}</h3>
      {message && <p className="text-secondaryText mb-6">{message}</p>}
      {action && <div>{action}</div>}
    </div>
  );
};

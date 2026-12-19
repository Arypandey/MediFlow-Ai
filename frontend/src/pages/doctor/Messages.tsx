import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { notificationApi } from '../../api/services';

interface Notification {
  _id?: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link: string;
  createdAt?: string;
}

export const DoctorMessages: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await notificationApi.list({ page: 1, limit: 50 });
      setNotifications(res.data.data?.items || res.data.data?.notifications || []);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Messages</h1>
          <p className="text-secondaryText">Communicate with patients and staff</p>
        </div>
        <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Messages' }]} />
      </div>

      <div className="card p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-2 text-sm font-medium text-secondaryText">Message</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Type</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Status</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Time</th>
              </tr>
            </thead>
            <tbody>
              {notifications.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-secondaryText">No new messages.</td>
                </tr>
              ) : (
                notifications.map((n) => (
                  <tr key={n._id} className="border-b border-border/50 hover:bg-blue-50 transition-colors">
                    <td className="py-3 text-sm text-primaryText">{n.title}</td>
                    <td className="py-3 text-sm text-secondaryText">{n.type}</td>
                    <td className="py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          n.isRead ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {n.isRead ? 'Read' : 'Unread'}
                      </span>
                    </td>
                    <td className="py-3 text-sm text-secondaryText">{n.createdAt || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DoctorMessages;

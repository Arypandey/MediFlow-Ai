import { Notification } from '../models/Notification';

export const notificationService = {
  getNotificationById: async (id: string) => {
    return Notification.findById(id);
  },

  listNotifications: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments(filter),
    ]);
    return { items: notifications, total, page, limit };
  },

  createNotification: async (data: any) => {
    const notification = new Notification(data);
    return notification.save();
  },

  markRead: async (id: string) => {
    return Notification.findByIdAndUpdate(id, { isRead: true }, { new: true });
  },

  deleteNotification: async (id: string) => {
    return Notification.findByIdAndDelete(id);
  },
};

export default notificationService;

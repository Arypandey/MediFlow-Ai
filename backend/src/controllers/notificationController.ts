import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { notificationService } from '../services/notificationService';

export const notificationController = {
  listNotifications: async (req: AuthRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const filter: any = { userId: req.userId };
      if (req.query.isRead !== undefined) filter.isRead = req.query.isRead === 'true';
      const result = await notificationService.listNotifications(filter, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createNotification: async (req: Request, res: Response) => {
    try {
      const notification = await notificationService.createNotification(req.body);
      res.status(201).json({ success: true, data: { notification } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  markRead: async (req: AuthRequest, res: Response) => {
    try {
      const existing = await notificationService.getNotificationById(req.params.id);
      if (!existing) {
        res.status(404).json({ success: false, message: 'Notification not found' });
        return;
      }
      if (existing.userId.toString() !== req.userId) {
        res.status(403).json({ success: false, message: 'Forbidden: can only update your own notifications' });
        return;
      }
      const notification = await notificationService.markRead(req.params.id);
      res.json({ success: true, data: { notification } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteNotification: async (req: AuthRequest, res: Response) => {
    try {
      const existing = await notificationService.getNotificationById(req.params.id);
      if (!existing) {
        res.status(404).json({ success: false, message: 'Notification not found' });
        return;
      }
      if (existing.userId.toString() !== req.userId && req.user?.role !== 'admin') {
        res.status(403).json({ success: false, message: 'Forbidden: can only delete your own notifications' });
        return;
      }
      await notificationService.deleteNotification(req.params.id);
      res.json({ success: true, message: 'Notification deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default notificationController;

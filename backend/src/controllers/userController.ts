import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { userService } from '../services/userService';

export const userController = {
  listUsers: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await userService.listUsers({}, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getUserById: async (req: AuthRequest, res: Response) => {
    try {
      const user = await userService.getUserById(req.params.id);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      if (!['admin', 'staff'].includes(req.user?.role || '') && user._id.toString() !== req.userId) {
        res.status(403).json({ success: false, message: 'Forbidden: can only view your own user profile' });
        return;
      }
      res.json({ success: true, data: { user } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createUser: async (req: AuthRequest, res: Response) => {
    try {
      if (req.user?.role === 'staff' && req.body.role === 'admin') {
        res.status(403).json({ success: false, message: 'Only admins can create admin accounts' });
        return;
      }
      const user = await userService.createUser(req.body);
      res.status(201).json({ success: true, data: { user } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateUser: async (req: AuthRequest, res: Response) => {
    try {
      if (req.user?.role === 'staff' && Object.prototype.hasOwnProperty.call(req.body, 'role')) {
        res.status(403).json({ success: false, message: 'Only admins can change user roles' });
        return;
      }
      const user = await userService.updateUser(req.params.id, req.body);
      res.json({ success: true, data: { user } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteUser: async (req: Request, res: Response) => {
    try {
      await userService.deleteUser(req.params.id);
      res.json({ success: true, message: 'User deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default userController;

import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { dashboardService } from '../services/dashboardService';

export const dashboardController = {
  getStats: async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId || '';
      const role = req.user?.role || 'patient';
      const stats = await dashboardService.getStats(role, userId);
      res.json({ success: true, data: { stats } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default dashboardController;

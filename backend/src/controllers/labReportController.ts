import { Request, Response } from 'express';
import { labReportService } from '../services/labReportService';

export const labReportController = {
  listLabReports: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await labReportService.listLabReports({}, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getLabReportById: async (req: Request, res: Response) => {
    try {
      const report = await labReportService.getLabReportById(req.params.id);
      if (!report) {
        res.status(404).json({ success: false, message: 'Lab report not found' });
        return;
      }
      res.json({ success: true, data: { report } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createLabReport: async (req: Request, res: Response) => {
    try {
      const report = await labReportService.createLabReport(req.body);
      res.status(201).json({ success: true, data: { report } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateLabReport: async (req: Request, res: Response) => {
    try {
      const report = await labReportService.updateLabReport(req.params.id, req.body);
      res.json({ success: true, data: { report } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteLabReport: async (req: Request, res: Response) => {
    try {
      await labReportService.deleteLabReport(req.params.id);
      res.json({ success: true, message: 'Lab report deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default labReportController;

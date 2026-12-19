import { Request, Response } from 'express';
import { medicalRecordService } from '../services/medicalRecordService';

export const medicalRecordController = {
  listMedicalRecords: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await medicalRecordService.listMedicalRecords({}, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getMedicalRecordById: async (req: Request, res: Response) => {
    try {
      const record = await medicalRecordService.getMedicalRecordById(req.params.id);
      if (!record) {
        res.status(404).json({ success: false, message: 'Medical record not found' });
        return;
      }
      res.json({ success: true, data: { record } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createMedicalRecord: async (req: Request, res: Response) => {
    try {
      const record = await medicalRecordService.createMedicalRecord(req.body);
      res.status(201).json({ success: true, data: { record } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateMedicalRecord: async (req: Request, res: Response) => {
    try {
      const record = await medicalRecordService.updateMedicalRecord(req.params.id, req.body);
      res.json({ success: true, data: { record } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteMedicalRecord: async (req: Request, res: Response) => {
    try {
      await medicalRecordService.deleteMedicalRecord(req.params.id);
      res.json({ success: true, message: 'Medical record deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default medicalRecordController;

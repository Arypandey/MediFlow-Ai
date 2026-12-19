import { Request, Response } from 'express';
import { prescriptionService } from '../services/prescriptionService';

export const prescriptionController = {
  listPrescriptions: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await prescriptionService.listPrescriptions({}, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPrescriptionById: async (req: Request, res: Response) => {
    try {
      const prescription = await prescriptionService.getPrescriptionById(req.params.id);
      if (!prescription) {
        res.status(404).json({ success: false, message: 'Prescription not found' });
        return;
      }
      res.json({ success: true, data: { prescription } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createPrescription: async (req: Request, res: Response) => {
    try {
      const prescription = await prescriptionService.createPrescription(req.body);
      res.status(201).json({ success: true, data: { prescription } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updatePrescription: async (req: Request, res: Response) => {
    try {
      const prescription = await prescriptionService.updatePrescription(req.params.id, req.body);
      res.json({ success: true, data: { prescription } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deletePrescription: async (req: Request, res: Response) => {
    try {
      await prescriptionService.deletePrescription(req.params.id);
      res.json({ success: true, message: 'Prescription deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default prescriptionController;

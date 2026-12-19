import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { doctorService } from '../services/doctorService';

export const doctorController = {
  listDoctors: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || '';
      const result = await doctorService.listDoctors({}, page, limit, search);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getDoctorById: async (req: Request, res: Response) => {
    try {
      const doctor = await doctorService.getDoctorById(req.params.id);
      if (!doctor) {
        res.status(404).json({ success: false, message: 'Doctor not found' });
        return;
      }
      res.json({ success: true, data: { doctor } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getDoctorByUserId: async (req: AuthRequest, res: Response) => {
    try {
      const doctor = await doctorService.getDoctorByUserId(req.userId || '');
      if (!doctor) {
        res.status(404).json({ success: false, message: 'Doctor profile not found' });
        return;
      }
      res.json({ success: true, data: { doctor } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createDoctor: async (req: Request, res: Response) => {
    try {
      const doctor = await doctorService.createDoctor(req.body);
      res.status(201).json({ success: true, data: { doctor } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateDoctor: async (req: Request, res: Response) => {
    try {
      const doctor = await doctorService.updateDoctor(req.params.id, req.body);
      res.json({ success: true, data: { doctor } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteDoctor: async (req: Request, res: Response) => {
    try {
      await doctorService.deleteDoctor(req.params.id);
      res.json({ success: true, message: 'Doctor deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default doctorController;

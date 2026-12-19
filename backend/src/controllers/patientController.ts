import { Request, Response } from 'express';
import { patientService } from '../services/patientService';

export const patientController = {
  listPatients: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await patientService.listPatients({}, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPatientById: async (req: Request, res: Response) => {
    try {
      const patient = await patientService.getPatientById(req.params.id);
      if (!patient) {
        res.status(404).json({ success: false, message: 'Patient not found' });
        return;
      }
      res.json({ success: true, data: { patient } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createPatient: async (req: Request, res: Response) => {
    try {
      const patient = await patientService.createPatient(req.body);
      res.status(201).json({ success: true, data: { patient } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updatePatient: async (req: Request, res: Response) => {
    try {
      const patient = await patientService.updatePatient(req.params.id, req.body);
      res.json({ success: true, data: { patient } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deletePatient: async (req: Request, res: Response) => {
    try {
      await patientService.deletePatient(req.params.id);
      res.json({ success: true, message: 'Patient deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default patientController;

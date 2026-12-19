import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { patientService } from '../services/patientService';

export const patientController = {
  listPatients: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || '';
      const result = await patientService.listPatients({}, page, limit, search);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPatientById: async (req: AuthRequest, res: Response) => {
    try {
      const patient = await patientService.getPatientById(req.params.id);
      if (!patient) {
        res.status(404).json({ success: false, message: 'Patient not found' });
        return;
      }

      // Patients can only view their own profile
      if (req.user?.role === 'patient') {
        const ownPatient = await patientService.getPatientByUserId(req.userId || '');
        if (!ownPatient || ownPatient._id.toString() !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own profile' });
          return;
        }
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

  updatePatient: async (req: AuthRequest, res: Response) => {
    try {
      const patient = await patientService.getPatientById(req.params.id);
      if (!patient) {
        res.status(404).json({ success: false, message: 'Patient not found' });
        return;
      }

      // Patients can only update their own profile
      if (req.user?.role === 'patient') {
        const ownPatient = await patientService.getPatientByUserId(req.userId || '');
        if (!ownPatient || ownPatient._id.toString() !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own profile' });
          return;
        }
      }

      const updatedPatient = await patientService.updatePatient(req.params.id, req.body);
      res.json({ success: true, data: { patient: updatedPatient } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deletePatient: async (req: AuthRequest, res: Response) => {
    try {
      const patient = await patientService.getPatientById(req.params.id);
      if (!patient) {
        res.status(404).json({ success: false, message: 'Patient not found' });
        return;
      }

      // Patients can only delete their own profile
      if (req.user?.role === 'patient') {
        const ownPatient = await patientService.getPatientByUserId(req.userId || '');
        if (!ownPatient || ownPatient._id.toString() !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own profile' });
          return;
        }
      }

      await patientService.deletePatient(req.params.id);
      res.json({ success: true, message: 'Patient deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default patientController;

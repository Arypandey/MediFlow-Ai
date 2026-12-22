import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Appointment } from '../models/Appointment';
import { Doctor } from '../models/Doctor';
import { patientService } from '../services/patientService';

export const patientController = {
  listPatients: async (req: AuthRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || '';
      const filter: Record<string, unknown> = {};
      if (req.user?.role === 'patient') filter.userId = req.userId || '';
      if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        if (!doctor) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        const patientIds = await Appointment.distinct('patientId', { doctorId: doctor._id });
        filter._id = { $in: patientIds };
      }
      const result = await patientService.listPatients(filter, page, limit, search);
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


      if (req.user?.role === 'patient') {
        const ownPatient = await patientService.getPatientByUserId(req.userId || '');
        if (!ownPatient || ownPatient._id.toString() !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own profile' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        const assignedAppointment = doctor && await Appointment.exists({
          doctorId: doctor._id,
          patientId: patient._id,
        });
        if (!assignedAppointment) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view patients with your appointments' });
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

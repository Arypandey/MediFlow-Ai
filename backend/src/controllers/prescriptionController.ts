import mongoose from 'mongoose';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Doctor } from '../models/Doctor';
import { prescriptionService } from '../services/prescriptionService';
import { patientService } from '../services/patientService';

export const prescriptionController = {
  listPrescriptions: async (req: AuthRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const filter: any = {};
      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        filter.patientId = patient._id;
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        filter.doctorId = doctor._id;
      }
      const result = await prescriptionService.listPrescriptions(filter, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPrescriptionById: async (req: AuthRequest, res: Response) => {
    try {
      const prescription = await prescriptionService.getPrescriptionById(req.params.id);
      if (!prescription) {
        res.status(404).json({ success: false, message: 'Prescription not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(prescription.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own prescriptions' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(prescription.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own prescriptions' });
          return;
        }
      }

      res.json({ success: true, data: { prescription } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createPrescription: async (req: AuthRequest, res: Response) => {
    try {
      const prescriptionData = { ...req.body };
      if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        if (!doctor) {
          res.status(400).json({ success: false, message: 'Doctor profile not found' });
          return;
        }
        prescriptionData.doctorId = doctor._id;
      }
      const prescription = await prescriptionService.createPrescription(prescriptionData);
      res.status(201).json({ success: true, data: { prescription } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updatePrescription: async (req: AuthRequest, res: Response) => {
    try {
      const prescription = await prescriptionService.getPrescriptionById(req.params.id);
      if (!prescription) {
        res.status(404).json({ success: false, message: 'Prescription not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(prescription.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own prescriptions' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(prescription.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own prescriptions' });
          return;
        }
      }

      const updates = { ...req.body };
      if (req.user?.role === 'doctor') {
        delete updates.patientId;
        delete updates.doctorId;
      }
      const updatedPrescription = await prescriptionService.updatePrescription(req.params.id, updates);
      res.json({ success: true, data: { prescription: updatedPrescription } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deletePrescription: async (req: AuthRequest, res: Response) => {
    try {
      const prescription = await prescriptionService.getPrescriptionById(req.params.id);
      if (!prescription) {
        res.status(404).json({ success: false, message: 'Prescription not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(prescription.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own prescriptions' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(prescription.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own prescriptions' });
          return;
        }
      }

      await prescriptionService.deletePrescription(req.params.id);
      res.json({ success: true, message: 'Prescription deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default prescriptionController;

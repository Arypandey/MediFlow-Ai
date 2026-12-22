import mongoose from 'mongoose';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Appointment } from '../models/Appointment';
import { Doctor } from '../models/Doctor';
import { medicalRecordService } from '../services/medicalRecordService';
import { patientService } from '../services/patientService';

export const medicalRecordController = {
  listMedicalRecords: async (req: AuthRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const filter: any = {};
      if (req.query.appointmentId) filter.appointmentId = req.query.appointmentId;
      if (req.query.patientId) filter.patientId = req.query.patientId;
      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        filter.patientId = patient._id;
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        if (!doctor) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        filter.doctorId = doctor._id;
      }
      const result = await medicalRecordService.listMedicalRecords(filter, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getMedicalRecordById: async (req: AuthRequest, res: Response) => {
    try {
      const record = await medicalRecordService.getMedicalRecordById(req.params.id);
      if (!record) {
        res.status(404).json({ success: false, message: 'Medical record not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(record.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own medical records' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(record.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own medical records' });
          return;
        }
      }

      res.json({ success: true, data: { record } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createMedicalRecord: async (req: AuthRequest, res: Response) => {
    try {
      const recordData = { ...req.body };
      if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        if (!doctor) {
          res.status(400).json({ success: false, message: 'Doctor profile not found' });
          return;
        }
        if (!recordData.appointmentId) {
          res.status(400).json({ success: false, message: 'Appointment is required for a medical record' });
          return;
        }
        const appointment = await Appointment.findOne({
          _id: recordData.appointmentId,
          doctorId: doctor._id,
        }).select('patientId');
        if (!appointment) {
          res.status(403).json({ success: false, message: 'Medical records can only be created for your appointments' });
          return;
        }
        recordData.patientId = appointment.patientId;
        recordData.doctorId = doctor._id;
      }
      const record = await medicalRecordService.createMedicalRecord(recordData);
      res.status(201).json({ success: true, data: { record } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateMedicalRecord: async (req: AuthRequest, res: Response) => {
    try {
      const record = await medicalRecordService.getMedicalRecordById(req.params.id);
      if (!record) {
        res.status(404).json({ success: false, message: 'Medical record not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(record.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own medical records' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(record.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own medical records' });
          return;
        }
      }

      const updates = { ...req.body };
      if (req.user?.role === 'doctor') {
        delete updates.patientId;
        delete updates.doctorId;
        delete updates.appointmentId;
      }
      const updatedRecord = await medicalRecordService.updateMedicalRecord(req.params.id, updates);
      res.json({ success: true, data: { record: updatedRecord } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteMedicalRecord: async (req: AuthRequest, res: Response) => {
    try {
      const record = await medicalRecordService.getMedicalRecordById(req.params.id);
      if (!record) {
        res.status(404).json({ success: false, message: 'Medical record not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(record.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own medical records' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(record.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own medical records' });
          return;
        }
      }

      await medicalRecordService.deleteMedicalRecord(req.params.id);
      res.json({ success: true, message: 'Medical record deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default medicalRecordController;

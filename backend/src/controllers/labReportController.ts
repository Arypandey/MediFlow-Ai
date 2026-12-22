import mongoose from 'mongoose';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Doctor } from '../models/Doctor';
import { labReportService } from '../services/labReportService';
import { patientService } from '../services/patientService';

export const labReportController = {
  listLabReports: async (req: AuthRequest, res: Response) => {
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
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        if (!doctor) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        filter.doctorId = doctor._id;
      }
      const result = await labReportService.listLabReports(filter, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getLabReportById: async (req: AuthRequest, res: Response) => {
    try {
      const report = await labReportService.getLabReportById(req.params.id);
      if (!report) {
        res.status(404).json({ success: false, message: 'Lab report not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(report.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own lab reports' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(report.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own lab reports' });
          return;
        }
      }

      res.json({ success: true, data: { report } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createLabReport: async (req: AuthRequest, res: Response) => {
    try {
      const reportData = { ...req.body };
      if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        if (!doctor) {
          res.status(400).json({ success: false, message: 'Doctor profile not found' });
          return;
        }
        reportData.doctorId = doctor._id;
      }
      const report = await labReportService.createLabReport(reportData);
      res.status(201).json({ success: true, data: { report } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateLabReport: async (req: AuthRequest, res: Response) => {
    try {
      const report = await labReportService.getLabReportById(req.params.id);
      if (!report) {
        res.status(404).json({ success: false, message: 'Lab report not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(report.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own lab reports' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(report.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own lab reports' });
          return;
        }
      }

      const updates = { ...req.body };
      if (req.user?.role === 'doctor') {
        delete updates.patientId;
        delete updates.doctorId;
      }
      const updatedReport = await labReportService.updateLabReport(req.params.id, updates);
      res.json({ success: true, data: { report: updatedReport } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteLabReport: async (req: AuthRequest, res: Response) => {
    try {
      const report = await labReportService.getLabReportById(req.params.id);
      if (!report) {
        res.status(404).json({ success: false, message: 'Lab report not found' });
        return;
      }

      const refId = (ref: any): string | undefined => {
        if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
        if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
        return undefined;
      };

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(report.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own lab reports' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(report.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own lab reports' });
          return;
        }
      }

      await labReportService.deleteLabReport(req.params.id);
      res.json({ success: true, message: 'Lab report deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default labReportController;

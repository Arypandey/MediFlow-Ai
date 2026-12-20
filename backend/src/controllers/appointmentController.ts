import mongoose from 'mongoose';
import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Patient } from '../models/Patient';
import { Doctor } from '../models/Doctor';
import { Payment } from '../models/Payment';
import { appointmentService } from '../services/appointmentService';
import { patientService } from '../services/patientService';

const refId = (ref: any): string | undefined => {
  if (ref instanceof mongoose.Types.ObjectId) return ref.toString();
  if (ref && typeof ref === 'object' && ref._id) return ref._id.toString();
  return undefined;
};

export const appointmentController = {
  listAppointments: async (req: AuthRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || '';
      const filter: any = {};
      if (req.query.doctorId) filter.doctorId = req.query.doctorId;
      if (req.query.status) filter.status = req.query.status;
      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        filter.patientId = patient._id;
      } else if (req.query.patientId) {
        filter.patientId = req.query.patientId;
      }
      const result = await appointmentService.listAppointments(filter, page, limit, search);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAppointmentById: async (req: AuthRequest, res: Response) => {
    try {
      const appointment = await appointmentService.getAppointmentById(req.params.id);
      if (!appointment) {
        res.status(404).json({ success: false, message: 'Appointment not found' });
        return;
      }

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(appointment.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own appointments' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(appointment.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own appointments' });
          return;
        }
      }

      res.json({ success: true, data: { appointment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createAppointment: async (req: AuthRequest, res: Response) => {
    try {
      const appointmentData = { ...req.body };
      if (req.user?.role === 'patient') {
        const patient = await Patient.findOne({ userId: req.userId });
        if (!patient) {
          res.status(400).json({ success: false, message: 'Patient profile not found' });
          return;
        }
        appointmentData.patientId = patient._id;
      }

      const appointment = await appointmentService.createAppointment(appointmentData);

      // Auto-create a pending payment for the appointment so billing reflects
      // the patient's admission/visit. Admin can view and mark it paid.
      try {
        const doctor = await Doctor.findById(appointmentData.doctorId);
        await Payment.create({
          patientId: appointmentData.patientId,
          appointmentId: appointment._id,
          amount: doctor?.consultationFee ?? appointmentData.fee ?? 0,
          type: 'consultation',
          status: 'pending',
          transactionId: `TXN-${String(appointment._id).slice(-6).toUpperCase()}`,
        });
      } catch (paymentError) {
        // Non-fatal: appointment is still created even if payment seeding fails.
        console.error('Payment record creation failed:', paymentError);
      }

      res.status(201).json({ success: true, data: { appointment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateAppointment: async (req: AuthRequest, res: Response) => {
    try {
      const appointment = await appointmentService.getAppointmentById(req.params.id);
      if (!appointment) {
        res.status(404).json({ success: false, message: 'Appointment not found' });
        return;
      }

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(appointment.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own appointments' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(appointment.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only update your own appointments' });
          return;
        }
      }

      const updatedAppointment = await appointmentService.updateAppointment(req.params.id, req.body);
      res.json({ success: true, data: { appointment: updatedAppointment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteAppointment: async (req: AuthRequest, res: Response) => {
    try {
      const appointment = await appointmentService.getAppointmentById(req.params.id);
      if (!appointment) {
        res.status(404).json({ success: false, message: 'Appointment not found' });
        return;
      }

      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || refId(appointment.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own appointments' });
          return;
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId });
        if (!doctor || refId(appointment.doctorId) !== doctor._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only delete your own appointments' });
          return;
        }
      }

      await appointmentService.deleteAppointment(req.params.id);
      res.json({ success: true, message: 'Appointment deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default appointmentController;

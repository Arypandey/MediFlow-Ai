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
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        if (!doctor) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        filter.doctorId = doctor._id;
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
      const { bloodGroup, medicalHistory, allergies, ...appointmentData } = req.body;
      if (req.user?.role === 'patient') {
        const patient = await Patient.findOne({ userId: req.userId });
        if (!patient) {
          res.status(400).json({ success: false, message: 'Patient profile not found' });
          return;
        }
        appointmentData.patientId = patient._id;
        let patientChanged = false;
        if (bloodGroup) {
          patient.bloodGroup = bloodGroup;
          patientChanged = true;
        }
        if (typeof medicalHistory === 'string' && medicalHistory.trim()) {
          const existingEntries = patient.medicalHistory
            .split(/\r?\n/)
            .map((entry) => entry.trim())
            .filter(Boolean);
          const incomingEntries = medicalHistory
            .split(/\r?\n/)
            .map((entry: string) => entry.trim())
            .filter(Boolean);
          for (const entry of incomingEntries) {
            if (!existingEntries.some((existing) => existing.toLowerCase() === entry.toLowerCase())) {
              existingEntries.push(entry);
              patientChanged = true;
            }
          }
          patient.medicalHistory = existingEntries.join('\n');
        }
        if (typeof allergies === 'string' && allergies.trim()) {
          const existingAllergies = patient.allergies;
          for (const allergy of allergies.split(/[,\n;]+/).map((value: string) => value.trim()).filter(Boolean)) {
            if (!existingAllergies.some((existing) => existing.toLowerCase() === allergy.toLowerCase())) {
              existingAllergies.push(allergy);
              patientChanged = true;
            }
          }
        }
        if (patientChanged) {
          await patient.save();
        }
      } else if (req.user?.role === 'doctor') {
        const doctor = await Doctor.findOne({ userId: req.userId }).select('_id');
        if (!doctor) {
          res.status(400).json({ success: false, message: 'Doctor profile not found' });
          return;
        }
        appointmentData.doctorId = doctor._id;
      }
      const appointment = await appointmentService.createAppointment(appointmentData);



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

      const updates = { ...req.body };
      if (req.user?.role === 'doctor') {
        delete updates.patientId;
        delete updates.doctorId;
      }
      const updatedAppointment = await appointmentService.updateAppointment(req.params.id, updates);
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

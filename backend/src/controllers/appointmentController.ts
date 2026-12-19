import { Request, Response } from 'express';
import { appointmentService } from '../services/appointmentService';

export const appointmentController = {
  listAppointments: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const filter: any = {};
      if (req.query.patientId) filter.patientId = req.query.patientId;
      if (req.query.doctorId) filter.doctorId = req.query.doctorId;
      if (req.query.status) filter.status = req.query.status;
      const result = await appointmentService.listAppointments(filter, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAppointmentById: async (req: Request, res: Response) => {
    try {
      const appointment = await appointmentService.getAppointmentById(req.params.id);
      if (!appointment) {
        res.status(404).json({ success: false, message: 'Appointment not found' });
        return;
      }
      res.json({ success: true, data: { appointment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createAppointment: async (req: Request, res: Response) => {
    try {
      const appointment = await appointmentService.createAppointment(req.body);
      res.status(201).json({ success: true, data: { appointment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateAppointment: async (req: Request, res: Response) => {
    try {
      const appointment = await appointmentService.updateAppointment(req.params.id, req.body);
      res.json({ success: true, data: { appointment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteAppointment: async (req: Request, res: Response) => {
    try {
      await appointmentService.deleteAppointment(req.params.id);
      res.json({ success: true, message: 'Appointment deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default appointmentController;

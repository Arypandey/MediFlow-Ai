import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { patientService } from '../services/patientService';
import { paymentService } from '../services/paymentService';

const referenceId = (value: any): string | undefined => {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && value._id) return value._id.toString();
  return undefined;
};

export const paymentController = {
  listPayments: async (req: AuthRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const filter: Record<string, unknown> = {};
      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient) {
          res.json({ success: true, data: { items: [], total: 0, page, limit } });
          return;
        }
        filter.patientId = patient._id;
      }
      const result = await paymentService.listPayments(filter, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPaymentById: async (req: AuthRequest, res: Response) => {
    try {
      const payment = await paymentService.getPaymentById(req.params.id);
      if (!payment) {
        res.status(404).json({ success: false, message: 'Payment not found' });
        return;
      }
      if (req.user?.role === 'patient') {
        const patient = await patientService.getPatientByUserId(req.userId || '');
        if (!patient || referenceId(payment.patientId) !== patient._id.toString()) {
          res.status(403).json({ success: false, message: 'Forbidden: can only view your own payments' });
          return;
        }
      }
      res.json({ success: true, data: { payment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createPayment: async (req: Request, res: Response) => {
    try {
      const payment = await paymentService.createPayment(req.body);
      res.status(201).json({ success: true, data: { payment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updatePayment: async (req: Request, res: Response) => {
    try {
      const payment = await paymentService.updatePayment(req.params.id, req.body);
      res.json({ success: true, data: { payment } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deletePayment: async (req: Request, res: Response) => {
    try {
      await paymentService.deletePayment(req.params.id);
      res.json({ success: true, message: 'Payment deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default paymentController;

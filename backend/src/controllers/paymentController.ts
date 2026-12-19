import { Request, Response } from 'express';
import { paymentService } from '../services/paymentService';

export const paymentController = {
  listPayments: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await paymentService.listPayments({}, page, limit);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPaymentById: async (req: Request, res: Response) => {
    try {
      const payment = await paymentService.getPaymentById(req.params.id);
      if (!payment) {
        res.status(404).json({ success: false, message: 'Payment not found' });
        return;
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

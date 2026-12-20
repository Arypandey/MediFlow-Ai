import { Payment } from '../models/Payment';

export const paymentService = {
  listPayments: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate('patientId', 'patientId')
        .populate('appointmentId')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Payment.countDocuments(filter),
    ]);
    return { items: payments, total, page, limit };
  },

  getPaymentById: async (id: string) => {
    return Payment.findById(id).populate('patientId').populate('appointmentId');
  },

  createPayment: async (data: any) => {
    const payment = new Payment(data);
    return payment.save();
  },

  updatePayment: async (id: string, data: any) => {
    // When a payment is marked paid, record the paid timestamp.
    if (data.status === 'paid' && !data.paidAt) {
      data.paidAt = new Date();
    }
    return Payment.findByIdAndUpdate(id, data, { new: true });
  },

  deletePayment: async (id: string) => {
    return Payment.findByIdAndDelete(id);
  },
};

export default paymentService;

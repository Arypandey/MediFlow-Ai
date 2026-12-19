import mongoose, { Schema, Document, Model } from 'mongoose';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentType = 'consultation' | 'lab' | 'medicine' | 'other';

export interface IPayment extends Document {
  patientId: mongoose.Types.ObjectId;
  appointmentId: mongoose.Types.ObjectId;
  amount: number;
  type: PaymentType;
  status: PaymentStatus;
  transactionId: string;
  paidAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment' },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['consultation', 'lab', 'medicine', 'other'], required: true },
    status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
    transactionId: { type: String, required: true, unique: true },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

paymentSchema.index({ patientId: 1 });
paymentSchema.index({ transactionId: 1 }, { unique: true });

export const Payment: Model<IPayment> = mongoose.models.Payment || mongoose.model<IPayment>('Payment', paymentSchema);

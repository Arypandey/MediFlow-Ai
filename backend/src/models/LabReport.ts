import mongoose, { Schema, Document, Model } from 'mongoose';

export type LabReportStatus = 'pending' | 'completed' | 'delivered';

export interface ILabReport extends Document {
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  appointmentId: mongoose.Types.ObjectId;
  testName: string;
  status: LabReportStatus;
  result: string;
  reportUrl: string;
  notes: string;
  generatedAt: Date;
}

const labReportSchema = new Schema<ILabReport>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment' },
    testName: { type: String, required: true },
    status: { type: String, enum: ['pending', 'completed', 'delivered'], default: 'pending' },
    result: { type: String, default: '' },
    reportUrl: { type: String, default: '' },
    notes: { type: String, default: '' },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

labReportSchema.index({ patientId: 1 });
labReportSchema.index({ status: 1 });

export const LabReport: Model<ILabReport> = mongoose.models.LabReport || mongoose.model<ILabReport>('LabReport', labReportSchema);

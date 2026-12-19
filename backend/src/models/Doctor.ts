import mongoose, { Schema, Document, Model } from 'mongoose';

export type DoctorStatus = 'available' | 'busy' | 'off' | 'on-leave';

export interface IDoctor extends Document {
  userId: mongoose.Types.ObjectId;
  doctorId: string;
  department: string;
  specialization: string;
  experience: number;
  consultationFee: number;
  status: DoctorStatus;
  availableDays: string[];
  availableSlots: string[];
  bio: string;
}

const doctorSchema = new Schema<IDoctor>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    doctorId: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    specialization: { type: String, required: true },
    experience: { type: Number, required: true, default: 0 },
    consultationFee: { type: Number, required: true, default: 0 },
    status: { type: String, enum: ['available', 'busy', 'off', 'on-leave'], default: 'available' },
    availableDays: { type: [String], default: [] },
    availableSlots: { type: [String], default: [] },
    bio: { type: String, default: '' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

doctorSchema.index({ doctorId: 1 }, { unique: true });
doctorSchema.index({ userId: 1 });
doctorSchema.index({ department: 1 });

export const Doctor: Model<IDoctor> = mongoose.models.Doctor || mongoose.model<IDoctor>('Doctor', doctorSchema);

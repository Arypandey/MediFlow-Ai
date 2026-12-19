import mongoose, { Schema, Document, Model } from 'mongoose';

export type DepartmentStatus = 'active' | 'inactive';

export interface IDepartment extends Document {
  name: string;
  description?: string;
  status: DepartmentStatus;
  doctorCount: number;
}

const departmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    doctorCount: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

export const Department: Model<IDepartment> =
  mongoose.models.Department || mongoose.model<IDepartment>('Department', departmentSchema);

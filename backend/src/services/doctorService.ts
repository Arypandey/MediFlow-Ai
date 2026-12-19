import { Doctor } from '../models/Doctor';

export const doctorService = {
  listDoctors: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [doctors, total] = await Promise.all([
      Doctor.find(filter).populate('userId', 'name email phone').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Doctor.countDocuments(filter),
    ]);
    return { items: doctors, total, page, limit };
  },

  getDoctorById: async (id: string) => {
    return Doctor.findById(id).populate('userId', 'name email phone');
  },

  createDoctor: async (data: any) => {
    const doctor = new Doctor(data);
    return doctor.save();
  },

  updateDoctor: async (id: string, data: any) => {
    return Doctor.findByIdAndUpdate(id, data, { new: true }).populate('userId', 'name email phone');
  },

  deleteDoctor: async (id: string) => {
    return Doctor.findByIdAndDelete(id);
  },
};

export default doctorService;

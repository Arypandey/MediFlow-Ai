import { Doctor } from '../models/Doctor';
import { User } from '../models/User';

export const doctorService = {
  listDoctors: async (filter: any = {}, page = 1, limit = 10, search = '') => {
    const skip = (page - 1) * limit;
    const query: any = { ...filter };
    if (search) {
      query.$or = [
        { doctorId: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
      ];
    }
    const [doctors, total] = await Promise.all([
      Doctor.find(query).populate('userId', 'name email phone').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Doctor.countDocuments(query),
    ]);
    return { items: doctors, total, page, limit };
  },

  getDoctorById: async (id: string) => {
    return Doctor.findById(id).populate('userId', 'name email phone');
  },

  getDoctorByUserId: async (userId: string) => {
    return Doctor.findOne({ userId }).populate('userId', 'name email phone');
  },

  createDoctor: async (data: any) => {
    const doctor = new Doctor(data);
    return doctor.save();
  },

  updateDoctor: async (id: string, data: any) => {
    return Doctor.findByIdAndUpdate(id, data, { new: true }).populate('userId', 'name email phone');
  },

  deleteDoctor: async (id: string) => {
    const doctor = await Doctor.findByIdAndDelete(id);
    if (doctor) await User.findByIdAndDelete(doctor.userId);
    return doctor;
  },
};

export default doctorService;

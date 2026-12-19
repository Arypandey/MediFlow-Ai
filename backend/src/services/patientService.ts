import { Patient } from '../models/Patient';

export const patientService = {
  getPatientByUserId: async (userId: string) => {
    return Patient.findOne({ userId }).select('_id');
  },

  listPatients: async (filter: any = {}, page = 1, limit = 10, search = '') => {
    const skip = (page - 1) * limit;
    const query: any = { ...filter };
    if (search) {
      query.$or = [
        { patientId: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } },
      ];
    }
    const [patients, total] = await Promise.all([
      Patient.find(query).populate('userId', 'name email phone').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Patient.countDocuments(query),
    ]);
    return { items: patients, total, page, limit };
  },

  getPatientById: async (id: string) => {
    return Patient.findById(id).populate('userId', 'name email phone');
  },

  createPatient: async (data: any) => {
    const patient = new Patient(data);
    return patient.save();
  },

  updatePatient: async (id: string, data: any) => {
    return Patient.findByIdAndUpdate(id, data, { new: true }).populate('userId', 'name email phone');
  },

  deletePatient: async (id: string) => {
    return Patient.findByIdAndDelete(id);
  },
};

export default patientService;

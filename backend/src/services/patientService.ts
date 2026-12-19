import { Patient } from '../models/Patient';

export const patientService = {
  listPatients: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [patients, total] = await Promise.all([
      Patient.find(filter).populate('userId', 'name email phone').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Patient.countDocuments(filter),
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

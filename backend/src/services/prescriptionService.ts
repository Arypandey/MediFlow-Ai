import { Prescription } from '../models/Prescription';

export const prescriptionService = {
  listPrescriptions: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [prescriptions, total] = await Promise.all([
      Prescription.find(filter)
        .populate('patientId', 'patientId')
        .populate('doctorId', 'doctorId specialization')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Prescription.countDocuments(filter),
    ]);
    return { items: prescriptions, total, page, limit };
  },

  getPrescriptionById: async (id: string) => {
    return Prescription.findById(id).populate('patientId').populate('doctorId');
  },

  createPrescription: async (data: any) => {
    const prescription = new Prescription(data);
    return prescription.save();
  },

  updatePrescription: async (id: string, data: any) => {
    return Prescription.findByIdAndUpdate(id, data, { new: true });
  },

  deletePrescription: async (id: string) => {
    return Prescription.findByIdAndDelete(id);
  },
};

export default prescriptionService;

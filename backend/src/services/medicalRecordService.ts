import { MedicalRecord } from '../models/MedicalRecord';

export const medicalRecordService = {
  listMedicalRecords: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [records, total] = await Promise.all([
      MedicalRecord.find(filter)
        .populate('patientId', 'patientId')
        .populate('doctorId', 'doctorId specialization')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      MedicalRecord.countDocuments(filter),
    ]);
    return { items: records, total, page, limit };
  },

  getMedicalRecordById: async (id: string) => {
    return MedicalRecord.findById(id).populate('patientId').populate('doctorId');
  },

  createMedicalRecord: async (data: any) => {
    const record = new MedicalRecord(data);
    return record.save();
  },

  updateMedicalRecord: async (id: string, data: any) => {
    return MedicalRecord.findByIdAndUpdate(id, data, { new: true });
  },

  deleteMedicalRecord: async (id: string) => {
    return MedicalRecord.findByIdAndDelete(id);
  },
};

export default medicalRecordService;

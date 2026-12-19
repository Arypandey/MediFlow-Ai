import { LabReport } from '../models/LabReport';

export const labReportService = {
  listLabReports: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [reports, total] = await Promise.all([
      LabReport.find(filter)
        .populate('patientId', 'patientId')
        .populate('doctorId', 'doctorId specialization')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      LabReport.countDocuments(filter),
    ]);
    return { items: reports, total, page, limit };
  },

  getLabReportById: async (id: string) => {
    return LabReport.findById(id).populate('patientId').populate('doctorId');
  },

  createLabReport: async (data: any) => {
    const report = new LabReport(data);
    return report.save();
  },

  updateLabReport: async (id: string, data: any) => {
    return LabReport.findByIdAndUpdate(id, data, { new: true });
  },

  deleteLabReport: async (id: string) => {
    return LabReport.findByIdAndDelete(id);
  },
};

export default labReportService;

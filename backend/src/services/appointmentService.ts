import { Appointment } from '../models/Appointment';

export const appointmentService = {
  listAppointments: async (filter: any = {}, page = 1, limit = 10, search = '') => {
    const skip = (page - 1) * limit;
    const query: any = { ...filter };
    if (search) {
      query.$or = [
        { reason: { $regex: search, $options: 'i' } },
        { status: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
      ];
    }
    const [appointments, total] = await Promise.all([
      Appointment.find(query)
        .populate('patientId', 'patientId')
        .populate('doctorId', 'doctorId specialization')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Appointment.countDocuments(query),
    ]);
    return { items: appointments, total, page, limit };
  },

  getAppointmentById: async (id: string) => {
    return Appointment.findById(id)
      .populate({
        path: 'patientId',
        populate: { path: 'userId', select: 'name email phone' },
      })
      .populate('doctorId');
  },

  createAppointment: async (data: any) => {
    const appointment = new Appointment(data);
    return appointment.save();
  },

  updateAppointment: async (id: string, data: any) => {
    return Appointment.findByIdAndUpdate(id, data, { new: true }).populate('patientId').populate('doctorId');
  },

  deleteAppointment: async (id: string) => {
    return Appointment.findByIdAndDelete(id);
  },
};

export default appointmentService;

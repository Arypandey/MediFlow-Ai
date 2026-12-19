import { Appointment } from '../models/Appointment';

export const appointmentService = {
  listAppointments: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate('patientId', 'patientId')
        .populate('doctorId', 'doctorId specialization')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Appointment.countDocuments(filter),
    ]);
    return { items: appointments, total, page, limit };
  },

  getAppointmentById: async (id: string) => {
    return Appointment.findById(id).populate('patientId').populate('doctorId');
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

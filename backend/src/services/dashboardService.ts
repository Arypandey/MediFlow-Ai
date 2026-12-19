import { User } from '../models/User';
import { Appointment } from '../models/Appointment';
import { Patient } from '../models/Patient';
import { Doctor } from '../models/Doctor';
import { Payment } from '../models/Payment';

export const dashboardService = {
  getStats: async (role: string, userId: string) => {
    const stats: Record<string, number> = {};

    if (role === 'admin') {
      stats.totalPatients = await User.countDocuments({ role: 'patient' });
      stats.totalDoctors = await User.countDocuments({ role: 'doctor' });
      stats.totalStaff = await User.countDocuments({ role: 'staff' });
      stats.totalAppointments = await Appointment.countDocuments();
      stats.todayAppointments = await Appointment.countDocuments({
        appointmentDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      });
      stats.totalRevenue = await Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]).then((r) => (r[0] ? r[0].total : 0));
    } else if (role === 'doctor') {
      stats.totalPatients = await Appointment.distinct('patientId', { doctorId: userId }).then((ids) => ids.length);
      stats.totalAppointments = await Appointment.countDocuments({ doctorId: userId });
      stats.todayAppointments = await Appointment.countDocuments({
        doctorId: userId,
        appointmentDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      });
      stats.pendingAppointments = await Appointment.countDocuments({ doctorId: userId, status: 'scheduled' });
    } else if (role === 'patient') {
      stats.totalAppointments = await Appointment.countDocuments({ patientId: userId });
      stats.upcomingAppointments = await Appointment.countDocuments({
        patientId: userId,
        status: 'scheduled',
        appointmentDate: { $gte: new Date() },
      });
      stats.completedAppointments = await Appointment.countDocuments({ patientId: userId, status: 'completed' });
    } else if (role === 'receptionist') {
      stats.totalAppointments = await Appointment.countDocuments();
      stats.todayAppointments = await Appointment.countDocuments({
        appointmentDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      });
      stats.pendingAppointments = await Appointment.countDocuments({ status: 'scheduled' });
    } else if (role === 'staff') {
      stats.totalUsers = await User.countDocuments();
      stats.totalAppointments = await Appointment.countDocuments();
    }

    return stats;
  },
};

export default dashboardService;

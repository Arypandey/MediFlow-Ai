import { User } from '../models/User';
import { Department } from '../models/Department';
import { Appointment } from '../models/Appointment';
import { Patient } from '../models/Patient';
import { Doctor } from '../models/Doctor';
import { Payment } from '../models/Payment';
import { MedicalRecord } from '../models/MedicalRecord';
import { Prescription } from '../models/Prescription';
import { LabReport } from '../models/LabReport';

export const dashboardService = {
  getStats: async (role: string, userId: string) => {
    const stats: Record<string, number> = {};
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);
    const todayAppointmentFilter = {
      appointmentDate: { $gte: todayStart, $lt: tomorrowStart },
    };

    if (role === 'admin') {
      stats.totalUsers = await User.countDocuments();
      stats.totalPatients = await User.countDocuments({ role: 'patient' });
      stats.totalDoctors = await User.countDocuments({ role: 'doctor' });
      stats.totalStaff = await User.countDocuments({ role: 'staff' });
      stats.totalAppointments = await Appointment.countDocuments();
      stats.todayAppointments = await Appointment.countDocuments(todayAppointmentFilter);
      stats.totalRevenue = await Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]).then((r) => (r[0] ? r[0].total : 0));
    } else if (role === 'doctor') {
      const doctor = await Doctor.findOne({ userId }).select('_id');
      const doctorId = doctor ? doctor._id : null;
      stats.totalPatients = doctorId
        ? await Appointment.distinct('patientId', { doctorId }).then((ids) => ids.length)
        : 0;
      stats.totalAppointments = doctorId ? await Appointment.countDocuments({ doctorId }) : 0;
      stats.todayAppointments = doctorId
        ? await Appointment.countDocuments({ doctorId, ...todayAppointmentFilter })
        : 0;
      stats.pendingAppointments = doctorId
        ? await Appointment.countDocuments({ doctorId, status: 'scheduled' })
        : 0;
      stats.pendingPrescriptions = doctorId ? await Prescription.countDocuments({ doctorId }) : 0;
      stats.medicalRecords = doctorId ? await MedicalRecord.countDocuments({ doctorId }) : 0;
    } else if (role === 'patient') {
      const patient = await Patient.findOne({ userId }).select('_id');
      if (patient) {
        const patientId = patient._id;
        const [totalAppointments, upcomingAppointments, completedAppointments, medicalRecords, prescriptions, labReports] =
          await Promise.all([
            Appointment.countDocuments({ patientId }),
            Appointment.countDocuments({
              patientId,
              status: 'scheduled',
              appointmentDate: { $gte: new Date() },
            }),
            Appointment.countDocuments({ patientId, status: 'completed' }),
            MedicalRecord.countDocuments({ patientId }),
            Prescription.countDocuments({ patientId }),
            LabReport.countDocuments({ patientId }),
          ]);
        stats.totalAppointments = totalAppointments;
        stats.upcomingAppointments = upcomingAppointments;
        stats.completedAppointments = completedAppointments;
        stats.medicalRecords = medicalRecords;
        stats.prescriptions = prescriptions;
        stats.labReports = labReports;
      } else {
        stats.totalAppointments = 0;
        stats.upcomingAppointments = 0;
        stats.completedAppointments = 0;
        stats.medicalRecords = 0;
        stats.prescriptions = 0;
        stats.labReports = 0;
      }
    } else if (role === 'receptionist') {
      stats.totalAppointments = await Appointment.countDocuments();
      stats.todayAppointments = await Appointment.countDocuments(todayAppointmentFilter);
      stats.pendingAppointments = await Appointment.countDocuments({ status: 'scheduled' });
      stats.totalPatients = await Patient.countDocuments();
      stats.pendingPayments = await Payment.countDocuments({ status: 'pending' });
    } else if (role === 'staff') {
      stats.totalUsers = await User.countDocuments();
      stats.totalDepartments = await Department.countDocuments();
      stats.pendingPayments = await Payment.countDocuments({ status: 'pending' });
    }

    return stats;
  },
};

export default dashboardService;

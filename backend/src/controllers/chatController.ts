import { NextFunction, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Appointment } from '../models/Appointment';
import { ChatHistory } from '../models/ChatHistory';
import { Doctor } from '../models/Doctor';
import { MedicalRecord } from '../models/MedicalRecord';
import { Patient } from '../models/Patient';
import { Prescription } from '../models/Prescription';
import { User } from '../models/User';




async function detectIntent(message: string): Promise<{ intent: string; confidence: number }> {
  const lower = message.toLowerCase().trim();


  if (['appointment', 'book', 'schedule', 'meeting', 'visit', 'consultation'].some(word => lower.includes(word))) {
    return { intent: 'appointment', confidence: 0.85 };
  }


  if (['record', 'medical record', 'history', 'health record', 'tests'].some(word => lower.includes(word))) {
    return { intent: 'medical_history', confidence: 0.82 };
  }


  if (['prescription', 'precription', 'presciption', 'medication', 'medicine', 'drug', 'taking', 'dosage', 'rx'].some(word => lower.includes(word))) {
    return { intent: 'prescription', confidence: 0.80 };
  }


  if (['lab', 'test', 'report', 'blood', 'xray', 'scan', 'imaging'].some(word => lower.includes(word))) {
    return { intent: 'lab_test', confidence: 0.78 };
  }


  if (['payment', 'bill', 'invoice', 'insurance', 'cost', 'fee'].some(word => lower.includes(word))) {
    return { intent: 'payment', confidence: 0.75 };
  }


  if (['doctor', 'appointment with', 'see', 'consult'].some(word => lower.includes(word))) {
    return { intent: 'doctor_consultation', confidence: 0.80 };
  }


  return { intent: 'general_inquiry', confidence: 0.60 };
}


async function generateReply(message: string, intent: string): Promise<string> {
  const replies: Record<string, string> = {
    appointment: `I can help you book an appointment. You can:\n• Go to the Appointments page and click "Book Appointment"\n• Schedule a consultation with your preferred doctor\n• What type of appointment would you like?`,
    medical_history: `I can help you with medical records. You can view your:\n• Past medical history\n• Lab test results\n• Prescription details\nWould you like me to show you your records?`,
    prescription: `I can help with prescriptions. You can:\n• View your current prescriptions\n• Check medication details\n• See dosage information\nWhat prescription would you like to know about?`,
    lab_test: `I can help you with lab tests. You can:\n• View your lab report history\n• Check upcoming test schedules\n• See test results\nWhich lab report would you like to see?`,
    payment: `I can help with payments and bills. You can:\n• View your billing history\n• Check payment status\n• Pay outstanding bills\nWhat would you like to know about payments?`,
    doctor_consultation: `I can help you schedule a consultation. Please provide:\n• Preferred doctor's name\n• Date and time\n• Reason for visit\nI'll help you book this appointment.`,
    general_inquiry: `Hello! I'm the MediFlow AI assistant. I can help you with:\n• Booking appointments\n• Viewing medical records\n• Prescription information\n• Lab test results\n• Payment and billing inquiries\nWhat would you like to know?`
  };




  const intentReplies = replies[intent] || replies.general_inquiry;


  if (message.length < 20) {
    return `${intentReplies}\n\nCould you please provide more details about your question?`;
  }

  return intentReplies;
}

function isPatientLookup(message: string): boolean {
  return /\b(patient|find|search|lookup|look up|details|profile)\b/i.test(message) || /\bP[\w-]*\d[\w-]*\b/i.test(message);
}

function extractPatientSearchTerm(message: string): string {
  return message
    .replace(/\b(?:please|find|search|lookup|look\s+up|show|display|details?|information|info|patient|record|profile|for|of|the|who\s+is|do\s+you\s+have)\b/gi, ' ')
    .replace(/[?!.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function searchRegex(value: string): RegExp {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

async function findPatientMatches(searchTerm: string, assignedPatientIds?: unknown[]) {
  const query: Record<string, any> = {};
  if (assignedPatientIds) query._id = { $in: assignedPatientIds };
  if (searchTerm) {
    const nameMatches = await User.find({
      role: 'patient',
      name: searchRegex(searchTerm),
    }).distinct('_id');
    query.$or = [
      { patientId: searchRegex(searchTerm) },
      { userId: { $in: nameMatches } },
    ];
  }
  return Patient.find(query).sort({ createdAt: -1 }).limit(5);
}

async function doctorPatientLookup(userId: string, message: string): Promise<string> {
  const doctor = await Doctor.findOne({ userId }).select('_id');
  if (!doctor) return 'Your doctor profile is not set up yet. Please contact an administrator.';

  const searchTerm = extractPatientSearchTerm(message);
  if (!searchTerm) return 'Please provide a patient ID or full name to search your assigned patients.';

  const assignedPatientIds = await Appointment.distinct('patientId', { doctorId: doctor._id });
  const patients = await findPatientMatches(searchTerm, assignedPatientIds);
  if (patients.length === 0) return 'No matching patient was found among your assigned patients.';

  const details = await Promise.all(patients.map(async (patient) => {
    const user = await User.findById(patient.userId).select('name phone');
    const records = await MedicalRecord.find({ patientId: patient._id, doctorId: doctor._id })
      .select('diagnosis treatment followUpDate')
      .sort({ createdAt: -1 })
      .limit(3)
      .lean();
    const prescriptions = await Prescription.find({ patientId: patient._id, doctorId: doctor._id })
      .select('diagnosis medicines issuedAt')
      .sort({ issuedAt: -1 })
      .limit(3)
      .lean();
    const recordSummary = records.length
      ? records.map((record) => `- ${record.diagnosis}: ${record.treatment}`).join('\n')
      : 'No medical records are available for this patient.';
    const prescriptionSummary = prescriptions.length
      ? prescriptions.map((prescription) => {
        const medicines = prescription.medicines
          .map((medicine) => `${medicine.name} (${medicine.dosage}, ${medicine.frequency}, ${medicine.duration})`)
          .join('; ');
        return `- ${prescription.issuedAt.toLocaleDateString()}${prescription.diagnosis ? ` — ${prescription.diagnosis}` : ''}: ${medicines || 'No medicines listed'}`;
      }).join('\n')
      : 'No previous prescriptions are available for this patient.';
    return [
      `${user?.name || 'Patient'} (${patient.patientId})`,
      `Phone: ${user?.phone || 'Not on file'}`,
      `Blood group: ${patient.bloodGroup}`,
      `Allergies: ${patient.allergies.length ? patient.allergies.join(', ') : 'None recorded'}`,
      `Medical history: ${patient.medicalHistory || 'None recorded'}`,
      `Recent records:\n${recordSummary}`,
      `Recent prescriptions:\n${prescriptionSummary}`,
    ].join('\n');
  }));
  return details.join('\n\n');
}

async function receptionistPatientLookup(message: string): Promise<string> {
  const searchTerm = extractPatientSearchTerm(message);
  if (!searchTerm) return 'Please provide a patient ID or full name to look up a patient.';

  const patients = await findPatientMatches(searchTerm);
  if (patients.length === 0) return 'No patient matched that ID or name.';

  const details = await Promise.all(patients.map(async (patient) => {
    const user = await User.findById(patient.userId).select('name phone');
    const upcomingAppointments = await Appointment.find({
      patientId: patient._id,
      appointmentDate: { $gte: new Date() },
    })
      .select('appointmentDate startTime status')
      .sort({ appointmentDate: 1 })
      .limit(2)
      .lean();
    const appointments = upcomingAppointments.length
      ? upcomingAppointments.map((appointment) =>
        `${appointment.appointmentDate.toLocaleDateString()} at ${appointment.startTime} (${appointment.status})`
      ).join('; ')
      : 'No upcoming appointments';
    return `${user?.name || 'Patient'} (${patient.patientId})\nPhone: ${user?.phone || 'Not on file'}\nAppointments: ${appointments}`;
  }));
  return details.join('\n\n');
}

async function patientOwnData(userId: string): Promise<string> {
  const patient = await Patient.findOne({ userId });
  if (!patient) return 'Your patient profile was not found. Please contact the reception desk.';

  const records = await MedicalRecord.find({ patientId: patient._id })
    .select('diagnosis treatment followUpDate')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();
  const prescriptions = await Prescription.find({ patientId: patient._id })
    .select('diagnosis medicines issuedAt')
    .sort({ issuedAt: -1 })
    .limit(5)
    .lean();
  const appointments = await Appointment.find({ patientId: patient._id })
    .select('appointmentDate startTime status')
    .sort({ appointmentDate: -1 })
    .limit(5)
    .lean();
  const recordSummary = records.length
    ? records.map((record) => `- ${record.diagnosis}: ${record.treatment}`).join('\n')
    : 'No medical records are available.';
  const prescriptionSummary = prescriptions.length
    ? prescriptions.map((prescription) => {
      const medicines = prescription.medicines
        .map((medicine) => `${medicine.name} (${medicine.dosage}, ${medicine.frequency}, ${medicine.duration})`)
        .join('; ');
      return `- ${prescription.issuedAt.toLocaleDateString()}${prescription.diagnosis ? ` — ${prescription.diagnosis}` : ''}: ${medicines || 'No medicines listed'}`;
    }).join('\n')
    : 'No previous prescriptions are available.';
  const appointmentSummary = appointments.length
    ? appointments.map((appointment) =>
      `- ${appointment.appointmentDate.toLocaleDateString()} at ${appointment.startTime} (${appointment.status})`
    ).join('\n')
    : 'No appointments are available.';

  return [
    `Your patient ID: ${patient.patientId}`,
    `Blood group: ${patient.bloodGroup}`,
    `Allergies: ${patient.allergies.length ? patient.allergies.join(', ') : 'None recorded'}`,
    `Medical history: ${patient.medicalHistory || 'None recorded'}`,
    `Recent medical records:\n${recordSummary}`,
    `Previous prescriptions:\n${prescriptionSummary}`,
    `Appointments:\n${appointmentSummary}`,
  ].join('\n');
}


export async function chat(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { message } = req.body;


    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const { intent, confidence } = await detectIntent(message);
    let reply: string;
    if (req.user?.role === 'doctor' && isPatientLookup(message)) {
      reply = await doctorPatientLookup(userId, message);
    } else if (req.user?.role === 'receptionist' && isPatientLookup(message)) {
      reply = await receptionistPatientLookup(message);
    } else if (
      req.user?.role === 'patient' &&
      (/\b(my|mine|me|myself)\b/i.test(message) || intent === 'prescription')
    ) {
      reply = await patientOwnData(userId);
    } else if (req.user?.role === 'patient' && isPatientLookup(message)) {
      reply = 'For privacy, I can only show your own patient information. Ask me about your records or appointments.';
    } else {
      reply = await generateReply(message, intent);
    }


    await ChatHistory.create({
      userId,
      message,
      response: reply,
      timestamp: new Date()
    });


    return res.status(200).json({
      reply,
      intent,
      confidence,
      success: true
    });

  } catch (error) {
    next(error);
  }
}


export async function getChatHistory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const conversations = await ChatHistory.find({ userId })
      .sort({ timestamp: -1 })
      .limit(Number(limit))
      .skip(skip)
      .lean();

    const total = await ChatHistory.countDocuments({ userId });

    return res.status(200).json({
      conversations,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit))
      }
    });

  } catch (error) {
    next(error);
  }
}


export async function clearChatHistory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const result = await ChatHistory.deleteMany({ userId });

    return res.status(200).json({
      message: 'Chat history cleared successfully',
      deletedCount: result.deletedCount
    });

  } catch (error) {
    next(error);
  }
}

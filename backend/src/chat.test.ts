import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from './app';
import { Appointment } from './models/Appointment';
import { ChatHistory } from './models/ChatHistory';
import { Department } from './models/Department';
import { Doctor } from './models/Doctor';
import { MedicalRecord } from './models/MedicalRecord';
import { Patient } from './models/Patient';
import { Prescription } from './models/Prescription';
import { User } from './models/User';

let mongod: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([
    Appointment.deleteMany({}),
    ChatHistory.deleteMany({}),
    Department.deleteMany({}),
    Doctor.deleteMany({}),
    MedicalRecord.deleteMany({}),
    Patient.deleteMany({}),
    Prescription.deleteMany({}),
    User.deleteMany({}),
  ]);
});

function token(userId: mongoose.Types.ObjectId, role: string): string {
  return jwt.sign({ userId: userId.toString(), role }, process.env.JWT_ACCESS_SECRET as string);
}

async function createPatient(name: string, patientId: string, medicalHistory = '') {
  const user = await User.create({
    name,
    email: `${patientId.toLowerCase()}@example.test`,
    password: 'SecurePass123!',
    role: 'patient',
    phone: '5550100100',
  });
  const patient = await Patient.create({
    userId: user._id,
    patientId,
    dateOfBirth: '1990-05-10',
    gender: 'other',
    bloodGroup: 'O+',
    address: 'Test Street',
    city: 'Test City',
    state: 'Test State',
    pincode: '12345',
    emergencyContactName: 'Test Contact',
    emergencyContactPhone: '5550100200',
    medicalHistory,
    allergies: ['penicillin'],
  });
  return { user, patient };
}

describe('role-aware chat assistant', () => {
  test('limits doctor patient lookup to patients with an appointment for that doctor', async () => {
    const doctorUser = await User.create({
      name: 'Doctor One',
      email: 'doctor@example.test',
      password: 'SecurePass123!',
      role: 'doctor',
    });
    const doctor = await Doctor.create({
      userId: doctorUser._id,
      doctorId: 'DOC001',
      department: 'Cardiology',
      specialization: 'Cardiology',
    });
    const assigned = await createPatient('Assigned Patient', 'P1001');
    await createPatient('Other Patient', 'P1002');
    await Appointment.create({
      patientId: assigned.patient._id,
      doctorId: doctor._id,
      appointmentDate: new Date(),
      startTime: '10:00',
      reason: 'Consultation',
      fee: 100,
    });
    await Prescription.create({
      patientId: assigned.patient._id,
      doctorId: doctor._id,
      diagnosis: 'Migraine',
      medicines: [{
        name: 'Example medicine',
        dosage: '10 mg',
        frequency: 'Once daily',
        duration: '5 days',
      }],
    });

    const response = await request(app)
      .post('/api/v1/chat')
      .set('Authorization', `Bearer ${token(doctorUser._id, 'doctor')}`)
      .send({ message: 'Find patient P1001' });
    const deniedLookup = await request(app)
      .post('/api/v1/chat')
      .set('Authorization', `Bearer ${token(doctorUser._id, 'doctor')}`)
      .send({ message: 'Find patient P1002' });

    expect(response.status).toBe(200);
    expect(response.body.reply).toContain('Assigned Patient');
    expect(response.body.reply).toContain('Example medicine');
    expect(deniedLookup.status).toBe(200);
    expect(deniedLookup.body.reply).toContain('No matching patient');
    expect(deniedLookup.body.reply).not.toContain('Other Patient');
  });

  test('admin can add a doctor with a department and permanently remove the account', async () => {
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.test',
      password: 'SecurePass123!',
      role: 'admin',
    });
    await Department.create({ name: 'Cardiology' });
    const adminToken = token(admin._id, 'admin');

    const created = await request(app)
      .post('/api/v1/doctors')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'New Doctor',
        email: 'new-doctor@example.test',
        password: 'SecurePass123!',
        department: 'Cardiology',
        specialization: 'Cardiology',
        experience: 5,
        consultationFee: 200,
        availableDays: ['Mon', 'Tue', 'Fri'],
        availableSlots: ['09:00', '14:00'],
      });

    expect(created.status).toBe(201);
    const doctor = await Doctor.findOne({ doctorId: created.body.data.doctor.doctorId });
    expect(doctor?.department).toBe('Cardiology');
    expect(doctor?.availableDays).toEqual(['Mon', 'Tue', 'Fri']);
    expect(doctor?.availableSlots).toEqual(['09:00', '14:00']);
    const doctorUser = await User.findById(doctor?.userId);
    expect(doctorUser?.role).toBe('doctor');

    const removed = await request(app)
      .delete(`/api/v1/doctors/${doctor?._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(removed.status).toBe(200);
    expect(await Doctor.findById(doctor?._id)).toBeNull();
    expect(await User.findById(doctor?.userId)).toBeNull();
  });

  test('patient chat returns only the authenticated patient data', async () => {
    const own = await createPatient('Own Patient', 'P2001', 'Own medical history');
    const other = await createPatient('Other Patient', 'P2002', 'Private other history');
    const doctorId = new mongoose.Types.ObjectId();
    await Prescription.create({
      patientId: own.patient._id,
      doctorId,
      diagnosis: 'Own diagnosis',
      medicines: [{
        name: 'Own prescription medicine',
        dosage: '5 mg',
        frequency: 'Once daily',
        duration: '3 days',
      }],
    });
    await Prescription.create({
      patientId: other.patient._id,
      doctorId,
      diagnosis: 'Private diagnosis',
      medicines: [{
        name: 'Other private medicine',
        dosage: '5 mg',
        frequency: 'Once daily',
        duration: '3 days',
      }],
    });

    const response = await request(app)
      .post('/api/v1/chat')
      .set('Authorization', `Bearer ${token(own.user._id, 'patient')}`)
      .send({ message: 'precription' });

    expect(response.status).toBe(200);
    expect(response.body.reply).toContain('P2001');
    expect(response.body.reply).toContain('Own medical history');
    expect(response.body.reply).toContain('Own prescription medicine');
    expect(response.body.reply).not.toContain('P2002');
    expect(response.body.reply).not.toContain('Private other history');
    expect(response.body.reply).not.toContain('Other private medicine');
  });

  test('receptionist lookup excludes medical history', async () => {
    const patient = await createPatient('Reception Lookup', 'P3001', 'Confidential medical history');
    await Prescription.create({
      patientId: patient.patient._id,
      doctorId: new mongoose.Types.ObjectId(),
      diagnosis: 'Confidential diagnosis',
      medicines: [{
        name: 'Confidential medicine',
        dosage: '5 mg',
        frequency: 'Once daily',
        duration: '3 days',
      }],
    });

    const response = await request(app)
      .post('/api/v1/chat')
      .set('Authorization', `Bearer ${token(new mongoose.Types.ObjectId(), 'receptionist')}`)
      .send({ message: 'Look up Reception Lookup' });

    expect(response.status).toBe(200);
    expect(response.body.reply).toContain('Reception Lookup');
    expect(response.body.reply).toContain('5550100100');
    expect(response.body.reply).not.toContain('Confidential medical history');
    expect(response.body.reply).not.toContain('Confidential medicine');
  });
});

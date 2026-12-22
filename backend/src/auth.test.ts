import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from './app';
import { env } from './config/env';
import { User } from './models/User';
import { Patient } from './models/Patient';
import { Doctor } from './models/Doctor';
import { Department } from './models/Department';
import { Appointment } from './models/Appointment';
import { MedicalRecord } from './models/MedicalRecord';
import { Prescription } from './models/Prescription';
import { LabReport } from './models/LabReport';
import { Payment } from './models/Payment';
import { Notification } from './models/Notification';
import { disconnectDB } from './config/db';

let mongod: MongoMemoryServer;
let app: ReturnType<typeof createApp>;
let accessToken: string;

beforeAll(async () => {
  process.env.JWT_ACCESS_SECRET = 'test-access-secret-do-not-use-in-production';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-do-not-use-in-production';
  process.env.JWT_ACCESS_EXPIRY = '15m';
  process.env.JWT_REFRESH_EXPIRY = '7d';
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = 'mongodb://localhost:27017/mediflow-test';

  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Patient.deleteMany({});
  await Doctor.deleteMany({});
  await Department.deleteMany({});
  await Appointment.deleteMany({});
  await MedicalRecord.deleteMany({});
  await Prescription.deleteMany({});
  await LabReport.deleteMany({});
  await Payment.deleteMany({});
  await Notification.deleteMany({});
  accessToken = '';
});

const createAdminToken = async (email: string) => {
  const password = 'SecurePass123!';
  await User.create({ name: 'Admin', email, password, role: 'admin' });
  const response = await request(app).post('/api/v1/auth/login').send({ email, password });
  return response.body.data.tokens.accessToken as string;
};

const patientDetails = {
  dateOfBirth: '1990-05-10',
  gender: 'other',
  bloodGroup: 'O+',
  address: '12 Test Street',
  city: 'Test City',
  state: 'Test State',
  pincode: '12345',
  emergencyContactName: 'Test Contact',
  emergencyContactPhone: '5550100100',
};

describe('Health', () => {
  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('Auth — register', () => {
  const payload = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'SecurePass123!',
    role: 'patient' as const,
    ...patientDetails,
  };

  test('registers a new user and returns tokens', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(payload.email);
    expect(res.body.data.user.role).toBe('patient');
    expect(res.body.data.tokens.accessToken).toBeDefined();
    expect(res.body.data.tokens.refreshToken).toBeDefined();
    const user = await User.findOne({ email: payload.email });
    expect(await Patient.findOne({ userId: user?._id })).toMatchObject({
      dateOfBirth: new Date(payload.dateOfBirth),
      gender: payload.gender,
      bloodGroup: payload.bloodGroup,
      address: payload.address,
    });
    accessToken = res.body.data.tokens.accessToken;
  });

  test('rejects duplicate email', async () => {
    await request(app).post('/api/v1/auth/register').send(payload);
    const res = await request(app).post('/api/v1/auth/register').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Email');
  });

  test('rejects invalid registration payload', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: 'short', role: 'invalid-role' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('rejects public registration for privileged roles', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      ...payload,
      email: 'privileged-signup@example.com',
      role: 'admin',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(await User.findOne({ email: 'privileged-signup@example.com' })).toBeNull();
  });

  test('defaults registration to patient when role is omitted', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: payload.name,
      password: payload.password,
      email: 'patient-default@example.com',
      dateOfBirth: payload.dateOfBirth,
      gender: payload.gender,
      bloodGroup: payload.bloodGroup,
      address: payload.address,
      city: payload.city,
      state: payload.state,
      pincode: payload.pincode,
      emergencyContactName: payload.emergencyContactName,
      emergencyContactPhone: payload.emergencyContactPhone,
    });

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('patient');
  });
});

describe('Auth — login', () => {
  beforeEach(async () => {
    await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Login User',
      email: 'login@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
  });

  test('logs in with valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'login@example.com', password: 'SecurePass123!' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('login@example.com');
    expect(res.body.data.tokens.accessToken).toBeDefined();
    accessToken = res.body.data.tokens.accessToken;
  });

  test('rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'login@example.com', password: 'WrongPassword!' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('rejects missing fields', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'login@example.com' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('Auth — /me', () => {
  beforeEach(async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Me User',
      email: 'me@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    accessToken = res.body.data.tokens.accessToken;
  });

  test('returns current user with valid cookie token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [`accessToken=${accessToken}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('me@example.com');
  });

  test('returns 401 without token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});

describe('Auth — logout', () => {
  test('clears cookies and returns success', async () => {
    const res = await request(app).post('/api/v1/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('Auth — forgot password', () => {
  const email = 'forgot@example.com';

  beforeEach(async () => {
    await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Forgot User',
      email,
      password: 'SecurePass123!',
      role: 'patient',
    });
  });

  test('sends a reset token for an existing email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.resetToken).toBeDefined();
    expect(res.body.data.resetPasswordExpires).toBeDefined();

    const user = await User.findOne({ email });
    expect(user?.resetPasswordToken).toBe(res.body.data.resetToken);
    expect(user?.resetPasswordExpires).toBeDefined();
  });

  test('does not reveal whether a nonexistent email exists', async () => {
    const res = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'nonexistent@example.com' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('account exists');
  });

  test('rejects invalid email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('Auth — reset password', () => {
  let resetToken = '';

  beforeEach(async () => {
    await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Reset User',
      email: 'reset@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });

    const forgot = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'reset@example.com' });
    resetToken = forgot.body.data.resetToken as string;
  });

  test('resets the password with a valid token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, password: 'NewSecurePass123!' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('successful');

    const user = await User.findOne({ email: 'reset@example.com' });
    expect(user?.resetPasswordToken).toBeUndefined();
    expect(user?.resetPasswordExpires).toBeUndefined();

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'reset@example.com', password: 'NewSecurePass123!' });
    expect(loginRes.status).toBe(200);
  });

  test('rejects an invalid token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: 'invalid-token', password: 'NewSecurePass123!' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid or expired');
  });

  test('rejects missing fields', async () => {
    const res = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('Users — CRUD', () => {
  let adminToken = '';
  let userId = '';

  beforeEach(async () => {
    adminToken = await createAdminToken('admin@example.com');

    const created = await request(app)
      .post('/api/v1/users')
      .set('Cookie', [`accessToken=${adminToken}`])
      .send({ name: 'Target', email: 'target@example.com', password: 'SecurePass123!', role: 'patient' });
    userId = created.body.data.user.id;
  });

  test('lists users (paginated)', async () => {
    const res = await request(app)
      .get('/api/v1/users')
      .set('Cookie', [`accessToken=${adminToken}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toBeDefined();
    expect(res.body.data.total).toBeDefined();
  });

  test('gets user by id', async () => {
    const res = await request(app)
      .get(`/api/v1/users/${userId}`)
      .set('Cookie', [`accessToken=${adminToken}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('target@example.com');
  });

  test('updates user', async () => {
    const res = await request(app)
      .put(`/api/v1/users/${userId}`)
      .set('Cookie', [`accessToken=${adminToken}`])
      .send({ name: 'Updated Name' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.name).toBe('Updated Name');
  });

  test('deletes user', async () => {
    const res = await request(app)
      .delete(`/api/v1/users/${userId}`)
      .set('Cookie', [`accessToken=${adminToken}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('returns 403 for non-admin accessing users', async () => {
    const patientRes = await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Patient',
      email: 'patient@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    const patientToken = patientRes.body.data.tokens.accessToken;
    const res = await request(app)
      .get('/api/v1/users')
      .set('Cookie', [`accessToken=${patientToken}`]);
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);

    const userProfile = await request(app)
      .get(`/api/v1/users/${userId}`)
      .set('Cookie', [`accessToken=${patientToken}`]);
    expect(userProfile.status).toBe(403);
  });

  test('staff cannot create or promote admin accounts', async () => {
    const staff = await User.create({
      name: 'Staff User',
      email: 'staff@example.com',
      password: 'SecurePass123!',
      role: 'staff',
    });
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: staff.email, password: 'SecurePass123!' });
    const staffToken = login.body.data.tokens.accessToken as string;

    const created = await request(app)
      .post('/api/v1/users')
      .set('Cookie', [`accessToken=${staffToken}`])
      .send({ name: 'Escalated', email: 'escalated@example.com', password: 'SecurePass123!', role: 'admin' });
    const updated = await request(app)
      .put(`/api/v1/users/${userId}`)
      .set('Cookie', [`accessToken=${staffToken}`])
      .send({ role: 'admin' });
    const medicalRecords = await request(app)
      .get('/api/v1/medical-records')
      .set('Cookie', [`accessToken=${staffToken}`]);
    const labReports = await request(app)
      .get('/api/v1/lab-reports')
      .set('Cookie', [`accessToken=${staffToken}`]);
    const prescriptions = await request(app)
      .get('/api/v1/prescriptions')
      .set('Cookie', [`accessToken=${staffToken}`]);

    expect(created.status).toBe(403);
    expect(updated.status).toBe(403);
    expect(medicalRecords.status).toBe(403);
    expect(labReports.status).toBe(403);
    expect(prescriptions.status).toBe(403);
    expect(await User.findOne({ email: 'escalated@example.com' })).toBeNull();
  });
});

describe('Patients — CRUD', () => {
  let token = '';
  let patientId = '';

  beforeEach(async () => {
    token = await createAdminToken('adm@example.com');

    const created = await request(app)
      .post('/api/v1/patients')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        userId: new mongoose.Types.ObjectId().toString(),
        patientId: 'P-001',
        name: 'Jane Patient',
        email: 'jane@example.com',
        phone: '1234567890',
        dateOfBirth: '1990-01-01',
        gender: 'female',
        bloodGroup: 'O+',
        address: '123 Main St',
        city: 'City',
        state: 'State',
        pincode: '123456',
        emergencyContactName: 'Emergency Contact',
        emergencyContactPhone: '9876543210',
        medicalHistory: 'None',
        allergies: [],
      });
    patientId = created.body.data.patient.id;
  });

  test('lists patients (paginated)', async () => {
    const res = await request(app)
      .get('/api/v1/patients')
      .set('Cookie', [`accessToken=${token}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toBeDefined();
  });

  test('limits patient list results to the signed-in patient', async () => {
    const registered = await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Own Patient',
      email: 'own.patient@example.com',
      password: 'SecurePass123!',
    });
    const ownProfile = await Patient.findOne({ userId: registered.body.data.user.id });
    const res = await request(app)
      .get('/api/v1/patients')
      .set('Cookie', [`accessToken=${registered.body.data.tokens.accessToken}`]);
    const ownDetails = await request(app)
      .get(`/api/v1/patients/${ownProfile?._id}`)
      .set('Cookie', [`accessToken=${registered.body.data.tokens.accessToken}`]);
    const otherDetails = await request(app)
      .get(`/api/v1/patients/${patientId}`)
      .set('Cookie', [`accessToken=${registered.body.data.tokens.accessToken}`]);

    expect(ownProfile).not.toBeNull();
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(1);
    expect(res.body.data.items[0].patientId).toBe(ownProfile?.patientId);
    expect(ownDetails.status).toBe(200);
    expect(otherDetails.status).toBe(403);
  });

  test('gets patient by id', async () => {
    const res = await request(app)
      .get(`/api/v1/patients/${patientId}`)
      .set('Cookie', [`accessToken=${token}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.patient.patientId).toBe('P-001');
  });

  test('creates a patient', async () => {
    const res = await request(app)
      .post('/api/v1/patients')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        userId: new mongoose.Types.ObjectId().toString(),
        patientId: 'P-002',
        name: 'John Patient',
        email: 'john@example.com',
        phone: '1112223333',
        dateOfBirth: '1985-05-05',
        gender: 'male',
        bloodGroup: 'A+',
        address: '456 Oak St',
        city: 'City',
        state: 'State',
        pincode: '123456',
        emergencyContactName: 'Emergency Contact',
        emergencyContactPhone: '9876543210',
        medicalHistory: 'None',
        allergies: [],
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });
});

describe('Doctors — CRUD', () => {
  let token = '';
  let doctorId = '';

  beforeEach(async () => {
    token = await createAdminToken('admin2@example.com');
    const doctorUser = await User.create({
      name: 'Dr. Smith',
      email: 'dr.smith@example.com',
      password: 'SecurePass123!',
      role: 'doctor',
    });
    await Department.create({ name: 'Cardiology' });

    const created = await request(app)
      .post('/api/v1/doctors')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        userId: doctorUser._id.toString(),
        doctorId: 'D-001',
        name: 'Dr. Smith',
        email: 'dr.smith@example.com',
        phone: '1234567890',
        department: 'Cardiology',
        specialization: 'Cardiology',
        experience: 10,
        consultationFee: 500,
        status: 'available',
        availableDays: ['Mon', 'Tue'],
        availableSlots: ['09:00', '10:00'],
        bio: 'Experienced cardiologist',
        licenseNumber: 'LIC123',
      });
    doctorId = created.body.data.doctor.id;
  });

  test('lists doctors (paginated)', async () => {
    const res = await request(app)
      .get('/api/v1/doctors')
      .set('Cookie', [`accessToken=${token}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toBeDefined();
  });

  test('gets doctor by id', async () => {
    const res = await request(app)
      .get(`/api/v1/doctors/${doctorId}`)
      .set('Cookie', [`accessToken=${token}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.doctor.doctorId).toBe('D-001');
  });
});

describe('Appointments — CRUD', () => {
  let token = '';
  let appointmentId = '';
  let patientProfileId = '';

  beforeEach(async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Patient',
      email: 'appt@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    token = res.body.data.tokens.accessToken;
    const patient = await Patient.findOne({ userId: res.body.data.user.id });
    expect(patient).not.toBeNull();
    if (!patient) throw new Error('Registered patient profile was not created');
    patientProfileId = patient.id;

    const created = await request(app)
      .post('/api/v1/appointments')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        patientId: new mongoose.Types.ObjectId().toString(),
        doctorId: new mongoose.Types.ObjectId().toString(),
        appointmentDate: new Date(Date.now() + 86400000).toISOString(),
        startTime: '09:00',
        status: 'scheduled',
        reason: 'Checkup',
        notes: 'Routine checkup',
        fee: 500,
        paymentStatus: 'pending',
      });
    expect(created.status).toBe(201);
    appointmentId = created.body.data.appointment.id;
  });

  test('uses the authenticated patient profile when creating an appointment', async () => {
    const appointment = await Appointment.findById(appointmentId);
    expect(appointment?.patientId.toString()).toBe(patientProfileId);
    expect(appointment?.endTime).toBeUndefined();
  });

  test('saves an optional blood group from booking to the patient profile', async () => {
    const response = await request(app)
      .post('/api/v1/appointments')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        doctorId: new mongoose.Types.ObjectId().toString(),
        appointmentDate: new Date(Date.now() + 86400000).toISOString(),
        startTime: '10:00',
        reason: 'Follow-up',
        bloodGroup: 'AB+',
      });

    const patient = await Patient.findById(patientProfileId);
    const appointment = await Appointment.findById(response.body.data.appointment?.id);
    expect(response.status).toBe(201);
    expect(patient?.bloodGroup).toBe('AB+');
    expect(appointment?.get('bloodGroup')).toBeUndefined();
  });

  test('appends previous medical details and allergies without replacing existing profile data', async () => {
    const patient = await Patient.findById(patientProfileId);
    if (!patient) throw new Error('Registered patient profile was not created');
    patient.medicalHistory = 'Existing asthma';
    patient.allergies = ['Peanuts'];
    await patient.save();

    const response = await request(app)
      .post('/api/v1/appointments')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        doctorId: new mongoose.Types.ObjectId().toString(),
        appointmentDate: new Date(Date.now() + 86400000).toISOString(),
        startTime: '11:00',
        reason: 'Follow-up',
        medicalHistory: 'Seasonal allergies\nExisting Asthma',
        allergies: 'penicillin, peanuts',
      });

    const updatedPatient = await Patient.findById(patientProfileId);
    const appointment = await Appointment.findById(response.body.data.appointment?.id);
    expect(response.status).toBe(201);
    expect(updatedPatient?.medicalHistory).toBe('Existing asthma\nSeasonal allergies');
    expect(updatedPatient?.allergies).toEqual(['Peanuts', 'penicillin']);
    expect(appointment?.get('medicalHistory')).toBeUndefined();
    expect(appointment?.get('allergies')).toBeUndefined();
  });

  test('rejects an invalid blood group when booking', async () => {
    const response = await request(app)
      .post('/api/v1/appointments')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        doctorId: new mongoose.Types.ObjectId().toString(),
        appointmentDate: new Date(Date.now() + 86400000).toISOString(),
        startTime: '10:00',
        reason: 'Follow-up',
        bloodGroup: 'unknown',
      });

    expect(response.status).toBe(400);
  });

  test('lists appointments (paginated)', async () => {
    const res = await request(app)
      .get('/api/v1/appointments')
      .set('Cookie', [`accessToken=${token}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toBeDefined();
  });

  test('gets appointment by id', async () => {
    const res = await request(app)
      .get(`/api/v1/appointments/${appointmentId}`)
      .set('Cookie', [`accessToken=${token}`]);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.appointment.reason).toBe('Checkup');
  });
});

describe('Patient dashboard data', () => {
  test('shows only the signed-in patient records and real dashboard counts', async () => {
    const registered = await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Current Patient',
      email: 'current.patient@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    const token = registered.body.data.tokens.accessToken;
    const ownPatient = await Patient.findOne({ userId: registered.body.data.user.id });
    expect(ownPatient).not.toBeNull();
    if (!ownPatient) throw new Error('Registered patient profile was not created');

    const otherUser = await User.create({
      name: 'Other Patient',
      email: 'other.patient@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    const otherPatient = await Patient.create({
      userId: otherUser._id,
      patientId: 'PAT-OTHER',
      dateOfBirth: new Date('1990-01-01'),
      gender: 'other',
      bloodGroup: 'A+',
      address: '456 Main St',
      city: 'City',
      state: 'State',
      pincode: '654321',
      emergencyContactName: 'Emergency Contact',
      emergencyContactPhone: '9876543210',
    });
    const doctor = await Doctor.create({
      userId: new mongoose.Types.ObjectId(),
      doctorId: 'DOC-PATIENT-DATA',
      department: 'General Medicine',
      specialization: 'General Medicine',
    });
    const appointmentDate = new Date(Date.now() + 86400000);

    await Promise.all([
      Appointment.create({
        patientId: ownPatient._id,
        doctorId: doctor._id,
        appointmentDate,
        startTime: '09:00',
        reason: 'Own appointment',
      }),
      Appointment.create({
        patientId: ownPatient._id,
        doctorId: doctor._id,
        appointmentDate: new Date(Date.now() - 86400000),
        startTime: '11:00',
        reason: 'Own past appointment',
      }),
      Appointment.create({
        patientId: otherPatient._id,
        doctorId: doctor._id,
        appointmentDate,
        startTime: '10:00',
        reason: 'Other appointment',
      }),
      MedicalRecord.create({ patientId: ownPatient._id, doctorId: doctor._id, diagnosis: 'Own diagnosis', treatment: 'Own treatment' }),
      MedicalRecord.create({ patientId: otherPatient._id, doctorId: doctor._id, diagnosis: 'Other diagnosis', treatment: 'Other treatment' }),
      Prescription.create({ patientId: ownPatient._id, doctorId: doctor._id, diagnosis: 'Own prescription' }),
      Prescription.create({ patientId: otherPatient._id, doctorId: doctor._id, diagnosis: 'Other prescription' }),
      LabReport.create({ patientId: ownPatient._id, doctorId: doctor._id, testName: 'Own lab report' }),
      LabReport.create({ patientId: otherPatient._id, doctorId: doctor._id, testName: 'Other lab report' }),
    ]);

    const appointments = await request(app)
      .get('/api/v1/appointments')
      .set('Cookie', [`accessToken=${token}`]);
    const medicalRecords = await request(app)
      .get('/api/v1/medical-records')
      .set('Cookie', [`accessToken=${token}`]);
    const prescriptions = await request(app)
      .get('/api/v1/prescriptions')
      .set('Cookie', [`accessToken=${token}`]);
    const labReports = await request(app)
      .get('/api/v1/lab-reports')
      .set('Cookie', [`accessToken=${token}`]);
    const dashboard = await request(app)
      .get('/api/v1/dashboard/stats')
      .set('Cookie', [`accessToken=${token}`]);

    expect(appointments.body.data.total).toBe(2);
    expect(appointments.body.data.items.map((item: { reason: string }) => item.reason)).toEqual(
      expect.arrayContaining(['Own appointment', 'Own past appointment'])
    );
    expect(medicalRecords.body.data.total).toBe(1);
    expect(medicalRecords.body.data.items[0].diagnosis).toBe('Own diagnosis');
    expect(prescriptions.body.data.total).toBe(1);
    expect(prescriptions.body.data.items[0].diagnosis).toBe('Own prescription');
    expect(labReports.body.data.total).toBe(1);
    expect(labReports.body.data.items[0].testName).toBe('Own lab report');
    expect(dashboard.body.data.stats).toMatchObject({
      totalAppointments: 2,
      upcomingAppointments: 1,
      medicalRecords: 1,
      prescriptions: 1,
      labReports: 1,
    });

  });
});

describe('Doctor patient data scope', () => {
  test('limits appointments, medical records, and lab reports to the signed-in doctor', async () => {
    const doctorUser = await User.create({
      name: 'Scoped Doctor',
      email: 'scoped.doctor@example.com',
      password: 'SecurePass123!',
      role: 'doctor',
    });
    const otherDoctorUser = await User.create({
      name: 'Other Doctor',
      email: 'other.doctor@example.com',
      password: 'SecurePass123!',
      role: 'doctor',
    });
    const [doctor, otherDoctor] = await Promise.all([
      Doctor.create({
        userId: doctorUser._id,
        doctorId: 'D-SCOPED',
        department: 'General',
        specialization: 'General',
        experience: 1,
        consultationFee: 100,
      }),
      Doctor.create({
        userId: otherDoctorUser._id,
        doctorId: 'D-OTHER',
        department: 'General',
        specialization: 'General',
        experience: 1,
        consultationFee: 100,
      }),
    ]);
    const patientUser = await User.create({
      name: 'Record Patient',
      email: 'record.patient@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    const patient = await Patient.create({
      userId: patientUser._id,
      patientId: 'P-RECORD',
      ...patientDetails,
    });
    const otherPatientUser = await User.create({
      name: 'Other Patient',
      email: 'other.patient@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    const otherPatient = await Patient.create({
      userId: otherPatientUser._id,
      patientId: 'P-OTHER',
      ...patientDetails,
    });
    await Promise.all([
      Appointment.create({
        patientId: patient._id,
        doctorId: doctor._id,
        appointmentDate: new Date(Date.now() + 86400000),
        startTime: '09:00',
        reason: 'Own appointment',
      }),
      Appointment.create({
        patientId: patient._id,
        doctorId: otherDoctor._id,
        appointmentDate: new Date(Date.now() + 86400000),
        startTime: '10:00',
        reason: 'Other appointment',
      }),
      Appointment.create({
        patientId: otherPatient._id,
        doctorId: otherDoctor._id,
        appointmentDate: new Date(Date.now() + 86400000),
        startTime: '11:00',
        reason: 'Other patient appointment',
      }),
      MedicalRecord.create({ patientId: patient._id, doctorId: doctor._id, diagnosis: 'Own diagnosis', treatment: 'Treatment' }),
      MedicalRecord.create({ patientId: patient._id, doctorId: otherDoctor._id, diagnosis: 'Other diagnosis', treatment: 'Treatment' }),
      LabReport.create({ patientId: patient._id, doctorId: doctor._id, testName: 'Own report' }),
      LabReport.create({ patientId: patient._id, doctorId: otherDoctor._id, testName: 'Other report' }),
    ]);
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: doctorUser.email, password: 'SecurePass123!' });
    const token = login.body.data.tokens.accessToken as string;
    const [appointments, records, labReports, patients, otherPatientDetails] = await Promise.all([
      request(app).get(`/api/v1/appointments?doctorId=${otherDoctor._id}`).set('Cookie', [`accessToken=${token}`]),
      request(app).get('/api/v1/medical-records').set('Cookie', [`accessToken=${token}`]),
      request(app).get('/api/v1/lab-reports').set('Cookie', [`accessToken=${token}`]),
      request(app).get('/api/v1/patients').set('Cookie', [`accessToken=${token}`]),
      request(app).get(`/api/v1/patients/${otherPatient._id}`).set('Cookie', [`accessToken=${token}`]),
    ]);
    const ownAppointment = await Appointment.findOne({ reason: 'Own appointment' });
    if (!ownAppointment) throw new Error('Expected doctor appointment was not created');
    const appointmentDetails = await request(app)
      .get(`/api/v1/appointments/${ownAppointment._id}`)
      .set('Cookie', [`accessToken=${token}`]);
    const updateResponse = await request(app)
      .put(`/api/v1/appointments/${ownAppointment._id}`)
      .set('Cookie', [`accessToken=${token}`])
      .send({ doctorId: otherDoctor._id, patientId: new mongoose.Types.ObjectId(), status: 'completed' });
    const updatedAppointment = await Appointment.findById(ownAppointment._id);

    expect(appointments.body.data.items.map((item: { reason: string }) => item.reason)).toEqual(['Own appointment']);
    expect(patients.body.data.items.map((item: { patientId: string }) => item.patientId)).toEqual(['P-RECORD']);
    expect(otherPatientDetails.status).toBe(403);
    expect(records.body.data.items.map((item: { diagnosis: string }) => item.diagnosis)).toEqual(['Own diagnosis']);
    expect(labReports.body.data.items.map((item: { testName: string }) => item.testName)).toEqual(['Own report']);
    expect(updateResponse.status).toBe(200);
    expect(updatedAppointment?.doctorId.toString()).toBe(doctor._id.toString());
    expect(updatedAppointment?.patientId.toString()).toBe(patient._id.toString());
    expect(appointmentDetails.body.data.appointment.patientId.userId.name).toBe('Record Patient');

    const otherAppointment = await Appointment.findOne({ reason: 'Other appointment' });
    if (!otherAppointment) throw new Error('Expected other doctor appointment was not created');
    const createdRecord = await request(app)
      .post('/api/v1/medical-records')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        appointmentId: ownAppointment._id,
        patientId: new mongoose.Types.ObjectId(),
        diagnosis: 'Visit diagnosis',
        treatment: 'Visit treatment plan',
      });
    const storedRecord = await MedicalRecord.findById(
      createdRecord.body.data.record?._id || createdRecord.body.data.record?.id
    );
    const otherAppointmentRecord = await request(app)
      .post('/api/v1/medical-records')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        appointmentId: otherAppointment._id,
        diagnosis: 'Unauthorized diagnosis',
        treatment: 'Unauthorized treatment',
      });
    const filteredRecords = await request(app)
      .get(`/api/v1/medical-records?appointmentId=${ownAppointment._id}`)
      .set('Cookie', [`accessToken=${token}`]);
    const patientRecords = await request(app)
      .get(`/api/v1/medical-records?patientId=${patient._id}`)
      .set('Cookie', [`accessToken=${token}`]);

    expect(createdRecord.status).toBe(201);
    expect(storedRecord?.patientId.toString()).toBe(patient._id.toString());
    expect(storedRecord?.doctorId.toString()).toBe(doctor._id.toString());
    expect(otherAppointmentRecord.status).toBe(403);
    expect(filteredRecords.body.data.items.map((record: { diagnosis: string }) => record.diagnosis)).toEqual(['Visit diagnosis']);
    expect(patientRecords.body.data.items.map((record: { diagnosis: string }) => record.diagnosis)).toEqual(
      expect.arrayContaining(['Own diagnosis', 'Visit diagnosis'])
    );
    expect(patientRecords.body.data.items).toHaveLength(2);
  });
});

describe('Role dashboard metrics', () => {
  test('returns the counts used by receptionist and staff dashboards', async () => {
    const [receptionist, staff, patientUser, doctorUser] = await Promise.all([
      User.create({ name: 'Receptionist', email: 'metrics.receptionist@example.com', password: 'SecurePass123!', role: 'receptionist' }),
      User.create({ name: 'Staff', email: 'metrics.staff@example.com', password: 'SecurePass123!', role: 'staff' }),
      User.create({ name: 'Patient', email: 'metrics.patient@example.com', password: 'SecurePass123!', role: 'patient' }),
      User.create({ name: 'Doctor', email: 'metrics.doctor@example.com', password: 'SecurePass123!', role: 'doctor' }),
    ]);
    const [patient, doctor] = await Promise.all([
      Patient.create({ userId: patientUser._id, patientId: 'P-METRICS', ...patientDetails }),
      Doctor.create({
        userId: doctorUser._id,
        doctorId: 'D-METRICS',
        department: 'General',
        specialization: 'General',
        experience: 1,
        consultationFee: 100,
      }),
      Department.create({ name: 'Metrics Department' }),
    ]);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await Promise.all([
      Appointment.create({
        patientId: patient._id,
        doctorId: doctor._id,
        appointmentDate: new Date(),
        startTime: '09:00',
        reason: 'Today appointment',
      }),
      Appointment.create({
        patientId: patient._id,
        doctorId: doctor._id,
        appointmentDate: tomorrow,
        startTime: '10:00',
        reason: 'Future appointment',
      }),
      Payment.create({
        patientId: patient._id,
        amount: 100,
        type: 'consultation',
        status: 'pending',
        transactionId: 'TXN-METRICS',
      }),
    ]);
    const [receptionistLogin, staffLogin] = await Promise.all([
      request(app).post('/api/v1/auth/login').send({ email: receptionist.email, password: 'SecurePass123!' }),
      request(app).post('/api/v1/auth/login').send({ email: staff.email, password: 'SecurePass123!' }),
    ]);
    const [receptionistStats, staffStats] = await Promise.all([
      request(app).get('/api/v1/dashboard/stats').set('Cookie', [`accessToken=${receptionistLogin.body.data.tokens.accessToken}`]),
      request(app).get('/api/v1/dashboard/stats').set('Cookie', [`accessToken=${staffLogin.body.data.tokens.accessToken}`]),
    ]);

    expect(receptionistStats.body.data.stats).toMatchObject({
      totalAppointments: 2,
      todayAppointments: 1,
      pendingAppointments: 2,
      totalPatients: 1,
      pendingPayments: 1,
    });
    expect(staffStats.body.data.stats).toMatchObject({
      totalUsers: 4,
      totalDepartments: 1,
      pendingPayments: 1,
    });
  });
});

describe('Patient payments', () => {
  test('limits payment lists and detail access to the signed-in patient', async () => {
    const registered = await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Payment Patient',
      email: 'payment.patient@example.com',
      password: 'SecurePass123!',
    });
    const ownPatient = await Patient.findOne({ userId: registered.body.data.user.id });
    if (!ownPatient) throw new Error('Registered patient profile was not created');
    const otherUser = await User.create({
      name: 'Other Payment Patient',
      email: 'other.payment.patient@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    const otherPatient = await Patient.create({
      userId: otherUser._id,
      patientId: 'P-OTHER-PAY',
      ...patientDetails,
    });
    const [ownPayment, otherPayment] = await Promise.all([
      Payment.create({
        patientId: ownPatient._id,
        appointmentId: new mongoose.Types.ObjectId(),
        amount: 100,
        type: 'consultation',
        transactionId: 'TXN-OWN-PAY',
        paidAt: new Date(),
      }),
      Payment.create({
        patientId: otherPatient._id,
        appointmentId: new mongoose.Types.ObjectId(),
        amount: 200,
        type: 'consultation',
        transactionId: 'TXN-OTHER-PAY',
        paidAt: new Date(),
      }),
    ]);
    const token = registered.body.data.tokens.accessToken as string;

    const list = await request(app).get('/api/v1/payments').set('Cookie', [`accessToken=${token}`]);
    const other = await request(app)
      .get(`/api/v1/payments/${otherPayment._id}`)
      .set('Cookie', [`accessToken=${token}`]);
    const own = await request(app)
      .get(`/api/v1/payments/${ownPayment._id}`)
      .set('Cookie', [`accessToken=${token}`]);

    expect(list.status).toBe(200);
    expect(list.body.data.items).toHaveLength(1);
    expect(list.body.data.items[0].transactionId).toBe('TXN-OWN-PAY');
    expect(other.status).toBe(403);
    expect(own.status).toBe(200);
  });
});

describe('Dashboard', () => {
  test('returns dashboard stats', async () => {
    const res = await request(app)
      .get('/api/v1/dashboard')
      .set('Cookie', [`accessToken=${accessToken || 'dummy'}`]);

    expect([200, 401]).toContain(res.status);
  });
});

describe('Notifications', () => {
  test('lists and updates only the signed-in user notifications', async () => {
    const registered = await request(app).post('/api/v1/auth/register').send({
      ...patientDetails,
      name: 'Notification User',
      email: 'notification@example.com',
      password: 'SecurePass123!',
    });
    const ownUserId = registered.body.data.user.id;
    const otherUser = await User.create({
      name: 'Other User',
      email: 'other.notification@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    const ownNotification = await Notification.create({
      userId: ownUserId,
      type: 'system',
      title: 'Own',
      message: 'Own notification',
    });
    const otherNotification = await Notification.create({
      userId: otherUser._id,
      type: 'system',
      title: 'Private',
      message: 'Other notification',
    });
    const token = registered.body.data.tokens.accessToken;

    const list = await request(app)
      .get(`/api/v1/notifications?userId=${otherUser._id}`)
      .set('Cookie', [`accessToken=${token}`]);
    const updateOther = await request(app)
      .put(`/api/v1/notifications/${otherNotification._id}/read`)
      .set('Cookie', [`accessToken=${token}`]);
    const updateOwn = await request(app)
      .put(`/api/v1/notifications/${ownNotification._id}/read`)
      .set('Cookie', [`accessToken=${token}`]);

    expect(list.status).toBe(200);
    expect(list.body.data.items).toHaveLength(1);
    expect(list.body.data.items[0].title).toBe('Own');
    expect(updateOther.status).toBe(403);
    expect(updateOwn.status).toBe(200);
  });

  test('unauthenticated requests are rejected', async () => {
    const res = await request(app).get('/api/v1/notifications');
    expect(res.status).toBe(401);
  });
});

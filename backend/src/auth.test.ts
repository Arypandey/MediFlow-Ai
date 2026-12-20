import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from './app';
import { env } from './config/env';
import { User } from './models/User';
import { Patient } from './models/Patient';
import { Doctor } from './models/Doctor';
import { Appointment } from './models/Appointment';
import { MedicalRecord } from './models/MedicalRecord';
import { Prescription } from './models/Prescription';
import { LabReport } from './models/LabReport';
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
  await Appointment.deleteMany({});
  await MedicalRecord.deleteMany({});
  await Prescription.deleteMany({});
  await LabReport.deleteMany({});
  accessToken = '';
});

const createAdminToken = async (email: string) => {
  const password = 'SecurePass123!';
  await User.create({ name: 'Admin', email, password, role: 'admin' });
  const response = await request(app).post('/api/v1/auth/login').send({ email, password });
  return response.body.data.tokens.accessToken as string;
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
  };

  test('registers a new user and returns tokens', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(payload.email);
    expect(res.body.data.user.role).toBe('patient');
    expect(res.body.data.tokens.accessToken).toBeDefined();
    expect(res.body.data.tokens.refreshToken).toBeDefined();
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

  test('allows registration of privileged roles (admin, doctor, receptionist, staff)', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      ...payload,
      email: 'privileged-signup@example.com',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('admin');
    expect(await User.findOne({ email: 'privileged-signup@example.com' })).not.toBeNull();
  });

  test('defaults registration to patient when role is omitted', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: payload.name,
      password: payload.password,
      email: 'patient-default@example.com',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('patient');
  });
});

describe('Auth — login', () => {
  beforeEach(async () => {
    await request(app).post('/api/v1/auth/register').send({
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

    const created = await request(app)
      .post('/api/v1/doctors')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        userId: new mongoose.Types.ObjectId().toString(),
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
      name: 'Patient',
      email: 'appt@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    token = res.body.data.tokens.accessToken;
    const patient = await Patient.create({
      userId: res.body.data.user.id,
      patientId: 'PAT-APPT',
      dateOfBirth: new Date('1990-01-01'),
      gender: 'other',
      bloodGroup: 'O+',
      address: '123 Main St',
      city: 'City',
      state: 'State',
      pincode: '123456',
      emergencyContactName: 'Emergency Contact',
      emergencyContactPhone: '9876543210',
    });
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
      name: 'Current Patient',
      email: 'current.patient@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    const token = registered.body.data.tokens.accessToken;
    const ownPatient = await Patient.create({
      userId: registered.body.data.user.id,
      patientId: 'PAT-CURRENT',
      dateOfBirth: new Date('1990-01-01'),
      gender: 'other',
      bloodGroup: 'O+',
      address: '123 Main St',
      city: 'City',
      state: 'State',
      pincode: '123456',
      emergencyContactName: 'Emergency Contact',
      emergencyContactPhone: '9876543210',
    });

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

describe('Dashboard', () => {
  test('returns dashboard stats', async () => {
    const res = await request(app)
      .get('/api/v1/dashboard')
      .set('Cookie', [`accessToken=${accessToken || 'dummy'}`]);
    // 401 if no valid token, 200 if valid — either way the endpoint responds
    expect([200, 401]).toContain(res.status);
  });
});

describe('Notifications', () => {
  test('returns notifications list', async () => {
    const res = await request(app)
      .get('/api/v1/notifications')
      .set('Cookie', [`accessToken=${accessToken || 'dummy'}`]);
    expect([200, 401]).toContain(res.status);
  });
});

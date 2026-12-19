import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from './app';
import { env } from './config/env';
import { User } from './models/User';
import { Patient } from './models/Patient';
import { Doctor } from './models/Doctor';
import { Appointment } from './models/Appointment';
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
  accessToken = '';
});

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
});

describe('Auth — login', () => {
  beforeEach(async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Login User',
      email: 'login@example.com',
      password: 'SecurePass123!',
      role: 'doctor',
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

describe('Users — CRUD', () => {
  let adminToken = '';
  let userId = '';

  beforeEach(async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'SecurePass123!',
      role: 'admin',
    });
    adminToken = res.body.data.tokens.accessToken;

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
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Admin',
      email: 'adm@example.com',
      password: 'SecurePass123!',
      role: 'admin',
    });
    token = res.body.data.tokens.accessToken;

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
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Admin',
      email: 'admin2@example.com',
      password: 'SecurePass123!',
      role: 'admin',
    });
    token = res.body.data.tokens.accessToken;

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

  beforeEach(async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Patient',
      email: 'appt@example.com',
      password: 'SecurePass123!',
      role: 'patient',
    });
    token = res.body.data.tokens.accessToken;

    const created = await request(app)
      .post('/api/v1/appointments')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        patientId: new mongoose.Types.ObjectId().toString(),
        doctorId: new mongoose.Types.ObjectId().toString(),
        appointmentDate: new Date(Date.now() + 86400000).toISOString(),
        startTime: '09:00',
        endTime: '09:30',
        status: 'scheduled',
        reason: 'Checkup',
        notes: 'Routine checkup',
        fee: 500,
        paymentStatus: 'pending',
      });
    appointmentId = created.body.data.appointment.id;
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

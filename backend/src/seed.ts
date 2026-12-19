import mongoose from 'mongoose';
import { connectDB } from './config/db';
import { User } from './models/User';
import { Patient } from './models/Patient';
import { Doctor } from './models/Doctor';
import { Department } from './models/Department';

const seedDemoPassword = process.env.SEED_DEMO_PASSWORD || 'MediflowDemo2026!';

const demoUsers = [
  { name: 'Admin User', email: 'admin@mediflow.ai', role: 'admin' as const, phone: '+91 90000 00001' },
  { name: 'Dr. Sharma', email: 'doctor@mediflow.ai', role: 'doctor' as const, phone: '+91 90000 00002', specialization: 'General Medicine', department: 'General Medicine' },
  { name: 'Rahul Patient', email: 'patient@mediflow.ai', role: 'patient' as const, phone: '+91 90000 00003' },
  { name: 'Receptionist Desk', email: 'receptionist@mediflow.ai', role: 'receptionist' as const, phone: '+91 90000 00004' },
  { name: 'Staff Member', email: 'staff@mediflow.ai', role: 'staff' as const, phone: '+91 90000 00005' },
  { name: 'Admin Two', email: 'admin2@mediflow.ai', role: 'admin' as const, phone: '+91 90000 00006' },
  { name: 'Dr. Verma', email: 'doctor2@mediflow.ai', role: 'doctor' as const, phone: '+91 90000 00007', specialization: 'Cardiology', department: 'Cardiology' },
  { name: 'Patient Two', email: 'patient2@mediflow.ai', role: 'patient' as const, phone: '+91 90000 00008' },
];

const seed = async () => {
  await connectDB();
  try {
    await User.deleteMany({});
    await Patient.deleteMany({});
    await Doctor.deleteMany({});

    const createdUsers: any[] = [];
    for (const data of demoUsers) {
      const user = await User.create({ ...data, password: seedDemoPassword });
      createdUsers.push(user);
    }

    const [admin, doctor, patient, receptionist, staff] = createdUsers;

    await Patient.create({
      userId: patient._id,
      patientId: 'PAT-001',
      dateOfBirth: new Date('1990-05-15'),
      gender: 'male',
      bloodGroup: 'O+',
      address: '123 MG Road, Delhi',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110001',
      emergencyContactName: 'Sunita Patient',
      emergencyContactPhone: '+91 90000 00099',
      medicalHistory: 'None',
      allergies: [],
    });

    await Doctor.create({
      userId: doctor._id,
      doctorId: 'DOC-001',
      department: 'General Medicine',
      specialization: 'General Medicine',
      experience: 8,
      consultationFee: 500,
      status: 'available',
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      availableSlots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
      bio: 'Experienced general physician',
    });

    await Department.deleteMany({});
    await Department.create([
      { name: 'General Medicine', description: 'Primary care and general health services', status: 'active', doctorCount: 1 },
      { name: 'Cardiology', description: 'Heart and cardiovascular care', status: 'active', doctorCount: 1 },
      { name: 'Neurology', description: 'Brain and nervous system disorders', status: 'active', doctorCount: 0 },
      { name: 'Pediatrics', description: 'Child and adolescent healthcare', status: 'active', doctorCount: 0 },
      { name: 'Orthopedics', description: 'Bones, joints and muscles care', status: 'inactive', doctorCount: 0 },
    ]);

    console.log('Seed completed. Created users:', demoUsers.length);
    console.log('Demo password:', seedDemoPassword);
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await mongoose.disconnect();
  }
};

seed();

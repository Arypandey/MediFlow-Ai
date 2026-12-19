export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

export interface PaginatedResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: string;
  status?: string;
  phone?: string;
  avatar?: string;
  department?: string;
  specialization?: string;
  licenseNumber?: string;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface Patient {
  _id?: string;
  id?: string;
  userId?: string;
  patientId: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalHistory?: string;
  allergies?: string[];
}

export interface Doctor {
  _id?: string;
  id?: string;
  userId?: string;
  doctorId: string;
  department: string;
  specialization: string;
  experience: number;
  consultationFee: number;
  status: string;
  availableDays: string[];
  availableSlots: string[];
  bio: string;
}

export interface Appointment {
  _id?: string;
  id?: string;
  patientId: string;
  doctorId: string;
  appointmentDate: string;
  startTime: string;
  endTime?: string;
  status: string;
  reason: string;
  notes?: string;
  fee: number;
  paymentStatus: string;
}

export interface MedicalRecord {
  _id?: string;
  id?: string;
  patientId: string;
  doctorId: string;
  diagnosis: string;
  treatment: string;
  prescription?: string;
  followUpDate?: string;
  notes?: string;
}

export interface Prescription {
  _id?: string;
  id?: string;
  patientId: string;
  doctorId: string;
  medicines: { name: string; dosage: string; frequency: string; duration: string; instructions: string }[];
  diagnosis: string;
  notes?: string;
}

export interface LabReport {
  _id?: string;
  id?: string;
  patientId: string;
  doctorId: string;
  testName: string;
  status: string;
  result: string;
  reportUrl: string;
  notes: string;
}

export interface Payment {
  _id?: string;
  id?: string;
  patientId: string;
  appointmentId: string;
  amount: number;
  type: string;
  status: string;
  transactionId: string;
}

export interface Notification {
  _id?: string;
  id?: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  link: string;
}

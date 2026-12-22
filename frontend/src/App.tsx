import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, Outlet } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { NotFound } from './pages/NotFound';
import { Unauthorized } from './pages/Unauthorized';
import { useAuth, AuthProvider } from './hooks/useAuth';


import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminDoctors } from './pages/admin/Doctors';
import { AdminPatients } from './pages/admin/Patients';
import { AdminDepartments } from './pages/admin/Departments';
import { AdminAppointments } from './pages/admin/Appointments';
import { AdminBilling } from './pages/admin/Billing';
import { AdminUsers } from './pages/admin/Users';
import { AdminSettings } from './pages/admin/Settings';
import { AdminProfile } from './pages/admin/Profile';


import { DoctorDashboard } from './pages/doctor/Dashboard';
import { DoctorAppointments } from './pages/doctor/Appointments';
import { DoctorPatients } from './pages/doctor/Patients';
import { DoctorMedicalRecords } from './pages/doctor/MedicalRecords';
import { DoctorPrescriptions } from './pages/doctor/Prescriptions';
import { DoctorCreatePrescription } from './pages/doctor/CreatePrescription';
import { DoctorProfile } from './pages/doctor/Profile';
import { DoctorSchedule } from './pages/doctor/Schedule';
import { DoctorMessages } from './pages/doctor/Messages';
import { DoctorAnalytics } from './pages/doctor/Analytics';


import { PatientDashboard } from './pages/patient/Dashboard';
import { PatientBook } from './pages/patient/Book';
import { PatientAppointments } from './pages/patient/Appointments';
import { PatientMedicalRecords } from './pages/patient/MedicalRecords';
import { PatientPrescriptions } from './pages/patient/Prescriptions';
import { PatientLabReports } from './pages/patient/LabReports';
import { PatientProfile } from './pages/patient/Profile';


import { ReceptionistDashboard } from './pages/receptionist/Dashboard';
import { ReceptionistAppointments } from './pages/receptionist/Appointments';
import { ReceptionistPatients } from './pages/receptionist/Patients';
import { ReceptionistBilling } from './pages/receptionist/Billing';


import { StaffDashboard } from './pages/staff/Dashboard';
import { StaffUsers } from './pages/staff/Users';
import { StaffDepartments } from './pages/staff/Departments';
import { StaffBilling } from './pages/staff/Billing';
import { ChatAssistantPage } from './pages/ChatAssistant';

const RoleRedirect: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (user) navigate(`/${user.role}/dashboard`, { replace: true });
  }, [user, navigate]);
  return null;
};

export const App: React.FC = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RoleRedirect />
            </ProtectedRoute>
          }
        />

        <Route element={<ProtectedRoute roles={['admin']}>
          <Outlet />
        </ProtectedRoute>}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/patients" element={<AdminPatients />} />
          <Route path="/admin/departments" element={<AdminDepartments />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
          <Route path="/admin/billing" element={<AdminBilling />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
        </Route>

        <Route element={<ProtectedRoute roles={['doctor']}>
          <Outlet />
        </ProtectedRoute>}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/patients" element={<DoctorPatients />} />
          <Route path="/doctor/medical-records" element={<DoctorMedicalRecords />} />
          <Route path="/doctor/prescriptions" element={<DoctorPrescriptions />} />
          <Route path="/doctor/prescriptions/create" element={<DoctorCreatePrescription />} />
          <Route path="/doctor/profile" element={<DoctorProfile />} />
          <Route path="/doctor/schedule" element={<DoctorSchedule />} />
          <Route path="/doctor/messages" element={<DoctorMessages />} />
          <Route path="/doctor/analytics" element={<DoctorAnalytics />} />
        </Route>

        <Route element={<ProtectedRoute roles={['patient']}>
          <Outlet />
        </ProtectedRoute>}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/book" element={<PatientBook />} />
          <Route path="/patient/appointments" element={<PatientAppointments />} />
          <Route path="/patient/medical-records" element={<PatientMedicalRecords />} />
          <Route path="/patient/prescriptions" element={<PatientPrescriptions />} />
          <Route path="/patient/lab-reports" element={<PatientLabReports />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
          <Route path="/patient/assistant" element={<ChatAssistantPage context="patient" />} />
        </Route>

        <Route element={<ProtectedRoute roles={['receptionist']}>
          <Outlet />
        </ProtectedRoute>}>
          <Route path="/receptionist/dashboard" element={<ReceptionistDashboard />} />
          <Route path="/receptionist/appointments" element={<ReceptionistAppointments />} />
          <Route path="/receptionist/patients" element={<ReceptionistPatients />} />
          <Route path="/receptionist/billing" element={<ReceptionistBilling />} />
          <Route path="/receptionist/assistant" element={<ChatAssistantPage context="receptionist" />} />
        </Route>

        <Route element={<ProtectedRoute roles={['staff']}>
          <Outlet />
        </ProtectedRoute>}>
          <Route path="/staff/dashboard" element={<StaffDashboard />} />
          <Route path="/staff/users" element={<StaffUsers />} />
          <Route path="/staff/departments" element={<StaffDepartments />} />
          <Route path="/staff/billing" element={<StaffBilling />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;

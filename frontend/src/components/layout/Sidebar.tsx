import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { X, LogOut, Menu, Stethoscope, Users, Calendar, FileText, CreditCard, Settings, Shield, Monitor, Activity, BarChart3 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: string[];
}

const Building = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 10v10a2 2 0 002 2h14a2 2 0 002-2V10M3 10l2-2m0 0l2-2m-2 2l-2-2m18 8l2-2m0 0l2-2m-2 2l-2-2M3 16l2-2m0 0l2-2m-2 2l-2-2" />
  </svg>
);

const roleNav: Record<string, NavItem[]> = {
  admin: [
    { label: 'Dashboard', href: '/admin/dashboard', icon: <Monitor className="w-5 h-5" />, roles: ['admin'] },
    { label: 'Doctors', href: '/admin/doctors', icon: <Stethoscope className="w-5 h-5" />, roles: ['admin'] },
    { label: 'Patients', href: '/admin/patients', icon: <Users className="w-5 h-5" />, roles: ['admin'] },
    { label: 'Departments', href: '/admin/departments', icon: <Building className="w-5 h-5" />, roles: ['admin'] },
    { label: 'Appointments', href: '/admin/appointments', icon: <Calendar className="w-5 h-5" />, roles: ['admin'] },
    { label: 'Billing', href: '/admin/billing', icon: <CreditCard className="w-5 h-5" />, roles: ['admin'] },
    { label: 'Users', href: '/admin/users', icon: <Shield className="w-5 h-5" />, roles: ['admin'] },
    { label: 'Settings', href: '/admin/settings', icon: <Settings className="w-5 h-5" />, roles: ['admin'] },
  ],
  doctor: [
    { label: 'Dashboard', href: '/doctor/dashboard', icon: <Monitor className="w-5 h-5" />, roles: ['doctor'] },
    { label: 'Appointments', href: '/doctor/appointments', icon: <Calendar className="w-5 h-5" />, roles: ['doctor'] },
    { label: 'Patients', href: '/doctor/patients', icon: <Users className="w-5 h-5" />, roles: ['doctor'] },
    { label: 'Medical Records', href: '/doctor/medical-records', icon: <FileText className="w-5 h-5" />, roles: ['doctor'] },
    { label: 'Prescriptions', href: '/doctor/prescriptions', icon: <Activity className="w-5 h-5" />, roles: ['doctor'] },
    { label: 'Schedule', href: '/doctor/schedule', icon: <Calendar className="w-5 h-5" />, roles: ['doctor'] },
    { label: 'Messages', href: '/doctor/messages', icon: <Activity className="w-5 h-5" />, roles: ['doctor'] },
    { label: 'Analytics', href: '/doctor/analytics', icon: <BarChart3 className="w-5 h-5" />, roles: ['doctor'] },
  ],
  patient: [
    { label: 'Dashboard', href: '/patient/dashboard', icon: <Monitor className="w-5 h-5" />, roles: ['patient'] },
    { label: 'Book Appointment', href: '/patient/book', icon: <Calendar className="w-5 h-5" />, roles: ['patient'] },
    { label: 'Appointments', href: '/patient/appointments', icon: <Calendar className="w-5 h-5" />, roles: ['patient'] },
    { label: 'Medical Records', href: '/patient/medical-records', icon: <FileText className="w-5 h-5" />, roles: ['patient'] },
    { label: 'Prescriptions', href: '/patient/prescriptions', icon: <Activity className="w-5 h-5" />, roles: ['patient'] },
    { label: 'Lab Reports', href: '/patient/lab-reports', icon: <FileText className="w-5 h-5" />, roles: ['patient'] },
  ],
  receptionist: [
    { label: 'Dashboard', href: '/receptionist/dashboard', icon: <Monitor className="w-5 h-5" />, roles: ['receptionist'] },
    { label: 'Appointments', href: '/receptionist/appointments', icon: <Calendar className="w-5 h-5" />, roles: ['receptionist'] },
    { label: 'Patients', href: '/receptionist/patients', icon: <Users className="w-5 h-5" />, roles: ['receptionist'] },
    { label: 'Billing', href: '/receptionist/billing', icon: <CreditCard className="w-5 h-5" />, roles: ['receptionist'] },
  ],
  staff: [
    { label: 'Dashboard', href: '/staff/dashboard', icon: <Monitor className="w-5 h-5" />, roles: ['staff'] },
    { label: 'Users', href: '/staff/users', icon: <Shield className="w-5 h-5" />, roles: ['staff'] },
    { label: 'Departments', href: '/staff/departments', icon: <Building className="w-5 h-5" />, roles: ['staff'] },
    { label: 'Billing', href: '/staff/billing', icon: <CreditCard className="w-5 h-5" />, roles: ['staff'] },
  ],
};

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || '';
  const items = roleNav[role] || [];
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileOpen(false);
  };

  return (
    <>
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-card border-r border-border transition-transform duration-300 transform -translate-x-full lg:translate-x-0 ${collapsed ? 'lg:-translate-x-full lg:w-16' : ''}`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-border bg-background">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">M</div>
              <span className="font-bold text-xl text-primaryText tracking-tight">MediFlow</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="lg:hidden p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-blue-50">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="mt-4 space-y-1 px-3">
          {items.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 shadow-sm'
                    : 'text-secondaryText hover:bg-blue-50 hover:text-blue-600'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <span className={`w-8 text-center ${collapsed ? 'hidden' : ''}`}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
          <div className={`mt-8 pt-6 border-t border-border ${collapsed ? 'hidden' : ''}`}>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </nav>
      </div>
      {collapsed && (
        <div className="fixed inset-y-0 left-0 z-20 w-16 bg-card border-r border-border lg:hidden transition-transform duration-300 transform translate-x-0">
          <div className="flex items-center justify-center h-16 border-b border-border px-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">M</div>
          </div>
          <nav className="mt-4 space-y-1 px-2">
            {items.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <button
                  key={item.href}
                  onClick={() => navigate(item.href)}
                  className={`flex flex-col items-center gap-1 px-2 py-3 rounded-lg transition-colors ${isActive ? 'bg-blue-50 text-blue-600' : 'text-secondaryText hover:bg-blue-50'}`}
                >
                  <span>{item.icon}</span>
                  <span className="text-[10px]">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
      <div
        className={`fixed inset-0 z-40 lg:hidden bg-black/60 transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileOpen(false)}
      />
      <button
        onClick={() => setMobileOpen((o) => !o)}
        className="lg:hidden fixed bottom-4 left-4 z-50 w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-700 transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>
    </>
  );
};

export default Sidebar;

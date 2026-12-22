import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LogOut, Menu, Stethoscope, Users, Calendar, FileText, CreditCard, Settings, Shield, Monitor, Activity, BarChart3 } from 'lucide-react';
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
    { label: 'Create Prescription', href: '/doctor/prescriptions/create', icon: <FileText className="w-5 h-5" />, roles: ['doctor'] },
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
    { label: 'AI Assistant', href: '/patient/assistant', icon: <Activity className="w-5 h-5" />, roles: ['patient'] },
  ],
  receptionist: [
    { label: 'Dashboard', href: '/receptionist/dashboard', icon: <Monitor className="w-5 h-5" />, roles: ['receptionist'] },
    { label: 'Appointments', href: '/receptionist/appointments', icon: <Calendar className="w-5 h-5" />, roles: ['receptionist'] },
    { label: 'Patients', href: '/receptionist/patients', icon: <Users className="w-5 h-5" />, roles: ['receptionist'] },
    { label: 'Billing', href: '/receptionist/billing', icon: <CreditCard className="w-5 h-5" />, roles: ['receptionist'] },
    { label: 'AI Assistant', href: '/receptionist/assistant', icon: <Activity className="w-5 h-5" />, roles: ['receptionist'] },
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
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || '';
  const items = roleNav[role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileOpen(false);
  };

  return (
    <>
      <div
        id="primary-navigation"
        className={`fixed inset-y-0 left-0 z-40 lg:z-30 bg-card border-r border-border transition-transform duration-300 transform ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${collapsed ? 'lg:w-16' : 'lg:w-64'}`}
      >
        <div className={`flex items-center justify-between h-16 ${collapsed ? 'px-2' : 'px-3'} border-b border-border bg-background`}>
          <div className="flex items-center gap-2 min-w-0">
            <div className={`${collapsed ? 'w-6 h-6 text-base' : 'w-8 h-8 text-lg'} bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0`}>M</div>
            {!collapsed && <span className="font-bold text-xl text-primaryText tracking-tight truncate max-w-[12rem]">MediFlow</span>}
          </div>
          <button
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed(!collapsed)}
            className={`text-gray-400 hover:text-gray-600 rounded-lg hover:bg-blue-50 flex-shrink-0 ${collapsed ? 'p-0.5' : 'p-1'}`}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>
        <nav aria-label="Primary navigation" className="mt-4 space-y-1 px-2">
          {items.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 shadow-sm'
                    : 'text-secondaryText hover:bg-blue-50 hover:text-blue-600'
                } ${collapsed ? 'justify-center px-1' : ''}`}
              >
                <span className={`w-8 text-center flex-shrink-0`}>{item.icon}</span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
          <div className={`mt-8 pt-6 border-t border-border px-2 ${collapsed ? 'hidden' : ''}`}>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-2 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors justify-between"
            >
              <div className="flex items-center gap-2 min-w-0">
                <LogOut className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">Logout</span>
              </div>
            </button>
          </div>
        </nav>
      </div>
      <div
        className={`fixed inset-0 z-30 lg:hidden bg-black/60 transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileOpen(false)}
      />
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed bottom-4 left-4 z-50 w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-700 transition-colors"
        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={mobileOpen}
        aria-controls="primary-navigation"
      >
        <Menu className="w-6 h-6" />
      </button>
    </>
  );
};

export default Sidebar;

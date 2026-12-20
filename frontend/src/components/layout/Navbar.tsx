import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, Bell, ChevronDown, Users as UsersIcon, Activity as ActivityIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { appointmentApi, doctorApi, patientApi } from '../../api/services';

type SearchType = 'doctor' | 'patient' | 'appointment';

interface SearchResult {
  type: SearchType;
  title: string;
  description: string;
  href: string;
}

interface SearchUser {
  name?: string;
  email?: string;
}

interface DoctorSearchRecord {
  doctorId: string;
  department?: string;
  specialization?: string;
  userId?: SearchUser | string | null;
}

interface PatientSearchRecord {
  patientId: string;
  city?: string;
  userId?: SearchUser | string | null;
}

interface AppointmentSearchRecord {
  _id: string;
  appointmentDate?: string;
  startTime?: string;
  status?: string;
  patientId?: { patientId?: string } | string;
  doctorId?: { doctorId?: string } | string;
}

const userName = (userId?: SearchUser | string | null) =>
  typeof userId === 'object' && userId ? userId.name : undefined;

const searchPages: Record<string, Record<SearchType, string>> = {
  admin: {
    doctor: '/admin/doctors',
    patient: '/admin/patients',
    appointment: '/admin/appointments',
  },
  doctor: {
    doctor: '/doctor/analytics',
    patient: '/doctor/patients',
    appointment: '/doctor/appointments',
  },
  patient: {
    doctor: '/patient/dashboard',
    patient: '/patient/profile',
    appointment: '/patient/appointments',
  },
  receptionist: {
    doctor: '/receptionist/dashboard',
    patient: '/receptionist/patients',
    appointment: '/receptionist/appointments',
  },
  staff: {
    doctor: '/staff/users',
    patient: '/staff/users',
    appointment: '/staff/dashboard',
  },
};

interface NavbarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ collapsed, setCollapsed }) => {
  const { user, logout, loading } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchTerm.trim().toLocaleLowerCase();
    if (!query) {
      setSearchResults([]);
      setSearchStatus('idle');
      setSearchOpen(false);
      return;
    }

    setSearchOpen(true);
    setSearchStatus('loading');
    try {
      const [doctorsResponse, patientsResponse, appointmentsResponse] = await Promise.all([
        doctorApi.list({ page: 1, limit: 20, search: query }),
        patientApi.list({ page: 1, limit: 20, search: query }),
        appointmentApi.list({ page: 1, limit: 20, search: query }),
      ]);
      const matches: SearchResult[] = [];

      const doctors = doctorsResponse.data.data.items as DoctorSearchRecord[];
      doctors.forEach((doctor) => {
        const name = userName(doctor.userId);
        if ([doctor.doctorId, doctor.department, doctor.specialization, name].some((value) => value?.toLocaleLowerCase().includes(query))) {
          matches.push({
            type: 'doctor',
            title: name ? `Dr. ${name}` : `Doctor ${doctor.doctorId}`,
            description: `${doctor.doctorId} · ${doctor.specialization || doctor.department || 'Doctor'}`,
            href: searchPages[user?.role.toLowerCase() || 'admin'].doctor,
          });
        }
      });

      const patients = patientsResponse.data.data.items as PatientSearchRecord[];
      patients.forEach((patient) => {
        const name = userName(patient.userId);
        if ([patient.patientId, patient.city, name].some((value) => value?.toLocaleLowerCase().includes(query))) {
          matches.push({
            type: 'patient',
            title: name || `Patient ${patient.patientId}`,
            description: `${patient.patientId}${patient.city ? ` · ${patient.city}` : ''}`,
            href: searchPages[user?.role.toLowerCase() || 'admin'].patient,
          });
        }
      });

      const appointments = appointmentsResponse.data.data.items as AppointmentSearchRecord[];
      appointments.forEach((appointment) => {
        const patientId = typeof appointment.patientId === 'object' ? appointment.patientId?.patientId : undefined;
        const doctorId = typeof appointment.doctorId === 'object' ? appointment.doctorId?.doctorId : undefined;
        if ([appointment._id, appointment.status, patientId, doctorId, appointment.appointmentDate, appointment.startTime]
          .some((value) => value?.toLocaleLowerCase().includes(query))) {
          matches.push({
            type: 'appointment',
            title: `Appointment ${appointment._id.slice(-6)}`,
            description: [patientId, doctorId, appointment.status].filter(Boolean).join(' · ') || 'Appointment',
            href: searchPages[user?.role.toLowerCase() || 'admin'].appointment,
          });
        }
      });

      setSearchResults(matches.slice(0, 10));
      setSearchStatus('success');
    } catch {
      setSearchResults([]);
      setSearchStatus('error');
    }
  };

  return (
    <div className={`fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-50 flex items-center justify-between px-6 ${collapsed ? 'lg:pl-16' : 'lg:pl-64'}`}>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="lg:hidden p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-blue-50 transition-colors z-10"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          onClick={() => setMobileSearchOpen((o) => !o)}
          className="lg:hidden p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-blue-50 transition-colors z-10"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>
        <div className="relative hidden sm:block flex-1 max-w-md">
          <form
            role="search"
            onSubmit={(event) => void handleSearch(event)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setSearchOpen(false);
            }}
          >
            <button type="submit" aria-label="Search" className="absolute left-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-blue-600">
              <Search className="w-4 h-4" />
            </button>
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setSearchStatus('idle');
                setSearchResults([]);
                setSearchOpen(false);
              }}
              onFocus={() => {
                if (searchStatus !== 'idle') setSearchOpen(true);
              }}
              placeholder="Search patients, doctors, appointments..."
              aria-label="Search patients, doctors, and appointments"
              className="pl-9 pr-3 py-1.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
            />
          </form>
          {searchOpen && (
            <div className="absolute left-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-border bg-card shadow-xl">
              {searchStatus === 'loading' && <p role="status" className="px-4 py-3 text-sm text-secondaryText">Searching...</p>}
              {searchStatus === 'error' && <p role="alert" className="px-4 py-3 text-sm text-red-600">Search failed. Please try again.</p>}
              {searchStatus === 'success' && searchResults.length === 0 && (
                <p className="px-4 py-3 text-sm text-secondaryText">No matching records found.</p>
              )}
              {searchStatus === 'success' && searchResults.map((result) => (
                <Link
                  key={`${result.type}-${result.title}-${result.description}`}
                  to={result.href}
                  onClick={() => setSearchOpen(false)}
                  className="block border-b border-border px-4 py-3 last:border-0 hover:bg-blue-50"
                >
                  <span className="block text-sm font-medium text-primaryText">{result.title}</span>
                  <span className="block text-xs text-secondaryText">{result.type} · {result.description}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        {mobileSearchOpen && (
          <div className="lg:hidden fixed top-16 left-0 right-0 z-50 px-6">
            <form
              role="search"
              onSubmit={(event) => void handleSearch(event)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setMobileSearchOpen(false);
                  setSearchOpen(false);
                }
              }}
            >
              <button type="submit" aria-label="Search" className="absolute left-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-blue-600">
                <Search className="w-4 h-4" />
              </button>
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setSearchStatus('idle');
                  setSearchResults([]);
                  setSearchOpen(false);
                }}
                onFocus={() => {
                  if (searchStatus !== 'idle') setSearchOpen(true);
                }}
                placeholder="Search patients, doctors, appointments..."
                aria-label="Search patients, doctors, and appointments"
                className="pl-9 pr-3 py-1.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
            </form>
            {searchOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-border bg-card shadow-xl">
                {searchStatus === 'loading' && <p role="status" className="px-4 py-3 text-sm text-secondaryText">Searching...</p>}
                {searchStatus === 'error' && <p role="alert" className="px-4 py-3 text-sm text-red-600">Search failed. Please try again.</p>}
                {searchStatus === 'success' && searchResults.length === 0 && (
                  <p className="px-4 py-3 text-sm text-secondaryText">No matching records found.</p>
                )}
                {searchStatus === 'success' && searchResults.map((result) => (
                  <Link
                    key={`${result.type}-${result.title}-${result.description}`}
                    to={result.href}
                    onClick={() => setSearchOpen(false)}
                    className="block border-b border-border px-4 py-3 last:border-0 hover:bg-blue-50"
                  >
                    <span className="block text-sm font-medium text-primaryText">{result.title}</span>
                    <span className="block text-xs text-secondaryText">{result.type} · {result.description}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative group">
          <button
            onClick={() => setNotificationsOpen((o) => !o)}
            className="relative p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-card"></span>
          </button>
          <div
            className={`absolute right-0 mt-2 w-72 bg-card border border-border rounded-lg shadow-xl opacity-0 pointer-events-none transition-all duration-200 ${
              notificationsOpen ? 'opacity-100 pointer-events-auto' : ''
            }`}
          >
            <div className="px-4 py-3 border-b border-border">
              <p className="text-xs font-semibold text-primaryText uppercase tracking-wider">Notifications</p>
            </div>
            <div className="px-4 py-3 max-h-60 overflow-y-auto">
              <div className="flex gap-3 p-3 border-b border-border/50 last:border-0">
                <ActivityIcon className="w-4 h-4 text-blue-500 bg-blue-100 rounded p-1" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-primaryText">New appointment booked</p>
                  <p className="text-xs text-secondaryText">5 minutes ago</p>
                </div>
              </div>
              <div className="flex gap-3 p-3 border-b border-border/50 last:border-0">
                <UsersIcon className="w-4 h-4 text-green-500 bg-green-100 rounded p-1" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-primaryText">Patient registration approved</p>
                  <p className="text-xs text-secondaryText">1 hour ago</p>
                </div>
              </div>
            </div>
            <div className="px-4 py-2 border-t border-border">
              {user ? (
                <Link
                  to={`/${user.role.toLowerCase()}/dashboard`}
                  className="block w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  View all
                </Link>
              ) : (
                <button
                  disabled
                  className="block w-full text-left px-4 py-2 text-sm text-gray-400 hover:bg-blue-50 rounded-lg cursor-not-allowed"
                >
                  View all
                </button>
              )}
            </div>
          </div>
        </div>
        {!loading && (
          <div className="relative group">
            <button
              onClick={() => setUserMenuOpen((o) => !o)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-primaryText hover:bg-blue-50 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:block">{user?.name}</span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>
            <div
              className={`absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg opacity-0 pointer-events-none transition-all duration-200 ${
                userMenuOpen ? 'opacity-100 pointer-events-auto' : ''
              }`}
            >
              <div className="px-4 py-2 border-b border-border">
                <p className="text-xs font-medium text-primaryText">{user?.name}</p>
                <p className="text-xs text-secondaryText capitalize">{user?.role}</p>
              </div>
              {user ? (
                <Link to={`/${user.role.toLowerCase()}/profile`} className="block px-4 py-2 text-sm text-primaryText hover:bg-blue-50">
                  Profile
                </Link>
              ) : (
                <button disabled className="block px-4 py-2 text-sm text-gray-400 hover:bg-blue-50 rounded-lg cursor-not-allowed">
                  Profile
                </button>
              )}
              <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;

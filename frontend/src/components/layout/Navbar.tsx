import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, Bell, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { appointmentApi, doctorApi, notificationApi, patientApi } from '../../api/services';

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

interface NotificationRecord {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt?: string;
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
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ collapsed, mobileOpen, setMobileOpen }) => {
  const { user, logout, loading } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };
  const profileHref = user && ['admin', 'doctor', 'patient'].includes(user.role.toLowerCase())
    ? `/${user.role.toLowerCase()}/profile`
    : undefined;

  const loadNotifications = async () => {
    setNotificationsLoading(true);
    setNotificationsError('');
    try {
      const response = await notificationApi.list({ page: 1, limit: 10 });
      const items = response.data.data?.items;
      if (!Array.isArray(items)) throw new Error('Invalid notifications response');
      setNotifications(items);
    } catch {
      setNotificationsError('Unable to load notifications. Please try again.');
    } finally {
      setNotificationsLoading(false);
    }
  };

  const toggleNotifications = () => {
    const nextOpen = !notificationsOpen;
    setNotificationsOpen(nextOpen);
    if (nextOpen) void loadNotifications();
  };

  const handleMarkNotificationRead = async (notificationId: string) => {
    try {
      await notificationApi.markRead(notificationId);
      setNotifications((current) => current.map((notification) =>
        notification._id === notificationId ? { ...notification, isRead: true } : notification
      ));
      setNotificationsError('');
    } catch {
      setNotificationsError('Unable to update this notification. Please try again.');
    }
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
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-blue-50 transition-colors z-10"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="primary-navigation"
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
            type="button"
            onClick={toggleNotifications}
            className="relative p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-blue-50 transition-colors"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            aria-controls="notification-panel"
          >
            <Bell className="w-5 h-5" />
            {notifications.some((notification) => !notification.isRead) && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-card"></span>
            )}
          </button>
          <div
            id="notification-panel"
            className={`absolute right-0 mt-2 w-72 bg-card border border-border rounded-lg shadow-xl opacity-0 pointer-events-none transition-all duration-200 ${
              notificationsOpen ? 'opacity-100 pointer-events-auto' : ''
            }`}
          >
            <div className="px-4 py-3 border-b border-border">
              <p className="text-xs font-semibold text-primaryText uppercase tracking-wider">Notifications</p>
            </div>
            <div className="px-4 py-3 max-h-60 overflow-y-auto">
              {notificationsLoading && <p role="status" className="py-3 text-sm text-secondaryText">Loading notifications...</p>}
              {notificationsError && <p role="alert" className="py-3 text-sm text-red-600">{notificationsError}</p>}
              {!notificationsLoading && !notificationsError && notifications.length === 0 && (
                <p className="py-3 text-sm text-secondaryText">No notifications yet.</p>
              )}
              {!notificationsLoading && !notificationsError && notifications.map((notification) => (
                <div key={notification._id} className="border-b border-border/50 py-3 last:border-0">
                  <p className={`text-sm ${notification.isRead ? 'text-secondaryText' : 'font-medium text-primaryText'}`}>
                    {notification.title}
                  </p>
                  <p className="mt-1 text-xs text-secondaryText">{notification.message}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-secondaryText">
                    <span>{notification.createdAt ? new Date(notification.createdAt).toLocaleString() : notification.type}</span>
                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => void handleMarkNotificationRead(notification._id)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-2 border-t border-border">
              {user ? (
                <Link
                  to={`/${user.role.toLowerCase()}/dashboard`}
                  className="block w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  View dashboard
                </Link>
              ) : (
                <button
                  disabled
                  className="block w-full text-left px-4 py-2 text-sm text-gray-400 hover:bg-blue-50 rounded-lg cursor-not-allowed"
                >
                  View dashboard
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
              {profileHref && (
                <Link to={profileHref} className="block px-4 py-2 text-sm text-primaryText hover:bg-blue-50">
                  Profile
                </Link>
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

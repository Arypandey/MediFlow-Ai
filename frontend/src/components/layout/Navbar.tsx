import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, Bell, ChevronDown, Users as UsersIcon, Activity as ActivityIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface NavbarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  return (
    <div className="fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-20 flex items-center justify-between px-6 lg:pl-14">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="lg:hidden p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link to="/login" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">M</div>
          <span className="font-bold text-xl text-primaryText tracking-tight hidden sm:block">MediFlow</span>
        </Link>
        <div className="relative hidden sm:block flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search patients, doctors, appointments..."
            className="pl-9 pr-3 py-1.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
          />
        </div>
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
              <Link to="/notifications" className="block w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg">
                View all
              </Link>
            </div>
          </div>
        </div>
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
            <Link to={`/${user?.role.toLowerCase()}/profile`} className="block px-4 py-2 text-sm text-primaryText hover:bg-blue-50">
              Profile
            </Link>
            <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;

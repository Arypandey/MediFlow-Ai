import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { authApi } from '../api/services';
import type { AuthUser } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  register: (data: any) => Promise<any>;
  login: (data: any) => Promise<any>;
  logout: () => void;
  setUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const res = await authApi.me();
      const currentUser = res.data.data?.user || null;
      setUser(currentUser);
      if (currentUser) {
        localStorage.setItem('user', JSON.stringify(currentUser));
      }
    } catch {
      setUser(null);
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const register = async (data: any) => {
    const res = await authApi.register(data);
    const tokens = res.data.data?.tokens;
    if (tokens?.accessToken) {
      localStorage.setItem('accessToken', tokens.accessToken);
    }
    if (res.data.data?.user) {
      const currentUser = res.data.data.user;
      localStorage.setItem('user', JSON.stringify(currentUser));
      setUser(currentUser);
    }
    return res;
  };

  const login = async (data: any) => {
    const res = await authApi.login(data);
    const tokens = res.data.data?.tokens;
    if (tokens?.accessToken) {
      localStorage.setItem('accessToken', tokens.accessToken);
    }
    if (res.data.data?.user) {
      const currentUser = res.data.data.user;
      localStorage.setItem('user', JSON.stringify(currentUser));
      setUser(currentUser);
    }
    return res;
  };

  const logout = () => {
    try {
      authApi.logout().catch(() => {});
    } catch {}
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

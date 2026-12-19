import { useState, useCallback, useEffect } from 'react';
import { authApi } from '../api/services';
import type { AuthUser } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const res = await authApi.me();
      setUser(res.data.data?.user || null);
    } catch {
      setUser(null);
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
      localStorage.setItem('user', JSON.stringify(res.data.data.user));
      setUser(res.data.data.user);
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
      localStorage.setItem('user', JSON.stringify(res.data.data.user));
      setUser(res.data.data.user);
    }
    return res;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {}
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return { user, loading, register, login, logout, setUser };
};

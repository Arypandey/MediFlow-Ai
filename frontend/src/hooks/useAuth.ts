import { AuthProvider, useAuth as useAuthContext } from '../contexts/AuthContext';
import type { AuthUser } from '../types';

export { AuthProvider };
export type { AuthUser };

export const useAuth = () => useAuthContext();

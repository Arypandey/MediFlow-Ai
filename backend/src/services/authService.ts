import { User } from '../models/User';
import { sign } from 'jsonwebtoken';
import { env } from '../config/env';

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export const generateTokens = (userId: string, role: string = ''): Tokens => {
  const accessToken = sign({ userId, role }, env.jwtAccessSecret as unknown as string, {
    expiresIn: env.jwtAccessExpiry,
  } as Parameters<typeof sign>[2]);
  const refreshToken = sign({ userId }, env.jwtRefreshSecret as unknown as string, {
    expiresIn: env.jwtRefreshExpiry,
  } as Parameters<typeof sign>[2]);
  return { accessToken, refreshToken };
};

export const authenticateUser = async (email: string, password: string) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new Error('Invalid credentials');
  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new Error('Invalid credentials');
  return user;
};

export default { generateTokens, authenticateUser };

import jwt, { SignOptions } from 'jsonwebtoken';
import { UserInfomation } from '../features/auth/auth.types.js';

export const generateAccessToken = (user: Pick<UserInfomation, 'id' | 'role'>): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT chua duoc cau hinh');
  }

  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    secret,
    {
      expiresIn: (process.env.JWT_EXPIRES_IN ?? '1h') as SignOptions['expiresIn'],
    },
  );
};

export const verifyAccessToken = (token: string) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT chua duoc cau hinh');
  }

  return jwt.verify(token, secret);
};

export const decodeAccessToken = (token: string) => {
  return jwt.decode(token);
};

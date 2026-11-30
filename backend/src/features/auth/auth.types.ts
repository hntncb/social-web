import z from 'zod';
import { loginSchema, registerSchema } from './auth.schema.js';

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export type CreateUserRecord = {
  email: string | null;
  username: string;
  passwordHash: string;
};

export interface UserInfomation {
  id: string;
  username: string;
  email: string | null;
  role: string;
}

export interface UserWithPasswordRow {
  id: string;
  username: string;
  email: string | null;
  role: string;
  password_hash: string;
}

export interface UserWithPasswordDomain {
  id: string;
  username: string;
  email: string | null;
  role: string;
  passwordHash: string;
}

export interface UserDomain {
  id: string;
  username: string;
  email: string | null;
  createdAt: string;
}

export interface UserRow {
  id: string;
  username: string;
  email: string | null;
  created_at: string;
}

export interface AuthResult {
  user: UserInfomation;
  accessToken: string;
}

export type Password = {
  passwordHash: string;
};

export type PasswordRow = {
  password_hash: string;
};

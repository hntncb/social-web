import z from 'zod';
import { ChangePasswordSchema } from './user.schema.js';

export interface UpdateUser {
  email?: string;
  username?: string;
}
export type UserRow = {
  id: string;
  username: string;
  email: string;
  role: string;
  created_at: string | Date;
};

export type UserDomain = {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string | Date;
};

export type PasswordRow = {
  password_hash: string;
};

export type PasswordDomain = {
  passwordHash: string;
};
export type changePasswordInput = z.infer<typeof ChangePasswordSchema>;

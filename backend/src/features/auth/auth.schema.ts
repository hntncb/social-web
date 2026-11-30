import z from 'zod';

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{8,30}$/)
    .min(8),
  password: z
    .string()
    .trim()
    .min(8)
    .max(100)
    .regex(/[a-zA-Z]/)
    .regex(/[0-9]/),
});

export const registerSchema = z.object({
  email: z.email().trim().min(1).nullish(),
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{8,30}$/)
    .min(8),
  password: z
    .string()
    .trim()
    .min(8)
    .max(100)
    .regex(/[a-zA-Z]/)
    .regex(/[0-9]/),
});

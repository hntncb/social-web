import z from 'zod';

export const tokenSchema = z.object({
  sub: z.string(),
  role: z.enum(['admin', 'user']),
});

export const roleSchema = z.object({
  role: z.enum(['admin', 'user']),
});

export type Roles = z.infer<typeof roleSchema>;

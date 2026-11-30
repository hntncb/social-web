import z from 'zod';

export const ChangePasswordSchema = z.object({
  oldPassword: z.string().trim().min(8).regex(/^\d+$/),
  newPassword: z.string().trim().min(8).regex(/^\d+$/),
});

import { z } from 'zod';

export const paramsSchema = z.object({
  postId: z.string().min(1).optional(),
  parentId: z.string().min(1).optional(),
});

export const createBodySchema = z.object({
  parentId: z.coerce
    .string()
    .regex(/[0-9]+/)
    .optional(),
  content: z.string().min(1),
});

export const updateBodySchema = z.object({
  content: z.string().min(1),
});

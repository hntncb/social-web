import z from 'zod';

export const pageParamsSchema = z.object({
  page: z.string().regex(/^[0-9]+$/),
});

export const cursorQuerySchema = z.object({
  postId: z.string().regex(/^[0-9]+$/),
  limit: z
    .string()
    .regex(/^[0-9]+$/)
    .optional(),
});

export const idParamsSchema = z.object({
  id: z.string().regex(/^[0-9]+$/),
});

export const idQuerySchema = z.object({
  id: z.string().regex(/^[0-9]+$/),
});

export const bodySchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  url: z.url().trim().min(1).nullish(),
});

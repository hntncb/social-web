import z from 'zod';

export const idParamSchema = z.string().regex(/^\d+$/);
export const usernameParamSchema = z.string();

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode = 500,
  ) {
    super(message);
  }
}

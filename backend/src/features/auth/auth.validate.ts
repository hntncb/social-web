import z from 'zod';
import type { NextFunction, Request, Response } from 'express';
import { loginSchema, registerSchema } from './auth.schema.js';

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: 'hay nhap username va password',
      errors: z.flattenError(result.error).fieldErrors,
    });
  }

  next();
};

export const validateRegister = (req: Request, res: Response, next: NextFunction) => {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: 'hay nhap username va password',
      errors: z.flattenError(result.error).fieldErrors,
    });
  }

  next();
};

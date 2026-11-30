import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';

export const validateParams =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const parse = schema.safeParse(req.params);

    if (!parse.success) {
      return res.status(400).json({
        success: false,
        message: parse.error.issues[0]?.message ?? 'du lieu khong hop le',
      });
    }

    req.params = parse.data as Request['params'];
    next();
  };
export const validateQuery =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const parse = schema.safeParse(req.query);

    if (!parse.success) {
      return res.status(400).json({ success: false, message: 'tham so khong hop le' });
    }
    next();
  };
export const validateBody =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const parse = schema.safeParse(req.body);

    if (!parse.success) {
      return res.status(400).json({
        success: false,
        message: parse.error.issues[0]?.message ?? 'du lieu khong hop le',
      });
    }

    req.body = parse.data as Request['body'];
    next();
  };

import { Request, Response, NextFunction } from 'express';
import { AppError } from './validParams.js';
import { createLogger } from '../utils/logger.js';
const log = createLogger('middleware');

export const errorHandler = (err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }
  log.error(
    {
      err,
      method: req.method,
      url: req.originalUrl,
    },
    'Unhandled application error',
  );
  res.status(500).json({ success: false, message: 'Lỗi máy chủ' });
};

import { Request, Response, NextFunction } from 'express';

export const notFoundHandler = (_req: Request, res: Response, _next: NextFunction) => {
  return res.status(404).json({
    success: false,
    message: 'Endpoint khong ton tai',
  });
};

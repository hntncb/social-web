import { Request, Response, NextFunction } from 'express';

export const authorizeOwner = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.params.id;

  if (req.user?.id !== userId) {
    return res.status(403).json({
      success: false,
      message: 'ban khong co quyen thuc hien thao tac nay',
    });
  }
  next();
};

export const authorizeOwnerOrAdmin = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.params.id;

  if (req.user?.role === 'admin') {
    return next();
  }

  if (req.user?.id !== userId) {
    return res.status(403).json({
      success: false,
      message: 'ban khong co quyen thuc hien thao tac nay',
    });
  }
  next();
};

export const authorizeAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'ban khong co quyen truy cap',
    });
  }
  next();
};

type Role = 'user' | 'admin';

export const authorizeRoles = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role) {
      return res.status(404);
    }
    if (!allowedRoles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: 'ban khong co quyen truy cap',
      });
    }
    next();
  };
};

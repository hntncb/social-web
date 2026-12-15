import { Request, Response, NextFunction } from 'express';
import { tokenSchema } from './middleware.type.js';
import { verifyAccessToken } from '../utils/jwt.js';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authorization = req.headers.authorization;
  if (!authorization) {
    return res.status(401).json({
      message: 'chua dang nhap',
    });
  }

  const [type, token] = authorization.split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({
      message: 'token khong hop le',
    });
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('thieu JWT_SECRET');
    }
    const payload = verifyAccessToken(token);
    const parsed = tokenSchema.safeParse(payload);

    if (!parsed.success) {
      return res.status(401).json({ message: 'Token không hợp lệ' });
    }
    req.user = {
      id: parsed.data.sub,
      role: parsed.data.role,
    };

    next();
  } catch (error) {
    if (error instanceof Error && error.name==='TokenExpiredError') {
      return res.status(401).json({
        message: 'token da het han',
      });
    }

    return res.status(401).json({
      message: 'token khong hop le',
    });
  }
};

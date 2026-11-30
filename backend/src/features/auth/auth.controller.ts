import type { Request, Response } from 'express';
import { userLogin, createUser } from './auth.service.js';

export const login = async (req: Request, res: Response) => {
  const user = await userLogin(req.body);

  return res.status(200).json({
    message: 'dang nhap thanh cong',
    data: user,
  });
};

export const register = async (req: Request, res: Response) => {
  const user = await createUser(req.body);

  return res.status(201).json(user);
};

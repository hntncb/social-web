import { NextFunction, Request, Response } from 'express';
import { findById } from './comment.repository.js';

const check = (allowAdmin: boolean) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const comment = id ? await findById(id) : null;
    if (!comment) {
      return res.status(404).json({ success: false, message: 'binh luan khong ton tai' });
    }
    const isOwner = comment.userId === req.user?.id;
    const isAdmin = allowAdmin && req.user?.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ success: false, message: 'ban khong co quyen thuc hien thao tac nay' });
    }
    next();
  } catch (err) {
    next(err);
  }
};

export const authorizeCommentOwner = check(false);
export const authorizeCommentOwnerOrAdmin = check(true);

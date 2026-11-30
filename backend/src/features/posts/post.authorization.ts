import { Request, Response, NextFunction } from 'express';
import { findById } from './post.repository.js';

const check = (allowAdmin: boolean) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    if (typeof id !== 'string') {
      return res.status(404).json({ success: false, message: 'id khong ton tai' });
    }
    const post = id ? await findById(id) : null;

    if (!post) {
      return res.status(404).json({ success: false, message: 'bai viet khong ton tai' });
    }

    const isOwner = post.authorId === req.user?.id;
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

export const authorizePostOwner = check(false);
export const authorizePostOwnerOrAdmin = check(true);

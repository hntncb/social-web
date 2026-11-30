import { Request, Response } from 'express';
import {
  getAllComments,
  getByPostId,
  getReply,
  createComment,
  removeById,
  updateComment,
} from './comment.services.js';
import { CreateBody } from './comment.type.js';
import { createLogger } from '../../utils/logger.js';

const log = createLogger('comment');

export const viewAll = async (_req: Request, res: Response) => {
  const comment = await getAllComments();
  res.status(200).json({
    status: 'success',
    message: 'thanh cong',
    data: comment,
  });
};

export const findPost = async (req: Request, res: Response) => {
  const { postId } = req.params;

  if (typeof postId !== 'string' || !postId) {
    log.warn({ postId }, 'khong co id');
    throw new Error('postId is required');
  }

  const comment = await getByPostId(postId);

  res.status(200).json({
    status: 'success',
    message: 'thanh cong',
    data: comment,
  });
};

export const findReply = async (req: Request, res: Response) => {
  const { parentId } = req.params;
  if (typeof parentId !== 'string' || !parentId) {
    log.warn({ parentId }, 'khong co id');
    throw new Error('postId is required');
  }
  const comment = await getReply(parentId);

  res.status(200).json({
    status: 'success',
    message: 'thanh cong',
    data: comment,
  });
};

export const addComment = async (req: Request<CreateBody>, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const postId = req.postId;
  if (!postId) {
    throw new Error('postId is required');
  }

  const { parentId, content } = req.body;

  const comment = await createComment({ userId, postId, parentId, content });

  res.status(201).json({
    status: 'success',
    message: 'thanh cong',
    data: comment,
  });
};
export const update = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== 'string' || !id) {
    log.warn({ id }, 'khong co id');
    throw new Error('postId is required');
  }
  const { content } = req.body;
  const comment = await updateComment(id, content);

  res.status(200).json({
    status: 'success',
    message: 'thanh cong',
    data: comment,
  });
};
export const removeComment = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== 'string' || !id) {
    log.warn({ id }, 'khong co id');
    throw new Error('postId is required');
  }
  await removeById(id);

  res.status(204).send();
};

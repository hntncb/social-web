import { HttpError } from '../../utils/httpError.js';
import { createLogger } from '../../utils/logger.js';
import {
  findAllComments,
  findByPostId,
  findReplyByParentComment,
  insertComment,
  patchComment,
  deleteById,
  findById,
} from './comment.repository.js';
import { CreateRecord } from './comment.type.js';

const log = createLogger('comment');

export const getAllComments = async () => {
  const comment = await findAllComments();
  return { comment };
};

export const getByPostId = async (postId: string) => {
  const comment = await findByPostId(postId);
  if (!comment) {
    log.warn({ postId, reason: 'get comment failed' });
    throw new HttpError('lay comment that bai', 400);
  }
  return comment;
};

export const getReply = async (parentId: string) => {
  const comment = await findReplyByParentComment(parentId);
  if (!comment) {
    log.warn({ parentId, reason: 'get comment failed' });
    throw new HttpError('lay comment that bai', 400);
  }
  return comment;
};

export const createComment = async (input: CreateRecord) => {
  const id = await insertComment(input);

  if (!id) {
    log.warn({ input, reason: 'create failed' });
    throw new HttpError('create that bai', 400);
  }

  const comment = await findById(id);

  if (!comment) {
    log.warn({ id, reason: 'comment not found' });
    throw new HttpError('khong tim thay binh luan', 400);
  }

  return comment;
};

export const updateComment = async (id: string, content: string) => {
  const hasUpdate = await patchComment(id, content);

  if (!hasUpdate) {
    log.warn({ id, content, reason: 'update failed' });
    throw new HttpError('cap nhat that bai', 400);
  }

  const comment = await findById(id);

  if (!comment) {
    log.warn({ id, content, reason: 'comment not found' });
    throw new HttpError('khong tim thay binh luan', 400);
  }

  return comment;
};

export const removeById = async (id: string) => {
  const comment = await deleteById(id);
  if (!comment) {
    log.warn({ id, reason: 'delete failed' });
    throw new HttpError('xoa that bai', 400);
  }
  return comment;
};

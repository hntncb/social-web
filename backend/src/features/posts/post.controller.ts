import { Request, Response } from 'express';
import {
  getPostById,
  getPostsWithCursor,
  getPostsWithOffset,
  createPost,
  patchPostById,
  removePostById,
} from './post.services.js';
import { IdParams, IdQuery, PageParams } from './post.type.js';
import { cursorQuerySchema, idQuerySchema } from './post.schema.js';
import { HttpError } from '../../utils/httpError.js';

export const findWithOffset = async (req: Request<PageParams>, res: Response) => {
  const { page } = req.params;
  const limit = 10;
  const offset = Math.max(0, limit * (Number(page) - 1));

  const post = await getPostsWithOffset(limit, offset);
  return res.status(200).json({
    success: true,
    message: 'Lấy danh sách bài viết thành công',
    data: post,
  });
};

export const findWithCursor = async (req: Request, res: Response) => {
  const limit = 10;
  const { postId } = cursorQuerySchema.parse(req.query);
  const post = await getPostsWithCursor(Number(postId), Number(limit));

  return res.status(200).json({
    success: true,
    message: 'Lấy danh sách bài viết thành công',
    data: post,
  });
};

export const findById = async (req: Request<IdParams>, res: Response) => {
  const { id } = req.params;

  const post = await getPostById(id);

  return res.status(200).json({
    success: true,
    message: 'Lấy chi tiết bài viết thành công',
    data: post,
  });
};

export const addPost = async (req: Request, res: Response) => {
  const author_id = req.user?.id;

  if (!author_id) {
    throw new HttpError('Unauthorized', 401);
  }

  const { title, content, url } = req.body;

  const post = await createPost(author_id, {
    title,
    content,
    url,
  });

  if (!author_id) {
    throw new HttpError('Unauthorized', 401);
  }

  return res.status(201).json({
    success: true,
    message: 'Tạo bài viết thành công',
    data: post,
  });
};
export const updatePostById = async (req: Request<IdQuery>, res: Response) => {
  const { id } = idQuerySchema.parse(req.params);

  const { title, content, url } = req.body;

  const post = await patchPostById(id, { title, content, url });

  return res.status(200).json({
    success: true,
    message: 'Sửa thành công',
    data: post,
  });
};

export const removePost = async (req: Request<IdParams>, res: Response) => {
  const { id } = req.params;

  await removePostById(id);

  return res.status(204).json({
    success: true,
    message: 'Xóa thành công',
  });
};

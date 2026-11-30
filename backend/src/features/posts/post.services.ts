import {
  findWithOffset,
  findWithCursor,
  findById,
  create,
  createWithUrl,
  updateById,
  upsertLink,
  deleteById,
  existingPost,
} from './post.repository.js';
import { transaction } from '../../database/transaction.js';
import { createLogger } from '../../utils/logger.js';
import { HttpError } from '../../utils/httpError.js';
import { PostDomain, PostDomainWithCount, PostInput, UpdatePostInput } from './post.type.js';
import pool from '../../database/pool.js';
import { AppError } from '../../middlewares/validParams.js';

const log = createLogger('comment');

export const getPostsWithOffset = async (
  limit: number,
  offset: number,
): Promise<{ posts: PostDomain[]; count: number }> => {
  const post = await findWithOffset(limit, offset);
  const count = post.length > 0 ? Number(post[0].count) : 0;
  return {
    posts: post,
    count,
  };
};

export const getPostsWithCursor = async (
  postId: number,
  limit: number,
): Promise<{ posts: PostDomainWithCount[]; count: number }> => {
  const post = await findWithCursor(postId, limit);
  const count = post.length > 0 ? Number(post[0].count) : 0;
  return {
    posts: post,
    count,
  };
};

export const getPostById = async (id: string): Promise<PostDomain> => {
  const post = await findById(id);

  if (!post) {
    log.warn({ id, reason: 'post_not_found' }, 'post not found');
    throw new HttpError('bai viet khong ton tai', 404);
  }

  return post;
};

export const createPost = async (author_id: string, data: PostInput): Promise<PostDomain> => {
  if (!data.title || !data.content || !author_id) {
    throw new AppError('Invalid post data', 400);
  }

  if (!data.url?.trim()) {
    return await create(pool, author_id, data);
  }

  return transaction(async (client) => {
    const post = await create(client, author_id, data);

    const postLink = await createWithUrl(client, post.id, data.url!);
    return {
      ...post,
      url: postLink.url,
    };
  });
};

export const patchPostById = async (
  id: string,
  { title, content, url }: UpdatePostInput,
): Promise<PostDomain> => {
  const hasPost = await existingPost(id);
  if (!hasPost) {
    log.warn({ id, reason: 'post_not_found' }, 'post not found');
    throw new HttpError('bai viet khong ton tai', 404);
  }

  const updatedPostData: UpdatePostInput = {};

  updatedPostData.title = title;
  updatedPostData.content = content;

  return transaction(async (client) => {
    const updatedPost = await updateById(client, id, updatedPostData);

    let updatedLink;
    if (url) {
      updatedLink = await upsertLink(client, id, url);
    }

    return {
      ...updatedLink,
      ...updatedPost,
    };
  });
};

export const removePostById = async (id: string): Promise<boolean> => {
  const post = await deleteById(id);

  if (!post) {
    log.warn({ id }, 'xoa bai viet that bai');
    throw new HttpError('bai viet khong ton tai', 404);
  }

  return post;
};

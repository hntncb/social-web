import z from 'zod';
import {
  pageParamsSchema,
  cursorQuerySchema,
  idParamsSchema,
  idQuerySchema,
  bodySchema,
} from './post.schema.js';
import { Pool } from 'pg';

export type PageParams = z.infer<typeof pageParamsSchema>;
export type CursorQuery = z.infer<typeof cursorQuerySchema>;
export type IdParams = z.infer<typeof idParamsSchema>;
export type IdQuery = z.infer<typeof idQuerySchema>;
export type PostBody = z.infer<typeof bodySchema>;

export interface PostInput {
  title: string;
  content: string;
  url?: string;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  url?: string;
}

export type PostLinkCategory = 'video' | 'audio' | 'image' | 'other';

export type PostLinkRow = {
  id: string;
  post_id: string;
  url: string;
  position: number;
  category: PostLinkCategory;
  updated_at: string | Date;
};

export type PostLinkDomain = {
  id: string;
  postId: string;
  url: string;
  position: number;
  category: PostLinkCategory;
  updatedAt: string | Date;
};

export type PostRow = {
  id: string;
  title: string;
  content: string;
  created_at: string | Date;
  edited_at: string | Date;
  username: string;
  author_id: string;
  url: string | null;
};

export type PostDomain = {
  id: string;
  title: string;
  content: string;
  createdAt: string | Date;
  editedAt: string | Date;
  username: string;
  authorId: string;
  url: string | null;
};

export type PostRowWithCount = {
  id: string;
  title: string;
  content: string;
  created_at: string | Date;
  edited_at: string | Date;
  username: string;
  author_id: string;
  url: string | null;
  count: string;
};

export type PostDomainWithCount = {
  id: string;
  title: string;
  content: string;
  createdAt: string | Date;
  editedAt: string | Date;
  username: string;
  authorId: string;
  url: string | null;
  count: string;
};

export type Queryable = Pick<Pool, 'query'>;

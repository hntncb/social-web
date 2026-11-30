import z from 'zod';
import { createBodySchema } from './comment.schema.js';

export type CreateBody = z.infer<typeof createBodySchema>;

export interface CreateCommentInput {
  comment: string;
}

export interface CreateParams {
  postId: string;
  parentId: string;
  content: string;
}

export interface CreateRecord {
  userId: string;
  postId: string;
  parentId: string;
  content: string;
}

export type CommentRow = {
  id: string;
  user_id: string;
  user_name: string;
  post_id: string;
  parent_id: string | null;
  content: string;
  created_at: string | Date;
  updated_at: string | Date;
};

export type CommentDomain = {
  id: string;
  userId: string;
  userName: string;
  postId: string;
  parentId: string | null;
  content: string;
  createdAt: string | Date;
  updatedAt: string | Date;
};

import pool from '../../database/pool.js';
import { CommentDomain, CommentRow, CreateRecord } from './comment.type.js';
import { AppDatabaseError } from '../../utils/appDatabaseError.js';

function toCommentDomain(row: CommentRow): CommentDomain {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    postId: row.post_id,
    parentId: row.parent_id,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const findAllComments = async (): Promise<CommentDomain[]> => {
  const result = await pool.query<CommentRow>(`
    SELECT 
        c.id, 
        c.post_id,
        c.parent_id,
        c.content, 
        c.created_at,
        u.id AS user_id,
        u.username AS user_name
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.deleted_at IS NULL
    ORDER BY c.created_at ASC
    `);
  const rows = result.rows;
  if (!rows) {
    throw new AppDatabaseError('khong co ket qua', 404);
  }
  return rows.map(toCommentDomain);
};

export const findById = async (id: string): Promise<CommentDomain> => {
  const result = await pool.query<CommentRow>(
    `SELECT 
            c.id, 
            c.parent_id,
            c.content, 
            c.created_at,
            u.id AS user_id,
            u.username AS user_name
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.id = $1 AND c.deleted_at IS NULL
        ORDER BY c.created_at ASC
        `,
    [Number(id)],
  );
  const rows = result.rows[0] ?? null;
  if (!rows) {
    throw new AppDatabaseError('khong co ket qua', 404);
  }
  return toCommentDomain(rows);
};

export const findByPostId = async (post_id: string): Promise<CommentDomain[]> => {
  const result = await pool.query<CommentRow>(
    `
        SELECT 
            c.id, 
            c.parent_id,
            c.content, 
            c.created_at,
            u.id AS user_id,
            u.username AS user_name
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.post_id = $1 AND c.deleted_at IS NULL
        ORDER BY c.created_at ASC`,
    [post_id],
  );
  const rows = result.rows ?? null;
  if (!rows) {
    throw new AppDatabaseError('khong co ket qua', 404);
  }
  return rows.map(toCommentDomain);
};

export const findReplyByParentComment = async (parent_id: string): Promise<CommentDomain> => {
  const result = await pool.query<CommentRow>(
    `
        SELECT 
            c.id, 
            c.parent_id,
            c.content, 
            c.created_at,
            u.id AS user_id,
            u.username AS user_name
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.parent_id = $1 AND c.deleted_at IS NULL
        ORDER BY c.created_at ASC`,
    [parent_id],
  );
  const rows = result.rows[0] ?? null;
  if (!rows) {
    throw new AppDatabaseError('khong co ket qua', 400);
  }
  return toCommentDomain(rows);
};

export const insertComment = async (input: CreateRecord): Promise<string> => {
  const result = await pool.query(
    `
        INSERT INTO comments (user_id,post_id, parent_id, content)
        VALUES ($1,$2,$3,$4)
        RETURNING id
    `,
    [input.userId, input.postId, input.parentId, input.content],
  );
  return result.rows[0].id ?? null;
};

export const patchComment = async (id: string, content: string): Promise<boolean> => {
  const { rowCount } = await pool.query(
    `
        UPDATE comments SET
            content = $2,
            updated_at = NOW()
        WHERE id = $1
        AND deleted_at IS NULL`,
    [id, content],
  );
  return (rowCount ?? 0) > 0;
};

export const deleteById = async (id: string): Promise<boolean> => {
  const { rowCount } = await pool.query(
    `
        UPDATE comments
        SET deleted_at = NOW()
        WHERE id = $1`,
    [id],
  );
  return (rowCount ?? 0) > 0;
};

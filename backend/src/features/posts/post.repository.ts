import { PoolClient } from 'pg';
import pool from '../../database/pool.js';
import {
  PostDomain,
  PostDomainWithCount,
  PostInput,
  PostLinkDomain,
  PostLinkRow,
  PostRow,
  PostRowWithCount,
  Queryable,
  UpdatePostInput,
} from './post.type.js';

function toPostDomain(row: PostRow): PostDomain {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    editedAt: row.edited_at,
    username: row.username,
    authorId: row.author_id,
    url: row.url,
  };
}

function toPostDomainWithCount(row: PostRowWithCount): PostDomainWithCount {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    editedAt: row.edited_at,
    username: row.username,
    authorId: row.author_id,
    url: row.url,
    count: row.count,
  };
}

function toPostLinkDomain(row: PostLinkRow): PostLinkDomain {
  return {
    id: row.id,
    postId: row.post_id,
    url: row.url,
    position: row.position,
    category: row.category,
    updatedAt: row.updated_at,
  };
}

const POST_COLUMNS = ['p.id', 'p.title', 'p.content', 'p.created_at', 'p.edited_at'] as const;

export const existingPost = async (id: string): Promise<boolean> => {
  const result = await pool.query(
    `SELECT EXISTS
        (SELECT 1 FROM posts
        WHERE deleted_at IS NULL
        AND id = $1)
      AS exists
      `,
    [id],
  );
  return result.rows[0]?.exists ?? false;
};

export const findById = async (id: string): Promise<PostDomain | null> => {
  const result = await pool.query<PostRow>(
    `SELECT 
        ${POST_COLUMNS},
        u.id as author_id,
        u.username, 
        pl.url
      FROM posts p
      JOIN users u ON u.id = p.author_id
      LEFT JOIN post_links pl ON pl.post_id = p.id
      WHERE p.deleted_at IS NULL
      AND p.id = $1
      `,
    [id],
  );
  const row = result.rows[0];
  return row ? toPostDomain(row) : null;
};

export const findWithOffset = async (
  limit: number,
  offset: number,
): Promise<PostDomainWithCount[]> => {
  const result = await pool.query<PostRowWithCount>(
    `SELECT 
        ${POST_COLUMNS},
        u.username, 
        COUNT(*) OVER() AS count
      FROM posts p
      INNER JOIN users u ON p.author_id = u.id
      WHERE p.deleted_at IS NULL
      ORDER BY p.created_at DESC, p.id DESC
      LIMIT $1 OFFSET $2
      `,
    [limit, offset],
  );
  const rows = result.rows;
  return rows.map(toPostDomainWithCount);
};

export const findWithCursor = async (
  post_id: number,
  limit: number,
): Promise<PostDomainWithCount[]> => {
  const result = await pool.query<PostRowWithCount>(
    `SELECT ${POST_COLUMNS} FROM posts as p
        WHERE deleted_at IS NULL
            AND id > $1 
        ORDER BY created_at ASC, id ASC LIMIT $2
        `,
    [post_id, limit],
  );
  const rows = result.rows;
  return rows.map(toPostDomainWithCount);
};

export const create = async (
  db: Queryable,
  author_id: string,
  { title, content }: PostInput,
): Promise<PostDomain> => {
  const result = await db.query<PostRow>(
    `INSERT INTO posts as p
        (title, content, author_id)
        VALUES($1,$2,$3)
        RETURNING ${POST_COLUMNS}
        `,
    [title, content, author_id],
  );
  const row = result.rows[0];
  return toPostDomain(row);
};

export const createWithUrl = async (
  db: Queryable,
  post_id: string,
  url: string,
): Promise<PostLinkDomain> => {
  const result = await db.query<PostLinkRow>(
    `INSERT INTO post_links 
        (post_id, url) 
      VALUES ($1,$2) 
      RETURNING id, post_id, url, position, category, updated_at
      `,
    [post_id, url],
  );
  const row = result.rows[0];
  return toPostLinkDomain(row);
};

export const updateById = async (
  client: PoolClient,
  id: string,
  { title, content }: UpdatePostInput,
): Promise<PostDomain> => {
  const sql = `UPDATE posts as p
        SET 
          title = COALESCE($2, p.title), 
          content = COALESCE($3, p.content),
        updated_at = NOW(),
        edited_at = NOW()
        WHERE p.deleted_at IS NULL 
        AND p.id = $1
        RETURNING ${POST_COLUMNS}
        `;

  const result = await client.query<PostRow>(sql, [id, title, content]);
  const row = result.rows[0];
  return toPostDomain(row);
};

export const upsertLink = async (
  client: PoolClient,
  id: string,
  url: string,
): Promise<PostLinkDomain> => {
  const sql = `
        INSERT INTO post_links (url, post_id)
        VALUES ($1, $2)
        ON CONFLICT (post_id)
        DO UPDATE SET url = EXCLUDED.url, updated_at = NOW()
        RETURNING id, post_id, url, position, category, updated_at
    `;
  const result = await client.query<PostLinkRow>(sql, [url, id]);
  const row = result.rows[0];
  return toPostLinkDomain(row);
};

export const deleteById = async (id: string) => {
  const result = await pool.query(
    `UPDATE posts
        SET deleted_at = NOW()
        WHERE id = $1
        RETURNING deleted_at
        `,
    [id],
  );
  return (result.rowCount ?? 0) > 0;
};

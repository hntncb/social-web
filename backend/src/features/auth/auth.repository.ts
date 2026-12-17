import pool from '../../database/pool.js';
import type {
  CreateUserRecord,
  UserDomain,
  UserInfomation,
  UserRow,
  UserWithPasswordDomain,
  UserWithPasswordRow,
} from './auth.types.js';

const toUserWithPasswordDomain = (row: UserWithPasswordRow): UserWithPasswordDomain => ({
  id: row.id,
  username: row.username,
  email: row.email,
  role: row.role,
  passwordHash: row.password_hash,
});

const toUser = (row: UserRow): UserDomain => ({
  id: row.id,
  username: row.username,
  email: row.email,
  createdAt: row.created_at,
});

export const findByUsernameWithPassword = async (
  username: string,
): Promise<UserWithPasswordDomain | null> => {
  const result = await pool.query<UserWithPasswordRow>(
    ` 
        SELECT id, username, password_hash, email, role
        FROM users
        WHERE username = $1 
        AND deleted_at IS NULL
        `,
    [username],
  );
  const row = result.rows[0];
  return row ? toUserWithPasswordDomain(row) : null;
};

export const findExistsByUsername = async (username: string): Promise<boolean> => {
  const result = await pool.query<{ exists: boolean }>(
    `
        SELECT EXISTS (
        SELECT 1
        FROM users
        WHERE username = $1 AND deleted_at IS NULL)
        AS exists
    `,
    [username],
  );
  return result.rows[0].exists ?? false;
};

export const findExistByUsername = async (username: string): Promise<UserInfomation | null> => {
  const result = await pool.query(
    `
        SELECT id, username, email
        FROM users
        WHERE username = $1 
        AND deleted_at IS NULL
        `,
    [username],
  );
  return result.rows[0] ?? null;
};

export const insertUser = async ({
  email,
  username,
  passwordHash,
}: CreateUserRecord): Promise<UserDomain> => {
  const result = await pool.query<UserRow>(
    `
      INSERT INTO users (email, username, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, email, username, created_at
    `,
    [email, username, passwordHash],
  );
  const row = result.rows[0];
  return toUser(row);
};

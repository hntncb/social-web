import pool from '../../database/pool.js';
import { HttpError } from '../../utils/httpError.js';
import { PasswordDomain, PasswordRow, UpdateUser, UserDomain, UserRow } from './user.types.js';

const toUserDomain = (row: UserRow): UserDomain => ({
  id: row.id,
  username: row.username,
  email: row.email,
  role: row.role,
  createdAt: row.created_at,
});

const toPasswordDomain = (row: PasswordRow): PasswordDomain => ({
  passwordHash: row.password_hash,
});

const USER_SELECT_COLUMNS = `
  id,
  email,
  username,
  role,
  created_at
`;

export const findAll = async (): Promise<UserDomain[]> => {
  const result = await pool.query<UserRow>(
    `
        SELECT ${USER_SELECT_COLUMNS}
        FROM users
        ORDER BY created_at DESC 
        `,
  );
  const user = result.rows.map(toUserDomain);
  return user;
};

export const findById = async (id: string): Promise<UserDomain | null> => {
  const result = await pool.query<UserRow>(
    `
        SELECT ${USER_SELECT_COLUMNS}
        FROM users
        WHERE id = $1
        AND deleted_at IS NULL
        `,
    [id],
  );
  const row = result.rows[0] ?? null;
  if (!row) {
    return null;
  }
  return toUserDomain(row);
};

export const findByUsername = async (username: string): Promise<UserDomain | null> => {
  const result = await pool.query<UserRow>(
    `
        SELECT ${USER_SELECT_COLUMNS}
        FROM users
        WHERE username = $1
        AND deleted_at IS NULL
        `,
    [username],
  );
  const row = result.rows[0] ?? null;
  if (!row) {
    return null;
  }
  return toUserDomain(row);
};

export const findExistByUsername = async (username: string) => {
  const result = await pool.query(
    `
    SELECT EXISTS(
      SELECT 1
      FROM users
      WHERE username = $1 AND deleted_at IS NULL) AS EXISTS
    `,
    [username],
  );
  return result.rows[0]?.exists ?? null;
};

export const findPasswordById = async (id: string): Promise<PasswordDomain> => {
  const result = await pool.query<PasswordRow>(
    `
        SELECT password_hash
        FROM users
        WHERE id = $1 
        AND deleted_at IS NULL
        `,
    [id],
  );
  const row = result.rows[0] ?? null;
  return toPasswordDomain(row);
};

export const updateById = async (id: string, data: Partial<UpdateUser>): Promise<UserDomain> => {
  const result = await pool.query<UserRow>(
    `
        UPDATE users
        SET
          email = COALESCE($2, email),
          username = COALESCE($3, username),
          updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING ${USER_SELECT_COLUMNS}
    `,
    [id, data.email, data.username],
  );
  const row = result.rows[0] ?? null;
  if (!row) {
    throw new HttpError('Khong co thong tin', 404);
  }
  return toUserDomain(row);
};

export const updatePassword = async (id: string, newPassword: string) => {
  const result = await pool.query(
    `
        UPDATE users SET
          password_hash = COALESCE($2, password_hash),
          updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING ${USER_SELECT_COLUMNS}
    `,
    [id, newPassword],
  );

  return (result.rowCount ?? 0) > 0;
};

export const deleteById = async (id: string): Promise<boolean> => {
  const result = await pool.query(
    `
        UPDATE users
        SET deleted_at = NOW(), updated_at = NOW()
        WHERE id = $1
        RETURNING id
        `,
    [id],
  );
  return (result.rowCount ?? 0) > 0;
};

import {
  findAll,
  findById,
  updateById,
  deleteById,
  findPasswordById,
  updatePassword,
  findByUsername,
} from './user.repository.js';
import bcrypt from 'bcrypt';
import { UpdateUser } from './user.types.js';
import { HttpError } from '../../utils/httpError.js';
import { createLogger } from '../../utils/logger.js';

const SALT_ROUND = 10;
const log = createLogger('user');

export const getAll = async () => {
  const response = await findAll();

  if (!response) {
    log.warn({ reason: 'get data failed' });
    throw new HttpError('Khong co thong tin', 404);
  }

  return response;
};

export const getById = async (id: string) => {
  const user = await findById(id);

  if (!user) {
    log.warn({ id, reason: 'get_data_failed' });
    throw new HttpError('Khong co thong tin', 404);
  }

  return user;
};

export const getByUsername = async (username: string) => {
  const user = await findByUsername(username);

  if (!user) {
    log.warn({ username, reason: 'get_data_failed' });
    throw new HttpError('Khong co thong tin', 404);
  }

  return user;
};

export const patchById = async (id: string, data: Partial<UpdateUser>) => {
  if (Object.keys(data).length === 0) {
    log.warn({ id, reason: 'no_data' });

    throw new HttpError('Khong co thong tin', 404);
  }

  const user = await updateById(id, data);

  if (!user) {
    log.warn({ id, reason: 'no_data' });

    throw new HttpError('Khong co thong tin', 404);
  }

  return user;
};

export const changeUserPassword = async (id: string, oldPassword: string, newPassword: string) => {
  const password = await findPasswordById(id);

  if (!password) {
    log.warn({ id, reason: 'no data' });
    throw new HttpError('Khong co thong tin', 404);
  }

  const verifyPassword = await bcrypt.compare(oldPassword, password.passwordHash);

  if (!verifyPassword) {
    log.warn({ id, reason: 'old password is not corrent' });
    throw new HttpError('Mat khau cu khong chinh xac', 404);
  }

  if (newPassword !== undefined) {
    const password_hash = await bcrypt.hash(newPassword, SALT_ROUND);
    newPassword = password_hash;
  }

  const updateUser = await updatePassword(id, newPassword);

  if (!updateUser) {
    log.warn({ id, reason: 'update failed' });
    throw new HttpError('Cap nhat that bai', 500);
  }

  return updateUser;
};

export const removeById = async (id: string) => {
  const hasDeleted = await deleteById(id);

  if (!hasDeleted) {
    log.warn({ id, reason: 'delete_failed' });

    throw new HttpError('xoa that bai', 404);
  }

  return hasDeleted;
};

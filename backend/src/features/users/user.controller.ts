import { getAll, getById, getByUsername, patchById, removeById } from './user.service.js';
import { Request, Response } from 'express';
import { UpdateUser } from './user.types.js';
import { idParamSchema, usernameParamSchema } from '../../middlewares/validParams.js';
import { changeUserPassword } from './user.service.js';
import { ChangePasswordSchema } from './user.schema.js';
import { createLogger } from '../../utils/logger.js';

const log = createLogger('user');

export const findAll = async (_req: Request, res: Response) => {
  const users = await getAll();

  return res.status(200).json({
    status: 'success',
    data: users,
  });
};

export const findById = async (req: Request, res: Response) => {
  const idParams = req.params.id;
  const parsed = idParamSchema.safeParse(idParams);

  if (!parsed.success) {
    log.warn({ idParams, parsed }, 'zod check error');
    return res.status(400).json({ message: 'Invalid id' });
  }

  const id = parsed.data;
  const user = await getById(id);

  return res.status(200).json({
    status: 'success',
    data: user,
  });
};

export const findByUsername = async (req: Request, res: Response) => {
  const rawUsername = req.params.username;
  console.log(rawUsername);
  const parsed = usernameParamSchema.safeParse(rawUsername);
  
  if (!parsed.success) {
    log.warn({ rawUsername, parsed }, 'zod check error');
    return res.status(400).json({ message: 'Invalid id' });
  }

  const username = parsed.data;
  const user = await getByUsername(username);

  return res.status(200).json({
    status: 'success',
    data: user,
  });
};

export const changePassword = async (req: Request, res: Response) => {
  const params = req.params;
  const parseParams = idParamSchema.safeParse(params);

  if (!parseParams.success) {
    log.debug({ params, parseParams }, 'zod check error');
    return res.status(400).json('loi');
  }

  const parseBody = ChangePasswordSchema.safeParse(req.body);
  if (!parseBody.success) {
    return res.status(400).json('loi');
  }

  const id = parseParams.data;
  const { oldPassword, newPassword } = parseBody.data;

  const user = await changeUserPassword(id, oldPassword, newPassword);

  return res.status(200).json({
    status: 'success',
    data: user,
  });
};

export const updateById = async (req: Request, res: Response) => {
  const updateData: Partial<UpdateUser> = {};
  const idParams = req.params.id;

  const parsed = idParamSchema.safeParse(idParams);
  if (!parsed.success) {
    log.warn({ updateData, idParams, parsed }, 'zod check error');
    return res.status(400).json({ message: 'Invalid id' });
  }
  const id = parsed.data;

  if (req.body.email !== undefined) updateData.email = req.body.email;
  if (req.body.username !== undefined) updateData.username = req.body.username;

  const user = await patchById(id, updateData);

  return res.status(200).json({
    status: 'success',
    data: user,
  });
};

export const deleteById = async (req: Request, res: Response) => {
  const idParams = req.params.id;
  const parsed = idParamSchema.safeParse(idParams);

  if (!parsed.success) {
    log.debug({ idParams, parsed }, 'zod check error');
    return res.status(400).json({ message: 'Invalid id' });
  }
  const id = parsed.data;
  await removeById(id);

  return res.status(204).json();
};

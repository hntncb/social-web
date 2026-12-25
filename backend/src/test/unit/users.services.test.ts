import { mock, afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert';
import type { UpdateUser } from '../../features/users/user.types.js';
import { HttpError } from '../../utils/httpError.js';

interface mockUser {
  id: string;
  email: string | null;
  username: string;
  created_at: string;
  deleted_at: string | null;
}

const findPasswordById = mock.fn<(id: string) => Promise<{ passwordHash: string } | null>>();
const findAll = mock.fn<() => Promise<mockUser[]>>();
const updatePassword = mock.fn<(id: string, newPassword: string) => Promise<boolean>>();
const updateById = mock.fn<(id: string, data: Partial<UpdateUser>) => Promise<mockUser>>();
const findById = mock.fn<(id: string) => Promise<mockUser>>();
const findByUsername = mock.fn<(id: string) => Promise<mockUser>>();
const deleteById = mock.fn<(id: string) => Promise<boolean>>();

mock.module('../../features/users/user.repository.js', {
  exports: { findPasswordById, updatePassword, findById, updateById, deleteById, findAll, findByUsername },
});

const { getAll, getById, patchById, changeUserPassword, removeById } =
  await import('../../features/users/user.service.js');

describe('test userservices', () => {
  let mockUser: mockUser[];

  beforeEach(() => {
    mockUser = [
      {
        id: '1',
        email: 'exampleemail@mail.com',
        username: 'exampleuser',
        created_at: '2024-01-15T08:30:00Z',
        deleted_at: null,
      },
      {
        id: '2',
        email: 'tran.thi.bich@yahoo.com',
        username: 'bichtran',
        created_at: '2024-02-20T10:15:00Z',
        deleted_at: null,
      },
    ];
  });

  afterEach(() => {
    findPasswordById.mock.resetCalls();
    findAll.mock.resetCalls();
    updatePassword.mock.resetCalls();
    updateById.mock.resetCalls();
    findById.mock.resetCalls();
    deleteById.mock.resetCalls();
    mock.reset();
    mock.restoreAll();
  });

  describe('test getAll', () => {
    it('should return all users', async () => {
      findAll.mock.mockImplementation(async () => {
        return mockUser;
      });

      const result = await getAll();

      assert.deepStrictEqual(result, mockUser);
      assert.strictEqual(findAll.mock.callCount(), 1);
      assert.ok(result.every((user) => !('password_hash' in user)));
    });
  });

  describe('test getById', () => {
    it('should return all users', async () => {
      const id = '1';

      findById.mock.mockImplementation(async (id: string): Promise<mockUser> => {
        return mockUser[Number(id)];
      });

      const result = await getById(id);

      assert.deepStrictEqual(result, mockUser[Number(id)]);
    });
  });
  describe('test patchById', () => {
    it('should return edited user', async () => {
      const id = '1';

      const patchData = {
        email: 'tran.thi.bich@yahoo.com',
        username: 'bichtran',
      };

      updateById.mock.mockImplementation(async (id: string) => {
        return mockUser[Number(id)];
      });

      const result = await patchById(id, patchData);

      assert.strictEqual(result.email, patchData.email);
      assert.strictEqual(result.username, patchData.username);
    });
  });
  describe('test changeUserPassword', () => {
    it('should return changed password success', async () => {
      const id = '1';

      findPasswordById.mock.mockImplementation(async () => ({
        passwordHash: '$2a$10$aFDw.KjLxYoKf/3edshyl.RuD02taHiCkF2eUjulTP0KINIZxVaGK',
      }));

      updatePassword.mock.mockImplementation(async () => {
        return true;
      });

      const result = await changeUserPassword(id, 'password', 'newpassword');

      assert.strictEqual(result, true);
    });
    it('should return changed password failed', async () => {
      const id = '1';

      findPasswordById.mock.mockImplementation(async () => ({
        passwordHash: '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
      }));

      await assert.rejects(
        async () => {
          await changeUserPassword(id, 'password', 'newpassword');
        },
        (err: unknown) => {
          assert.ok(err instanceof HttpError);
          assert.strictEqual(err.statusCode, 404);
          return true;
        },
      );
    });
  });
  describe('test deleteById', () => {
    it('should return deleted success', async () => {
      const id = '1';

      deleteById.mock.mockImplementation(async () => {
        return true;
      });

      const result = await removeById(id);

      assert.strictEqual(result, true);
    });
    it('should return deleted failed', async () => {
      const id = '1';

      deleteById.mock.mockImplementation(async () => {
        return false;
      });

      await assert.rejects(
        async () => {
          await removeById(id);
        },
        (err: unknown) => {
          assert.ok(err instanceof HttpError);
          assert.strictEqual(err.statusCode, 404);
          return true;
        },
      );
    });
  });
});

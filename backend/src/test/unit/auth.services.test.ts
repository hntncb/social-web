import { mock, afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert';
import bcrypt from 'bcrypt';
import { HttpError } from '../../utils/httpError.js';
import { CreateUserRecord } from '../../features/auth/auth.types.js';

interface MockUser {
  id: string;
  email: string;
  username: string;
  password_hash: string;
  role: string;
}

const findByUsernameWithPassword = mock.fn<(username: string) => Promise<MockUser | null>>();
const generateAccessToken = mock.fn<(username: string) => string>();
const findExistsByUsername = mock.fn<(username: string) => Promise<boolean>>();
const insertUser =
  mock.fn<({ email, username, passwordHash }: CreateUserRecord) => Promise<MockUser>>();

mock.module('../../features/auth/auth.repository.js', {
  exports: { findByUsernameWithPassword, findExistsByUsername, insertUser },
});
mock.module('../../utils/jwt.js', { exports: { generateAccessToken } });

const { userLogin, createUser } = await import('../../features/auth/auth.service.js');

describe('test authServices', () => {
  let mockUser: MockUser[];
  beforeEach(() => {
    mockUser = [
      {
        id: '1',
        email: 'exampleemail@mail.com',
        username: 'exampleuser',
        password_hash: 'h1',
        role: 'user',
      },
      {
        id: '2',
        email: 'bich@yahoo.com',
        username: 'bichtran',
        password_hash: 'h2',
        role: 'admin',
      },
    ];
  });

  afterEach(() => {
    findByUsernameWithPassword.mock.resetCalls();
    generateAccessToken.mock.resetCalls();
    findExistsByUsername.mock.resetCalls();
    insertUser.mock.resetCalls();
    mock.reset();
    mock.restoreAll();
  });

  describe('test login', () => {
    //happy path
    it('should return registered username and access token', async () => {
      const username = 'exampleuser';
      const password = 'example1';
      const user = { username, password };
      const expectedToken = 'mocked_jwt_token';

      findByUsernameWithPassword.mock.mockImplementation(async () => mockUser[0]);

      mock.method(bcrypt, 'compare', async () => true);

      generateAccessToken.mock.mockImplementation(() => expectedToken);

      const result = await userLogin(user);

      assert.strictEqual(result.user.username, mockUser[0].username);
      assert.strictEqual(result.accessToken, expectedToken);
      assert.strictEqual(findByUsernameWithPassword.mock.callCount(), 1);
      assert.strictEqual(
        findByUsernameWithPassword.mock.calls[0].arguments[0],
        mockUser[0].username,
      );
    });

    //không tìm thấy user
    it('should return 401 when username not found', async () => {
      const username = 'exampleuser';
      const password = 'example1';
      const user = { username, password };

      findByUsernameWithPassword.mock.mockImplementation(async () => null);

      await assert.rejects(
        async () => {
          await userLogin(user);
        },
        (error: unknown) => {
          assert.ok(error instanceof HttpError);
          assert.equal(error.statusCode, 401);
          return true;
        },
      );

      assert.strictEqual(findByUsernameWithPassword.mock.callCount(), 1);
      assert.strictEqual(findByUsernameWithPassword.mock.calls[0].arguments[0], username);
    });
    //sai mật khẩu
    it('should return 401 when password not valid', async () => {
      const username = 'exampleuser';
      const password = 'example1';
      const user = { username, password };
      const expectedToken = 'mocked_jwt_token';

      findByUsernameWithPassword.mock.mockImplementation(async () => mockUser[0]);

      mock.method(bcrypt, 'compare', async () => false);

      generateAccessToken.mock.mockImplementation(() => expectedToken);

      await assert.rejects(
        async () => {
          await userLogin(user);
        },
        (error) => {
          assert.ok(error instanceof HttpError);
          assert.equal(error.statusCode, 401);
          return true;
        },
      );

      assert.strictEqual(findByUsernameWithPassword.mock.callCount(), 1);
      assert.strictEqual(findByUsernameWithPassword.mock.calls[0].arguments[0], username);
    });
    it('should return 401 when generate access token failed', async () => {
      const username = 'exampleuser';
      const password = 'example1';
      const user = { username, password };

      findByUsernameWithPassword.mock.mockImplementation(async () => mockUser[0]);

      mock.method(bcrypt, 'compare', async () => false);

      generateAccessToken.mock.mockImplementation(() => {
        throw new Error('Generate access token failed');
      });

      await assert.rejects(
        async () => {
          await userLogin(user);
        },
        (error) => {
          assert.ok(error instanceof HttpError);
          assert.equal(error.statusCode, 401);
          return true;
        },
      );

      assert.strictEqual(findByUsernameWithPassword.mock.callCount(), 1);
      assert.strictEqual(findByUsernameWithPassword.mock.calls[0].arguments[0], username);
    });
  });

  describe('test create', () => {
    //happy path
    it('should return register successfully', async () => {
      const email = 'exampleemail@mail.com';
      const username = 'exampleuser';
      const password = 'example1';
      const passwordHash = '$2a$10$FRzsoW5sOUPcAhRViQnJmud/ZIdHa7xRzCYV8Tk6JFeh6wc.rMO3u';

      findExistsByUsername.mock.mockImplementation(async () => {
        return false;
      });

      insertUser.mock.mockImplementation(async () => mockUser[0]);

      const hashMock = mock.method(bcrypt, 'hash', async () => passwordHash);

      const result = await createUser({ email, username, password });

      assert.strictEqual(result.username, username);
      assert.strictEqual(findExistsByUsername.mock.callCount(), 1);
      assert.strictEqual(findExistsByUsername.mock.calls[0].arguments[0], username);
      assert.strictEqual(hashMock.mock.callCount(), 1);
    });
    //findExistByUsername trả về existingUser = mockUser[1] => 409 + đã tồn tại
    it('should return status 409 when already exists', async () => {
      const email = 'exampleemail@mail.com';
      const username = 'exampleuser';
      const password = 'example1';

      findExistsByUsername.mock.mockImplementation(async () => {
        return true;
      });

      await assert.rejects(
        async () => {
          await createUser({ email, username, password });
        },
        (error) => {
          assert.ok(error instanceof HttpError);
          assert.equal(error.statusCode, 409);
          return true;
        },
      );

      assert.strictEqual(findExistsByUsername.mock.callCount(), 1);
      assert.strictEqual(findExistsByUsername.mock.calls[0].arguments[0], username);
    });
  });
});

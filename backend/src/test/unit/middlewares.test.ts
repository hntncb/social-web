import { mock, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authenticate } from '../../middlewares/auth.middleware.js';
import {
  authorizeOwner,
  authorizeAdmin,
  authorizeOwnerOrAdmin,
} from '../../middlewares/authorization.middleware.js';
import { errorHandler } from '../../middlewares/error.middleware.js';
import { notFoundHandler } from '../../middlewares/notFoundHandler.middleware.js';
import { idParamSchema, AppError } from '../../middlewares/validParams.js';
import type { Request, Response, NextFunction } from 'express';

type MockRes = Response & {
  status: ReturnType<typeof mock.fn>;
  json: ReturnType<typeof mock.fn>;
};

type MockNext = NextFunction & { mock: { callCount: () => number } };

const setup = (req: Record<string, unknown> = {}) => {
  const res = {} as MockRes;
  res.status = mock.fn(() => res);
  res.json = mock.fn(() => res);
  const next = mock.fn() as unknown as MockNext;

  return {
    req: { headers: {}, params: {}, ...req } as unknown as Request,
    res,
    next,
  };
};

const status = (res: MockRes) => res.status.mock.calls[0]?.arguments[0];
const body = (res: MockRes) => res.json.mock.calls[0]?.arguments[0];
describe('authenticate', () => {
  const SECRET = 'test-secret';
  process.env.JWT_SECRET = SECRET;

  it('returns 401 when no authorization header', () => {
    const { req, res, next } = setup();
    authenticate(req, res, next);

    assert.equal(status(res), 401);
    assert.equal(next.mock.callCount(), 0);
  });

  it('returns 401 for an invalid token', () => {
    const { req, res, next } = setup({ headers: { authorization: 'Bearer abc' } });
    authenticate(req, res, next);

    assert.equal(status(res), 401);
    assert.equal(next.mock.callCount(), 0);
  });

  it('sets req.user and calls next for a valid token', () => {
    const token = jwt.sign({ sub: '1', role: 'admin' }, SECRET);
    const { req, res, next } = setup({ headers: { authorization: `Bearer ${token}` } });
    authenticate(req, res, next);

    assert.deepEqual(req.user, { id: '1', role: 'admin' });
    assert.equal(next.mock.callCount(), 1);
  });
});

describe('authorizeOwner', () => {
  it('calls next when user is the owner', () => {
    const { req, res, next } = setup({ user: { id: '1' }, params: { id: '1' } });
    authorizeOwner(req, res, next);

    assert.equal(next.mock.callCount(), 1);
  });

  it('returns 403 when user is not the owner', () => {
    const { req, res, next } = setup({ user: { id: '2' }, params: { id: '1' } });
    authorizeOwner(req, res, next);

    assert.equal(status(res), 403);
    assert.equal(next.mock.callCount(), 0);
  });
});

describe('authorizeAdmin', () => {
  it('calls next for admin', () => {
    const { req, res, next } = setup({ user: { id: '1', role: 'admin' } });
    authorizeAdmin(req, res, next);

    assert.equal(next.mock.callCount(), 1);
  });

  it('returns 403 for a regular user', () => {
    const { req, res, next } = setup({ user: { id: '1', role: 'user' } });
    authorizeAdmin(req, res, next);

    assert.equal(status(res), 403);
    assert.equal(next.mock.callCount(), 0);
  });
});

describe('authorizeOwnerOrAdmin', () => {
  it('calls next when user is admin', () => {
    const { req, res, next } = setup({
      user: { id: '2', role: 'admin' },
      params: { id: '1' },
    });

    authorizeOwnerOrAdmin(req, res, next);

    assert.equal(next.mock.callCount(), 1);
  });

  it('calls next when user is owner', () => {
    const { req, res, next } = setup({
      user: { id: '1', role: 'user' },
      params: { id: '1' },
    });

    authorizeOwnerOrAdmin(req, res, next);

    assert.equal(next.mock.callCount(), 1);
  });

  it('returns 403 when user is neither admin nor owner', () => {
    const { req, res, next } = setup({
      user: { id: '2', role: 'user' },
      params: { id: '1' },
    });

    authorizeOwnerOrAdmin(req, res, next);

    assert.equal(status(res), 403);
    assert.equal(next.mock.callCount(), 0);
  });
});

describe('errorHandler', () => {
  it('returns the status and message of an AppError', () => {
    const { req, res, next } = setup();
    errorHandler(new AppError('khong tim thay', 404), req, res, next);

    assert.equal(status(res), 404);
    assert.deepEqual(body(res), { message: 'khong tim thay' });
  });

  it('returns 500 for an unknown error', () => {
    const { req, res, next } = setup();
    errorHandler(new Error('boom'), req, res, next);

    assert.equal(status(res), 500);
  });
});

describe('notFoundHandler', () => {
  it('returns 404', () => {
    const { req, res, next } = setup();
    notFoundHandler(req, res, next);

    assert.equal(status(res), 404);
  });
});

describe('idParamSchema', () => {
  it('accepts a numeric string', () => {
    assert.equal(idParamSchema.safeParse('123').success, true);
  });

  it('rejects a non-numeric string', () => {
    assert.equal(idParamSchema.safeParse('abc').success, false);
  });
});

import { mock, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpError } from '../../utils/httpError.js';

interface MockComment {
  id: string;
  user_id: string;
  postId: string;
  parentId: string | null;
  content: string;
  created_at: string;
  deleted_at: string | null;
}

const findAllComments = mock.fn<() => Promise<MockComment[]>>();
const findByPostId = mock.fn<(postId: string) => Promise<MockComment[] | null>>();
const findById = mock.fn<(postId: string) => Promise<MockComment | null>>();
const findReplyByParentComment = mock.fn<(parentId: string) => Promise<MockComment[] | null>>();
const insertComment = mock.fn<(input: unknown) => Promise<string | null>>();
const patchComment = mock.fn<(id: string, content: string) => Promise<boolean>>();
const deleteById = mock.fn<(id: string) => Promise<boolean>>();

const mocks = [
  findAllComments,
  findByPostId,
  findReplyByParentComment,
  insertComment,
  patchComment,
  deleteById,
  findById,
];

mock.module('../../features/comment/comment.repository.js', {
  exports: {
    findAllComments,
    findByPostId,
    findReplyByParentComment,
    insertComment,
    patchComment,
    deleteById,
    findById,
  },
});

mock.module('../../utils/logger.js', {
  exports: { createLogger: () => ({ warn() {}, info() {}, error() {} }) },
});

const { getAllComments, getByPostId, getReply, createComment, updateComment, removeById } =
  await import('../../features/comment/comment.services.js');

const expectHttpError = (message: string, statusCode: number) => (err: unknown) => {
  assert.ok(err instanceof HttpError);
  assert.equal(err.message, message);
  assert.equal(err.statusCode, statusCode);
  return true;
};

describe('comment service', () => {
  let mockComments: MockComment[];

  beforeEach(() => {
    mocks.forEach((fn) => fn.mock.resetCalls());
    mockComments = [
      {
        id: '1',
        user_id: '1',
        postId: '1',
        parentId: null,
        content: 'test comment 1',
        created_at: '2024-01-15T08:30:00Z',
        deleted_at: null,
      },
      {
        id: '2',
        user_id: '2',
        postId: '1',
        parentId: '1',
        content: 'test reply 1',
        created_at: '2024-01-15T09:31:00Z',
        deleted_at: null,
      },
    ];
  });

  describe('getAllComments', () => {
    it('returns all comments wrapped in an object', async () => {
      findAllComments.mock.mockImplementation(async () => mockComments);

      assert.deepEqual(await getAllComments(), { comment: mockComments });
      assert.equal(findAllComments.mock.callCount(), 1);
    });

    it('returns an empty list when there are no comments', async () => {
      findAllComments.mock.mockImplementation(async () => []);

      assert.deepEqual(await getAllComments(), { comment: [] });
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      findAllComments.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(getAllComments(), error);
    });
  });

  describe('getByPostId', () => {
    it('returns comments of the post', async () => {
      findByPostId.mock.mockImplementation(async () => [mockComments[0]]);

      assert.deepEqual(await getByPostId('1'), [mockComments[0]]);
      assert.deepEqual(findByPostId.mock.calls[0].arguments, ['1']);
    });

    it('returns HttpError when repository returns null', async () => {
      findByPostId.mock.mockImplementation(async () => null);

      await assert.rejects(getByPostId('999'), expectHttpError('lay comment that bai', 400));
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      findByPostId.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(getByPostId('1'), error);
    });
  });

  describe('getReply', () => {
    it('returns replies of the parent comment', async () => {
      findReplyByParentComment.mock.mockImplementation(async () => [mockComments[1]]);

      assert.deepEqual(await getReply('1'), [mockComments[1]]);
      assert.deepEqual(findReplyByParentComment.mock.calls[0].arguments, ['1']);
    });

    it('throws 400 when repository returns null', async () => {
      findReplyByParentComment.mock.mockImplementation(async () => null);

      await assert.rejects(getReply('999'), expectHttpError('lay comment that bai', 400));
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      findReplyByParentComment.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(getReply('1'), error);
    });
  });

  describe('createComment', () => {
    const input = { userId: '1', postId: '1', parentId: '1', content: 'new comment' };

    it('returns the created comment', async () => {
      const created = { ...mockComments[1], id: '3', content: input.content };

      insertComment.mock.mockImplementation(async () => created.id);

      findById.mock.mockImplementation(async () => created);

      assert.deepEqual(await createComment(input), created);
      assert.deepEqual(insertComment.mock.calls[0].arguments, [input]);
    });

    it('throws 400 when repository returns null', async () => {
      insertComment.mock.mockImplementation(async () => null);

      await assert.rejects(createComment(input), expectHttpError('create that bai', 400));
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      insertComment.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(createComment(input), error);
    });
  });

  describe('updateComment', () => {
    it('returns the updated comment', async () => {
      const updated = { ...mockComments[0], content: 'updated content' };
      patchComment.mock.mockImplementation(async () => true);
      findById.mock.mockImplementation(async () => updated);

      assert.deepEqual(await updateComment('1', 'updated content'), updated);
      assert.deepEqual(patchComment.mock.calls[0].arguments, ['1', 'updated content']);
    });

    it('throws 400 when nothing was updated', async () => {
      patchComment.mock.mockImplementation(async () => false);

      await assert.rejects(updateComment('1', 'x'), expectHttpError('cap nhat that bai', 400));
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      patchComment.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(updateComment('1', 'x'), error);
    });
  });

  describe('removeById', () => {
    it('returns true when the comment is deleted', async () => {
      deleteById.mock.mockImplementation(async () => true);

      assert.equal(await removeById('1'), true);
      assert.deepEqual(deleteById.mock.calls[0].arguments, ['1']);
    });

    it('throws 400 when nothing was deleted', async () => {
      deleteById.mock.mockImplementation(async () => false);

      await assert.rejects(removeById('999'), expectHttpError('xoa that bai', 400));
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      deleteById.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(removeById('1'), error);
    });
  });
});

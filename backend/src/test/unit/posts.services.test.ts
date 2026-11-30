import { mock, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpError } from '../../utils/httpError.js';
import { PostInput } from '../../features/posts/post.type.js';

interface MockPost {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  editedAt: string;
  username: string;
  authorId: string;
  url: string | null;
  count: string;
}

const fakePool = { query: mock.fn() };
const fakeClient = { query: mock.fn() };

const findById = mock.fn<(id: string) => Promise<MockPost | null>>();
const existingPost = mock.fn<(id: string) => Promise<boolean>>();
const findWithOffset = mock.fn<(limit: number, offset: number) => Promise<MockPost[]>>();
const findWithCursor = mock.fn<(postId: number, limit: number) => Promise<MockPost[]>>();
const create = mock.fn<(db: unknown, authorId: string, data: unknown) => Promise<MockPost>>();
const createWithUrl = mock.fn<(db: unknown, postId: string, url: string) => Promise<unknown>>();
const updateById = mock.fn<(client: unknown, id: string, data: unknown) => Promise<MockPost>>();
const upsertLink = mock.fn<(client: unknown, id: string, url: string) => Promise<unknown>>();
const deleteById = mock.fn<(id: string) => Promise<boolean>>();
const transaction = mock.fn(async (cb: (client: typeof fakeClient) => Promise<unknown>) =>
  cb(fakeClient),
);

mock.module('../../features/posts/post.repository.js', {
  exports: {
    findById,
    existingPost,
    findWithOffset,
    findWithCursor,
    create,
    createWithUrl,
    updateById,
    upsertLink,
    deleteById,
  },
});
mock.module('../../database/transaction.js', { exports: { transaction } });
mock.module('../../database/pool.js', { defaultExport: fakePool });
mock.module('../../utils/logger.js', {
  exports: { createLogger: () => ({ warn() {}, info() {}, error() {} }) },
});

const {
  getPostsWithOffset,
  getPostsWithCursor,
  getPostById,
  createPost,
  patchPostById,
  removePostById,
} = await import('../../features/posts/post.services.js');

const makePost = (i: number): MockPost => ({
  id: String(i),
  title: `post_title_${i}`,
  content: `post content ${i}`,
  createdAt: `2024-08-12T03:21:4${i}.123Z`,
  editedAt: `2024-08-12T03:21:4${i}.123Z`,
  username: 'user_1',
  authorId: '1',
  url: 'https://google.com',
  count: '5',
});

const expectNotFound = (err: unknown) => {
  assert.ok(err instanceof HttpError);
  assert.equal(err.statusCode, 404);
  return true;
};

describe('post service', () => {
  let mockPosts: MockPost[];

  beforeEach(() => {
    mockPosts = [1, 2, 3, 4, 5].map(makePost);
    for (const fn of [
      findById,
      existingPost,
      findWithOffset,
      findWithCursor,
      create,
      createWithUrl,
      updateById,
      upsertLink,
      deleteById,
      transaction,
    ]) {
      fn.mock.resetCalls();
    }
  });

  describe('getPostsWithOffset', () => {
    it('returns posts and count from repository', async () => {
      findWithOffset.mock.mockImplementation(async () => mockPosts);

      const result = await getPostsWithOffset(10, 0);

      assert.deepEqual(result, { posts: mockPosts, count: 5 });
      assert.deepEqual(findWithOffset.mock.calls[0].arguments, [10, 0]);
    });

    it('returns empty result when repository returns []', async () => {
      findWithOffset.mock.mockImplementation(async () => []);

      assert.deepEqual(await getPostsWithOffset(10, 0), { posts: [], count: 0 });
      assert.equal(findWithOffset.mock.callCount(), 1);
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      findWithOffset.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(getPostsWithOffset(10, 0), error);
    });
  });

  describe('getPostsWithCursor', () => {
    it('returns posts and count from repository', async () => {
      findWithCursor.mock.mockImplementation(async () => mockPosts);

      const result = await getPostsWithCursor(0, 10);

      assert.deepEqual(result, { posts: mockPosts, count: 5 });
      assert.deepEqual(findWithCursor.mock.calls[0].arguments, [0, 10]);
    });

    it('returns empty result when repository returns []', async () => {
      findWithCursor.mock.mockImplementation(async () => []);

      assert.deepEqual(await getPostsWithCursor(0, 10), { posts: [], count: 0 });
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      findWithCursor.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(getPostsWithCursor(0, 10), error);
    });
  });

  describe('getPostById', () => {
    it('returns the post', async () => {
      findById.mock.mockImplementation(async () => mockPosts[0]);

      assert.deepEqual(await getPostById('1'), mockPosts[0]);
      assert.deepEqual(findById.mock.calls[0].arguments, ['1']);
    });

    it('throws 404 when post does not exist', async () => {
      findById.mock.mockImplementation(async () => null);

      await assert.rejects(getPostById('100'), expectNotFound);
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      findById.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(getPostById('1'), error);
    });
  });

  describe('createPost', () => {
    const input = { title: 'example title', content: 'example content' };

    it('creates a post without url, without a transaction', async () => {
      create.mock.mockImplementation(async () => mockPosts[0]);

      const result = await createPost('1', input);

      assert.deepEqual(result, mockPosts[0]);
      assert.deepEqual(create.mock.calls[0].arguments, [fakePool, '1', input]);
      assert.equal(createWithUrl.mock.callCount(), 0);
      assert.equal(transaction.mock.callCount(), 0);
    });

    it('treats a whitespace-only url as no url', async () => {
      create.mock.mockImplementation(async () => mockPosts[0]);

      await createPost('1', { ...input, url: '   ' });

      assert.equal(transaction.mock.callCount(), 0);
      assert.equal(createWithUrl.mock.callCount(), 0);
    });

    it('creates post and link inside a transaction when url is given', async () => {
      const url = 'https://facebook.com';
      create.mock.mockImplementation(async () => mockPosts[0]);
      createWithUrl.mock.mockImplementation(async () => ({
        id: 'link-1',
        postId: '1',
        url,
        position: 0,
        category: 'other',
        updatedAt: 'x',
      }));

      const result = (await createPost('1', { ...input, url })) as MockPost;

      assert.equal(transaction.mock.callCount(), 1);
      assert.deepEqual(create.mock.calls[0].arguments, [fakeClient, '1', { ...input, url }]);
      assert.deepEqual(createWithUrl.mock.calls[0].arguments, [fakeClient, '1', url]);

      assert.equal(result.id, '1');
      assert.equal(result.url, url);
    });

    const invalidCases: Array<{ name: string; authorId: string; data: Partial<PostInput> }> = [
      { name: 'author_id is empty', authorId: '', data: input },
      { name: 'title is missing', authorId: '1', data: { content: 'c' } },
      { name: 'content is missing', authorId: '1', data: { title: 't' } },
    ];

    for (const { name, authorId, data } of invalidCases) {
      it(`throws when ${name}`, async () => {
        await assert.rejects(createPost(authorId, data as PostInput));
        assert.equal(create.mock.callCount(), 0);
      });
    }

    it('propagates error from create', async () => {
      const error = new Error('database error');
      create.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(createPost('1', input), error);
    });

    it('propagates error from createWithUrl', async () => {
      const error = new Error('link error');
      create.mock.mockImplementation(async () => mockPosts[0]);
      createWithUrl.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(createPost('1', { ...input, url: 'https://a.com' }), error);
    });
  });

  describe('patchPostById', () => {
    const data = { title: 'new title', content: 'new content' };

    it('updates post and upserts link when url is given', async () => {
      const url = 'https://helloworld.com';
      existingPost.mock.mockImplementation(async () => true);
      updateById.mock.mockImplementation(async () => mockPosts[0]);
      upsertLink.mock.mockImplementation(async () => ({ id: 'link-1', url }));

      const result = await patchPostById('1', { ...data, url });

      assert.equal(transaction.mock.callCount(), 1);
      assert.deepEqual(updateById.mock.calls[0].arguments, [fakeClient, '1', data]);
      assert.deepEqual(upsertLink.mock.calls[0].arguments, [fakeClient, '1', url]);
      assert.equal((result as MockPost).id, '1');
    });

    it('does not touch the link when url is omitted', async () => {
      existingPost.mock.mockImplementation(async () => true);
      updateById.mock.mockImplementation(async () => mockPosts[0]);

      const result = await patchPostById('1', data);

      assert.deepEqual(result, mockPosts[0]);
      assert.equal(updateById.mock.callCount(), 1);
      assert.equal(upsertLink.mock.callCount(), 0);
    });

    it('does not touch the link when url is an empty string', async () => {
      existingPost.mock.mockImplementation(async () => true);
      updateById.mock.mockImplementation(async () => mockPosts[0]);

      await patchPostById('1', { ...data, url: '' });

      assert.equal(upsertLink.mock.callCount(), 0);
    });

    it('throws 404 and writes nothing when post does not exist', async () => {
      existingPost.mock.mockImplementation(async () => false);

      await assert.rejects(patchPostById('100', data), expectNotFound);
      assert.equal(transaction.mock.callCount(), 0);
      assert.equal(updateById.mock.callCount(), 0);
    });

    it('propagates error from updateById and skips upsertLink', async () => {
      const error = new Error('update failed');
      existingPost.mock.mockImplementation(async () => true);
      updateById.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(patchPostById('1', { ...data, url: 'https://a.com' }), error);
      assert.equal(upsertLink.mock.callCount(), 0);
    });

    it('propagates error from upsertLink', async () => {
      const error = new Error('link failed');
      existingPost.mock.mockImplementation(async () => true);
      updateById.mock.mockImplementation(async () => mockPosts[0]);
      upsertLink.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(patchPostById('1', { ...data, url: 'https://a.com' }), error);
    });
  });

  describe('removePostById', () => {
    it('returns true when the post is deleted', async () => {
      deleteById.mock.mockImplementation(async () => true);

      assert.equal(await removePostById('1'), true);
      assert.deepEqual(deleteById.mock.calls[0].arguments, ['1']);
    });

    it('throws 404 when nothing was deleted', async () => {
      deleteById.mock.mockImplementation(async () => false);

      await assert.rejects(removePostById('1'), expectNotFound);
    });

    it('propagates repository error', async () => {
      const error = new Error('database error');
      deleteById.mock.mockImplementation(async () => {
        throw error;
      });

      await assert.rejects(removePostById('1'), error);
    });
  });
});

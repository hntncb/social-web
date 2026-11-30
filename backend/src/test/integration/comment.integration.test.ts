import { after, afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../../app.js';
import pool from '../../database/pool.js';
import { generateAccessToken } from '../../utils/jwt.js';
import bcrypt from 'bcrypt';

type CommentItem = {
  id: string;
  userId: string;
  userName: string;
  postId?: string;
  parentId: string | null;
  content: string;
  createdAt: string | Date;
  updatedAt?: string | Date;
};

interface ApiSuccessResponse<T> {
  status: string;
  message: string;
  data: T;
}

interface CommentListData {
  comment: CommentItem[];
}

describe('comment integration test', () => {
  let user_token: string;
  let another_user_token: string;
  let admin_token: string;
  let userId: string;
  let postId: string;

  beforeEach(async () => {
    await pool.query(`TRUNCATE TABLE comments, posts, users, post_links RESTART IDENTITY CASCADE`);

    // Tạo user mẫu
    const password_hash = await bcrypt.hash('1', 10);
    const user = await pool.query<{ id: string }>(
      `INSERT INTO users (email, username, password_hash, role)
             VALUES ('user1@gmail.com', 'user1', $1, 'user')
             RETURNING *`,
      [password_hash],
    );
    userId = user.rows[0].id;

    const anotherUser = await pool.query<{ id: string }>(
      `INSERT INTO users (email, username, password_hash, role)
             VALUES ('user2@gmail.com', 'user2', $1, 'user')
             RETURNING *`,
      [password_hash],
    );

    const admin = await pool.query<{ id: string }>(
      `INSERT INTO users (email, username, password_hash, role)
             VALUES ('admin@gmail.com', 'adminuser', $1, 'admin')
             RETURNING *`,
      [password_hash],
    );

    // Tạo bài viết mẫu để bình luận
    const post = await pool.query<{ id: string }>(
      `INSERT INTO posts (title, content, author_id)
             VALUES ('Test Post', 'Content Post', $1)
             RETURNING *`,
      [userId],
    );
    postId = post.rows[0].id;

    user_token = generateAccessToken({ id: userId, role: 'user' });
    another_user_token = generateAccessToken({ id: anotherUser.rows[0].id, role: 'user' });
    admin_token = generateAccessToken({ id: admin.rows[0].id, role: 'admin' });
  });

  afterEach(async () => {
    await pool.query(`TRUNCATE TABLE comments, posts, users, post_links RESTART IDENTITY CASCADE`);
  });

  after(async () => {
    await pool.end();
  });

  describe('test create comment', () => {
    it('should return status 201 when create comment successfully', async () => {
      const response = await request(app)
        .post(`/v1/comments/${postId}`)
        .set('Authorization', `Bearer ${user_token}`)
        .send({
          userId: userId,
          content: 'This is a test comment',
        })
        .expect(201);

      const body = response.body as ApiSuccessResponse<CommentItem>;
      assert.strictEqual(body.data.content, 'This is a test comment');
      assert.ok(body.data.id);
    });

    it('should return status 401 when not logged in', async () => {
      await request(app)
        .post(`/v1/comments/${postId}`)
        .send({
          userId: userId,
          content: 'This is a test comment',
        })
        .expect(401);
    });
  });

  describe('test get comments', () => {
    beforeEach(async () => {
      await pool.query(
        `INSERT INTO comments (user_id, post_id, parent_id, content)
                 VALUES ($1, $2, NULL, 'First comment')`,
        [userId, postId],
      );
    });

    it('should return status 200 and list of all comments', async () => {
      const response = await request(app).get('/v1/comments').expect(200);

      const body = response.body as ApiSuccessResponse<CommentListData>;
      assert.ok(Array.isArray(body.data.comment));
      assert.strictEqual(body.data.comment.length, 1);
    });

    it('should return status 200 and comments by postId', async () => {
      const response = await request(app).get(`/v1/comments/post/${postId}`).expect(200);

      const body = response.body as ApiSuccessResponse<CommentListData>;
      const comments = Object.values(body.data);
      assert.equal(typeof body, 'object');
      assert.strictEqual(comments.length, 1);
      assert.strictEqual(comments[0].content, 'First comment');
    });
  });

  describe('test update comment', () => {
    let commentId: string;

    beforeEach(async () => {
      const comment = await pool.query<{ id: string }>(
        `INSERT INTO comments (user_id, post_id, parent_id, content)
                 VALUES ($1, $2, NULL, 'Original content')
                 RETURNING *`,
        [userId, postId],
      );
      commentId = comment.rows[0].id;
    });

    it('should return status 200 when owner updates comment', async () => {
      const response = await request(app)
        .patch(`/v1/comments/${commentId}`)
        .set('Authorization', `Bearer ${user_token}`)
        .send({ content: 'Updated content' })
        .expect(200);

      const body = response.body as ApiSuccessResponse<CommentItem>;
      assert.strictEqual(body.data.content, 'Updated content');
    });

    it('should return status 403 when non-owner tries to update', async () => {
      await request(app)
        .patch(`/v1/comments/${commentId}`)
        .set('Authorization', `Bearer ${another_user_token}`)
        .send({ content: 'Updated content' })
        .expect(403);
    });
  });

  describe('test delete comment', () => {
    let commentId: string;

    beforeEach(async () => {
      const comment = await pool.query<{ id: string }>(
        `INSERT INTO comments (user_id, post_id, parent_id, content)
                 VALUES ($1, $2, NULL, 'To be deleted')
                 RETURNING *`,
        [userId, postId],
      );
      commentId = comment.rows[0].id;
    });

    it('should return status 204 when admin deletes comment', async () => {
      await request(app)
        .delete(`/v1/comments/${commentId}`)
        .set('Authorization', `Bearer ${admin_token}`)
        .expect(204);
    });

    it('should return status 401 when not logged in', async () => {
      await request(app).delete(`/v1/comments/${commentId}`).expect(401);
    });
  });
});

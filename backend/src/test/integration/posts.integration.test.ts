import { after, afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../../app.js';
import pool from '../../database/pool.js';
import { generateAccessToken } from '../../utils/jwt.js';
import { PostRow } from '../../features/posts/post.type.js';

interface UserSeedRow {
  id: string;
  email: string;
  username: string;
}

interface CreatedPostData {
  id: string;
  title: string;
  content: string;
  url?: string | null;
  created_at?: string;
}

interface UpdatedPostData {
  id: string;
}

interface ApiPostResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

describe('post integration test', () => {
  let user_token: string;
  let another_user_token: string;

  beforeEach(async () => {
    await pool.query(`TRUNCATE TABLE users, posts, post_links RESTART IDENTITY CASCADE`);

    const usersResult = await pool.query<UserSeedRow>(
      `
      INSERT INTO users (email, username, password_hash)
      VALUES
        ('user1@gmail.com', 'user1', '$2a$10$IpRf2gAhE/ELPAd5uIAcL.MeqGptjxblwt1b8ffGTAa80W.sDeRTq'),
        ('user2@gmail.com', 'user2', '$2a$10$IpRf2gAhE/ELPAd5uIAcL.MeqGptjxblwt1b8ffGTAa80W.sDeRTq'),
        ('admin1@gmail.com', 'admin1', '$2a$10$IpRf2gAhE/ELPAd5uIAcL.MeqGptjxblwt1b8ffGTAa80W.sDeRTq')
      RETURNING *
      `,
    );

    const [user1, user2, admin1] = usersResult.rows;
    const users = [user1, user2, admin1];

    const rows = 20;
    for (let i = 1; i <= rows; i++) {
      const owner = users[(i - 1) % users.length];
      const createdAt = new Date(Date.now() + i * 1000);
      await pool.query(
        `INSERT INTO posts (title, content, author_id, created_at)
         VALUES ($1, $2, $3, $4)`,
        [`post ${i}`, 'bai viet test', owner.id, createdAt],
      );
    }

    user_token = generateAccessToken({ id: user1.id, role: 'user' });
    another_user_token = generateAccessToken({ id: user2.id, role: 'user' });
  });

  afterEach(async () => {
    await pool.query(`TRUNCATE TABLE users, posts, post_links RESTART IDENTITY CASCADE`);
  });

  after(async () => {
    await pool.query(`TRUNCATE TABLE users, posts, post_links RESTART IDENTITY CASCADE`);

    await pool.end();
    //await redisClient.quit();
  });

  describe('test create post', () => {
    // happy path
    it('should return status 201 when created post', async () => {
      const title = 'title';
      const content = 'example content';
      const url = 'http://exampleurl.com';
      const result = await request(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${user_token}`)
        .send({ title, content, url })
        .expect(201);

      const body = result.body as ApiPostResponse<CreatedPostData>;
      assert.equal(body.data.title, title);
      assert.equal(body.data.content, content);
      assert.equal(body.data.url, url);

      assert.ok(body.data.id);

      const post = await pool.query<PostRow>(
        `SELECT
          p.id,
          p.title,
          p.content,
          p.created_at,
          p.edited_at,
          u.id as author_id,
          u.username,
          pl.url
        FROM posts p
        JOIN users u ON u.id = p.author_id
        LEFT JOIN post_links pl ON pl.post_id = p.id
        WHERE p.deleted_at IS NULL
        AND p.id = $1`,
        [body.data.id],
      );

      const row = post.rows[0];
      assert.ok(row);
      assert.equal(row.title, title);
      assert.equal(row.content, content);
    });

    // chỉ title
    it('should return status 400 when only title', async () => {
      const title = 'title';
      const result = await request(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${user_token}`)
        .send({ title })
        .expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });

    // chỉ content
    it('should return status 400 when only content', async () => {
      const content = 'example content';
      const result = await request(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${user_token}`)
        .send({ content })
        .expect(400);

      const body = result.body as ApiPostResponse<null>;

      assert.equal(body.success, false);
    });

    // chỉ url
    it('should return status 400 when only url', async () => {
      const url = 'http://exampleurl.com';
      const result = await request(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${user_token}`)
        .send({ url })
        .expect(400);

      const body = result.body as ApiPostResponse<null>;

      assert.equal(body.success, false);
    });

    // send({})
    it('should return status 400 when empty body', async () => {
      const result = await request(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${user_token}`)
        .send({})
        .expect(400);

      const body = result.body as ApiPostResponse<null>;

      assert.equal(body.success, false);
    });

    // không đăng nhập
    it('should return status 401 when not logged in', async () => {
      const title = 'title';
      const content = 'example content';
      const url = 'http://exampleurl.com';
      const result = await request(app).post('/v1/posts').send({ title, content, url }).expect(401);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.message, 'chua dang nhap');
    });

    // url sai form
    it('should return status 400 when invalid url format', async () => {
      const title = 'title';
      const content = 'example content';
      const url = 'exampleurl.com';
      const result = await request(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${user_token}`)
        .send({ title, content, url })
        .expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });
  });

  describe('test getPostsWithOffset', () => {
    // route thực tế: GET /v1/posts/page/:page (page là path param)

    // happy path
    it('should return status 200', async () => {
      const page = '1';

      const result = await request(app).get(`/v1/posts/page/${page}`).expect(200);

      const body = result.body as ApiPostResponse<unknown>;
      assert.strictEqual(body.success, true);
    });

    // page không phải số
    it('should return status 400 when non-numeric page', async () => {
      const page = 'abc';

      const result = await request(app).get(`/v1/posts/page/${page}`).expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });

    // page = 0: controller dùng Math.max(0, ...) nên trả về trang đầu
    it('should return status 200 when page is 0', async () => {
      const page = '0';

      const result = await request(app).get(`/v1/posts/page/${page}`).expect(200);

      const body = result.body as ApiPostResponse<unknown>;
      assert.strictEqual(body.success, true);
    });

    // page không tồn tại
    it('should return status 200 when page too big', async () => {
      const page = '999999999';

      const result = await request(app).get(`/v1/posts/page/${page}`).expect(200);

      const body = result.body as ApiPostResponse<unknown>;
      assert.strictEqual(body.success, true);
    });

    // tham số âm
    it('should return status 400 when negative page', async () => {
      const page = '-10';

      const result = await request(app).get(`/v1/posts/page/${page}`).expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });
  });

  describe('test getPostWithCursor', () => {
    // happy path
    it('should return status 200', async () => {
      const postId = '0';
      const limit = '10';

      const result = await request(app).get('/v1/posts').query({ postId, limit }).expect(200);

      assert.equal(result.status, 200);
    });

    // tham số rỗng
    it('should return status 400 when empty parameters', async () => {
      const postId = '';
      const limit = '';

      const result = await request(app).get('/v1/posts').query({ postId, limit }).expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });

    // chỉ truyền postId
    it('should return status 200 when only postId', async () => {
      const postId = '0';
      const limit = '10';

      const result = await request(app).get('/v1/posts').query({ postId, limit }).expect(200);

      assert.equal(result.status, 200);
    });

    // postId không tồn tại
    it('should return status 200 when postId too big', async () => {
      const postId = '9999999999';
      const limit = '10';

      const result = await request(app).get('/v1/posts').query({ postId, limit }).expect(200);

      assert.equal(result.status, 200);
    });

    // tham số âm
    it('should return status 400 when negative limit', async () => {
      const postId = '0';
      const limit = '-10';

      const result = await request(app).get('/v1/posts').query({ postId, limit }).expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });
  });

  describe('test getPostById', () => {
    // happy path
    it('should return status 200', async () => {
      const id = '1';
      const result = await request(app).get(`/v1/posts/${id}`).expect(200);

      assert.equal(result.status, 200);
    });

    // id không hợp lệ (chữ)
    it('should return status 400 when non-numeric id', async () => {
      const id = 'abc';
      const result = await request(app).get(`/v1/posts/${id}`).expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });

    // id âm
    it('should return status 400 when negative id', async () => {
      const id = '-1';
      const result = await request(app).get(`/v1/posts/${id}`).expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });
  });

  describe('test patchPostById', () => {
    // happy path
    it('should return status 200 when update', async () => {
      const postId = '1';
      const title = 'bai viet 1';
      const content = 'aaaaaa';
      const url = 'http://google@gmail.com';

      const result = await request(app)
        .patch(`/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${user_token}`)
        .send({ title, content, url })
        .expect(200);

      const body = result.body as ApiPostResponse<UpdatedPostData>;
      assert.equal(result.status, 200);
      assert.deepStrictEqual(body.data.id, postId);
    });

    // happy path không url
    it('should return status 200 when update without url', async () => {
      const postId = '1';
      const title = 'bai viet 1';
      const content = 'aaaaaa';

      const result = await request(app)
        .patch(`/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${user_token}`)
        .send({ title, content })
        .expect(200);

      const body = result.body as ApiPostResponse<UpdatedPostData>;
      assert.equal(result.status, 200);
      assert.deepStrictEqual(body.data.id, postId);
    });

    // id không hợp lệ
    it('should return status 400 when invalid postId', async () => {
      const postId = 'abc';
      const title = 'bai viet 1';
      const content = 'aaaaaa';
      const url = 'http://google@gmail.com';

      const result = await request(app)
        .patch(`/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${user_token}`)
        .send({ title, content, url })
        .expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });

    // id âm = không tồn tại
    it('should return status 400 when minus postId', async () => {
      const postId = '-100';
      const title = 'bai viet 1';
      const content = 'aaaaaa';
      const url = 'http://google@gmail.com';

      await request(app)
        .patch(`/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${user_token}`)
        .send({ title, content, url })
        .expect(400);
    });

    // không phải chủ bài
    it('should return status 403 when non-owner user', async () => {
      const postId = '1';
      const title = 'bai viet 1';
      const content = 'aaaaaa';
      const url = 'http://google@gmail.com';

      await request(app)
        .patch(`/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${another_user_token}`)
        .send({ title, content, url })
        .expect(403);
    });

    // không đăng nhập
    it('should return status 401 when not logged in', async () => {
      const postId = '1';
      const title = 'bai viet 1';
      const content = 'aaaaaa';
      const url = 'http://google@gmail.com';

      await request(app).patch(`/v1/posts/${postId}`).send({ title, content, url }).expect(401);
    });
  });

  describe('test deletePostById', () => {
    // happy path (controller trả 204 No Content)
    it('should return status 204', async () => {
      const id = 1;
      const result = await request(app)
        .delete(`/v1/posts/${id}`)
        .set('Authorization', `Bearer ${user_token}`)
        .expect(204);

      assert.equal(result.status, 204);
    });

    // id không hợp lệ
    it('should return status 400 when invalid id', async () => {
      const id = 'invalid-id';
      const result = await request(app)
        .delete(`/v1/posts/${id}`)
        .set('Authorization', `Bearer ${user_token}`)
        .expect(400);

      const body = result.body as ApiPostResponse<null>;
      assert.equal(body.success, false);
    });

    // truyền id bài viết không tồn tại
    it('should return status 404 when postId not found', async () => {
      const id = 999999999;
      await request(app)
        .delete(`/v1/posts/${id}`)
        .set('Authorization', `Bearer ${user_token}`)
        .expect(404);
    });

    // không phải chủ bài
    it('should return status 403 when non-owner user', async () => {
      const id = 1;
      await request(app)
        .delete(`/v1/posts/${id}`)
        .set('Authorization', `Bearer ${another_user_token}`)
        .expect(403);
    });
  });
});

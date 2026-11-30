import { Router } from 'express';
import {
  findWithOffset,
  findWithCursor,
  findById,
  addPost,
  updatePostById,
  removePost,
} from './post.controller.js';
import { authorizePostOwner, authorizePostOwnerOrAdmin } from './post.authorization.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validateBody, validateParams, validateQuery } from './post.validate.js';
import { bodySchema, cursorQuerySchema, idParamsSchema, pageParamsSchema } from './post.schema.js';

const route = Router();
/**
 * @openapi
 * /v1/posts/page/{page}:
 *   get:
 *     tags:
 *       - Posts
 *     summary: Lấy danh sách bài viết theo trang
 *     parameters:
 *      - in: path
 *        required: true
 *        name: page
 *        default: 1
 *        description: số thứ tự trang, mặc định 10 bài 1 trang
 *     responses:
 *       200:
 *         description: thành công
 */
route.get('/page/:page', validateParams(pageParamsSchema), findWithOffset);
/**
 * @openapi
 * /v1/posts:
 *  get:
 *    tags:
 *      - Posts
 *    summary: Lấy danh sách bài viết theo con trỏ
 *
 *    parameters:
 *      - in: query
 *        name: postId
 *        schema:
 *          type: integer
 *    responses:
 *      200:
 *        description: thành công
 */
route.get('/', validateQuery(cursorQuerySchema), findWithCursor);
/**
 * @openapi
 * /v1/posts/{id}:
 *  get:
 *    tags:
 *      - Posts
 *    summary: tìm bài viết theo id
 *    parameters:
 *      - in: path
 *        required: true
 *        name: id
 *        default: 1
 *    responses:
 *      200:
 *        description: thành công
 */
route.get('/:id', validateParams(idParamsSchema), findById);
/**
 * @openapi
 * /v1/posts:
 *  post:
 *    tags:
 *      - Posts
 *    summary: tạo bài viết mới
 *    security:
 *      - bearerAuth: []
 *    requestBody:
 *      content:
 *        application/json:
 *          schema:
 *            type: object
 *            properties:
 *              title:
 *                example: bai viet
 *              content:
 *                example: chao xin moi nguoi
 *              url:
 *                example: https:example@mail.com
 *    responses:
 *      200:
 *        description: thành công
 */

route.post('/', authenticate, validateBody(bodySchema), addPost);

/**
 * @openapi
 * /v1/posts/{id}:
 *  patch:
 *    tags:
 *      - Posts
 *    summary: sửa bài viết
 *    security:
 *      - bearerAuth: []
 *    parameters:
 *      - in: path
 *        name: id
 *    requestBody:
 *      content:
 *        application/json:
 *          schema:
 *            type: object
 *            properties:
 *              title:
 *                example: bai viet
 *              content:
 *                example: chao xin moi nguoi
 *              url:
 *                example: https:example@mail.com
 *    responses:
 *      200:
 *        description: thành công
 */

route.patch(
  '/:id',
  validateParams(idParamsSchema),
  validateBody(bodySchema),
  authenticate,
  authorizePostOwner,
  updatePostById,
);

/**
 * @openapi
 * /v1/posts/{id}:
 *  delete:
 *    tags:
 *      - Posts
 *    summary: xoá bài viết theo id
 *    security:
 *      - bearerAuth: []
 *    parameters:
 *      - in: path
 *        name: id
 *    responses:
 *      200:
 *        description: thành công
 */

route.delete(
  '/:id',
  validateParams(idParamsSchema),
  authenticate,
  authorizePostOwnerOrAdmin,
  removePost,
);

export default route;

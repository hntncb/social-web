import { Router } from 'express';
import { authorizeCommentOwner, authorizeCommentOwnerOrAdmin } from './comment.authorization.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import {
  viewAll,
  findPost,
  findReply,
  addComment,
  update,
  removeComment,
} from './comment.controller.js';
import { validateBody, validateParamId } from './comment.validate.js';

const route = Router();

/**
 * @openapi
 * /v1/comments:
 *   get:
 *     tags:
 *       - Comments
 *     summary: Lấy danh sách tất cả bình luận
 *     responses:
 *       200:
 *         description: Thành công
 */
route.get('/', viewAll);

/**
 * @openapi
 * /v1/comments/post/{postId}:
 *   get:
 *     tags:
 *       - Comments
 *     summary: Lấy danh sách bình luận theo bài viết
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         description: ID của bài viết cần lấy bình luận
 *         schema:
 *           type: integer
 *           default: 1
 *     responses:
 *       200:
 *         description: Thành công
 */
route.get('/post/:postId', validateParamId, findPost);

/**
 * @openapi
 * /v1/comments/reply/{parentId}:
 *   get:
 *     tags:
 *       - Comments
 *     summary: Lấy danh sách bình luận trả lời (reply) theo bình luận cha (parentId)
 *     parameters:
 *       - in: path
 *         name: parentId
 *         description: ID của bình luận cha
 *         required: true
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: Thành công
 */
route.get('/reply/:parentId', validateParamId, findReply);

/**
 * @openapi
 * /v1/comments/{id}:
 *   post:
 *     tags:
 *       - Comments
 *     summary: Tạo bình luận mới
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: ID của bài viết
 *         required: true
 *         schema:
 *           type: integer
 *           default: 0
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               postId:
 *                 type: integer
 *               parentId:
 *                 type: integer
 *               content:
 *                 type: string
 *                 default: 'write a comment here'
 *     responses:
 *       201:
 *         description: Thành công
 */
route.post('/:postId', validateParamId, authenticate, validateBody, addComment);

/**
 * @openapi
 * /v1/comments/{id}:
 *   patch:
 *     tags:
 *       - Comments
 *     summary: Sửa nội dung bình luận theo id
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: id bình luận cần sửa
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *                 default: 'edit content here'
 *     responses:
 *       200:
 *         description: Thành công
 */
route.patch('/:id', authenticate, validateParamId, validateBody, authorizeCommentOwner, update);

/**
 * @openapi
 * /v1/comments/{id}:
 *   delete:
 *     tags:
 *       - Comments
 *     summary: Xoá bình luận theo id
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Thành công
 */
route.delete('/:id', validateParamId, authenticate, authorizeCommentOwnerOrAdmin, removeComment);

export default route;

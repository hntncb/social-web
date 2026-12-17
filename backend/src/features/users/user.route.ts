import { Router } from 'express';
import { findAll, findById, updateById, deleteById, changePassword, findByUsername } from './user.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import {
  authorizeOwnerOrAdmin,
  authorizeRoles,
} from '../../middlewares/authorization.middleware.js';

const router = Router();

/**
 * @openapi
 * /v1/users:
 *   get:
 *     tags:
 *       - Users
 *     summary: '[Admin] Lấy danh sách user'
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: thành công
 */

router.get('/', authenticate, authorizeRoles('admin'), findAll);
/**
 * @openapi
 * /v1/users/{id}:
 *   get:
 *     tags:
 *       - Users
 *     summary: '[Admin] Tìm user qua id'
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *     responses:
 *       200:
 *         description: thành công
 */
router.get('/:id', authenticate, authorizeOwnerOrAdmin, findById);
/**
 * @openapi
 * /v1/users/search/{username}:
 *   get:
 *     tags:
 *       - Users
 *     summary: 'Tìm user qua username'
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: username
 *     responses:
 *       200:
 *         description: thành công
 */

router.get('/search/:username', authenticate, findByUsername);

/**
 * @openapi
 * /v1/users/{id}:
 *   patch:
 *     tags:
 *       - Users
 *     summary: '[Admin/Owner] Chỉnh sửa thông tin user'
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               username:
 *                 type: string
 *     responses:
 *       200:
 *         description: thành công
 *       401:
 *         description: tai khoan hoac mat khau khong dung
 */

router.patch('/:id', authenticate, authorizeOwnerOrAdmin, updateById);
/**
 * @openapi
 * /v1/users/{id}:
 *   patch:
 *     tags:
 *       - Users
 *     summary: '[Admin/Owner] Đổi password'
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: thành công
 *       401:
 *         description: tai khoan hoac mat khau khong dung
 */
router.patch('/password/:id', authenticate, authorizeOwnerOrAdmin, changePassword);
/**
 * @openapi
 * /v1/users/{id}:
 *   delete:
 *     tags:
 *       - Users
 *     summary: '[Admin] Xoá user qua id'
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *     responses:
 *       200:
 *         description: thành công
 */
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteById);

export default router;

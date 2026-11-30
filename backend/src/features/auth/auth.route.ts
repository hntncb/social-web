import { Router } from 'express';
import { login, register } from './auth.controller.js';
import { validateLogin, validateRegister } from './auth.validation.js';
const router = Router();

/**
 * @openapi
 * /v1/auth/login:
 *
 *  post:
 *    tags:
 *      - Auth
 *    summary: Đăng nhập
 *    requestBody:
 *      content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: exampleuser
 *               password:
 *                 type: string
 *                 example: examplepassword1
 *
 *    responses:
 *      200:
 *        description: thành công
 *
 */

router.post('/login', validateLogin, login);
/**
 * @openapi
 * /v1/auth/register:
 *  post:
 *    tags:
 *      - Auth
 *    summary: Đăng ký
 *    requestBody:
 *      content:
 *        application/json:
 *          schema:
 *            type: object
 *            properties:
 *              email:
 *                example: example@mail.com
 *              username:
 *                example: exampleuser
 *              password:
 *                example: examplepassword1
 *    responses:
 *      201:
 *        description: thành công
 */

router.post('/register', validateRegister, register);

export default router;

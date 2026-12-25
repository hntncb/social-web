import { Router } from "express";
import { getAllMessages } from './message.controller.js'
import { authenticate } from "../../middlewares/auth.middleware.js";

const route = Router();

/**
 * @openapi
 * /v1/chat/{receiverId}:
 *   get:
 *     tags:
 *       - Messages
 *     summary: 'Lấy tin nhắn với receiverId'
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: receiverId
 *         required: true
 *     responses:
 *       200:
 *         description: thành công
 */
route.get('/:receiverId', authenticate, getAllMessages)

export default route;
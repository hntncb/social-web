import { Router } from "express";
import { messageToReciver } from './message.controller.js'

const route = Router();

/**
 * @openapi
 * /v1/chat/{receiverId}:
 *   post:
 *     tags:
 *       - Messages
 *     summary: 'Gửi tin nhắn với receiverId'
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: receiverId
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 example: "Xin chào!"
 *     responses:
 *       200:
 *         description: thành công
 */
route.post('/:receiverId', messageToReciver)

export default route;
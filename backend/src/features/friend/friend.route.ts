import { Router } from "express"
import { addFriend, getFriends, update } from "./friend.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";

const route = Router();
/**
 * @openapi
 * /v1/friend:
 *   get:
 *     tags:
 *       - Friends
 *     security:
 *       - bearerAuth: []
 *     summary: Lấy danh sách tất cả bạn 
 *     responses:
 *       200:
 *         description: Thành công
 */
route.get("/", authenticate, getFriends)
/**
 * @openapi
 * /v1/friend:
 *   post:
 *     tags:
 *       - Friends
 *     summary: Tạo bình luận mới
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               friendId:
 *                 type: string
 *                 default: '{"friendId":"1"}'
 *     responses:
 *       201:
 *         description: Thành công
 */
route.post("/", authenticate, addFriend)
/**
 * @openapi
 * /v1/friend:
 *   patch:
 *     tags:
 *       - Friends
 *     summary: Sửa nội dung bình luận theo id
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               friendId:
 *                 type: string
 *                 default: 'edit content here'
 *               status:
 *                 type: string
 *                 default: 'edit content here'
 *     responses:
 *       200:
 *         description: Thành công
 */
route.patch("/", authenticate, update)

export default route;
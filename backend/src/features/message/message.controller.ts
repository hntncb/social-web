import type { Request, Response } from "express";
import { sendMessage } from "./message.service.js";

export const messageToReciver = async(req: Request<{ receiverId: string }, unknown, { content: string }>, res: Response) => {
    const receiverId = req.params.receiverId;
    const content = req.body.content;
    console.log(receiverId);

    const result = sendMessage(receiverId, content);

    res.status(200).json({
        status: 'success',
        message: 'thanh cong',
        data: result,
    });
};
import type { Request, Response } from "express";
import { getConversation, sendMessage } from "./message.service.js";
import { HttpError } from "../../utils/httpError.js";
import { createLogger } from "../../utils/logger.js";

const log = createLogger('message controller');

export const messageToReciver = async(req: Request<{ receiverId: string }, unknown, { content: string, clientMessageId: string }>, res: Response) => {
    const senderId = req.user?.id;

    if (!senderId){
        return new HttpError('no id', 401);
    }
    const receiverId = req.params.receiverId;
    const content = req.body.content;
    const clientMessageId = req.body.clientMessageId;

    log.info({senderId,receiverId,clientMessageId}, 'controller');

    const result = sendMessage(senderId, receiverId, content, clientMessageId);

    res.status(200).json({
        status: 'success',
        message: 'thanh cong',
        data: result,
    });
};

export const getAllMessages = async(req: Request<{ receiverId: string }>, res: Response) => {
    
    const senderId = req.user?.id;
    if (!senderId){
        return res.status(404);
    }
    const receiverId = req.params.receiverId;
    log.info({receiverId}, 'controller');

    if(!receiverId){
        return res.status(404);
    }
    const result = await getConversation(senderId, receiverId);
    return res.status(200).json({
        success: true, 
        data: result
    });
}
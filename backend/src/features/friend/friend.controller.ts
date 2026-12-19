import { Request, Response } from "express";
import { getByUserId, inviteFriendship, updateById } from "./friend.services.js";

export const getFriends = async(req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const result = await getByUserId(userId);
    if (!result) {
        return res.status(404).json({ message: 'no result' });
    }
    return res.status(200).json({
        success: true,
        data: result
    });
}

export const addFriend = async(req: Request, res: Response) => {
    console.log('HIT addFriend', { user: req.user, body: req.body });
    const userId = req.user?.id;
    const friendId = req.body.friendId;
    
    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const result = await inviteFriendship(userId, friendId);
    if (!result) {
        return res.status(404).json({ message: 'no result' });
    }
    return res.status(200).json({
        success: true,
        data: result
    });
}

export const update = async(req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const {friendId, status} = req.body;
    
    const result = await updateById(userId, friendId, status);
    if (!result) {
        return res.status(404).json({ message: 'no result' });
    }
    return res.status(200).json({
        success: true,
        data: result
    });
}
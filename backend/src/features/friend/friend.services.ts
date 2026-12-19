import { HttpError } from "../../utils/httpError.js";
import { createLogger } from "../../utils/logger.js";
import { createFriendship, findByUserId, FriendStatus, patchById } from "./friend.repository.js";
const log = createLogger('services');

export const getByUserId = async(userId: string) => {
    const result = await findByUserId(userId);
    if (!result) {
        log.warn({ userId, reason: 'create failed' });
        throw new HttpError('create that bai', 400);
      }
    return result;
}

export const inviteFriendship = async(userId: string,friendId: string) => {
    
  const result = await createFriendship(userId, friendId);
    if (!result) {
        log.warn({ userId, reason: 'create failed' });
        throw new HttpError('create that bai', 400);
      }
    return result;
}

export const updateById = async(userId: string, friendId: string, status: FriendStatus) => {
    const result = await patchById(userId, friendId, status);
    
    if (!result) {
        log.warn({ userId, friendId, status, reason: 'update failed' });
        throw new HttpError('update that bai', 400);
      }
    return result;
}

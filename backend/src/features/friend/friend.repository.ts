import pool from "../../database/pool.js";
import { createLogger } from "../../utils/logger.js";

const log = createLogger('friend repository');

export enum FriendStatus {'pending','accepted','rejected','blocked','cancelled'}

export interface FriendRow {
  id: string;
  user_id: string;
  friend_id: string;
  status: FriendStatus;
  created_at: Date | string;
  updated_at: Date | string;
  friend_user_id?: string;
  username?: string;
}

export interface FriendDomain {
  id: string;
  userId: string;
  friendId: string;
  status: FriendStatus;
  createdAt: Date | string;
  updatedAt: Date | string;
  friendUserId?: string;
  username?: string;
}

export function toFriendDomain(row: FriendRow): FriendDomain {
  return {
    id: row.id,
    userId: row.user_id,
    friendId: row.friend_id,
    status: row.status,
    friendUserId: row.friend_user_id,
    username: row.username,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const findByUserId = async(userId: string): Promise<FriendDomain[]|null> => {
    const result = await pool.query<FriendRow>(`
        SELECT 
            f.id, f.user_id, f.friend_id, f.status, f.created_at, f.updated_at, 
            u.id AS friend_user_id, u.username 
        FROM friends AS f 
        INNER JOIN users AS u 
            ON f.friend_id = u.id 
        WHERE f.user_id = $1 and f.status = 'accepted'
        UNION ALL
        SELECT 
            f.id, f.user_id, f.friend_id, f.status, f.created_at, f.updated_at, 
            u.id AS friend_user_id, u.username 
        FROM friends AS f 
        INNER JOIN users AS u 
            ON f.user_id = u.id 
        WHERE f.friend_id = $1;
        `,[userId]
    );

    const rows = result.rows??null;

    if(!rows){
        return null;
    }
    return rows.map(toFriendDomain);
}

export const createFriendship = async(userId: string, friendId: string): Promise<FriendDomain[]|null> => {
    const result = await pool.query<FriendRow>(`
        INSERT INTO friends (user_id, friend_id)
        VALUES ($1, $2)
        `,[userId, friendId]
    );

    const rows = result.rows??null;
    
    if(!rows){
        return null;
    }
    return rows.map(toFriendDomain);
}

export const patchById = async(id: string, friendId: string, status: FriendStatus): Promise<boolean> => {
    log.info({id, friendId,status});

    const result = await pool.query(`
        UPDATE friends 
        SET status = $3, 
            updated_at = NOW()
        WHERE (
            user_id = $1 AND friend_id = $2
        OR
            user_id = $2 AND friend_id = $1
        )
        `,[id, friendId, status]
    );

    return (result.rowCount ?? 0) > 0;
}
import { PoolClient } from "pg";
import pool from "../../database/pool.js";

export interface ConversationRow {
    id: string;
    type: string;
    direct_key: string;
    last_message_id: string | null;
    created_at: Date;
    updated_at: Date;
}

export interface MessageRow {
    id: string;
    sender_id: string;
    conversation_id: string;
    client_message_id: string;
    content: string;
    status: string;
    created_at: Date;
    updated_at: Date;
}

export interface ConversationDomain {
    id: string;
    type: string;
    directKey: string;
    lastMessageId: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface MessageDomain {
    id: string;
    senderId: string;
    conversationId: string;
    clientMessageId: string;
    content: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}

const toConversationDomain = (
    row: ConversationRow
): ConversationDomain => ({
    id: row.id,
    type: row.type,
    directKey: row.direct_key,
    lastMessageId: row.last_message_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
});

const toMessageDomain = (
    row: MessageRow
): MessageDomain => ({
    id: row.id,
    senderId: row.sender_id,
    conversationId: row.conversation_id,
    clientMessageId: row.client_message_id,
    content: row.content,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
});

export const createConversation = async (
    client: PoolClient,
    conversationType: string,
    directKey: string,
): Promise<ConversationDomain> => {
    const result = await client.query<ConversationRow>(`
        INSERT INTO conversations (
            type,
            direct_key
        )
        VALUES ($1, $2)
        ON CONFLICT (direct_key) DO UPDATE SET updated_at = NOW()
        RETURNING *
    `, [conversationType, directKey]);

    return toConversationDomain(result.rows[0]);
};

export const getConversationId = async (
    directKey: string
)=> {
    const result = await pool.query(`
        SELECT *
        FROM conversations
        WHERE direct_key = $1
    `, [directKey]);

    return result.rows;
};

export const getMessageByConversation = async (
    id: string
) => {
    const result = await pool.query(`
        SELECT m.*
        FROM messages AS m
        INNER JOIN conversations AS c
        ON m.conversation_id = c.id
        WHERE c.id = $1
        ORDER BY m.created_at ASC
    `, [id]);

    return result.rows.map(toMessageDomain);
};

export const createMessage = async (
    client: PoolClient,
    senderId: string,
    conversationId: string,
    clientMessageId: string,
    content: string,
): Promise<MessageDomain> => {
    console.log(senderId);
    const result = await client.query<MessageRow>(`
        INSERT INTO messages (
            sender_id,
            conversation_id,
            client_message_id,
            content
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (sender_id, client_message_id)
        DO UPDATE SET client_message_id = EXCLUDED.client_message_id
        RETURNING *
    `, [senderId, conversationId, clientMessageId, content]);

    return toMessageDomain(result.rows[0]);
};

export const updateMessage = async (
    id: string,
    status: string
): Promise<MessageDomain | null> => {
    const result = await pool.query<MessageRow>(`
        UPDATE messages
        SET status = $2,
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
    `, [id, status]);

    if (result.rows.length === 0) {
        return null;
    }

    return toMessageDomain(result.rows[0]);
};

export const updateLastMessage = async (
    client: PoolClient,
    conversationId: string,
    messageId: string,
): Promise<void> => {
    await client.query(`
        UPDATE conversations
        SET last_message_id = $2, updated_at = NOW()
        WHERE id = $1
    `, [conversationId, messageId]);
};
import WebSocket from "ws";
import { transaction } from "../../database/transaction.js";
import { createConversation, createMessage, getConversationId, getMessageByConversation, MessageDomain, updateLastMessage } from "./message.repository.js";
import { createLogger } from "../../utils/logger.js";

const log = createLogger('message services');

const listClients = new Map<string, Set<WebSocket>>();

export const addClient = (userId: string, ws: WebSocket) => {
    if (ws.readyState !== WebSocket.OPEN) return;

    if (!listClients.has(userId)) {
        listClients.set(userId, new Set<WebSocket>());
    }
    listClients.get(userId)?.add(ws);
};

export const removeClient = (ws: WebSocket) => {
    for (const [userId, clients] of listClients) {
        clients.delete(ws);

        if (clients.size === 0) {
            listClients.delete(userId);
        }
    }
};

const buildDirectKey = (a: string, b: string) => {
    const numA = Number(a);
    const numB = Number(b);
    return numA < numB ? `${numA}:${numB}` : `${numB}:${numA}`;
};

const pushToUser = (userId: string, payload: string): number => {
    let sent = 0;
    for (const ws of listClients.get(userId) ?? []) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(payload);
            sent++;
        }
    }
    return sent;
};

export const sendMessage = async(senderId: string, receiverId: string, content: string, clientMessageId: string,): Promise<{ message: MessageDomain; delivered: number }> => {
    log.info({senderId,receiverId,clientMessageId}, 'sendMessage');
    
    const directKey = buildDirectKey(senderId, receiverId);

    const message = await transaction(async (client) => {
        const conversation = await createConversation(client, "direct", directKey);

        const saved = await createMessage(
            client, senderId, conversation.id, clientMessageId, content
        );
        await updateLastMessage(client, conversation.id, saved.id);
        log.info({}, 'updateLastMessage');
        return saved;
    });
    
    const payload = JSON.stringify({ type: "message", data: message });
    const delivered = pushToUser(receiverId, payload);

    pushToUser(senderId, JSON.stringify({ type: "ack", data: message }));

    return { message, delivered };
};

export const getConversation = async (
    senderId: string,
    receiverId: string
) => {
    try {
        const directKey = buildDirectKey(senderId, receiverId);

        const conversation = await getConversationId(directKey);

        if (!conversation || conversation.length === 0) {
            return [];
        }
        const result = await getMessageByConversation(conversation[0].id);

        return result;
    } catch (error) {
        log.error(error, 'getConversation error');
        throw error;
    }
};

export const getMessages = async(conversationId: string) => {
    const result = await getMessageByConversation(conversationId);
    return result;
}
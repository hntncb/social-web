import WebSocket from "ws";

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

export const sendMessage = (receiverId: string, content: string): number => {
    let sent = 0;
    listClients.get(receiverId)?.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(content);
            sent++;
        }
    });
    return sent;
};
import { tokenSchema } from "../../middlewares/middleware.type.js";
import { verifyAccessToken } from "../../utils/jwt.js";

import WebSocket, { WebSocketServer } from "ws";

const listClients = new Map<string, Set<WebSocket>>();

const authenticate = (token: string) => {
    console.log(token);
    const payload = verifyAccessToken(token);
    const { sub } = tokenSchema.parse(payload);
    if (!sub) throw new Error("Token không hợp lệ");
    return { 
        userId: sub,
        exp: (payload as { exp?: number }).exp 
    };
}

export const registerMessageHandlers = (wss: WebSocketServer) => {
    wss.on("connection", (ws) => {
        let userId: string | undefined;
        ws.on("message", (data) => {
            const message = JSON.parse(data.toString());
            console.log(message);
            if (!userId){
                if (message.type !== "auth") return ws.close(4001, "Unauthorized");
                if (!message.token) return ws.close(4001, "Unauthorized");
                const auth = authenticate(message.token);
                userId = auth.userId;
                if (ws.readyState === WebSocket.OPEN) {
                    if (!listClients.has(userId)) {
                        listClients.set(userId, new Set<WebSocket>());
                    }

                    listClients.get(userId)?.add(ws);
                }
            }
                
            if (message.type === "chat") sendMessage(message.receiverId, message.content);

        });

        ws.on("close", () => {
            console.log("Client disconnected");
            for (const [userId, clients] of listClients) {
                clients.delete(ws);

                if (clients.size === 0) {
                    listClients.delete(userId);
                }
            }
        });

        ws.on("error", (err) => console.error(err));
    });
};

export const sendMessage=(receiverId: string, message:string)=>{
    
    listClients.get(receiverId)?.forEach((client) => {
        if (client.readyState === WebSocket.OPEN){
            client.send(message);
        }
    });
}
import { WebSocketServer } from "ws";
import { tokenSchema } from "../../middlewares/middleware.type.js";
import { verifyAccessToken } from "../../utils/jwt.js";
import { addClient, removeClient, sendMessage } from "./message.service.js";

const authenticate = (token: string) => {
    let payload;

    try {
        payload = verifyAccessToken(token);
    } catch {
        throw new Error("ACCESS_TOKEN_INVALID");
    }

    let parsed;

    try {
        parsed = tokenSchema.parse(payload);
    } catch {
        throw new Error("ACCESS_TOKEN_PAYLOAD_INVALID");
    }

    if (!parsed.sub) {
        throw new Error("ACCESS_TOKEN_SUB_MISSING");
    }

    return {
        userId: parsed.sub,
        exp: (payload as { exp?: number }).exp,
    };
};

export const registerMessageHandlers = (wss: WebSocketServer) => {
    wss.on("connection", (ws) => {
        let userId: string | undefined;

        ws.on("message", (data) => {
            const message = JSON.parse(data.toString());

            if (!userId) {
                if (message.type !== "auth") return ws.close(4001, "Unauthorized");
                if (!message.token) return ws.close(4001, "Unauthorized");
                const auth = authenticate(message.token);
                userId = auth.userId;
                addClient(userId, ws);
            }

            if (message.type === "chat") sendMessage(message.receiverId, message.content);
        });

        ws.on("close", () => {
            console.log("Client disconnected");
            removeClient(ws);
        });

        ws.on("error", (err) => console.error(err));
    });
};
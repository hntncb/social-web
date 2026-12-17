import { Server } from "node:http";
import {WebSocketServer} from "ws";

let wss: WebSocketServer;

export function setupWs(server: Server) {
    wss = new WebSocketServer({server, path: "/ws"});

    wss.on("connection",(ws) => {
        ws.send("Hello client!");
    })
    return wss;
}

export function getWss() {
    if (!wss) {
        throw new Error("WebSocket chưa được khởi tạo!");
    }

    return wss;
}
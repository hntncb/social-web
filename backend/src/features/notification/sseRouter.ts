import { Request, Response, Router } from "express";
import { AppEvent } from "./notification.types.js";
import { eventBus } from "./eventBus.js";
import { createLogger } from "../../utils/logger.js";

const route = Router();
const log = createLogger("sse router");

const write = (res: Response, e: AppEvent) => {
    res.write(`id: ${e.id}\n`);
    res.write(`event: ${e.type}\n`);
    res.write(`data: ${JSON.stringify(e.data)}\n\n`);
}

route.get("/events", (req: Request, res: Response) => {
    res.status(200).set({
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
    });
    res.flushHeaders();
    
    const unsubscribe = eventBus.subscribe((e)=>write(res, e));

    log.info(`SSE kết nối, tổng client: ${eventBus.listenerCount('message')}`);

    res.on("close", () => {
        unsubscribe();
        res.end();
        log.info(`SSE ngắt, còn lại: ${eventBus.listenerCount('message')}`);
    })
})

route.post("/publish", (req: Request, res: Response) => {
    const { type = "message", data } = req.body ?? {};
    if (data === undefined) {
        return res.status(400).json({ success: false, message: "Thieu data" });
    }
    const event = eventBus.publish(type, data);
    res.status(201).json({ success: true, event });
});

export default route;
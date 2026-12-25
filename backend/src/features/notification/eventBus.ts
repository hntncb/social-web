import EventEmitter from "node:events";
import { AppEvent } from "./notification.types.js";

class EventBus extends EventEmitter {
    private seq = 0;

    constructor() {
        super();
        this.setMaxListeners(0);
    }

    publish(type: string, data: unknown): AppEvent {
        const event: AppEvent = {id: ++this.seq, type, data};
        this.emit("message", event);
        return event;
    }

    subscribe(listener: (e: AppEvent) => void): () => void {
        this.on("message", listener);
        return () => this.off("message",listener);
    }
}

export const eventBus = new EventBus();
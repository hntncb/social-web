import app from './app.js';
import { setupWs } from './ws.js';
import { logger } from './utils/logger.js';
import { registerMessageHandlers } from './features/message/message.socket.js';

const port = Number(process.env.PORT) || 3000;

const server = app.listen(port, () => {
  logger.info(`Server đang chạy tại cổng ${port}`);
});

export const wss = setupWs(server);
registerMessageHandlers(wss);

function shutdown() {
  wss.close();
  server.close(() => process.exit(0));
  server.closeAllConnections();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
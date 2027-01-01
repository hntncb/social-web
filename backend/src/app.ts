import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import userRouter from './features/users/user.route.js';
import authRouter from './features/auth/auth.route.js';
import postRouter from './features/posts/post.route.js';
import commentRouter from './features/comment/comment.route.js';
import messageRouter from './features/message/message.route.js';
import friendRouter from './features/friend/friend.route.js';
import sseRouter from './features/notification/sseRouter.js';
import { notFoundHandler } from './middlewares/notFoundHandler.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { pinoHttp } from 'pino-http';
import { logger } from './utils/logger.js';
import swaggerSpec from './config/swagger.js';
import swaggerUi from 'swagger-ui-express';

const app = express();

const vite_port = process.env.VITE_APP_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: vite_port,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req: (req) => ({ id: req.id, method: req.method, url: req.url }),
      res: (res) => ({ statusCode: res.statusCode }),
    },
  }),
);

app.use(express.json());

app.use(
  '/api',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, { swaggerOptions: { persistAuthorization: true } }),
);

app.get('/v1/version', (req, res) => {
  res.json({
    version: process.env.APP_VERSION
  });
});

app.use('/v1/users', userRouter);

app.use('/v1/auth', authRouter);

app.use('/v1/posts', postRouter);

app.use('/v1/comments', commentRouter);

app.use('/v1/chat', messageRouter);

app.use('/v1/friend', friendRouter);

app.use('/sse', sseRouter);

app.use(notFoundHandler);

app.use(errorHandler);

export default app;

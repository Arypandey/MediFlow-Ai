import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { errorHandler } from './middleware/error';
import apiRouter from './routes/v1';

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(cookieParser());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'mediflow-backend', timestamp: new Date().toISOString() });
  });

  app.use('/api/v1', apiRouter);
  app.use(errorHandler);

  return app;
};

export default createApp;

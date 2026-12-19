import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

const bootstrap = async () => {
  await connectDB();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`MediFlow backend running on http://localhost:${env.port}`);
  });
};

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

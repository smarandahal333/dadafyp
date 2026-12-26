import mongoose from 'mongoose';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { MongooseAuthRepository } from './repositories/authRepository.js';

async function bootstrap(): Promise<void> {
  const useMongo = Boolean(env.MONGODB_URI);

  if (useMongo && env.MONGODB_URI) {
    await mongoose.connect(env.MONGODB_URI);
    logger.info('Connected to MongoDB');
  } else {
    logger.warn('MONGODB_URI not set; running with in-memory auth repository');
  }

  const app = createApp(
    useMongo ? { authRepository: new MongooseAuthRepository() } : undefined,
  );

  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'Sajilo API server listening');
  });
}

bootstrap().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});

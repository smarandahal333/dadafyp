import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { InMemoryAuthRepository, type IAuthRepository } from './repositories/authRepository.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { AuthService } from './services/authService.js';

export interface AppDependencies {
  authRepository?: IAuthRepository;
}

export function createApp(deps: AppDependencies = {}): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN.split(',').map((s) => s.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'sajilo-api',
      health: '/api/health',
      auth: '/api/auth',
    });
  });

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'sajilo-api' });
  });

  const authRepository = deps.authRepository ?? new InMemoryAuthRepository();
  const authService = new AuthService(authRepository);
  app.use('/api/auth', createAuthRouter(authService));

  app.use(errorHandler);
  return app;
}

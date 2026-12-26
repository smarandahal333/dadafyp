import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { AuthController } from '../controllers/authController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import type { AuthService } from '../services/authService.js';

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();
  const controller = new AuthController(authService);

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many authentication attempts. Please try again later.',
      },
    },
  });

  router.post('/register', authLimiter, controller.register);
  router.post('/login', authLimiter, controller.login);
  router.post('/refresh', controller.refresh);
  router.post('/logout', controller.logout);
  router.get('/me', requireAuth, controller.me);

  // Role-verification skeleton endpoints for Sprint 3 RBAC testing
  router.get('/provider/check', requireAuth, requireRole('provider', 'admin'), (_req, res) => {
    res.status(200).json({ ok: true, scope: 'provider' });
  });
  router.get('/admin/check', requireAuth, requireRole('admin'), (_req, res) => {
    res.status(200).json({ ok: true, scope: 'admin' });
  });

  return router;
}

import type { CookieOptions, NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import type { AuthService, AuthTokens } from '../services/authService.js';

const nepalPhoneRegex = /^(\+977\s?)?9[78]\d{8}$/;

const registerSchema = z.object({
  phone: z.string().trim().regex(nepalPhoneRegex, 'Use a valid Nepali mobile number (98XXXXXXXX)'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['customer', 'provider']).optional(),
});

const loginSchema = z.object({
  phone: z.string().trim().min(7),
  password: z.string().min(1),
});

function cookieOptions(maxAgeMs: number): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: maxAgeMs,
    path: '/',
  };
}

function setAuthCookies(res: Response, tokens: AuthTokens): void {
  res.cookie('accessToken', tokens.accessToken, cookieOptions(15 * 60 * 1000));
  res.cookie(
    'refreshToken',
    tokens.refreshToken,
    cookieOptions(env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
  );
}

function clearAuthCookies(res: Response): void {
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/' });
}

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = registerSchema.parse(req.body);
      const result = await this.authService.register(body);
      setAuthCookies(res, result.tokens);
      res.status(201).json({ user: result.user });
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = loginSchema.parse(req.body);
      const result = await this.authService.login(body);
      setAuthCookies(res, result.tokens);
      res.status(200).json({ user: result.user });
    } catch (err) {
      next(err);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const rawToken = req.cookies?.refreshToken as string | undefined;
      const result = await this.authService.refresh(rawToken);
      setAuthCookies(res, result.tokens);
      res.status(200).json({ user: result.user });
    } catch (err) {
      next(err);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const rawToken = req.cookies?.refreshToken as string | undefined;
      await this.authService.logout(rawToken);
      clearAuthCookies(res);
      res.status(200).json({ ok: true });
    } catch (err) {
      next(err);
    }
  };

  me = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.authService.getMe(req.auth!.sub);
      res.status(200).json({ user });
    } catch (err) {
      next(err);
    }
  };
}

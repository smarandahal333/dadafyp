import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { IAuthRepository } from '../repositories/authRepository.js';
import type { AccessTokenPayload, SafeUser, UserRecord, UserRole } from '../types/auth.js';
import { AppError } from '../utils/errors.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: SafeUser;
  tokens: AuthTokens;
}

function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    role: user.role,
    phoneVerified: user.phoneVerified,
    createdAt: user.createdAt,
  };
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export class AuthService {
  constructor(private readonly repo: IAuthRepository) {}

  private async issueTokens(user: UserRecord): Promise<AuthTokens> {
    const payload: AccessTokenPayload = {
      sub: user.id,
      role: user.role,
      name: user.name,
    };

    const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.ACCESS_TOKEN_TTL as SignOptions['expiresIn'],
    });

    const refreshToken = jwt.sign({ sub: user.id, jti: crypto.randomUUID() }, env.JWT_REFRESH_SECRET, {
      expiresIn: `${env.REFRESH_TOKEN_TTL_DAYS}d`,
    });

    const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
    await this.repo.saveRefreshToken(user.id, hashToken(refreshToken), expiresAt);

    return { accessToken, refreshToken };
  }

  async register(input: {
    phone: string;
    name: string;
    password: string;
    role?: Exclude<UserRole, 'admin'>;
  }): Promise<AuthResult> {
    const existing = await this.repo.findUserByPhone(input.phone);
    if (existing) {
      throw new AppError(409, 'PHONE_EXISTS', 'An account with this phone number already exists.');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.repo.createUser({
      phone: input.phone,
      name: input.name,
      role: input.role ?? 'customer',
      passwordHash,
      phoneVerified: true, // Dev/prototype default until SMS OTP gateway is wired
    });

    const tokens = await this.issueTokens(user);
    return { user: toSafeUser(user), tokens };
  }

  async login(input: { phone: string; password: string }): Promise<AuthResult> {
    const user = await this.repo.findUserByPhone(input.phone);
    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid phone number or password.');
    }

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid phone number or password.');
    }

    const tokens = await this.issueTokens(user);
    return { user: toSafeUser(user), tokens };
  }

  async refresh(rawRefreshToken: string | undefined): Promise<AuthResult> {
    if (!rawRefreshToken) {
      throw new AppError(401, 'MISSING_REFRESH_TOKEN', 'Refresh token is required.');
    }

    let decoded: { sub: string };
    try {
      decoded = jwt.verify(rawRefreshToken, env.JWT_REFRESH_SECRET) as { sub: string };
    } catch {
      throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token.');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const stored = await this.repo.findRefreshToken(tokenHash);
    if (!stored || stored.revokedAt || stored.expiresAt.getTime() <= Date.now()) {
      throw new AppError(401, 'REVOKED_REFRESH_TOKEN', 'Refresh token has been revoked or expired.');
    }

    await this.repo.revokeRefreshToken(tokenHash);

    const user = await this.repo.findUserById(decoded.sub);
    if (!user) {
      throw new AppError(401, 'USER_NOT_FOUND', 'User no longer exists.');
    }

    const tokens = await this.issueTokens(user);
    return { user: toSafeUser(user), tokens };
  }

  async logout(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) return;
    await this.repo.revokeRefreshToken(hashToken(rawRefreshToken));
  }

  async getMe(userId: string): Promise<SafeUser> {
    const user = await this.repo.findUserById(userId);
    if (!user) {
      throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
    }
    return toSafeUser(user);
  }
}

import crypto from 'node:crypto';
import { RefreshTokenModel } from '../models/RefreshToken.js';
import { UserModel } from '../models/User.js';
import type { RefreshTokenRecord, UserRecord, UserRole } from '../types/auth.js';

export interface CreateUserInput {
  phone: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  phoneVerified: boolean;
}

export interface IAuthRepository {
  findUserByPhone(phone: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(input: CreateUserInput): Promise<UserRecord>;
  saveRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<RefreshTokenRecord>;
  findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revokeRefreshToken(tokenHash: string): Promise<void>;
}

export class MongooseAuthRepository implements IAuthRepository {
  async findUserByPhone(phone: string): Promise<UserRecord | null> {
    const doc = await UserModel.findOne({ phone }).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      phone: doc.phone,
      name: doc.name,
      role: doc.role,
      passwordHash: doc.passwordHash,
      phoneVerified: doc.phoneVerified,
      createdAt: doc.createdAt,
    };
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    const doc = await UserModel.findById(id).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      phone: doc.phone,
      name: doc.name,
      role: doc.role,
      passwordHash: doc.passwordHash,
      phoneVerified: doc.phoneVerified,
      createdAt: doc.createdAt,
    };
  }

  async createUser(input: CreateUserInput): Promise<UserRecord> {
    const doc = await UserModel.create(input);
    return {
      id: String(doc._id),
      phone: doc.phone,
      name: doc.name,
      role: doc.role,
      passwordHash: doc.passwordHash,
      phoneVerified: doc.phoneVerified,
      createdAt: doc.createdAt,
    };
  }

  async saveRefreshToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<RefreshTokenRecord> {
    const doc = await RefreshTokenModel.create({ userId, tokenHash, expiresAt });
    return {
      id: String(doc._id),
      userId: String(doc.userId),
      tokenHash: doc.tokenHash,
      expiresAt: doc.expiresAt,
      revokedAt: doc.revokedAt,
    };
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const doc = await RefreshTokenModel.findOne({ tokenHash }).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      userId: String(doc.userId),
      tokenHash: doc.tokenHash,
      expiresAt: doc.expiresAt,
      revokedAt: doc.revokedAt,
    };
  }

  async revokeRefreshToken(tokenHash: string): Promise<void> {
    await RefreshTokenModel.updateOne({ tokenHash }, { $set: { revokedAt: new Date() } });
  }
}

export class InMemoryAuthRepository implements IAuthRepository {
  private users = new Map<string, UserRecord>();
  private tokens = new Map<string, RefreshTokenRecord>();

  async findUserByPhone(phone: string): Promise<UserRecord | null> {
    for (const user of this.users.values()) {
      if (user.phone === phone) return user;
    }
    return null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    return this.users.get(id) ?? null;
  }

  async createUser(input: CreateUserInput): Promise<UserRecord> {
    const user: UserRecord = {
      id: crypto.randomUUID(),
      ...input,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async saveRefreshToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<RefreshTokenRecord> {
    const record: RefreshTokenRecord = {
      id: crypto.randomUUID(),
      userId,
      tokenHash,
      expiresAt,
      revokedAt: null,
    };
    this.tokens.set(tokenHash, record);
    return record;
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return this.tokens.get(tokenHash) ?? null;
  }

  async revokeRefreshToken(tokenHash: string): Promise<void> {
    const existing = this.tokens.get(tokenHash);
    if (existing) {
      existing.revokedAt = new Date();
    }
  }
}

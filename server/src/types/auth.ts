export type UserRole = 'customer' | 'provider' | 'admin';

export interface UserRecord {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  phoneVerified: boolean;
  createdAt: Date;
}

export interface SafeUser {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  phoneVerified: boolean;
  createdAt: Date;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  name: string;
}

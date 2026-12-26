export type UserRole = 'customer' | 'provider' | 'admin';

export interface AuthUser {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  phoneVerified: boolean;
  createdAt: string;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api';

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error?.message ?? `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const authClient = {
  register(payload: { phone: string; name: string; password: string; role: 'customer' | 'provider' }) {
    return requestJson<{ user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  login(payload: { phone: string; password: string }) {
    return requestJson<{ user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  logout() {
    return requestJson<{ ok: boolean }>('/auth/logout', { method: 'POST' });
  },
  me() {
    return requestJson<{ user: AuthUser }>('/auth/me');
  },
};

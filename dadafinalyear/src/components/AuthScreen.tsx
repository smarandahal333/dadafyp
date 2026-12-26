import { useState, type FormEvent } from 'react';
import { authClient, type AuthUser } from '../api/authClient';
import { SajiloLogo } from './SajiloLogo';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
  onOpenSpike: () => void;
}

export function AuthScreen({ onAuthenticated, onOpenSpike }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await authClient.login({ phone, password })
          : await authClient.register({ phone, name, password, role });
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <SajiloLogo />
          <span className="badge-pill">DOORSTEP CARE, VERIFIED</span>
        </div>

        <h1 className="auth-title">
          {role === 'provider'
            ? 'Verified mechanic workspace.'
            : 'Good care starts with trust.'}
        </h1>
        <p className="auth-subtitle">
          {mode === 'login'
            ? `Sign in as ${role === 'provider' ? 'a service provider' : 'a vehicle owner'} in Kathmandu Valley.`
            : `Create your ${role} account with Nepali phone verification.`}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <label className="field">
              <span>FULL NAME</span>
              <input
                type="text"
                placeholder={role === 'provider' ? 'Suman Shrestha' : 'Aayush Karki'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </label>
          )}

          <label className="field">
            <span>PHONE NUMBER</span>
            <input
              type="tel"
              placeholder="+977 98XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>PASSWORD</span>
            <input
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'register' ? 8 : 1}
            />
          </label>

          {error && (
            <p className="err-banner" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? 'Please wait…'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        <div className="auth-links">
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError(null);
            }}
          >
            {mode === 'login'
              ? 'New to Sajilo? Create an account'
              : 'Already have an account? Sign in'}
          </button>

          <button
            type="button"
            className="link-btn link-accent"
            onClick={() => {
              setRole(role === 'customer' ? 'provider' : 'customer');
              setError(null);
            }}
          >
            {role === 'customer'
              ? 'Are you a mechanic? Sign in as provider →'
              : 'Looking to book a service? Sign in as customer →'}
          </button>

          <button type="button" className="link-btn link-muted" onClick={onOpenSpike}>
            Open Sprint 1 GPS &amp; Camera Hardware Spike
          </button>
        </div>
      </div>
    </div>
  );
}

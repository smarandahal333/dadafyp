import type { AuthUser } from '../api/authClient';
import { SajiloLogo } from './SajiloLogo';

interface RoleShellProps {
  user: AuthUser;
  onLogout: () => void;
  onOpenSpike: () => void;
}

export function RoleShell({ user, onLogout, onOpenSpike }: RoleShellProps) {
  return (
    <div className="shell-page">
      <header className="shell-topbar">
        <SajiloLogo size={32} />
        <div className="shell-user">
          <span className="role-chip">{user.role.toUpperCase()}</span>
          <span className="user-name">{user.name}</span>
          <button type="button" className="btn-outline" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="shell-main">
        <section className="hero-card">
          <span className="badge-pill-dark">SPRINT 3 AUTHENTICATED SHELL</span>
          <h1>Welcome, {user.name}</h1>
          <p>
            Signed in as <strong>{user.role}</strong> ({user.phone}). Your session is
            backed by short-lived JWT access tokens and rotating httpOnly refresh cookies.
          </p>
        </section>

        <section className="card-grid">
          <div className="info-card">
            <h2>Next Up: Sprint 4</h2>
            <p>
              Vehicle registration, service &amp; parts catalogue, and the thin end-to-end
              booking slice.
            </p>
          </div>
          <div className="info-card">
            <h2>Hardware Feasibility Spike</h2>
            <p>
              Test browser Geolocation accuracy and live MediaDevices camera capture from
              Sprint 1.
            </p>
            <button type="button" className="btn-secondary" onClick={onOpenSpike}>
              Open GPS &amp; Camera Spike
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

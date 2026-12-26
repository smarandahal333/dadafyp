import { useEffect, useState } from 'react';
import { authClient, type AuthUser } from './api/authClient';
import CameraTest from './CameraTest';
import LocationTest from './LocationTest';
import { AuthScreen } from './components/AuthScreen';
import { RoleShell } from './components/RoleShell';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [showSpike, setShowSpike] = useState(false);
  const [spikeTab, setSpikeTab] = useState<'loc' | 'cam'>('loc');

  useEffect(() => {
    authClient
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  async function handleLogout() {
    await authClient.logout().catch(() => undefined);
    setUser(null);
  }

  if (showSpike) {
    return (
      <main className="spike-container">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <h1>VDVS Sprint 1 spike</h1>
          <button type="button" className="btn-outline" onClick={() => setShowSpike(false)}>
            ← Back to Sajilo
          </button>
        </div>
        <p>
          Secure context: <b>{String(window.isSecureContext)}</b> (must be true). Browser:{' '}
          {navigator.userAgent}
        </p>
        <nav role="tablist">
          <button
            role="tab"
            aria-selected={spikeTab === 'loc'}
            onClick={() => setSpikeTab('loc')}
          >
            Location
          </button>
          <button
            role="tab"
            aria-selected={spikeTab === 'cam'}
            onClick={() => setSpikeTab('cam')}
          >
            Camera
          </button>
        </nav>
        {spikeTab === 'loc' ? <LocationTest /> : <CameraTest />}
      </main>
    );
  }

  if (checkingSession) {
    return (
      <div className="auth-page">
        <p style={{ color: '#475569' }}>Loading Sajilo…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={(u) => setUser(u)}
        onOpenSpike={() => setShowSpike(true)}
      />
    );
  }

  return (
    <RoleShell
      user={user}
      onLogout={handleLogout}
      onOpenSpike={() => setShowSpike(true)}
    />
  );
}

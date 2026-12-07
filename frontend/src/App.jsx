import { useEffect, useState } from 'react';
import Auth from './components/Auth';
import { authApi } from './services/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('kaventra_token');
    if (!token) {
      setBooting(false);
      return;
    }

    // Create a timeout to stop waiting after 10 seconds (Render cold-start protection)
    const timeoutId = setTimeout(() => {
      console.warn('Auth check timed out. Clearing token.');
      localStorage.removeItem('kaventra_token');
      setBooting(false);
    }, 10000);

    authApi
      .me(token)
      .then((d) => {
        setUser(d.user);
        clearTimeout(timeoutId);
      })
      .catch(() => {
        localStorage.removeItem('kaventra_token');
        clearTimeout(timeoutId);
      })
      .finally(() => {
        // Only stop booting if the timeout hasn't already fired
        if (booting) setBooting(false); 
      });
  }, []);

  const logout = () => {
    localStorage.removeItem('kaventra_token');
    setUser(null);
  };

  if (booting) return <div className="center">Loading…</div>;

  return (
    <div className="app">
      <header>
        <h1>KAVENTRA Embroidery Market</h1>
        {user && (
          <div className="userbar">
            <span>
              {user.name} · <b>{user.role}</b>
              {user.sellerStatus === 'pending' && ' · seller pending approval'}
            </span>
            <button onClick={logout}>Log out</button>
          </div>
        )}
      </header>

      <main>
        {user ? (
          <section className="welcome">
            <h2>Welcome, {user.name} 👋</h2>
            <p>Phase 1 complete: authentication works. Next up — seller dashboard & product uploads.</p>
            <ul>
              <li>📦 Roles: customer / seller / admin</li>
              <li>🔐 JWT session · 7-day expiry</li>
              <li>💾 MongoDB user store</li>
              <li>💰 Seller balance field ready for 85% earnings</li>
            </ul>
          </section>
        ) : (
          <Auth onAuth={setUser} />
        )}
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import Auth from './components/Auth';
import SellerDashboard from './components/SellerDashboard';
import AdminDashboard from './components/AdminDashboard'; // <-- Added this import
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
        {!user ? (
          <Auth onAuth={setUser} />
        ) : user.role === 'admin' ? (
          // Show Admin Dashboard
          <AdminDashboard token={localStorage.getItem('kaventra_token')} />
        ) : user.role === 'seller' ? (
          // Show Seller Dashboard
          <SellerDashboard user={user} token={localStorage.getItem('kaventra_token')} />
        ) : (
          // Show Welcome screen for regular customers
          <section className="welcome">
            <h2>Welcome, {user.name} 👋</h2>
            <p>You are logged in as a customer. Marketplace browsing is coming in Phase 3!</p>
            <ul>
              <li>📦 Roles: customer / seller / admin</li>
              <li>🔐 JWT session · 7-day expiry</li>
              <li>💾 MongoDB user store</li>
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import Auth from './components/Auth';
import SellerDashboard from './components/SellerDashboard';
import AdminDashboard from './components/AdminDashboard';
import BuyerDashboard from './components/BuyerDashboard'; // <-- Added Import
import Marketplace from './components/Marketplace';
import { authApi } from './services/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [currentView, setCurrentView] = useState('marketplace');

  useEffect(() => {
    const token = localStorage.getItem('kaventra_token');
    if (!token) {
      setBooting(false);
      return;
    }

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
        if (booting) setBooting(false); 
      });
  }, []);

  const logout = () => {
    localStorage.removeItem('kaventra_token');
    setUser(null);
    setCurrentView('marketplace');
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

      {user && (
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', borderBottom: '1px solid #334155', paddingBottom: '1rem' }}>
          <button 
            onClick={() => setCurrentView('marketplace')}
            style={{ background: currentView === 'marketplace' ? 'var(--primary)' : 'transparent', border: 'none' }}
          >
            🛒 Marketplace
          </button>

          {/* Added My Downloads Tab */}
          <button 
            onClick={() => setCurrentView('downloads')}
            style={{ background: currentView === 'downloads' ? 'var(--primary)' : 'transparent', border: 'none' }}
          >
            ⬇️ My Downloads
          </button>
          
          {(user.role === 'seller' || user.role === 'admin') && (
            <button 
              onClick={() => setCurrentView('dashboard')}
              style={{ background: currentView === 'dashboard' ? 'var(--primary)' : 'transparent', border: 'none' }}
            >
              📊 {user.role === 'admin' ? 'Admin Dashboard' : 'Seller Dashboard'}
            </button>
          )}
        </div>
      )}

      <main>
        {!user ? (
          <div>
            <div style={{ marginBottom: '3rem' }}>
              <Auth onAuth={(u) => { setUser(u); setCurrentView('marketplace'); }} />
            </div>
            <hr style={{ borderColor: '#334155', margin: '2rem 0' }} />
            <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Or browse our latest designs</h2>
            <Marketplace user={user} />
          </div>
        ) : currentView === 'marketplace' ? (
          <Marketplace user={user} />
        ) : currentView === 'downloads' ? (
          <BuyerDashboard token={localStorage.getItem('kaventra_token')} />
        ) : currentView === 'dashboard' && user.role === 'admin' ? (
          <AdminDashboard token={localStorage.getItem('kaventra_token')} />
        ) : currentView === 'dashboard' && user.role === 'seller' ? (
          <SellerDashboard user={user} token={localStorage.getItem('kaventra_token')} />
        ) : (
          <Marketplace user={user} />
        )}
      </main>
    </div>
  );
}

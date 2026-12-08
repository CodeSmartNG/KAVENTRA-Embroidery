import { useState, useEffect } from 'react';

export default function AdminDashboard({ token }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const statsRes = await fetch(`${import.meta.env.VITE_API_URL}/admin/stats`, { headers });
      const statsData = await statsRes.json();
      setStats(statsData);

      const usersRes = await fetch(`${import.meta.env.VITE_API_URL}/admin/users`, { headers });
      const usersData = await usersRes.json();
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleStatusChange = async (userId, newStatus) => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchData();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handlePay = async (userId, storeName) => {
    if (!window.confirm(`Are you sure you have transferred the funds to ${storeName}? This will reset their pending payout to 0.`)) return;
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users/${userId}/pay`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      
      alert(data.message);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="center">Loading Admin Data…</div>;

  return (
    <div style={{ marginTop: '2rem' }}>
      <h2>Admin Dashboard</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: 0, color: '#6366f1' }}>{stats?.totalUsers}</h3>
          <p className="muted" style={{ margin: '0.5rem 0 0 0' }}>Total Users</p>
        </div>
        <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: 0, color: '#f87171' }}>{stats?.pendingSellers}</h3>
          <p className="muted" style={{ margin: '0.5rem 0 0 0' }}>Pending Sellers</p>
        </div>
        <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: 0, color: '#34d399' }}>{stats?.totalProducts}</h3>
          <p className="muted" style={{ margin: '0.5rem 0 0 0' }}>Total Designs</p>
        </div>
      </div>

      <h3>Manage Sellers</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {users.filter(u => u.role === 'seller').map(user => (
          <div key={user._id} style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h4 style={{ margin: 0 }}>{user.name} <span className="muted">({user.storeName})</span></h4>
              <p className="muted" style={{ margin: '0.2rem 0', fontSize: '0.8rem' }}>{user.email}</p>
              
              {/* Updated Balance Info Box */}
              <div style={{ margin: '0.5rem 0', fontSize: '0.85rem', background: '#0f172a', padding: '0.5rem', borderRadius: '4px' }}>
                <p style={{ margin: 0, color: '#22c55e' }}>Available Balance: ₦{(user.earningsBalance || 0).toLocaleString()}</p>
                <p style={{ margin: 0, color: '#f59e0b', fontWeight: 'bold' }}>Withdrawal Requested: ₦{(user.pendingPayout || 0).toLocaleString()}</p>
                
                {/* Show Bank Details if they requested a payout */}
                {user.pendingPayout > 0 && user.bankDetails?.accountNumber && (
                  <p style={{ margin: '0.5rem 0 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>
                    Send to: <b>{user.bankDetails.bankName}</b> - {user.bankDetails.accountNumber} ({user.bankDetails.accountName})
                  </p>
                )}
              </div>
              
              <span style={{ 
                fontSize: '0.7rem', 
                padding: '0.2rem 0.5rem', 
                borderRadius: '4px',
                background: user.sellerStatus === 'approved' ? '#166534' : user.sellerStatus === 'rejected' ? '#991b1b' : '#854d0e'
              }}>
                {user.sellerStatus.toUpperCase()}
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {user.sellerStatus !== 'approved' && (
                <button 
                  onClick={() => handleStatusChange(user._id, 'approved')}
                  style={{ background: '#22c55e', fontSize: '0.8rem' }}
                >
                  Approve
                </button>
              )}
              {user.sellerStatus !== 'rejected' && (
                <button 
                  onClick={() => handleStatusChange(user._id, 'rejected')}
                  style={{ background: '#ef4444', fontSize: '0.8rem' }}
                >
                  Reject
                </button>
              )}
              
              {/* Show Pay button only if there is a Pending Payout */}
              {user.pendingPayout > 0 && (
                <button 
                  onClick={() => handlePay(user._id, user.storeName)}
                  style={{ background: '#6366f1', fontSize: '0.8rem' }}
                >
                  Mark ₦{user.pendingPayout.toLocaleString()} as Paid
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

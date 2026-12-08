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
      fetchData(); // Refresh list
    } catch (err) {
      alert('Failed to update status');
    }
  };

  if (loading) return <div className="center">Loading Admin Data…</div>;

  return (
    <div style={{ marginTop: '2rem' }}>
      <h2>Admin Dashboard</h2>
      
      {/* Stats Row */}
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
              <span style={{ 
                fontSize: '0.7rem', 
                padding: '0.2rem 0.5rem', 
                borderRadius: '4px',
                background: user.sellerStatus === 'approved' ? '#166534' : user.sellerStatus === 'rejected' ? '#991b1b' : '#854d0e'
              }}>
                {user.sellerStatus.toUpperCase()}
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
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
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

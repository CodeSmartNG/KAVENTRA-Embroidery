import { useState, useEffect } from 'react';

export default function BuyerDashboard({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/payments/my-orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [token]);

  const handleDownload = async (orderId) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/payments/download/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message);
      
      // Open the secure Cloudinary file link
      window.open(data.downloadUrl, '_blank');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p>Loading your purchases...</p>;

  return (
    <div style={{ marginTop: '2rem' }}>
      <h2>My Downloads</h2>
      <p className="muted">Access the embroidery files you have purchased.</p>

      {orders.length === 0 ? (
        <p className="muted" style={{ marginTop: '2rem' }}>You haven't purchased any designs yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem' }}>
          {orders.map((order) => (
            <div key={order._id} style={{ 
              background: '#1e293b', padding: '1rem', borderRadius: '8px', 
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <img 
                  src={order.product?.previewImage} 
                  alt={order.product?.title} 
                  style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }} 
                />
                <div>
                  <h4 style={{ margin: 0 }}>{order.product?.title}</h4>
                  <p className="muted" style={{ margin: '0.2rem 0', fontSize: '0.85rem' }}>
                    Bought for ₦{order.amount.toLocaleString()}
                  </p>
                </div>
              </div>
              
              <button 
                onClick={() => handleDownload(order._id)}
                style={{ background: '#22c55e', padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}
              >
                ⬇️ Download File
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

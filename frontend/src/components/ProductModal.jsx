import { useState } from 'react';

export default function ProductModal({ product, onClose, user }) {
  const [loading, setLoading] = useState(false);

  if (!product) return null;

  const handleBuy = async () => {
    if (!user) {
      alert("Please log in or register to buy this design.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/payments/initialize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('kaventra_token')}`,
        },
        body: JSON.stringify({ productId: product._id }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Checkout failed');

      // Redirect to Paystack Checkout page
      window.location.href = data.authorization_url;
    } catch (err) {
      alert(err.message);
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 1000, padding: '1rem'
    }}>
      <div style={{
        background: '#1e293b', borderRadius: '12px', width: '100%', maxWidth: '600px',
        maxHeight: '90vh', overflowY: 'auto', position: 'relative'
      }}>
        {/* Close Button */}
        <button 
          onClick={onClose}
          style={{
            position: 'absolute', top: '1rem', right: '1rem', background: '#0f172a',
            borderRadius: '50%', width: '30px', height: '30px', display: 'flex',
            justifyContent: 'center', alignItems: 'center', padding: 0, zIndex: 10
          }}
        >
          ✕
        </button>

        <img 
          src={product.previewImage} 
          alt={product.title} 
          style={{ width: '100%', height: '300px', objectFit: 'cover', borderTopLeftRadius: '12px', borderTopRightRadius: '12px' }} 
        />

        <div style={{ padding: '2rem' }}>
          <h2 style={{ margin: '0 0 0.5rem 0' }}>{product.title}</h2>
          <p className="muted" style={{ margin: '0 0 1.5rem 0' }}>
            Sold by: <b>{product.seller?.storeName || product.seller?.name || 'KAVENTRA Seller'}</b>
          </p>
          
          <p style={{ lineHeight: '1.6', color: '#cbd5e1' }}>{product.description}</p>

          <h4 style={{ marginBottom: '0.5rem' }}>Supported Formats:</h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {product.formats.map((f) => (
              <span key={f} style={{ background: '#334155', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                {f}
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '1.5rem' }}>
            <h2 style={{ margin: 0, color: '#6366f1' }}>₦{product.price.toLocaleString()}</h2>
            <button 
              onClick={handleBuy}
              disabled={loading}
              style={{ 
                padding: '1rem 2rem', 
                fontSize: '1.1rem', 
                background: loading ? '#475569' : '#22c55e',
                cursor: loading ? 'wait' : 'pointer'
              }}
            >
              {loading ? 'Processing...' : 'Buy Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

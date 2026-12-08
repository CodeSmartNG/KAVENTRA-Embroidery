import { useState, useEffect } from 'react';
import { authApi } from '../services/api';

export default function SellerDashboard({ user, token }) {
  const [products, setProducts] = useState([]);
  const [earnings, setEarnings] = useState(0);
  const [pendingPayout, setPendingPayout] = useState(0); // <-- Added
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '', description: '', price: '', category: 'Floral',
  });
  const [previewImage, setPreviewImage] = useState(null);
  const [embroideryFile, setEmbroideryFile] = useState(null);
  const [selectedFormats, setSelectedFormats] = useState([]);
  const [message, setMessage] = useState('');

  // Withdrawal State
  const [showWithdrawModal, setShowWithdrawModal] = useState(false); // <-- Added
  const [bankForm, setBankForm] = useState({ bankName: '', accountNumber: '', accountName: '' }); // <-- Added

  const formatsList = ['DST', 'PES', 'JEF', 'EXP', 'VP3', 'XXX', 'HUS', 'SEW'];

  useEffect(() => {
    // Fetch products
    fetch(`${import.meta.env.VITE_API_URL}/products/my-products`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    // Fetch earnings and pending payout
    fetch(`${import.meta.env.VITE_API_URL}/products/seller-stats`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.earningsBalance !== undefined) setEarnings(data.earningsBalance);
        if (data.pendingPayout !== undefined) setPendingPayout(data.pendingPayout);
      })
      .catch((err) => console.error(err));
  }, [token]);

  const handleFormatToggle = (fmt) => {
    if (selectedFormats.includes(fmt)) {
      setSelectedFormats(selectedFormats.filter((f) => f !== fmt));
    } else {
      setSelectedFormats([...selectedFormats, fmt]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Uploading...');
    
    if (!previewImage || !embroideryFile || selectedFormats.length === 0) {
      return setMessage('Please provide an image, file, and select at least one format.');
    }

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('category', formData.category);
    data.append('formats', JSON.stringify(selectedFormats));
    data.append('previewImage', previewImage);
    data.append('embroideryFile', embroideryFile);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/products/create`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Upload failed');

      setMessage('Product uploaded successfully!');
      setProducts([result, ...products]);
      
      // Reset form
      setFormData({ title: '', description: '', price: '', category: 'Floral' });
      setPreviewImage(null);
      setEmbroideryFile(null);
      setSelectedFormats([]);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    }
  };

  const handleWithdrawRequest = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/sellers/request-withdrawal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(bankForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      
      alert(data.message);
      setShowWithdrawModal(false);
      setPendingPayout(data.pendingPayout);
      setEarnings(0); 
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="dashboard" style={{ marginTop: '2rem' }}>
      <h2>Seller Dashboard</h2>
      <p className="muted">Upload new embroidery designs and manage your catalogue.</p>

      {/* Earnings & Withdrawal Card */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '12px', flex: 1, minWidth: '200px', border: '1px solid #334155' }}>
          <p className="muted" style={{ margin: '0 0 0.5rem 0' }}>Available Balance</p>
          <h2 style={{ margin: 0, color: '#22c55e' }}>₦{earnings.toLocaleString()}</h2>
          
          {pendingPayout > 0 && (
            <p className="muted" style={{ margin: '0.5rem 0', fontSize: '0.8rem', color: '#f59e0b' }}>
              Pending Payout: ₦{pendingPayout.toLocaleString()}
            </p>
          )}

          <button 
            onClick={() => setShowWithdrawModal(true)}
            disabled={earnings <= 0}
            style={{ marginTop: '1rem', width: '100%', background: earnings > 0 ? '#6366f1' : '#475569' }}
          >
            Request Withdrawal
          </button>
        </div>
      </div>

      {message && <div style={{ padding: '1rem', background: '#334155', borderRadius: '8px', marginBottom: '1rem' }}>{message}</div>}

      <div className="auth-card" style={{ maxWidth: '100%', marginBottom: '2rem' }}>
        <h3>Upload New Design</h3>
        <form onSubmit={handleSubmit}>
          <input 
            placeholder="Design Title (e.g., Floral Rose)" 
            value={formData.title} 
            onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
            required 
          />
          <textarea 
            placeholder="Description" 
            value={formData.description} 
            onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
            required 
            rows="3"
            style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: '#e2e8f0' }}
          />
          <input 
            type="number" 
            placeholder="Price (₦)" 
            value={formData.price} 
            onChange={(e) => setFormData({ ...formData, price: e.target.value })} 
            required 
          />
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Preview Image (Public)</label>
              <input type="file" accept="image/*" onChange={(e) => setPreviewImage(e.target.files[0])} required style={{ padding: '0.5rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Embroidery File (Private)</label>
              <input type="file" onChange={(e) => setEmbroideryFile(e.target.files[0])} required style={{ padding: '0.5rem' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.9rem', color: '#e2e8f0', display: 'block', marginBottom: '0.5rem' }}>Machine Formats Included:</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {formatsList.map((fmt) => (
                <button
                  type="button"
                  key={fmt}
                  onClick={() => handleFormatToggle(fmt)}
                  style={{
                    padding: '0.4rem 0.8rem',
                    background: selectedFormats.includes(fmt) ? 'var(--primary)' : '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '20px',
                    fontSize: '0.8rem'
                  }}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" style={{ marginTop: '1rem' }}>Upload Design</button>
        </form>
      </div>

      <h3>My Designs</h3>
      {loading ? <p>Loading...</p> : products.length === 0 ? <p className="muted">No designs uploaded yet.</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {products.map((p) => (
            <div key={p._id} style={{ background: '#1e293b', borderRadius: '8px', overflow: 'hidden' }}>
              <img src={p.previewImage} alt={p.title} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
              <div style={{ padding: '1rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0' }}>{p.title}</h4>
                <p style={{ margin: 0, color: '#6366f1', fontWeight: 'bold' }}>₦{p.price.toLocaleString()}</p>
                <div style={{ display: 'flex', gap: '0.2rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  {p.formats.map((f) => (
                    <span key={f} style={{ fontSize: '0.7rem', background: '#334155', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>{f}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Withdrawal Modal */}
      {showWithdrawModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: '#1e293b', padding: '2rem', borderRadius: '12px', width: '100%', maxWidth: '400px' }}>
            <h3>Withdraw ₦{earnings.toLocaleString()}</h3>
            <p className="muted" style={{ fontSize: '0.9rem' }}>Enter your Nigerian bank details to receive payment.</p>
            <form onSubmit={handleWithdrawRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input placeholder="Bank Name (e.g. GTBank)" required onChange={(e) => setBankForm({...bankForm, bankName: e.target.value})} />
              <input placeholder="Account Number" required onChange={(e) => setBankForm({...bankForm, accountNumber: e.target.value})} />
              <input placeholder="Account Name" required onChange={(e) => setBankForm({...bankForm, accountName: e.target.value})} />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowWithdrawModal(false)} style={{ background: '#475569', flex: 1 }}>Cancel</button>
                <button type="submit" style={{ background: '#22c55e', flex: 1 }}>Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

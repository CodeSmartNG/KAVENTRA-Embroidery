import { useState, useEffect } from 'react';
import ProductModal from './ProductModal'; // <-- Added import

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null); // <-- Added state for modal

  const categories = ['All', 'Floral', 'Names', 'Logos', 'Monograms', 'Animals'];

  useEffect(() => {
    setLoading(true);
    // Fetch from the public endpoint we created
    fetch(`${import.meta.env.VITE_API_URL}/products?category=${category}&search=${search}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <h2>Browse Designs</h2>
        
        {/* Search Bar */}
        <input 
          type="text" 
          placeholder="Search designs..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: '300px' }}
        />
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            style={{
              padding: '0.5rem 1rem',
              background: category === cat ? 'var(--primary)' : '#1e293b',
              color: 'white',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <p>Loading designs...</p>
      ) : products.length === 0 ? (
        <p className="muted">No designs found.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {products.map((product) => (
            <div key={product._id} style={{ background: '#1e293b', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <img 
                src={product.previewImage} 
                alt={product.title} 
                style={{ width: '100%', height: '200px', objectFit: 'cover' }} 
              />
              <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>{product.title}</h4>
                <p className="muted" style={{ margin: '0 0 1rem 0', fontSize: '0.85rem' }}>
                  By {product.seller?.storeName || product.seller?.name || 'Unknown Seller'}
                </p>
                
                <div style={{ display: 'flex', gap: '0.2rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  {product.formats.map((f) => (
                    <span key={f} style={{ fontSize: '0.7rem', background: '#334155', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{f}</span>
                  ))}
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#6366f1' }}>
                    ₦{product.price.toLocaleString()}
                  </span>
                  {/* Add onClick to open the modal */}
                  <button 
                    onClick={() => setSelectedProduct(product)}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                  >
                    View Design
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          onBuy={(product) => {
            alert(`Checkout for "${product.title}" will be built in Phase 4!`);
          }}
        />
      )}
    </div>
  );
}

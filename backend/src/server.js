import 'dotenv/config'; // 👈 Runs dotenv IMMEDIATELY
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import adminRoutes from './routes/admin.routes.js';
import paymentRoutes from './routes/payment.routes.js'; // <-- Added
import sellerRoutes from './routes/seller.routes.js'; // Add this


const app = express();

// Changed to simple cors() to bypass Vercel URL mismatches
 app.use(cors({ origin: 'https://kaventra-embroidery-theta.vercel.app' }));
app.use(morgan('dev'));

// ⚠️ CRITICAL: Use raw body parsing ONLY for the Paystack webhook route
// This must be placed BEFORE express.json()
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// Normal JSON parsing for all other routes
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', app: 'KAVENTRA Embroidery Market' })
);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes); 
app.use('/api/sellers', sellerRoutes); 

// 404
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () =>
    console.log(`🚀 KAVENTRA API running on http://localhost:${PORT}`)
  );
});

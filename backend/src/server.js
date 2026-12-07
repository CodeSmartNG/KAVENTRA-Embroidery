vnnnftvleimport 'dotenv/config'; // 👈 Runs dotenv IMMEDIATELY
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';

import productRoutes from './routes/product.routes.js';



const app = express();

// 👈 Changed to simple cors() to guarantee Vercel can connect
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true })); 
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));


// Health check
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', app: 'KAVENTRA Embroidery Market' })
);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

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

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { initDatabase } from './db.js';
import { isSupabaseConfigured } from './supabase.js';
import { createRateLimiter, securityHeaders } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import siteAuthRoutes from './routes/siteAuth.js';
import publicRoutes from './routes/public.js';
import ordersRoutes from './routes/orders.js';
import kitchenRoutes from './routes/kitchen.js';
import adminRoutes from './routes/admin.js';
import contractsRoutes from './routes/contracts.js';
import bookingsRoutes from './routes/bookings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (!isSupabaseConfigured()) {
  initDatabase();
}

const app = express();

app.use(securityHeaders);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

const authLimiter = createRateLimiter({ windowMs: 60_000, max: 30 });
const orderLimiter = createRateLimiter({ windowMs: 60_000, max: 40 });

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/site-auth', authLimiter, siteAuthRoutes);
app.use('/api', publicRoutes);
app.use('/api/orders', orderLimiter, ordersRoutes);
app.use('/api/kitchen', kitchenRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contracts', contractsRoutes);
app.use('/api/bookings', orderLimiter, bookingsRoutes);

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Serve built React frontend in production / Vercel Express fallback
const clientDistDir = path.resolve(__dirname, '../../client/dist');
if (process.env.VERCEL && fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;

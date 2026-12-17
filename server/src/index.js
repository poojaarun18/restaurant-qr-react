import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { initDatabase } from './db.js';
import { dataStore } from './dataStore.js';
import { createRateLimiter, securityHeaders } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import ordersRoutes from './routes/orders.js';
import kitchenRoutes from './routes/kitchen.js';
import adminRoutes from './routes/admin.js';
import contractsRoutes from './routes/contracts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

initDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 5050;

app.use(securityHeaders);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

const authLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });
const orderLimiter = createRateLimiter({ windowMs: 60_000, max: 30 });

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api', publicRoutes);
app.use('/api/orders', orderLimiter, ordersRoutes);
app.use('/api/kitchen', kitchenRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contracts', contractsRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://localhost:${PORT} (database: ${dataStore.getBackendName()})`);
});

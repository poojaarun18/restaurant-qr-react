import { Router } from 'express';
import { dataStore } from '../dataStore.js';
import { requireRole } from '../middleware/auth.js';
import { subscribeKitchenStream } from '../sse.js';

const router = Router();

router.use(requireRole(['kitchen', 'admin']));

router.get('/orders', async (_req, res, next) => {
  try {
    const orders = await dataStore.listKitchenOrders();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get('/stream', async (req, res, next) => {
  try {
    const initialOrders = await dataStore.listKitchenOrders();

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const unsubscribe = subscribeKitchenStream(res, initialOrders);
    req.on('close', unsubscribe);
  } catch (err) {
    next(err);
  }
});

export default router;

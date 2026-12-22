import { Router } from 'express';
import { dataStore } from '../dataStore.js';
import { requireRole, requireTableSession } from '../middleware/auth.js';
import { broadcastKitchenEvent, broadcastOrderUpdate, subscribeOrderStream } from '../sse.js';
import { sendKitchenOrderEmail } from '../utils/kitchenMailer.js';

const router = Router();
const VALID_STATUSES = ['New', 'Preparing', 'Ready', 'Served'];

// List orders for the verified table session (customer "Orders" tab)
router.get('/', requireTableSession, async (req, res, next) => {
  try {
    const tableNumber = Number(req.query.table);
    if (!Number.isInteger(tableNumber) || tableNumber <= 0) {
      return res.status(400).json({ error: 'Query parameter "table" must be a positive integer.' });
    }
    if (req.tableSession.table_number !== tableNumber) {
      return res.status(403).json({ error: 'Table session does not match requested table.' });
    }

    const orders = await dataStore.listOrdersByTable(tableNumber);
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

// Customer places a new order. Total is ALWAYS computed server-side from DB prices.
router.post('/', requireTableSession, async (req, res, next) => {
  try {
    const { table_number: rawTableNumber, items } = req.body ?? {};
    const tableNumber = Number(rawTableNumber);

    if (!Number.isInteger(tableNumber) || tableNumber <= 0) {
      return res.status(400).json({ error: 'A valid positive integer table_number is required.' });
    }
    if (req.tableSession.table_number !== tableNumber) {
      return res.status(403).json({ error: 'Table session does not match order table number.' });
    }

    const tableExists = await dataStore.getTableByNumber(tableNumber);
    if (!tableExists) {
      return res.status(400).json({ error: `Table ${tableNumber} does not exist.` });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item.' });
    }

    const normalizedItems = [];
    const emailItems = [];
    let serverTotal = 0;

    for (const rawItem of items) {
      const menuItemId = Number(rawItem?.menu_item_id);
      const quantity = Number(rawItem?.quantity);
      const note = typeof rawItem?.note === 'string' ? rawItem.note.trim().slice(0, 200) : '';

      if (!Number.isInteger(menuItemId) || menuItemId <= 0) {
        return res.status(400).json({ error: 'Each order item must have a valid menu_item_id.' });
      }
      if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 50) {
        return res.status(400).json({ error: 'Item quantity must be an integer between 1 and 50.' });
      }

      const menuItem = await dataStore.getMenuItemById(menuItemId);
      if (!menuItem) {
        return res.status(400).json({ error: `Menu item #${menuItemId} does not exist.` });
      }
      if (!menuItem.is_available) {
        return res.status(400).json({
          error: `"${menuItem.name}" is currently unavailable and cannot be ordered.`,
        });
      }

      serverTotal += menuItem.price * quantity;
      normalizedItems.push({ menuItemId, quantity, note });
      emailItems.push({
        name: menuItem.name,
        quantity,
        price: menuItem.price,
        note,
      });
    }

    serverTotal = Math.round(serverTotal * 100) / 100;
    const createdOrder = await dataStore.createOrder(tableNumber, serverTotal, normalizedItems);

    broadcastKitchenEvent('order_created', createdOrder);

    // Send kitchen food order email after saving (non-blocking, never fails or deletes the order)
    const createdAt = createdOrder?.created_at ? new Date(createdOrder.created_at) : new Date();
    const orderDate = createdAt.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const orderTime = createdAt.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const customerName =
      typeof req.body?.customer_name === 'string' ? req.body.customer_name.trim() : '';
    const customerEmail =
      typeof req.body?.customer_email === 'string' ? req.body.customer_email.trim() : '';

    void sendKitchenOrderEmail({
      orderId: createdOrder.id,
      tableNumber: createdOrder.table_number ?? tableNumber,
      customerName,
      customerEmail,
      orderDate,
      orderTime,
      items: emailItems,
      total: createdOrder.total ?? serverTotal,
    });

    return res.status(201).json({ order: createdOrder });
  } catch (err) {
    return next(err);
  }
});

// Get single order details (customer tracker)
router.get('/:id', async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ error: 'Invalid order ID.' });
    }

    const order = await dataStore.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

// SSE stream for live order status updates
router.get('/:id/stream', async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ error: 'Invalid order ID.' });
    }

    const order = await dataStore.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const unsubscribe = subscribeOrderStream(orderId, res, order);
    req.on('close', unsubscribe);
    return undefined;
  } catch (err) {
    return next(err);
  }
});

// Kitchen or Admin updates order status
router.patch('/:id/status', requireRole(['kitchen', 'admin']), async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body ?? {};

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ error: 'Invalid order ID.' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const updatedOrder = await dataStore.updateOrderStatus(orderId, status);
    if (!updatedOrder) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    broadcastOrderUpdate(updatedOrder);
    return res.json({ order: updatedOrder });
  } catch (err) {
    return next(err);
  }
});

export default router;

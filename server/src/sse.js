// In-memory registry of Server-Sent Events (SSE) subscribers
const orderStreams = new Map(); // orderId (string) -> Set<res>
const kitchenStreams = new Set(); // Set<res>

function writeSseEvent(res, event, data) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export function subscribeOrderStream(orderId, res, initialPayload) {
  const key = String(orderId);
  if (!orderStreams.has(key)) {
    orderStreams.set(key, new Set());
  }
  const clients = orderStreams.get(key);
  clients.add(res);

  writeSseEvent(res, 'order', initialPayload);

  const heartbeat = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(heartbeat);
    }
  }, 20000);

  return () => {
    clearInterval(heartbeat);
    clients.delete(res);
    if (clients.size === 0) {
      orderStreams.delete(key);
    }
  };
}

export function broadcastOrderUpdate(order) {
  const key = String(order.id);
  const clients = orderStreams.get(key);
  if (clients) {
    for (const res of clients) {
      try {
        writeSseEvent(res, 'order', order);
      } catch {
        // Ignore broken streams; close handler will clean up
      }
    }
  }
  broadcastKitchenEvent('order_updated', order);
}

export function subscribeKitchenStream(res, initialOrders) {
  kitchenStreams.add(res);
  writeSseEvent(res, 'snapshot', { orders: initialOrders });

  const heartbeat = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(heartbeat);
    }
  }, 20000);

  return () => {
    clearInterval(heartbeat);
    kitchenStreams.delete(res);
  };
}

export function broadcastKitchenEvent(event, payload) {
  for (const res of kitchenStreams) {
    try {
      writeSseEvent(res, event, payload);
    } catch {
      // Ignore broken streams
    }
  }
}

import { db } from './db.js';

export function getOrderWithItems(orderId) {
  const order = db
    .prepare('SELECT id, table_number, status, total, created_at FROM orders WHERE id = ?')
    .get(orderId);

  if (!order) {
    return null;
  }

  const items = db
    .prepare(`
      SELECT
        oi.id,
        oi.menu_item_id,
        oi.quantity,
        oi.note,
        COALESCE(mi.name, 'Removed Item #' || oi.menu_item_id) AS name,
        COALESCE(mi.price, 0) AS unit_price,
        COALESCE(mi.is_veg, 1) AS is_veg
      FROM order_items oi
      LEFT JOIN menu_items mi ON mi.id = oi.menu_item_id
      WHERE oi.order_id = ?
      ORDER BY oi.id ASC
    `)
    .all(orderId);

  return {
    ...order,
    items: items.map((item) => ({
      ...item,
      is_veg: Boolean(item.is_veg),
    })),
  };
}

export function getOrdersWithItems({ whereClause = '', params = [], orderBy = 'o.created_at DESC, o.id DESC' } = {}) {
  const orders = db
    .prepare(`
      SELECT o.id, o.table_number, o.status, o.total, o.created_at
      FROM orders o
      ${whereClause}
      ORDER BY ${orderBy}
    `)
    .all(...params);

  if (orders.length === 0) {
    return [];
  }

  const orderIds = orders.map((o) => o.id);
  const placeholders = orderIds.map(() => '?').join(',');
  const items = db
    .prepare(`
      SELECT
        oi.id,
        oi.order_id,
        oi.menu_item_id,
        oi.quantity,
        oi.note,
        COALESCE(mi.name, 'Removed Item #' || oi.menu_item_id) AS name,
        COALESCE(mi.price, 0) AS unit_price,
        COALESCE(mi.is_veg, 1) AS is_veg
      FROM order_items oi
      LEFT JOIN menu_items mi ON mi.id = oi.menu_item_id
      WHERE oi.order_id IN (${placeholders})
      ORDER BY oi.id ASC
    `)
    .all(...orderIds);

  const itemsByOrder = new Map();
  for (const item of items) {
    const list = itemsByOrder.get(item.order_id) || [];
    list.push({
      id: item.id,
      menu_item_id: item.menu_item_id,
      quantity: item.quantity,
      note: item.note,
      name: item.name,
      unit_price: item.unit_price,
      is_veg: Boolean(item.is_veg),
    });
    itemsByOrder.set(item.order_id, list);
  }

  return orders.map((order) => ({
    ...order,
    items: itemsByOrder.get(order.id) || [],
  }));
}

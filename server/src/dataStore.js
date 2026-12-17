import { db } from './db.js';
import { getOrdersWithItems, getOrderWithItems } from './ordersHelper.js';
import { getSupabaseClient, isSupabaseConfigured } from './supabase.js';

function assertSupabaseOk(result) {
  if (result.error) {
    const err = new Error(result.error.message || 'Supabase query failed');
    err.code = result.error.code;
    throw err;
  }
  return result.data;
}

function hydrateSupabaseOrders(orders, orderItems, menuItems) {
  const menuById = new Map((menuItems || []).map((m) => [Number(m.id), m]));
  const itemsByOrder = new Map();
  for (const oi of orderItems || []) {
    const menu = menuById.get(Number(oi.menu_item_id));
    const list = itemsByOrder.get(Number(oi.order_id)) || [];
    list.push({
      id: Number(oi.id),
      menu_item_id: Number(oi.menu_item_id),
      quantity: Number(oi.quantity),
      note: oi.note || '',
      name: menu?.name || `Removed Item #${oi.menu_item_id}`,
      unit_price: Number(menu?.price ?? 0),
      is_veg: Boolean(menu?.is_veg ?? true),
    });
    itemsByOrder.set(Number(oi.order_id), list);
  }

  return (orders || []).map((o) => ({
    id: Number(o.id),
    table_number: Number(o.table_number),
    status: o.status,
    total: Number(o.total),
    created_at: o.created_at,
    items: itemsByOrder.get(Number(o.id)) || [],
  }));
}

export const dataStore = {
  getBackendName() {
    return isSupabaseConfigured() ? 'supabase' : 'sqlite';
  },

  async listTablesWithActiveCount() {
    const sb = getSupabaseClient();
    if (!sb) {
      return db
        .prepare(`
          SELECT
            t.id,
            t.table_number,
            t.created_at,
            COUNT(CASE WHEN o.status IN ('New', 'Preparing', 'Ready') THEN 1 END) AS active_orders
          FROM tables t
          LEFT JOIN orders o ON o.table_number = t.table_number
          GROUP BY t.id
          ORDER BY t.table_number ASC
        `)
        .all();
    }

    const tables = assertSupabaseOk(
      await sb.from('tables').select('id, table_number, created_at').order('table_number')
    );
    const activeOrders = assertSupabaseOk(
      await sb.from('orders').select('table_number').in('status', ['New', 'Preparing', 'Ready'])
    );
    const counts = new Map();
    for (const o of activeOrders) {
      counts.set(o.table_number, (counts.get(o.table_number) || 0) + 1);
    }
    return tables.map((t) => ({
      ...t,
      active_orders: counts.get(t.table_number) || 0,
    }));
  },

  async getTableByNumber(tableNumber) {
    const sb = getSupabaseClient();
    if (!sb) {
      return db
        .prepare('SELECT id, table_number, created_at FROM tables WHERE table_number = ?')
        .get(tableNumber);
    }
    const { data, error } = await sb
      .from('tables')
      .select('id, table_number, created_at')
      .eq('table_number', tableNumber)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  },

  async createTable(tableNumber) {
    const sb = getSupabaseClient();
    if (!sb) {
      const result = db
        .prepare("INSERT INTO tables (table_number, created_at) VALUES (?, datetime('now'))")
        .run(tableNumber);
      return db
        .prepare('SELECT id, table_number, created_at FROM tables WHERE id = ?')
        .get(result.lastInsertRowid);
    }
    return assertSupabaseOk(
      await sb
        .from('tables')
        .insert({ table_number: tableNumber })
        .select('id, table_number, created_at')
        .single()
    );
  },

  async deleteTable(id) {
    const sb = getSupabaseClient();
    if (!sb) {
      const info = db.prepare('DELETE FROM tables WHERE id = ?').run(id);
      return info.changes > 0;
    }
    const data = assertSupabaseOk(
      await sb.from('tables').delete().eq('id', id).select('id')
    );
    return data.length > 0;
  },

  async getPublicMenu() {
    const sb = getSupabaseClient();
    if (!sb) {
      const categories = db.prepare('SELECT id, name FROM categories ORDER BY id ASC').all();
      const items = db
        .prepare(
          'SELECT id, category_id, name, price, image_url, is_veg, is_available FROM menu_items ORDER BY category_id ASC, id ASC'
        )
        .all()
        .map((item) => ({
          ...item,
          is_veg: Boolean(item.is_veg),
          is_available: Boolean(item.is_available),
        }));
      return { categories, items };
    }

    const [categories, items] = await Promise.all([
      sb.from('categories').select('id, name').order('id').then(assertSupabaseOk),
      sb
        .from('menu_items')
        .select('id, category_id, name, price, image_url, is_veg, is_available')
        .order('category_id')
        .order('id')
        .then(assertSupabaseOk),
    ]);
    return {
      categories,
      items: items.map((i) => ({ ...i, price: Number(i.price) })),
    };
  },

  async listCategories() {
    const sb = getSupabaseClient();
    if (!sb) {
      return db.prepare('SELECT id, name FROM categories ORDER BY id ASC').all();
    }
    return assertSupabaseOk(await sb.from('categories').select('id, name').order('id'));
  },

  async createCategory(name) {
    const sb = getSupabaseClient();
    if (!sb) {
      const result = db.prepare('INSERT INTO categories (name) VALUES (?)').run(name);
      return db.prepare('SELECT id, name FROM categories WHERE id = ?').get(result.lastInsertRowid);
    }
    return assertSupabaseOk(
      await sb.from('categories').insert({ name }).select('id, name').single()
    );
  },

  async updateCategory(id, name) {
    const sb = getSupabaseClient();
    if (!sb) {
      const info = db.prepare('UPDATE categories SET name = ? WHERE id = ?').run(name, id);
      if (info.changes === 0) return null;
      return db.prepare('SELECT id, name FROM categories WHERE id = ?').get(id);
    }
    const { data, error } = await sb
      .from('categories')
      .update({ name })
      .eq('id', id)
      .select('id, name')
      .maybeSingle();
    if (error) {
      const err = new Error(error.message);
      err.code = error.code;
      throw err;
    }
    return data;
  },

  async deleteCategory(id) {
    const sb = getSupabaseClient();
    if (!sb) {
      const itemCount = db
        .prepare('SELECT COUNT(*) AS count FROM menu_items WHERE category_id = ?')
        .get(id).count;
      if (itemCount > 0) return { inUse: true };
      const info = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
      return { deleted: info.changes > 0 };
    }
    const items = assertSupabaseOk(
      await sb.from('menu_items').select('id').eq('category_id', id).limit(1)
    );
    if (items.length > 0) return { inUse: true };
    const deleted = assertSupabaseOk(
      await sb.from('categories').delete().eq('id', id).select('id')
    );
    return { deleted: deleted.length > 0 };
  },

  async listAdminMenuItems() {
    const sb = getSupabaseClient();
    if (!sb) {
      return db
        .prepare(`
          SELECT mi.id, mi.category_id, c.name AS category_name, mi.name, mi.price, mi.image_url, mi.is_veg, mi.is_available
          FROM menu_items mi
          JOIN categories c ON c.id = mi.category_id
          ORDER BY mi.category_id ASC, mi.id ASC
        `)
        .all()
        .map((item) => ({
          ...item,
          is_veg: Boolean(item.is_veg),
          is_available: Boolean(item.is_available),
        }));
    }

    const [categories, items] = await Promise.all([
      sb.from('categories').select('id, name').then(assertSupabaseOk),
      sb
        .from('menu_items')
        .select('id, category_id, name, price, image_url, is_veg, is_available')
        .order('category_id')
        .order('id')
        .then(assertSupabaseOk),
    ]);
    const catMap = new Map(categories.map((c) => [Number(c.id), c.name]));
    return items.map((i) => ({
      ...i,
      price: Number(i.price),
      category_name: catMap.get(Number(i.category_id)) || 'Menu',
    }));
  },

  async categoryExists(id) {
    const sb = getSupabaseClient();
    if (!sb) {
      return Boolean(db.prepare('SELECT id FROM categories WHERE id = ?').get(id));
    }
    const { data, error } = await sb
      .from('categories')
      .select('id')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return Boolean(data);
  },

  async createMenuItem(data) {
    const sb = getSupabaseClient();
    if (!sb) {
      const result = db
        .prepare(`
          INSERT INTO menu_items (category_id, name, price, image_url, is_veg, is_available)
          VALUES (?, ?, ?, ?, ?, ?)
        `)
        .run(
          data.categoryId,
          data.name,
          data.price,
          data.imageUrl,
          data.isVeg ? 1 : 0,
          data.isAvailable ? 1 : 0
        );
      const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(result.lastInsertRowid);
      return { ...item, is_veg: Boolean(item.is_veg), is_available: Boolean(item.is_available) };
    }
    const inserted = assertSupabaseOk(
      await sb
        .from('menu_items')
        .insert({
          category_id: data.categoryId,
          name: data.name,
          price: data.price,
          image_url: data.imageUrl,
          is_veg: Boolean(data.isVeg),
          is_available: Boolean(data.isAvailable),
        })
        .select('*')
        .single()
    );
    return { ...inserted, price: Number(inserted.price) };
  },

  async updateMenuItem(id, data) {
    const sb = getSupabaseClient();
    if (!sb) {
      const info = db
        .prepare(`
          UPDATE menu_items
          SET category_id = ?, name = ?, price = ?, image_url = ?, is_veg = ?, is_available = ?
          WHERE id = ?
        `)
        .run(
          data.categoryId,
          data.name,
          data.price,
          data.imageUrl,
          data.isVeg ? 1 : 0,
          data.isAvailable ? 1 : 0,
          id
        );
      if (info.changes === 0) return null;
      const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id);
      return { ...item, is_veg: Boolean(item.is_veg), is_available: Boolean(item.is_available) };
    }
    const { data: updated, error } = await sb
      .from('menu_items')
      .update({
        category_id: data.categoryId,
        name: data.name,
        price: data.price,
        image_url: data.imageUrl,
        is_veg: Boolean(data.isVeg),
        is_available: Boolean(data.isAvailable),
      })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new Error(error.message);
    return updated ? { ...updated, price: Number(updated.price) } : null;
  },

  async setMenuItemAvailability(id, isAvailable) {
    const sb = getSupabaseClient();
    if (!sb) {
      const info = db
        .prepare('UPDATE menu_items SET is_available = ? WHERE id = ?')
        .run(isAvailable ? 1 : 0, id);
      if (info.changes === 0) return null;
      const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id);
      return { ...item, is_veg: Boolean(item.is_veg), is_available: Boolean(item.is_available) };
    }
    const { data: updated, error } = await sb
      .from('menu_items')
      .update({ is_available: Boolean(isAvailable) })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new Error(error.message);
    return updated ? { ...updated, price: Number(updated.price) } : null;
  },

  async deleteMenuItem(id) {
    const sb = getSupabaseClient();
    if (!sb) {
      const usedCount = db
        .prepare('SELECT COUNT(*) AS count FROM order_items WHERE menu_item_id = ?')
        .get(id).count;
      if (usedCount > 0) return { inUse: true };
      const info = db.prepare('DELETE FROM menu_items WHERE id = ?').run(id);
      return { deleted: info.changes > 0 };
    }
    const used = assertSupabaseOk(
      await sb.from('order_items').select('id').eq('menu_item_id', id).limit(1)
    );
    if (used.length > 0) return { inUse: true };
    const deleted = assertSupabaseOk(
      await sb.from('menu_items').delete().eq('id', id).select('id')
    );
    return { deleted: deleted.length > 0 };
  },

  async getMenuItemById(id) {
    const sb = getSupabaseClient();
    if (!sb) {
      return db
        .prepare('SELECT id, name, price, is_available FROM menu_items WHERE id = ?')
        .get(id);
    }
    const { data, error } = await sb
      .from('menu_items')
      .select('id, name, price, is_available')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? { ...data, price: Number(data.price) } : null;
  },

  async createOrder(tableNumber, total, normalizedItems) {
    const sb = getSupabaseClient();
    if (!sb) {
      const insertOrder = db.prepare(`
        INSERT INTO orders (table_number, status, total, created_at)
        VALUES (?, 'New', ?, datetime('now'))
      `);
      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (order_id, menu_item_id, quantity, note)
        VALUES (?, ?, ?, ?)
      `);
      const orderId = db.transaction(() => {
        const result = insertOrder.run(tableNumber, total);
        const id = Number(result.lastInsertRowid);
        for (const item of normalizedItems) {
          insertOrderItem.run(id, item.menuItemId, item.quantity, item.note);
        }
        return id;
      })();
      return getOrderWithItems(orderId);
    }

    const order = assertSupabaseOk(
      await sb
        .from('orders')
        .insert({ table_number: tableNumber, status: 'New', total })
        .select('*')
        .single()
    );
    assertSupabaseOk(
      await sb.from('order_items').insert(
        normalizedItems.map((item) => ({
          order_id: order.id,
          menu_item_id: item.menuItemId,
          quantity: item.quantity,
          note: item.note,
        }))
      )
    );
    return this.getOrderById(order.id);
  },

  async getOrderById(orderId) {
    const sb = getSupabaseClient();
    if (!sb) {
      return getOrderWithItems(orderId);
    }
    const { data: order, error } = await sb
      .from('orders')
      .select('id, table_number, status, total, created_at')
      .eq('id', orderId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!order) return null;

    const orderItems = assertSupabaseOk(
      await sb.from('order_items').select('*').eq('order_id', orderId).order('id')
    );
    const menuItems = assertSupabaseOk(
      await sb.from('menu_items').select('id, name, price, is_veg')
    );
    return hydrateSupabaseOrders([order], orderItems, menuItems)[0];
  },

  async listOrdersByTable(tableNumber) {
    const sb = getSupabaseClient();
    if (!sb) {
      return getOrdersWithItems({
        whereClause: 'WHERE o.table_number = ?',
        params: [tableNumber],
        orderBy: 'o.created_at DESC, o.id DESC',
      });
    }
    const orders = assertSupabaseOk(
      await sb
        .from('orders')
        .select('id, table_number, status, total, created_at')
        .eq('table_number', tableNumber)
        .order('id', { ascending: false })
    );
    if (orders.length === 0) return [];
    const orderIds = orders.map((o) => o.id);
    const [orderItems, menuItems] = await Promise.all([
      sb.from('order_items').select('*').in('order_id', orderIds).order('id').then(assertSupabaseOk),
      sb.from('menu_items').select('id, name, price, is_veg').then(assertSupabaseOk),
    ]);
    return hydrateSupabaseOrders(orders, orderItems, menuItems);
  },

  async listKitchenOrders() {
    const sb = getSupabaseClient();
    if (!sb) {
      return getOrdersWithItems({
        whereClause: "WHERE o.status != 'Served' OR date(o.created_at) = date('now')",
        orderBy: 'o.created_at ASC, o.id ASC',
      });
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    const orders = assertSupabaseOk(
      await sb
        .from('orders')
        .select('id, table_number, status, total, created_at')
        .or(`status.neq.Served,created_at.gte.${todayIso}T00:00:00Z`)
        .order('id', { ascending: true })
    );
    if (orders.length === 0) return [];
    const orderIds = orders.map((o) => o.id);
    const [orderItems, menuItems] = await Promise.all([
      sb.from('order_items').select('*').in('order_id', orderIds).order('id').then(assertSupabaseOk),
      sb.from('menu_items').select('id, name, price, is_veg').then(assertSupabaseOk),
    ]);
    return hydrateSupabaseOrders(orders, orderItems, menuItems);
  },

  async updateOrderStatus(orderId, status) {
    const sb = getSupabaseClient();
    if (!sb) {
      const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(orderId);
      if (!existing) return null;
      db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
      return getOrderWithItems(orderId);
    }
    const { data, error } = await sb
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select('id')
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return this.getOrderById(orderId);
  },

  async getAdminOrderHistory() {
    const sb = getSupabaseClient();
    if (!sb) {
      const orders = getOrdersWithItems({ orderBy: 'o.created_at DESC, o.id DESC' });
      const todaySummary = db
        .prepare(`
          SELECT COALESCE(SUM(total), 0) AS today_total, COUNT(*) AS today_count
          FROM orders WHERE date(created_at) = date('now')
        `)
        .get();
      const dailyTotals = db
        .prepare(`
          SELECT date(created_at) AS date, COUNT(*) AS order_count, ROUND(COALESCE(SUM(total), 0), 2) AS total
          FROM orders GROUP BY date(created_at) ORDER BY date(created_at) DESC LIMIT 30
        `)
        .all();
      return {
        orders,
        today_total: Math.round((todaySummary.today_total || 0) * 100) / 100,
        today_count: todaySummary.today_count || 0,
        daily_totals: dailyTotals,
      };
    }

    const ordersRaw = assertSupabaseOk(
      await sb
        .from('orders')
        .select('id, table_number, status, total, created_at')
        .order('id', { ascending: false })
    );
    const orderIds = ordersRaw.map((o) => o.id);
    const [orderItems, menuItems] = orderIds.length
      ? await Promise.all([
          sb.from('order_items').select('*').in('order_id', orderIds).order('id').then(assertSupabaseOk),
          sb.from('menu_items').select('id, name, price, is_veg').then(assertSupabaseOk),
        ])
      : [[], []];
    const orders = hydrateSupabaseOrders(ordersRaw, orderItems, menuItems);

    const todayStr = new Date().toISOString().slice(0, 10);
    let todayTotal = 0;
    let todayCount = 0;
    const byDate = new Map();
    for (const o of orders) {
      const day = String(o.created_at).slice(0, 10);
      const entry = byDate.get(day) || { date: day, order_count: 0, total: 0 };
      entry.order_count += 1;
      entry.total += o.total;
      byDate.set(day, entry);
      if (day === todayStr) {
        todayCount += 1;
        todayTotal += o.total;
      }
    }

    return {
      orders,
      today_total: Math.round(todayTotal * 100) / 100,
      today_count: todayCount,
      daily_totals: Array.from(byDate.values()).slice(0, 30),
    };
  },

  async listContracts() {
    const sb = getSupabaseClient();
    if (!sb) {
      return db.prepare('SELECT * FROM event_contracts ORDER BY id DESC').all();
    }
    return assertSupabaseOk(
      await sb.from('event_contracts').select('*').order('id', { ascending: false })
    );
  },

  async createContract(data) {
    const sb = getSupabaseClient();
    if (!sb) {
      const result = db
        .prepare(`
          INSERT INTO event_contracts (
            client_name, phone, event_type, event_date, venue, guests,
            menu_package, per_plate_rate, total_amount, notes, status, created_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', datetime('now'))
        `)
        .run(
          data.clientName,
          data.phone,
          data.eventType,
          data.eventDate,
          data.venue,
          data.guests,
          data.menuPackage,
          data.perPlateRate,
          data.totalAmount,
          data.notes
        );
      return db.prepare('SELECT * FROM event_contracts WHERE id = ?').get(result.lastInsertRowid);
    }
    return assertSupabaseOk(
      await sb
        .from('event_contracts')
        .insert({
          client_name: data.clientName,
          phone: data.phone,
          event_type: data.eventType,
          event_date: data.eventDate,
          venue: data.venue,
          guests: data.guests,
          menu_package: data.menuPackage,
          per_plate_rate: data.perPlateRate,
          total_amount: data.totalAmount,
          notes: data.notes,
          status: 'Pending',
        })
        .select('*')
        .single()
    );
  },

  async updateContractStatus(id, status) {
    const sb = getSupabaseClient();
    if (!sb) {
      const info = db
        .prepare('UPDATE event_contracts SET status = ? WHERE id = ?')
        .run(status, id);
      if (info.changes === 0) return null;
      return db.prepare('SELECT * FROM event_contracts WHERE id = ?').get(id);
    }
    const { data, error } = await sb
      .from('event_contracts')
      .update({ status })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  },
};

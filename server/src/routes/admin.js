import { Router } from 'express';
import QRCode from 'qrcode';
import { dataStore } from '../dataStore.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireRole(['admin']));

function isDuplicateError(err) {
  return String(err.message).includes('UNIQUE') || err.code === '23505';
}

// Categories CRUD
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await dataStore.listCategories();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post('/categories', async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name || name.length > 80) {
    return res.status(400).json({ error: 'Category name is required (max 80 chars).' });
  }

  try {
    const category = await dataStore.createCategory(name);
    return res.status(201).json({ category });
  } catch (err) {
    if (isDuplicateError(err)) {
      return res.status(409).json({ error: 'A category with that name already exists.' });
    }
    return next(err);
  }
});

router.put('/categories/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid category ID.' });
  }
  if (!name || name.length > 80) {
    return res.status(400).json({ error: 'Category name is required (max 80 chars).' });
  }

  try {
    const category = await dataStore.updateCategory(id, name);
    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    return res.json({ category });
  } catch (err) {
    if (isDuplicateError(err)) {
      return res.status(409).json({ error: 'A category with that name already exists.' });
    }
    return next(err);
  }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid category ID.' });
    }

    const result = await dataStore.deleteCategory(id);
    if (result.inUse) {
      return res.status(409).json({
        error: 'Cannot delete a category that still has menu items. Reassign or delete those items first.',
      });
    }
    if (!result.deleted) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// Menu Items CRUD
router.get('/menu-items', async (_req, res, next) => {
  try {
    const items = await dataStore.listAdminMenuItems();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

async function validateMenuItemPayload(body) {
  const categoryId = Number(body?.category_id);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const price = Number(body?.price);
  const imageUrl = typeof body?.image_url === 'string' ? body.image_url.trim() : '';
  const isVeg = !(body?.is_veg === false || body?.is_veg === 0);
  const isAvailable = !(body?.is_available === false || body?.is_available === 0);

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: 'Valid category_id is required.' };
  }
  const catExists = await dataStore.categoryExists(categoryId);
  if (!catExists) {
    return { error: 'Selected category does not exist.' };
  }
  if (!name || name.length > 100) {
    return { error: 'Item name is required (max 100 chars).' };
  }
  if (!Number.isFinite(price) || price < 0 || price > 100000) {
    return { error: 'Price must be a valid non-negative number.' };
  }

  return {
    data: {
      categoryId,
      name,
      price: Math.round(price * 100) / 100,
      imageUrl: imageUrl || '/images/default-dish.jpg',
      isVeg,
      isAvailable,
    },
  };
}

router.post('/menu-items', async (req, res, next) => {
  try {
    const { error, data } = await validateMenuItemPayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }
    const item = await dataStore.createMenuItem(data);
    return res.status(201).json({ item });
  } catch (err) {
    return next(err);
  }
});

router.put('/menu-items/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid menu item ID.' });
    }

    const { error, data } = await validateMenuItemPayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const item = await dataStore.updateMenuItem(id, data);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
});

router.patch('/menu-items/:id/availability', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid menu item ID.' });
    }
    if (typeof req.body?.is_available !== 'boolean') {
      return res.status(400).json({ error: 'is_available must be a boolean.' });
    }

    const item = await dataStore.setMenuItemAvailability(id, req.body.is_available);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
});

router.delete('/menu-items/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid menu item ID.' });
    }

    const result = await dataStore.deleteMenuItem(id);
    if (result.inUse) {
      return res.status(409).json({
        error: 'Cannot delete an item that has past orders. Mark it unavailable instead.',
      });
    }
    if (!result.deleted) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// Tables CRUD
router.get('/tables', async (_req, res, next) => {
  try {
    const tables = await dataStore.listTablesWithActiveCount();
    res.json({ tables });
  } catch (err) {
    next(err);
  }
});

router.post('/tables', async (req, res, next) => {
  const tableNumber = Number(req.body?.table_number);
  if (!Number.isInteger(tableNumber) || tableNumber <= 0 || tableNumber > 999) {
    return res.status(400).json({ error: 'Table number must be an integer between 1 and 999.' });
  }

  try {
    const table = await dataStore.createTable(tableNumber);
    return res.status(201).json({ table });
  } catch (err) {
    if (isDuplicateError(err)) {
      return res.status(409).json({ error: `Table ${tableNumber} already exists.` });
    }
    return next(err);
  }
});

router.delete('/tables/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid table ID.' });
    }

    const deleted = await dataStore.deleteTable(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Table not found.' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// QR generation using `qrcode` package
router.get('/qr/:tableNumber', async (req, res, next) => {
  try {
    const tableNumber = Number(req.params.tableNumber);
    if (!Number.isInteger(tableNumber) || tableNumber <= 0) {
      return res.status(400).json({ error: 'Invalid table number.' });
    }

    const table = await dataStore.getTableByNumber(tableNumber);
    if (!table) {
      return res.status(404).json({ error: `Table ${tableNumber} not found.` });
    }

    let origin = `${req.protocol}://${req.get('host')}`;
    if (typeof req.query.baseUrl === 'string' && req.query.baseUrl.trim()) {
      const cleaned = req.query.baseUrl.trim().replace(/\/+$/, '');
      if (!/^https?:\/\/.+$/i.test(cleaned)) {
        return res.status(400).json({ error: 'baseUrl must start with http:// or https://' });
      }
      origin = cleaned;
    }

    const targetUrl = `${origin}/menu?table=${tableNumber}`;
    const qrDataUrl = await QRCode.toDataURL(targetUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#111111',
        light: '#FFFFFF',
      },
    });

    return res.json({
      table_number: tableNumber,
      url: targetUrl,
      qr_data_url: qrDataUrl,
    });
  } catch (err) {
    return next(err);
  }
});

// Order history & daily total
router.get('/orders', async (_req, res, next) => {
  try {
    const summary = await dataStore.getAdminOrderHistory();
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

router.get('/contracts', async (_req, res, next) => {
  try {
    const contracts = await dataStore.listContracts();
    res.json({ contracts });
  } catch (err) {
    next(err);
  }
});

export default router;

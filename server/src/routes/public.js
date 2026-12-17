import { Router } from 'express';
import { dataStore } from '../dataStore.js';
import { signTableToken } from '../middleware/auth.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Saffron & Ember Restaurant API',
    database: dataStore.getBackendName(),
    endpoints: [
      '/api/health',
      '/api/menu',
      '/api/tables',
      '/api/tables/:tableNumber/validate',
      '/api/orders',
      '/api/contracts',
    ],
  });
});

router.get('/health', (_req, res) => {
  res.json({ ok: true, database: dataStore.getBackendName() });
});

router.get('/tables', async (_req, res, next) => {
  try {
    const tables = await dataStore.listTablesWithActiveCount();
    res.json({ tables });
  } catch (err) {
    next(err);
  }
});

router.get('/tables/:tableNumber/validate', async (req, res, next) => {
  try {
    const tableNumber = Number(req.params.tableNumber);
    if (!Number.isInteger(tableNumber) || tableNumber <= 0) {
      return res.status(400).json({ valid: false, error: 'Table number must be a positive integer.' });
    }

    const table = await dataStore.getTableByNumber(tableNumber);
    if (!table) {
      return res.status(404).json({
        valid: false,
        error: `Table ${tableNumber} is not registered in this hotel restaurant.`,
      });
    }

    return res.json({
      valid: true,
      table,
      tableToken: signTableToken(table.table_number),
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/menu', async (_req, res, next) => {
  try {
    const menu = await dataStore.getPublicMenu();
    res.json(menu);
  } catch (err) {
    next(err);
  }
});

export default router;

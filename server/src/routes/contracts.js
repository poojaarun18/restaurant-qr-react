import { Router } from 'express';
import { dataStore } from '../dataStore.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

const PACKAGE_RATES = {
  Silver: 450,
  Gold: 680,
  Royal: 950,
};

const VALID_STATUSES = ['Pending', 'Confirmed', 'Completed'];

router.get('/', async (_req, res, next) => {
  try {
    const contracts = await dataStore.listContracts();
    res.json({ contracts, packages: PACKAGE_RATES });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const clientName = typeof req.body?.client_name === 'string' ? req.body.client_name.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const eventType = typeof req.body?.event_type === 'string' ? req.body.event_type.trim() : '';
    const eventDate = typeof req.body?.event_date === 'string' ? req.body.event_date.trim() : '';
    const venue = typeof req.body?.venue === 'string' ? req.body.venue.trim() : '';
    const guests = Number(req.body?.guests);
    const menuPackage = typeof req.body?.menu_package === 'string' ? req.body.menu_package.trim() : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : '';

    if (!clientName || clientName.length > 100) {
      return res.status(400).json({ error: 'Client / organization name is required.' });
    }
    if (!phone || phone.length < 7 || phone.length > 20) {
      return res.status(400).json({ error: 'Valid contact phone number is required.' });
    }
    if (!eventType || eventType.length > 60) {
      return res.status(400).json({ error: 'Event type is required.' });
    }
    if (!eventDate) {
      return res.status(400).json({ error: 'Event date is required.' });
    }
    if (!venue || venue.length > 150) {
      return res.status(400).json({ error: 'Event venue / location is required.' });
    }
    if (!Number.isInteger(guests) || guests < 10 || guests > 5000) {
      return res.status(400).json({ error: 'Guest count must be an integer between 10 and 5000.' });
    }
    if (!Object.prototype.hasOwnProperty.call(PACKAGE_RATES, menuPackage)) {
      return res.status(400).json({ error: 'Invalid menu package. Choose Silver, Gold, or Royal.' });
    }

    const perPlateRate = PACKAGE_RATES[menuPackage];
    const totalAmount = Math.round(guests * perPlateRate * 100) / 100;

    const contract = await dataStore.createContract({
      clientName,
      phone,
      eventType,
      eventDate,
      venue,
      guests,
      menuPackage,
      perPlateRate,
      totalAmount,
      notes,
    });

    return res.status(201).json({ contract });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/status', requireRole(['admin']), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body ?? {};
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid contract ID.' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}` });
    }

    const contract = await dataStore.updateContractStatus(id, status);
    if (!contract) {
      return res.status(404).json({ error: 'Contract not found.' });
    }
    return res.json({ contract });
  } catch (err) {
    return next(err);
  }
});

export default router;

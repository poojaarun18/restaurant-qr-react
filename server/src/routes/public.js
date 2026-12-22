import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { dataStore } from '../dataStore.js';
import { signTableToken, getJwtSecret } from '../middleware/auth.js';
import { sendCustomerRegistrationOtpEmail } from '../utils/mailer.js';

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

// QR Scan Customer Registration with Email OTP Verification
const customerOtpSessions = new Map();
const CUSTOMER_OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const CUSTOMER_OTP_COOLDOWN_MS = 30 * 1000; // 30 seconds
const CUSTOMER_OTP_MAX_ATTEMPTS = 5;

function hashCustomerOtp(email, tableNumber, otp) {
  return crypto
    .createHmac('sha256', getJwtSecret())
    .update(`${email}:${tableNumber}:${otp}`)
    .digest('hex');
}

router.post('/tables/register/request-otp', async (req, res, next) => {
  try {
    const tableNumber = Number(req.body?.table_number);
    const customerName =
      typeof req.body?.customer_name === 'string' ? req.body.customer_name.trim() : '';
    const customerEmail =
      typeof req.body?.customer_email === 'string'
        ? req.body.customer_email.trim().toLowerCase()
        : '';

    if (!Number.isInteger(tableNumber) || tableNumber <= 0) {
      return res.status(400).json({ error: 'Valid table_number is required.' });
    }
    if (!customerName || customerName.length > 100) {
      return res.status(400).json({ error: 'Customer name is required.' });
    }
    if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }

    const sessionKey = `${customerEmail}:${tableNumber}`;
    const existing = customerOtpSessions.get(sessionKey);
    const now = Date.now();

    if (existing && now - existing.lastSentAt < CUSTOMER_OTP_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((CUSTOMER_OTP_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      return res.status(429).json({
        error: `Please wait ${waitSeconds}s before requesting another OTP.`,
        retryAfterSeconds: waitSeconds,
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    customerOtpSessions.set(sessionKey, {
      otpHash: hashCustomerOtp(customerEmail, tableNumber, otp),
      expiresAt: now + CUSTOMER_OTP_EXPIRY_MS,
      lastSentAt: now,
      attempts: 0,
      customerName,
      customerEmail,
      tableNumber,
    });

    try {
      await sendCustomerRegistrationOtpEmail({
        email: customerEmail,
        customerName,
        tableNumber,
        otp,
      });
    } catch (mailErr) {
      customerOtpSessions.delete(sessionKey);
      console.error('[CustomerOTP] Failed to send OTP email:', mailErr?.message || mailErr);
      return res.status(502).json({
        error: mailErr?.message || 'Failed to send OTP email. Check SMTP configuration.',
      });
    }

    const otpToken = jwt.sign(
      {
        email: customerEmail,
        tableNumber,
        name: customerName,
        otpHash: hashCustomerOtp(customerEmail, tableNumber, otp),
      },
      getJwtSecret(),
      { expiresIn: '5m' }
    );

    return res.json({
      ok: true,
      message: 'A 6-digit OTP has been sent to your email.',
      expiresInSeconds: 300,
      resendCooldownSeconds: 30,
      otpToken,
    });
  } catch (err) {
    console.error('[CustomerOTP] Unexpected error in request-otp:', err?.message || err);
    return res.status(500).json({
      error: err?.message || 'Failed to process OTP request.',
    });
  }
});

router.post('/tables/register/verify-otp', (req, res) => {
  const tableNumber = Number(req.body?.table_number);
  const customerEmail =
    typeof req.body?.customer_email === 'string'
      ? req.body.customer_email.trim().toLowerCase()
      : '';
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
  const otpToken = typeof req.body?.otpToken === 'string' ? req.body.otpToken.trim() : '';

  if (!Number.isInteger(tableNumber) || tableNumber <= 0 || !customerEmail || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ error: 'Valid table number, email, and 6-digit OTP are required.' });
  }

  const sessionKey = `${customerEmail}:${tableNumber}`;
  let session = customerOtpSessions.get(sessionKey);

  if (!session && otpToken) {
    try {
      const payload = jwt.verify(otpToken, getJwtSecret());
      if (
        payload?.email === customerEmail &&
        Number(payload?.tableNumber) === tableNumber &&
        typeof payload?.otpHash === 'string'
      ) {
        session = {
          otpHash: payload.otpHash,
          expiresAt: (payload.exp || 0) * 1000,
          attempts: 0,
          customerName: payload.name || 'Guest',
          customerEmail,
          tableNumber,
        };
      }
    } catch {
      return res.status(400).json({ error: 'OTP has expired or is invalid. Please request a new OTP.' });
    }
  }

  if (!session) {
    return res.status(400).json({ error: 'No active OTP found. Please request a new OTP.' });
  }

  if (Date.now() > session.expiresAt) {
    customerOtpSessions.delete(sessionKey);
    return res.status(400).json({ error: 'OTP has expired. Please request a new OTP.' });
  }

  if (session.attempts >= CUSTOMER_OTP_MAX_ATTEMPTS) {
    customerOtpSessions.delete(sessionKey);
    return res.status(429).json({
      error: 'Maximum OTP attempts exceeded. Please request a new OTP.',
    });
  }

  const expectedBuf = Buffer.from(session.otpHash, 'hex');
  const providedBuf = Buffer.from(hashCustomerOtp(customerEmail, tableNumber, otp), 'hex');
  const isMatch =
    expectedBuf.length === providedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, providedBuf);

  if (!isMatch) {
    session.attempts += 1;
    const remaining = CUSTOMER_OTP_MAX_ATTEMPTS - session.attempts;
    if (remaining <= 0) {
      customerOtpSessions.delete(sessionKey);
      return res.status(429).json({
        error: 'Maximum OTP attempts exceeded. Please request a new OTP.',
      });
    }
    return res.status(400).json({
      error: `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
    });
  }

  const verifiedCustomer = {
    name: session.customerName,
    email: session.customerEmail,
    table_number: session.tableNumber,
    verified_at: new Date().toISOString(),
  };

  customerOtpSessions.delete(sessionKey);

  return res.json({
    ok: true,
    customer: verifiedCustomer,
  });
});

export default router;

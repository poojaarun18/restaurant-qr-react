import { Router } from 'express';
import crypto from 'crypto';
import { getSupabaseClient, isSupabaseConfigured } from '../supabase.js';
import { getJwtSecret } from '../middleware/auth.js';
import {
  sendBookingOtpEmail,
  sendKitchenBookingNotification,
} from '../utils/mailer.js';

const router = Router();
const fallbackBookings = [];
const otpSessions = new Map();

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(email, otp) {
  return crypto
    .createHmac('sha256', getJwtSecret())
    .update(`${email}:${otp}`)
    .digest('hex');
}

function validateBookingInput(body) {
  const tableNumber = Number(body?.table_number);
  const customerName =
    typeof body?.customer_name === 'string' ? body.customer_name.trim() : '';
  const customerEmail =
    typeof body?.customer_email === 'string' ? body.customer_email.trim().toLowerCase() : '';
  const bookingDate =
    typeof body?.booking_date === 'string' ? body.booking_date.trim() : '';
  const bookingTime =
    typeof body?.booking_time === 'string' ? body.booking_time.trim() : '';
  const guests = Number(body?.guests);

  if (!Number.isInteger(tableNumber) || tableNumber <= 0) {
    return { error: 'Valid positive integer table_number is required.' };
  }
  if (!customerName || customerName.length > 100) {
    return { error: 'Customer name is required.' };
  }
  if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return { error: 'A valid customer email address is required.' };
  }
  if (!bookingDate) {
    return { error: 'Booking date is required.' };
  }
  if (!bookingTime) {
    return { error: 'Booking time is required.' };
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
    return { error: 'Number of guests must be between 1 and 20.' };
  }

  return {
    data: {
      tableNumber,
      customerName,
      customerEmail,
      bookingDate,
      bookingTime,
      guests,
    },
  };
}

// POST /api/bookings/request-otp
router.post('/request-otp', async (req, res, next) => {
  try {
    const parsed = validateBookingInput(req.body);
    if (parsed.error) {
      return res.status(400).json({ error: parsed.error });
    }

    const { customerEmail, customerName, tableNumber } = parsed.data;
    const existing = otpSessions.get(customerEmail);
    const now = Date.now();

    if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      return res.status(429).json({
        error: `Please wait ${waitSeconds}s before requesting another OTP.`,
        retryAfterSeconds: waitSeconds,
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    otpSessions.set(customerEmail, {
      otpHash: hashOtp(customerEmail, otp),
      expiresAt: now + OTP_EXPIRY_MS,
      lastSentAt: now,
      attempts: 0,
      verified: false,
      bookingData: parsed.data,
    });

    await sendBookingOtpEmail({
      email: customerEmail,
      customerName,
      tableNumber,
      otp,
    });

    return res.json({
      ok: true,
      message: 'A 6-digit OTP has been sent to your email.',
      expiresInSeconds: 300,
      resendCooldownSeconds: 30,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/bookings/verify-otp
router.post('/verify-otp', async (req, res, next) => {
  try {
    const customerEmail =
      typeof req.body?.customer_email === 'string'
        ? req.body.customer_email.trim().toLowerCase()
        : '';
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';

    if (!customerEmail || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ error: 'Valid email and 6-digit OTP are required.' });
    }

    const session = otpSessions.get(customerEmail);
    if (!session) {
      return res.status(400).json({ error: 'No active OTP found. Please request a new OTP.' });
    }

    if (session.verified) {
      return res.status(409).json({ error: 'This booking has already been verified.' });
    }

    if (Date.now() > session.expiresAt) {
      otpSessions.delete(customerEmail);
      return res.status(400).json({ error: 'OTP has expired. Please request a new OTP.' });
    }

    if (session.attempts >= MAX_OTP_ATTEMPTS) {
      otpSessions.delete(customerEmail);
      return res.status(429).json({
        error: 'Maximum OTP attempts exceeded. Please request a new OTP.',
      });
    }

    const expectedBuf = Buffer.from(session.otpHash, 'hex');
    const providedBuf = Buffer.from(hashOtp(customerEmail, otp), 'hex');
    const isMatch =
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf);

    if (!isMatch) {
      session.attempts += 1;
      const remaining = MAX_OTP_ATTEMPTS - session.attempts;
      if (remaining <= 0) {
        otpSessions.delete(customerEmail);
        return res.status(429).json({
          error: 'Maximum OTP attempts exceeded. Please request a new OTP.',
        });
      }
      return res.status(400).json({
        error: `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
      });
    }

    // Prevent duplicate bookings during concurrent requests
    session.verified = true;
    const { tableNumber, customerName, bookingDate, bookingTime, guests } = session.bookingData;
    const bookingCode = `BK-${Date.now().toString(36).toUpperCase()}`;
    let savedBooking = null;

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('table_bookings')
        .insert({
          booking_code: bookingCode,
          table_number: tableNumber,
          customer_name: customerName,
          booking_date: bookingDate,
          booking_time: bookingTime,
          guests,
          status: 'Confirmed',
        })
        .select('*')
        .single();

      if (error) {
        session.verified = false;
        return res.status(500).json({ error: `Failed to save booking: ${error.message}` });
      }
      savedBooking = data;
    } else {
      savedBooking = {
        id: fallbackBookings.length + 1,
        booking_code: bookingCode,
        table_number: tableNumber,
        customer_name: customerName,
        booking_date: bookingDate,
        booking_time: bookingTime,
        guests,
        status: 'Confirmed',
        created_at: new Date().toISOString(),
      };
      fallbackBookings.unshift(savedBooking);
    }

    otpSessions.delete(customerEmail);

    // Send kitchen booking notification ONLY after successful OTP verification & DB save
    const emailResult = await sendKitchenBookingNotification(savedBooking);

    return res.status(201).json({
      booking: savedBooking,
      email_notification: emailResult,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/bookings
router.post('/', async (req, res, next) => {
  try {
    const tableNumber = Number(req.body?.table_number);
    const customerName =
      typeof req.body?.customer_name === 'string' ? req.body.customer_name.trim() : '';
    const bookingDate =
      typeof req.body?.booking_date === 'string' ? req.body.booking_date.trim() : '';
    const bookingTime =
      typeof req.body?.booking_time === 'string' ? req.body.booking_time.trim() : '';
    const guests = Number(req.body?.guests);

    if (!Number.isInteger(tableNumber) || tableNumber <= 0) {
      return res.status(400).json({ error: 'Valid positive integer table_number is required.' });
    }
    if (!customerName || customerName.length > 100) {
      return res.status(400).json({ error: 'Customer name is required.' });
    }
    if (!bookingDate) {
      return res.status(400).json({ error: 'Booking date is required.' });
    }
    if (!bookingTime) {
      return res.status(400).json({ error: 'Booking time is required.' });
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
      return res.status(400).json({ error: 'Number of guests must be between 1 and 20.' });
    }

    const bookingCode = `BK-${Date.now().toString(36).toUpperCase()}`;
    let savedBooking = null;

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('table_bookings')
        .insert({
          booking_code: bookingCode,
          table_number: tableNumber,
          customer_name: customerName,
          booking_date: bookingDate,
          booking_time: bookingTime,
          guests,
          status: 'Confirmed',
        })
        .select('*')
        .single();

      if (error) {
        return res.status(500).json({ error: `Failed to save booking: ${error.message}` });
      }
      savedBooking = data;
    } else {
      savedBooking = {
        id: fallbackBookings.length + 1,
        booking_code: bookingCode,
        table_number: tableNumber,
        customer_name: customerName,
        booking_date: bookingDate,
        booking_time: bookingTime,
        guests,
        status: 'Confirmed',
        created_at: new Date().toISOString(),
      };
      fallbackBookings.unshift(savedBooking);
    }

    // Send kitchen email notification ONLY after booking is saved; never fail the booking if email fails
    const emailResult = await sendKitchenBookingNotification(savedBooking);

    return res.status(201).json({
      booking: savedBooking,
      email_notification: emailResult,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;

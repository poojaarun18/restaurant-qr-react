import { Router } from 'express';
import { getSupabaseClient, isSupabaseConfigured } from '../supabase.js';
import { sendKitchenBookingNotification } from '../utils/mailer.js';

const router = Router();
const fallbackBookings = [];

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

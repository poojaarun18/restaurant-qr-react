import nodemailer from 'nodemailer';

function createTransporter() {
  const user = (process.env.SMTP_USER || process.env.SITE_EMAIL || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
  if (!user || !pass) {
    return null;
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

/**
 * Sends a kitchen email notification after a table booking is saved.
 * Never throws: email failures are logged without losing the saved booking.
 */
export async function sendKitchenBookingNotification(booking) {
  const transporter = createTransporter();
  const kitchenEmail = (
    process.env.KITCHEN_EMAIL ||
    process.env.SMTP_USER ||
    process.env.SITE_EMAIL ||
    ''
  ).trim();

  if (!transporter || !kitchenEmail) {
    console.warn('[Mailer] SMTP credentials or KITCHEN_EMAIL not configured. Skipping email.');
    return { sent: false, reason: 'SMTP not configured' };
  }

  const fromEmail = (process.env.SMTP_USER || process.env.SITE_EMAIL || kitchenEmail).trim();
  const bookingId = booking.booking_code || booking.id;
  const subject = `NEW TABLE BOOKING - TABLE ${booking.table_number}`;

  const text = [
    `NEW TABLE BOOKING - TABLE ${booking.table_number}`,
    `----------------------------------------`,
    `Table Number:     ${booking.table_number}`,
    `Booking ID:       ${bookingId}`,
    `Customer Name:    ${booking.customer_name}`,
    `Booking Date:     ${booking.booking_date}`,
    `Booking Time:     ${booking.booking_time}`,
    `Number of Guests: ${booking.guests}`,
    `Booking Status:   ${booking.status}`,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background: #7f1d1d; color: #ffffff; padding: 16px 20px;">
        <h2 style="margin: 0; font-size: 18px;">NEW TABLE BOOKING - TABLE ${booking.table_number}</h2>
      </div>
      <div style="padding: 20px; background: #ffffff; color: #1f2937;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; font-weight: bold;">Table Number</td><td style="padding: 8px 0;">Table ${booking.table_number}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Booking ID</td><td style="padding: 8px 0;">${bookingId}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Customer Name</td><td style="padding: 8px 0;">${booking.customer_name}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Booking Date</td><td style="padding: 8px 0;">${booking.booking_date}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Booking Time</td><td style="padding: 8px 0;">${booking.booking_time}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Number of Guests</td><td style="padding: 8px 0;">${booking.guests}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Booking Status</td><td style="padding: 8px 0;">${booking.status}</td></tr>
        </table>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Saffron & Ember" <${fromEmail}>`,
      to: kitchenEmail,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.error('[Mailer] Failed to send kitchen booking email:', error.message);
    return { sent: false, reason: error.message };
  }
}

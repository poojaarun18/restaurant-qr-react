import nodemailer from 'nodemailer';

function getKitchenEmail() {
  return (
    process.env.KITCHEN_EMAIL ||
    process.env.SMTP_USER ||
    process.env.SITE_EMAIL ||
    ''
  ).trim();
}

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

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Sends a kitchen email notification after a table booking/order is saved in Supabase.
 * Never throws: failures are logged so the saved booking is never lost or rolled back.
 */
export async function sendKitchenBookingEmail({
  tableNumber,
  bookingId,
  customerName = 'Walk-in Guest',
  bookingDate,
  bookingTime,
  guests = 'Not specified',
  status = 'New',
}) {
  try {
    const transporter = createTransporter();
    const toEmail = getKitchenEmail();

    if (!transporter || !toEmail) {
      console.warn(
        '[kitchenMailer] Email not sent: SMTP_USER, SMTP_PASS, or KITCHEN_EMAIL is missing.'
      );
      return { sent: false, reason: 'SMTP not configured' };
    }

    const fromEmail = (process.env.SMTP_USER || process.env.SITE_EMAIL || toEmail).trim();
    const subject = `NEW TABLE BOOKING - TABLE ${tableNumber}`;

    const text = [
      `New Table Booking Notification`,
      `------------------------------`,
      `Table Number    : ${tableNumber}`,
      `Booking ID      : ${bookingId}`,
      `Customer Name   : ${customerName}`,
      `Booking Date    : ${bookingDate}`,
      `Booking Time    : ${bookingTime}`,
      `Number of Guests: ${guests}`,
      `Booking Status  : ${status}`,
    ].join('\n');

    const html = `
      <div style="font-family: Arial, sans-serif; color: #1f2937; max-width: 520px; margin: 0 auto;">
        <h2 style="color: #7c2d12; margin-bottom: 12px;">New Table Booking - Table ${escapeHtml(tableNumber)}</h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Table Number</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(tableNumber)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Booking ID</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">#${escapeHtml(bookingId)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Customer Name</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(customerName)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Booking Date</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(bookingDate)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Booking Time</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(bookingTime)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Number of Guests</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(guests)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Booking Status</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(status)}</td></tr>
        </table>
      </div>
    `;

    const info = await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject,
      text,
      html,
    });

    console.log(
      `[kitchenMailer] Kitchen notification sent for Table ${tableNumber} (Booking #${bookingId}): ${info.messageId}`
    );
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error(
      `[kitchenMailer] Failed to send kitchen email for Table ${tableNumber} (Booking #${bookingId}):`,
      err?.message || err
    );
    return { sent: false, error: err?.message || String(err) };
  }
}

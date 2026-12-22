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

/**
 * Sends a kitchen email notification after a QR food order is saved in Supabase.
 * Never throws: failures are logged so the saved order is never lost or rolled back.
 */
export async function sendKitchenOrderEmail({
  orderId,
  tableNumber,
  customerName = '',
  customerEmail = '',
  orderDate,
  orderTime,
  items = [],
  total = 0,
}) {
  try {
    const transporter = createTransporter();
    const toEmail = getKitchenEmail();

    if (!transporter || !toEmail) {
      console.warn(
        '[kitchenMailer] Order email not sent: SMTP_USER, SMTP_PASS, or KITCHEN_EMAIL is missing.'
      );
      return { sent: false, reason: 'SMTP not configured' };
    }

    const fromEmail = (process.env.SMTP_USER || process.env.SITE_EMAIL || toEmail).trim();
    const subject = `NEW FOOD ORDER - TABLE ${tableNumber}`;

    const itemLines = items.map((item, idx) => {
      const unitPrice = Number(item.price ?? 0);
      const qty = Number(item.quantity ?? 0);
      const subtotal = Math.round(unitPrice * qty * 100) / 100;
      const noteText = item.note ? ` | Note: ${item.note}` : '';
      return `${idx + 1}. ${item.name} | Qty: ${qty} | Unit Price: ₹${unitPrice} | Subtotal: ₹${subtotal}${noteText}`;
    });

    const specialNotes = items
      .filter((item) => item.note)
      .map((item) => `${item.name}: ${item.note}`);

    const text = [
      `NEW FOOD ORDER RECEIVED`,
      ``,
      `Order ID: ORD-${orderId}`,
      `Table Number: TABLE ${tableNumber}`,
      ...(customerName ? [`Customer Name: ${customerName}`] : []),
      ...(customerEmail ? [`Customer Email: ${customerEmail}`] : []),
      `Order Date: ${orderDate}`,
      `Order Time: ${orderTime}`,
      ``,
      `ORDER ITEMS:`,
      ...itemLines,
      ``,
      `Special Instructions: ${specialNotes.length > 0 ? specialNotes.join('; ') : 'None'}`,
      ``,
      `Total Amount: ₹${total}`,
      ``,
      `Please prepare this order.`,
    ].join('\n');

    const itemRowsHtml = items
      .map((item, idx) => {
        const unitPrice = Number(item.price ?? 0);
        const qty = Number(item.quantity ?? 0);
        const subtotal = Math.round(unitPrice * qty * 100) / 100;
        return `
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${idx + 1}. ${escapeHtml(item.name)}${
              item.note ? `<br><small style="color:#6b7280;">Note: ${escapeHtml(item.note)}</small>` : ''
            }</td>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${escapeHtml(qty)}</td>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹${escapeHtml(unitPrice)}</td>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹${escapeHtml(subtotal)}</td>
          </tr>`;
      })
      .join('');

    const html = `
      <div style="font-family: Arial, sans-serif; color: #1f2937; max-width: 560px; margin: 0 auto;">
        <h2 style="color: #7c2d12; margin-bottom: 8px;">New Food Order - TABLE ${escapeHtml(tableNumber)}</h2>
        <p style="margin-top: 0;">Hello Kitchen Team,<br>A new food order has been received.</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 16px;">
          <tr><td style="padding: 6px 0; font-weight: bold;">Order ID:</td><td style="padding: 6px 0;">ORD-${escapeHtml(orderId)}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">Table Number:</td><td style="padding: 6px 0; font-weight: bold; color: #9a3412;">TABLE ${escapeHtml(tableNumber)}</td></tr>
          ${
            customerName
              ? `<tr><td style="padding: 6px 0; font-weight: bold;">Customer Name:</td><td style="padding: 6px 0;">${escapeHtml(customerName)}</td></tr>`
              : ''
          }
          ${
            customerEmail
              ? `<tr><td style="padding: 6px 0; font-weight: bold;">Customer Email:</td><td style="padding: 6px 0;">${escapeHtml(customerEmail)}</td></tr>`
              : ''
          }
          <tr><td style="padding: 6px 0; font-weight: bold;">Order Date &amp; Time:</td><td style="padding: 6px 0;">${escapeHtml(orderDate)}, ${escapeHtml(orderTime)}</td></tr>
        </table>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 16px;">
          <thead>
            <tr style="background: #f3f4f6;">
              <th style="padding: 8px; text-align: left;">Item</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Unit Price</th>
              <th style="padding: 8px; text-align: right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemRowsHtml}
          </tbody>
        </table>
        <p style="font-size: 14px; margin: 8px 0;"><strong>Special Instructions:</strong> ${
          specialNotes.length > 0 ? escapeHtml(specialNotes.join('; ')) : 'None'
        }</p>
        <p style="font-size: 16px; font-weight: bold; color: #111827; margin-top: 12px;">Total Amount: ₹${escapeHtml(total)}</p>
        <p style="color: #4b5563;">Please prepare this order.</p>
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
      `[kitchenMailer] Kitchen order email sent for Table ${tableNumber} (ORD-${orderId}): ${info.messageId}`
    );
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error(
      `[kitchenMailer] Failed to send kitchen order email for Table ${tableNumber} (ORD-${orderId}):`,
      err?.message || err
    );
    return { sent: false, error: err?.message || String(err) };
  }
}

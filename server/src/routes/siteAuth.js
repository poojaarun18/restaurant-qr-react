import { Router } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { getJwtSecret } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const stateFile = process.env.VERCEL
  ? '/tmp/site-auth.json'
  : path.resolve(__dirname, '../../data/site-auth.json');

const router = Router();

let activeOtp = null; // { code, expiresAt }
let inMemoryPassword = null;

function getSiteEmail() {
  return (process.env.SITE_EMAIL || process.env.SMTP_USER || 'poojaarun18a@gmail.com')
    .trim()
    .toLowerCase();
}

function getCurrentPassword() {
  if (inMemoryPassword) return inMemoryPassword;
  try {
    if (fs.existsSync(stateFile)) {
      const saved = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
      if (typeof saved?.password === 'string' && saved.password.length > 0) {
        inMemoryPassword = saved.password;
        return inMemoryPassword;
      }
    }
  } catch {
    // Ignore read errors
  }
  return (process.env.SITE_PASSWORD || process.env.ADMIN_PASSWORD || 'admin123').trim();
}

function savePassword(nextPassword) {
  inMemoryPassword = nextPassword;
  try {
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify({ password: nextPassword }), 'utf8');
  } catch {
    // Ignore write errors on read-only environments
  }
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

router.post('/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const expectedEmail = getSiteEmail();
  const expectedPassword = getCurrentPassword();

  if (email !== expectedEmail || password !== expectedPassword) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = jwt.sign({ role: 'site_user', email: expectedEmail }, getJwtSecret(), {
    expiresIn: '24h',
  });

  return res.json({ token, email: expectedEmail });
});

router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (payload?.role !== 'site_user') {
      return res.status(403).json({ error: 'Invalid site session' });
    }
    return res.json({ ok: true, email: payload.email });
  } catch {
    return res.status(401).json({ error: 'Session expired' });
  }
});

router.post('/forgot-password', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const expectedEmail = getSiteEmail();

  if (!email) {
    return res.status(400).json({ error: 'Please enter your registered website email.' });
  }
  if (email !== expectedEmail) {
    return res.status(404).json({ error: 'This email is not registered for this website.' });
  }

  const transporter = createTransporter();
  if (!transporter) {
    return res.status(500).json({
      error: 'Email service (SMTP) is not configured. Set SMTP_USER and SMTP_PASS in .env.',
    });
  }

  const code = String(crypto.randomInt(100000, 999999));
  activeOtp = {
    code,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
  };

  try {
    await transporter.sendMail({
      from: `"Saffron & Ember" <${process.env.SMTP_USER || expectedEmail}>`,
      to: expectedEmail,
      subject: 'Your Saffron & Ember Password Reset Code',
      text: `Your 6-digit password reset verification code is: ${code}\n\nThis code expires in 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 24px; background: #F5EFE6; color: #2C1D14; border-radius: 12px;">
          <h2 style="margin: 0 0 12px; color: #6E1D1B;">Saffron &amp; Ember — Password Reset</h2>
          <p style="margin: 0 0 16px;">Use the verification code below to reset your website password:</p>
          <div style="display: inline-block; padding: 12px 24px; background: #2C1D14; color: #E6B85C; font-size: 28px; font-weight: bold; letter-spacing: 6px; border-radius: 8px;">
            ${code}
          </div>
          <p style="margin: 16px 0 0; font-size: 12px; color: #6B5B5E;">This code expires in 10 minutes. If you did not request this, please ignore this email.</p>
        </div>
      `,
    });

    return res.json({
      ok: true,
      message: `A 6-digit verification code has been sent to ${expectedEmail}.`,
    });
  } catch (err) {
    console.error('[SMTP Error]', err);
    return res.status(500).json({ error: 'Failed to send reset email. Check SMTP credentials.' });
  }
});

router.post('/reset-password', (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!code || !newPassword) {
    return res.status(400).json({ error: 'Verification code and new password are required.' });
  }
  if (newPassword.length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters.' });
  }
  if (!activeOtp || Date.now() > activeOtp.expiresAt) {
    activeOtp = null;
    return res.status(400).json({ error: 'Verification code expired. Please request a new code.' });
  }
  if (code !== activeOtp.code) {
    return res.status(400).json({ error: 'Invalid verification code.' });
  }

  savePassword(newPassword);
  activeOtp = null;

  return res.json({
    ok: true,
    message: 'Password updated successfully. You can now sign in with your new password.',
  });
});

export default router;

import { Router } from 'express';
import { requireRole, signAuthToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', (req, res) => {
  const { role, password } = req.body ?? {};
  if (role !== 'kitchen' && role !== 'admin') {
    return res.status(400).json({ error: 'Role must be "kitchen" or "admin"' });
  }
  if (typeof password !== 'string' || !password.trim()) {
    return res.status(400).json({ error: 'Password is required' });
  }

  const kitchenPassword = process.env.KITCHEN_PASSWORD || 'kitchen123';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  if (role === 'kitchen') {
    if (password !== kitchenPassword && password !== adminPassword) {
      return res.status(401).json({ error: 'Invalid kitchen password' });
    }
    const grantedRole = password === adminPassword ? 'admin' : 'kitchen';
    return res.json({ token: signAuthToken(grantedRole), role: grantedRole });
  }

  if (password !== adminPassword) {
    return res.status(401).json({ error: 'Invalid admin password' });
  }
  return res.json({ token: signAuthToken('admin'), role: 'admin' });
});

router.get('/me', requireRole(['kitchen', 'admin']), (req, res) => {
  res.json({ role: req.user.role });
});

export default router;

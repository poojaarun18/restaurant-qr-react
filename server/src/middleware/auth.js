import jwt from 'jsonwebtoken';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'ember-bistro-dev-secret';
}

export function signAuthToken(role) {
  return jwt.sign({ role }, getJwtSecret(), { expiresIn: '24h' });
}

export function signTableToken(tableNumber) {
  return jwt.sign({ role: 'guest', table_number: Number(tableNumber) }, getJwtSecret(), {
    expiresIn: '12h',
  });
}

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (typeof req.query.token === 'string' && req.query.token.trim()) {
    return req.query.token.trim();
  }
  return null;
}

export function requireRole(allowedRoles) {
  return (req, res, next) => {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    try {
      const payload = jwt.verify(token, getJwtSecret());
      if (!payload?.role || !allowedRoles.includes(payload.role)) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
      req.user = payload;
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired session token' });
    }
  };
}

export function requireTableSession(req, res, next) {
  const tableToken =
    typeof req.headers['x-table-token'] === 'string' ? req.headers['x-table-token'].trim() : '';

  if (!tableToken) {
    return res.status(401).json({
      error: 'Verified table session required. Please scan your table QR code or select a table.',
    });
  }

  try {
    const payload = jwt.verify(tableToken, getJwtSecret());
    if (payload?.role !== 'guest' || !Number.isInteger(payload.table_number)) {
      return res.status(403).json({ error: 'Invalid table session.' });
    }
    req.tableSession = payload;
    return next();
  } catch {
    return res.status(401).json({
      error: 'Your table session has expired. Please re-scan your table QR or select a table.',
    });
  }
}

export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

export function createRateLimiter({ windowMs = 60_000, max = 30 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const record = hits.get(key);
    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    record.count += 1;
    if (record.count > max) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
      });
    }
    return next();
  };
}

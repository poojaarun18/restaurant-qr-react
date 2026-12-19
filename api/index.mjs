import app from '../server/src/app.js';

export default function handler(req, res) {
  const parsed = new URL(req.url, 'http://localhost');
  const forwardedPath = parsed.searchParams.get('__path');
  if (forwardedPath) {
    parsed.searchParams.delete('__path');
    const qs = parsed.searchParams.toString();
    const cleanPath = forwardedPath.startsWith('/') ? forwardedPath : `/${forwardedPath}`;
    req.url = `/api${cleanPath}${qs ? `?${qs}` : ''}`;
  }
  return app(req, res);
}

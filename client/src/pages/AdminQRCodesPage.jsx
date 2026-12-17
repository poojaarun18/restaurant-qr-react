import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, ArrowLeft, Loader2, RefreshCw, AlertCircle, Wifi } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { ProtectedRoute } from '../components/ProtectedRoute';

function QRCodesSheet() {
  const { token } = useAuth();
  const [baseUrl, setBaseUrl] = useState(() => window.location.origin);
  const [qrCards, setQrCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const generateAllQRs = useCallback(
    async (originOverride) => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const targetOrigin = (originOverride ?? baseUrl).trim().replace(/\/+$/, '');
        const tableRes = await apiFetch('/admin/tables', { token });
        const tables = tableRes.tables || [];
        const generated = await Promise.all(
          tables.map((t) =>
            apiFetch(
              `/admin/qr/${t.table_number}?baseUrl=${encodeURIComponent(targetOrigin)}`,
              { token }
            )
          )
        );
        setQrCards(generated);
      } catch (err) {
        setError(err.message || 'Failed to generate QR codes.');
      } finally {
        setLoading(false);
      }
    },
    [token, baseUrl]
  );

  useEffect(() => {
    generateAllQRs();
  }, [token]);

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar
        subtitle="Table QR Generator"
        rightSlot={
          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Admin
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-ember-500/20 hover:from-ember-600 hover:to-amber-600"
            >
              <Printer className="h-4 w-4" />
              Print QR Codes
            </button>
          </div>
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
        <section className="no-print glass-panel p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-extrabold text-white">Printable Table QR Sheet</h1>
              <p className="text-xs text-zinc-400">
                Each QR code links directly to <code>{baseUrl}/menu?table=&lt;N&gt;</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-4 py-2.5 text-sm font-bold text-white hover:from-ember-600 hover:to-amber-600"
            >
              <Printer className="h-4 w-4" />
              Print Sheet
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              generateAllQRs(baseUrl);
            }}
            className="flex flex-wrap items-center gap-2 pt-1"
          >
            <div className="relative flex-1 min-w-[260px]">
              <Wifi className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300" />
              <input
                type="url"
                required
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="http://192.168.1.42:5173"
                className="glass-input w-full py-2.5 pl-10 pr-4 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:border-amber-400/50"
            >
              <RefreshCw className="h-4 w-4" />
              Regenerate QRs
            </button>
          </form>

          <p className="text-xs text-zinc-400">
            Tip for mobile scanning on hotel Wi-Fi: replace <code>localhost</code> with your
            laptop&apos;s local IPv4 address (e.g. <code>http://192.168.1.42:5173</code>) and click{' '}
            <strong>Regenerate QRs</strong> before printing.
          </p>
        </section>

        {error && (
          <div className="no-print glass-panel flex items-center gap-3 border-rose-500/40 bg-rose-500/15 p-4 text-sm text-rose-200">
            <AlertCircle className="h-5 w-5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="glass-panel flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
          </div>
        ) : (
          <div className="qr-print-grid grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {qrCards.map((card) => (
              <div
                key={card.table_number}
                className="qr-print-card glass-card flex flex-col items-center p-5 text-center"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  Saffron & Ember
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">Scan to Order Menu</p>

                <div className="my-4 rounded-xl bg-white p-3 shadow-inner">
                  <img
                    src={card.qr_data_url}
                    alt={`QR Code for Table ${card.table_number}`}
                    className="h-44 w-44"
                  />
                </div>

                <h2 className="text-2xl font-black tracking-tight text-white">
                  Table {card.table_number}
                </h2>
                <p className="no-print mt-1 break-all text-[10px] text-zinc-500">{card.url}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export function AdminQRCodesPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <QRCodesSheet />
    </ProtectedRoute>
  );
}

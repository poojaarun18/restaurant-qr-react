import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Loader2,
  AlertCircle,
  Radio,
  UtensilsCrossed,
  RefreshCw,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useSSE } from '../hooks/useSSE';
import { Navbar } from '../components/Navbar';
import { OrderStatusStepper } from '../components/OrderStatusStepper';
import { formatCurrency, formatDateTime } from '../utils/format';

export function OrderStatusPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrder = useCallback(async () => {
    try {
      const data = await apiFetch(`/orders/${id}`);
      setOrder(data.order);
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to load order.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    fetchOrder();
  }, [fetchOrder]);

  const { connectionMode } = useSSE({
    url: id ? `/api/orders/${id}/stream` : null,
    enabled: Boolean(id && !error),
    pollFn: fetchOrder,
    pollIntervalMs: 5000,
    events: {
      order: (updatedOrder) => {
        setOrder(updatedOrder);
        setLoading(false);
        setError(null);
      },
    },
  });

  if (loading && !order) {
    return (
      <div className="min-h-screen text-zinc-100">
        <Navbar subtitle="Order Tracker" />
        <div className="flex h-[65vh] flex-col items-center justify-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-ember-500" />
          <p className="text-sm text-zinc-400">Loading your order status...</p>
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="min-h-screen text-zinc-100">
        <Navbar subtitle="Order Tracker" />
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="glass-panel p-8 border-rose-500/30">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
            <h1 className="mt-3 text-xl font-bold text-white">Order Not Found</h1>
            <p className="mt-2 text-sm text-zinc-400">{error}</p>
            <button
              type="button"
              onClick={fetchOrder}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-ember-500 px-5 py-2.5 text-sm font-bold text-white"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar
        tableNumber={order?.table_number}
        subtitle={`Order #${order?.id}`}
        rightSlot={
          order?.table_number ? (
            <Link
              to={`/menu?table=${order.table_number}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-3 py-2 text-xs font-bold text-white hover:from-ember-600 hover:to-amber-600 transition-colors"
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Order More
            </Link>
          ) : null
        }
      />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6">
        <div className="glass-panel p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Live Kitchen Status
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                Order <span className="font-mono text-amber-300">#{order.id}</span>
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                Placed {formatDateTime(order.created_at)} • Table {order.table_number}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span
                data-testid="order-status-badge"
                className="rounded-full border border-amber-400/40 bg-ember-500/20 px-4 py-1.5 text-sm font-bold text-amber-300"
              >
                {order.status}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold border ${
                  connectionMode === 'live'
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                    : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
                }`}
              >
                <Radio className="h-3 w-3" />
                {connectionMode === 'live' ? 'Live SSE' : 'Polling (5s)'}
              </span>
            </div>
          </div>

          <OrderStatusStepper status={order.status} />
        </div>

        <section className="glass-panel p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Order Summary</h2>
          <ul className="divide-y divide-white/10">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-bold text-white">
                    <span className="mr-2 font-mono text-amber-300">{item.quantity}x</span>
                    {item.name}
                  </p>
                  {item.note && (
                    <p className="mt-1 text-xs text-amber-300">Note: {item.note}</p>
                  )}
                </div>
                <span className="text-sm font-semibold text-zinc-200">
                  {formatCurrency(item.unit_price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-base font-bold text-zinc-200">Total Bill (INR)</span>
            <span className="text-xl font-extrabold text-amber-300">
              {formatCurrency(order.total)}
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}

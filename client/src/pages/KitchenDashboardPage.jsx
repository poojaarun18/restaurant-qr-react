import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Radio, Volume2, VolumeX, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSSE } from '../hooks/useSSE';
import { Navbar } from '../components/Navbar';
import { OrderCard } from '../components/OrderCard';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { playNewOrderChime } from '../utils/format';

const COLUMNS = [
  {
    status: 'New',
    title: 'New Orders',
    headerClass: 'border-ember-400/40 text-amber-300',
    panelClass: 'border-ember-500/25 bg-ember-500/[0.04]',
  },
  {
    status: 'Preparing',
    title: 'Preparing',
    headerClass: 'border-amber-400/40 text-amber-200',
    panelClass: 'border-amber-500/20 bg-amber-500/[0.03]',
  },
  {
    status: 'Ready',
    title: 'Ready to Serve',
    headerClass: 'border-emerald-400/40 text-emerald-300',
    panelClass: 'border-emerald-500/20 bg-emerald-500/[0.03]',
  },
  {
    status: 'Served',
    title: 'Served Today',
    headerClass: 'border-white/15 text-zinc-300',
    panelClass: 'border-white/10 bg-white/[0.03]',
  },
];

function KitchenBoard() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [highlightedIds, setHighlightedIds] = useState(() => new Set());

  const knownOrderIdsRef = useRef(new Set());
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const markNewHighlight = useCallback((orderId) => {
    setHighlightedIds((prev) => {
      const next = new Set(prev);
      next.add(orderId);
      return next;
    });
    setTimeout(() => {
      setHighlightedIds((prev) => {
        const next = new Set(prev);
        next.delete(orderId);
        return next;
      });
    }, 5500);
  }, []);

  const syncOrders = useCallback(
    (incomingOrders, notifyNew = false) => {
      let hasNew = false;
      for (const order of incomingOrders) {
        if (!knownOrderIdsRef.current.has(order.id)) {
          knownOrderIdsRef.current.add(order.id);
          if (notifyNew && order.status === 'New') {
            hasNew = true;
            markNewHighlight(order.id);
          }
        }
      }
      if (hasNew && soundEnabledRef.current) {
        playNewOrderChime();
      }
      setOrders(incomingOrders);
    },
    [markNewHighlight]
  );

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch('/kitchen/orders', { token });
      const initialLoad = knownOrderIdsRef.current.size === 0;
      syncOrders(data.orders || [], !initialLoad);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load kitchen orders.');
    } finally {
      setLoading(false);
    }
  }, [token, syncOrders]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const { connectionMode } = useSSE({
    url: token ? `/api/kitchen/stream?token=${encodeURIComponent(token)}` : null,
    enabled: Boolean(token),
    pollFn: fetchOrders,
    pollIntervalMs: 5000,
    events: {
      snapshot: (payload) => {
        const initialLoad = knownOrderIdsRef.current.size === 0;
        syncOrders(payload.orders || [], !initialLoad);
        setLoading(false);
        setError(null);
      },
      order_created: (newOrder) => {
        const isFirstTime = !knownOrderIdsRef.current.has(newOrder.id);
        knownOrderIdsRef.current.add(newOrder.id);
        if (isFirstTime) {
          if (soundEnabledRef.current) {
            playNewOrderChime();
          }
          markNewHighlight(newOrder.id);
        }
        setOrders((prev) => {
          const exists = prev.some((o) => o.id === newOrder.id);
          if (exists) {
            return prev.map((o) => (o.id === newOrder.id ? newOrder : o));
          }
          return [...prev, newOrder];
        });
      },
      order_updated: (updatedOrder) => {
        knownOrderIdsRef.current.add(updatedOrder.id);
        setOrders((prev) => {
          const exists = prev.some((o) => o.id === updatedOrder.id);
          if (exists) {
            return prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o));
          }
          return [...prev, updatedOrder];
        });
      },
    },
  });

  async function handleStatusChange(orderId, nextStatus) {
    setUpdatingId(orderId);
    setError(null);
    try {
      const data = await apiFetch(`/orders/${orderId}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
    } catch (err) {
      setError(err.message || 'Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  }

  const ordersByStatus = useMemo(() => {
    const grouped = { New: [], Preparing: [], Ready: [], Served: [] };
    for (const order of orders) {
      if (grouped[order.status]) {
        grouped[order.status].push(order);
      }
    }
    return grouped;
  }, [orders]);

  return (
    <div className="min-h-screen text-zinc-100">
      <Navbar
        subtitle="Kitchen Glass Display"
        rightSlot={
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${
                connectionMode === 'live'
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
              }`}
            >
              <Radio className="h-3 w-3" />
              {connectionMode === 'live' ? 'Live SSE' : 'Polling (5s)'}
            </span>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors ${
                soundEnabled
                  ? 'border-amber-400/40 bg-ember-500/20 text-amber-300'
                  : 'border-white/15 bg-white/[0.05] text-zinc-400'
              }`}
              title="Toggle new order alert chime"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
          </div>
        }
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-5">
        {/* Glassy Kitchen Summary KPIs */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col.status} className="glass-panel px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {col.title}
              </span>
              <span className="font-mono text-2xl font-black text-white">
                {ordersByStatus[col.status].length}
              </span>
            </div>
          ))}
        </div>

        {error && (
          <div className="glass-panel flex items-center justify-between gap-3 border-rose-500/40 bg-rose-500/15 p-4 text-sm text-rose-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-400" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="glass-panel flex h-64 items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
            <span className="text-sm text-zinc-400">Connecting to kitchen queue...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {COLUMNS.map((col) => {
              const colOrders = ordersByStatus[col.status] || [];
              return (
                <section
                  key={col.status}
                  data-testid={`kitchen-col-${col.status}`}
                  className={`flex flex-col rounded-2xl border p-4 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] ${col.panelClass}`}
                >
                  <div
                    className={`mb-3.5 flex items-center justify-between border-b pb-2.5 ${col.headerClass}`}
                  >
                    <h2 className="text-sm font-extrabold uppercase tracking-wider">
                      {col.title}
                    </h2>
                    <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                      {colOrders.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {colOrders.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/15 bg-black/20 py-10 text-center text-xs text-zinc-500">
                        No {col.status.toLowerCase()} orders
                      </div>
                    ) : (
                      colOrders.map((order) => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          onStatusChange={handleStatusChange}
                          updatingId={updatingId}
                          isHighlighted={highlightedIds.has(order.id)}
                        />
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export function KitchenDashboardPage() {
  return (
    <ProtectedRoute requiredRole="kitchen">
      <KitchenBoard />
    </ProtectedRoute>
  );
}

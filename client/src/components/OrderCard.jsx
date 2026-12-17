import { Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatTime } from '../utils/format';

const NEXT_ACTION = {
  New: {
    nextStatus: 'Preparing',
    label: 'Start Preparing',
    color: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-amber-500/25',
  },
  Preparing: {
    nextStatus: 'Ready',
    label: 'Mark Ready',
    color: 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-emerald-500/25',
  },
  Ready: {
    nextStatus: 'Served',
    label: 'Mark Served',
    color: 'bg-gradient-to-r from-ember-500 to-rose-500 hover:from-ember-600 hover:to-rose-600 shadow-ember-500/25',
  },
  Served: null,
};

export function OrderCard({ order, onStatusChange, updatingId, isHighlighted }) {
  const action = NEXT_ACTION[order.status];
  const isUpdating = updatingId === order.id;

  return (
    <article
      data-testid={`kitchen-order-${order.id}`}
      className={`rounded-2xl border bg-white/[0.06] p-4 backdrop-blur-xl shadow-lg transition-all ${
        isHighlighted
          ? 'border-ember-400 animate-new-order bg-ember-500/10'
          : 'border-white/15 hover:border-white/25'
      }`}
    >
      <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <span className="inline-block rounded-xl border border-amber-400/40 bg-gradient-to-r from-ember-500/25 to-amber-500/20 px-3 py-1 text-xl font-black tracking-tight text-amber-300 shadow-inner">
            TABLE {order.table_number}
          </span>
          <p className="mt-1.5 text-xs font-semibold text-zinc-400">
            Order <span className="font-mono text-zinc-200">#{order.id}</span>
          </p>
        </div>

        <div className="text-right">
          <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/35 px-2.5 py-1 text-xs font-medium text-zinc-300">
            <Clock className="h-3.5 w-3.5 text-amber-400" />
            <span>{formatTime(order.created_at)}</span>
          </div>
          <p className="mt-1.5 text-sm font-extrabold text-white">
            {formatCurrency(order.total)}
          </p>
        </div>
      </div>

      <ul className="my-3 space-y-2">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="rounded-xl border border-white/10 bg-black/30 px-3 py-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-white">
                <span className="mr-1.5 inline-block rounded bg-ember-500/25 px-1.5 py-0.5 font-mono text-xs text-amber-300">
                  {item.quantity}x
                </span>
                {item.name}
              </span>
            </div>
            {item.note && (
              <p className="mt-1.5 rounded-lg border border-amber-400/25 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-200">
                Note: {item.note}
              </p>
            )}
          </li>
        ))}
      </ul>

      {action ? (
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onStatusChange(order.id, action.nextStatus)}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 ${action.color}`}
        >
          <span>{isUpdating ? 'Updating...' : action.label}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      ) : (
        <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 py-2 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          Served to Table {order.table_number}
        </div>
      )}
    </article>
  );
}

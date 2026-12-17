import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/format';

export function CartDrawer({ isOpen, onClose, tableNumber }) {
  const { items, totalCount, estimatedSubtotal, updateQuantity, updateNote, removeItem } =
    useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/15 bg-zinc-950/85 backdrop-blur-2xl shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white">Your Order</h2>
              {tableNumber && (
                <p className="text-xs font-semibold text-amber-300">Table {tableNumber}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-zinc-400">
              <ShoppingBag className="h-12 w-12 text-zinc-600 mb-3" />
              <p className="font-semibold text-zinc-200">Your cart is empty</p>
              <p className="mt-1 text-sm text-zinc-500">
                Add dishes from the menu to start your order.
              </p>
            </div>
          ) : (
            items.map(({ menuItem, quantity, note }) => (
              <div
                key={menuItem.id}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 space-y-2.5 backdrop-blur-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">{menuItem.name}</h3>
                    <p className="text-xs font-semibold text-amber-300">
                      {formatCurrency(menuItem.price)} each
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(menuItem.id)}
                    aria-label={`Remove ${menuItem.name}`}
                    className="rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-md bg-ember-500 text-white hover:bg-ember-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="text-sm font-bold text-white">
                    {formatCurrency(menuItem.price * quantity)}
                  </span>
                </div>

                <input
                  type="text"
                  value={note}
                  onChange={(e) => updateNote(menuItem.id, e.target.value)}
                  placeholder="Kitchen note (e.g., less spicy)..."
                  maxLength={200}
                  className="glass-input w-full px-2.5 py-1.5 text-xs"
                />
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-white/10 bg-black/50 p-5 space-y-3 backdrop-blur-xl">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">
                Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'})
              </span>
              <span className="text-lg font-extrabold text-amber-300">
                {formatCurrency(estimatedSubtotal)}
              </span>
            </div>
            <Link
              to="/cart"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-ember-500/25 hover:from-ember-600 hover:to-amber-600 transition-all"
            >
              Review & Place Order
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

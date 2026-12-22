import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useTableNumber } from '../hooks/useTableNumber';
import { useCart } from '../hooks/useCart';
import { Navbar } from '../components/Navbar';
import { formatCurrency } from '../utils/format';

export function CartPage() {
  const navigate = useNavigate();
  const { tableNumber, loading: tableLoading, error: tableError, isValid } = useTableNumber();
  const {
    items,
    totalCount,
    estimatedSubtotal,
    updateQuantity,
    updateNote,
    removeItem,
    clearCart,
  } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  async function handlePlaceOrder() {
    if (!isValid || items.length === 0) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      let verifiedCustomer = null;
      try {
        const saved = sessionStorage.getItem('restaurant_verified_customer');
        verifiedCustomer = saved ? JSON.parse(saved) : null;
      } catch {
        verifiedCustomer = null;
      }

      const payload = {
        table_number: tableNumber,
        customer_name: verifiedCustomer?.name || '',
        customer_email: verifiedCustomer?.email || '',
        items: items.map(({ menuItem, quantity, note }) => ({
          menu_item_id: menuItem.id,
          quantity,
          note: note.trim(),
        })),
      };

      const data = await apiFetch('/orders', {
        method: 'POST',
        body: payload,
      });

      clearCart();
      navigate(`/order/${data.order.id}`);
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (tableLoading) {
    return (
      <div className="min-h-screen text-zinc-100">
        <Navbar subtitle="Review Order" />
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
        </div>
      </div>
    );
  }

  if (!isValid || tableError) {
    return (
      <div className="min-h-screen text-zinc-100">
        <Navbar subtitle="Review Order" />
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="glass-panel p-6">
            <AlertCircle className="mx-auto h-10 w-10 text-amber-400" />
            <h1 className="mt-3 text-xl font-bold text-white">Table Not Detected</h1>
            <p className="mt-2 text-sm text-zinc-400">{tableError}</p>
            <Link
              to="/"
              className="mt-5 inline-block rounded-xl bg-red-900 px-5 py-2.5 text-sm font-bold text-white"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar
        tableNumber={tableNumber}
        subtitle="Order Review"
        rightSlot={
          <Link
            to={`/menu?table=${tableNumber}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Menu
          </Link>
        }
      />

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Review Your Order</h1>
            <p className="text-sm text-zinc-400">
              Ordering for <strong className="text-amber-700">Table {tableNumber}</strong>
            </p>
          </div>
          <Link
            to={`/menu?table=${tableNumber}`}
            className="text-sm font-semibold text-amber-700 hover:text-amber-700"
          >
            + Add more dishes
          </Link>
        </div>

        {submitError && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/15 p-4 text-sm text-rose-200 backdrop-blur-md">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            <p>{submitError}</p>
          </div>
        )}

        {items.length === 0 ? (
          <div className="glass-panel p-10 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-zinc-600" />
            <h2 className="mt-4 text-lg font-bold text-white">Your cart is empty</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Explore the menu and add dishes to your table&apos;s order.
            </p>
            <Link
              to={`/menu?table=${tableNumber}`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-900 px-6 py-3 text-sm font-bold text-white hover:bg-red-950 transition-colors"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-3">
              {items.map(({ menuItem, quantity, note }) => (
                <div
                  key={menuItem.id}
                  className="glass-card p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={menuItem.image_url || '/images/default-dish.jpg'}
                        alt={menuItem.name}
                        className="h-14 w-14 rounded-xl object-cover bg-zinc-900"
                      />
                      <div>
                        <h3 className="text-base font-bold text-white">{menuItem.name}</h3>
                        <p className="text-xs text-zinc-400">
                          {formatCurrency(menuItem.price)} each
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(menuItem.id)}
                      aria-label={`Remove ${menuItem.name}`}
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/10 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="inline-flex items-center rounded-xl border border-white/10 bg-black/40 p-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-ember-500 text-white hover:bg-ember-600"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <span className="text-base font-extrabold text-amber-700">
                      {formatCurrency(menuItem.price * quantity)}
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Special Instructions / Note
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => updateNote(menuItem.id, e.target.value)}
                      placeholder="e.g., less spicy, no onion/garlic, extra butter..."
                      maxLength={200}
                      className="glass-input w-full px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="glass-panel p-5 space-y-4">
              <div className="flex items-center justify-between text-sm text-zinc-400">
                <span>Items ({totalCount})</span>
                <span>{formatCurrency(estimatedSubtotal)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-base font-bold text-white">Grand Total (INR)</span>
                <span className="text-2xl font-extrabold text-amber-700">
                  {formatCurrency(estimatedSubtotal)}
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                Final total is verified by the server when your order is sent to the kitchen.
              </p>

              <button
                type="button"
                data-testid="place-order-btn"
                disabled={submitting}
                onClick={handlePlaceOrder}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-900 px-6 py-4 text-base font-bold text-white shadow-xl shadow-ember-500/25 hover:bg-red-950 transition-all active:scale-[0.99] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Sending to Kitchen...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    Place Order for Table {tableNumber}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

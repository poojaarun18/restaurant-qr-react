import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  AlertTriangle,
  Loader2,
  Leaf,
  QrCode,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useTableNumber } from '../hooks/useTableNumber';
import { useCart } from '../hooks/useCart';
import { Navbar } from '../components/Navbar';
import { CategoryTabs } from '../components/CategoryTabs';
import { MenuItemCard } from '../components/MenuItemCard';
import { CartDrawer } from '../components/CartDrawer';
import { formatCurrency } from '../utils/format';

export function MenuPage() {
  const { tableNumber, loading: tableLoading, error: tableError, isValid } = useTableNumber();
  const {
    items: cartItems,
    addItem,
    updateQuantity,
    updateNote,
    totalCount,
    estimatedSubtotal,
  } = useCart();

  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState(null);

  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // QR Scan Customer Registration with Email OTP Verification
  const [verifiedCustomer, setVerifiedCustomer] = useState(() => {
    try {
      const saved = sessionStorage.getItem('restaurant_verified_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [regStep, setRegStep] = useState('form'); // 'form' | 'otp'
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [regOtp, setRegOtp] = useState('');
  const [regOtpToken, setRegOtpToken] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [regMessage, setRegMessage] = useState('');
  const [regCooldown, setRegCooldown] = useState(0);
  const [regExpirySeconds, setRegExpirySeconds] = useState(0);

  useEffect(() => {
    if (regCooldown <= 0 && regExpirySeconds <= 0) return;
    const timer = setInterval(() => {
      setRegCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setRegExpirySeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [regCooldown, regExpirySeconds]);

  const isCustomerVerified =
    Boolean(verifiedCustomer?.email) &&
    Number(verifiedCustomer?.table_number) === Number(tableNumber);

  const handleSendRegistrationOtp = async (e) => {
    if (e) e.preventDefault();
    setRegError('');
    setRegMessage('');
    setRegLoading(true);
    try {
      const res = await apiFetch('/tables/register/request-otp', {
        method: 'POST',
        body: JSON.stringify({
          table_number: tableNumber,
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim(),
        }),
      });
      setRegMessage('OTP sent successfully. Please check your email.');
      setRegOtpToken(res.otpToken || '');
      setRegCooldown(res.resendCooldownSeconds || 30);
      setRegExpirySeconds(res.expiresInSeconds || 300);
      setRegStep('otp');
    } catch (err) {
      setRegError(err.message || 'Failed to send OTP.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleVerifyRegistrationOtp = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegLoading(true);
    try {
      const res = await apiFetch('/tables/register/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          table_number: tableNumber,
          customer_email: customerEmail.trim(),
          otp: regOtp.trim(),
          otpToken: regOtpToken,
        }),
      });
      sessionStorage.setItem('restaurant_verified_customer', JSON.stringify(res.customer));
      setVerifiedCustomer(res.customer);
    } catch (err) {
      setRegError(err.message || 'Invalid or expired OTP.');
    } finally {
      setRegLoading(false);
    }
  };

  const loadMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError(null);
    try {
      const data = await apiFetch('/menu');
      setCategories(data.categories || []);
      setMenuItems(data.items || []);
    } catch (err) {
      setMenuError(err.message || 'Unable to load menu right now.');
    } finally {
      setMenuLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isValid) {
      loadMenu();
    }
  }, [isValid, loadMenu]);

  const cartByItemId = useMemo(() => {
    const map = new Map();
    for (const entry of cartItems) {
      map.set(entry.menuItem.id, entry);
    }
    return map;
  }, [cartItems]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (activeCategoryId !== 'all' && item.category_id !== activeCategoryId) {
        return false;
      }
      if (vegOnly && !item.is_veg) {
        return false;
      }
      if (query && !item.name.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [menuItems, activeCategoryId, vegOnly, searchQuery]);

  if (tableLoading) {
    return (
      <div className="min-h-screen text-zinc-100">
        <Navbar subtitle="Table Verification" />
        <div className="flex h-[65vh] flex-col items-center justify-center gap-3 px-4">
          <Loader2 className="h-9 w-9 animate-spin text-ember-500" />
          <p className="text-sm font-medium text-zinc-400">Verifying your table QR...</p>
        </div>
      </div>
    );
  }

  if (!isValid || tableError) {
    return (
      <div className="min-h-screen text-zinc-100">
        <Navbar subtitle="Scan Table QR" />
        <main className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
          <div className="glass-panel w-full p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-600/35 bg-amber-50 text-amber-700">
              <QrCode className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold text-white">
              {tableError.toLowerCase().includes('internal server error')
                ? 'Menu Temporarily Unavailable'
                : 'Table QR Code Required'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">{tableError}</p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-black/35 p-4 text-xs text-zinc-400">
              Point your phone&apos;s camera at the QR code on your hotel dining table to open
              your table&apos;s menu automatically.
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/menu?table=1"
                className="inline-flex items-center justify-center rounded-xl bg-red-900 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ember-500/20 hover:bg-red-950 transition-colors"
              >
                Open Table 1 Menu
              </Link>
              <Link
                to="/tables"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/10 transition-colors"
              >
                Select a Table
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!isCustomerVerified) {
    return (
      <div className="min-h-screen text-zinc-100">
        <Navbar tableNumber={tableNumber} subtitle={`Table ${tableNumber} • Guest Verification`} />
        <main className="mx-auto max-w-md px-4 py-12 sm:py-16">
          <div className="glass-panel p-6 sm:p-8 space-y-5">
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-900/25 bg-red-50 text-red-900">
                <QrCode className="h-7 w-7" />
              </div>
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-red-900">
                Table {tableNumber} • QR Verified
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-stone-900">
                Guest Registration
              </h1>
              <p className="mt-1.5 text-sm text-stone-600">
                Enter your name and email to receive a 6-digit OTP before opening the menu.
              </p>
            </div>

            {regError && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                {regError}
              </div>
            )}

            {regStep === 'form' && (
              <form onSubmit={handleSendRegistrationOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-red-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-ember-500/20 hover:bg-red-950 disabled:opacity-60"
                >
                  {regLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Send OTP
                </button>
              </form>
            )}

            {regStep === 'otp' && (
              <form onSubmit={handleVerifyRegistrationOtp} className="space-y-4">
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 space-y-1">
                  <p>{regMessage || 'OTP sent successfully. Please check your email.'}</p>
                  {regExpirySeconds > 0 ? (
                    <p className="text-xs text-emerald-700">
                      Expires in {Math.floor(regExpirySeconds / 60)}:
                      {String(regExpirySeconds % 60).padStart(2, '0')}
                    </p>
                  ) : (
                    <p className="text-xs text-red-700">
                      OTP expired. Please click Resend OTP.
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Enter 6-Digit OTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="123456"
                    value={regOtp}
                    onChange={(e) => setRegOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-center text-lg font-bold tracking-widest text-stone-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={regLoading || regOtp.length !== 6}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-red-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-ember-500/20 hover:bg-red-950 disabled:opacity-60"
                >
                  {regLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Verify OTP
                </button>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    disabled={regLoading || regCooldown > 0}
                    onClick={() => handleSendRegistrationOtp()}
                    className="text-xs font-bold text-red-900 hover:underline disabled:opacity-50"
                  >
                    {regCooldown > 0 ? `Resend OTP (${regCooldown}s)` : 'Resend OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRegStep('form');
                      setRegError('');
                    }}
                    className="text-xs font-semibold text-stone-500 hover:text-stone-800"
                  >
                    Change Email
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28 text-zinc-100">
      <Navbar
        tableNumber={tableNumber}
        subtitle="Digital Menu"
        rightSlot={
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-white backdrop-blur-md hover:border-ember-400/50 transition-colors"
          >
            <ShoppingBag className="h-4 w-4 text-amber-700" />
            <span>{totalCount}</span>
          </button>
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 space-y-5">
        {/* Table Welcome Glass Banner */}
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700">
              <Sparkles className="h-3.5 w-3.5" />
              Seated at Table {tableNumber}
            </p>
            <h1 className="mt-0.5 text-lg font-extrabold text-white sm:text-xl">
              Freshly Prepared to Your Table
            </h1>
          </div>
          <p className="text-xs text-zinc-400">
            All prices in <strong className="text-zinc-200">Indian Rupees (₹)</strong> • Served hot
            from our kitchen
          </p>
        </div>

        {/* Search & Veg Filter Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search biryani, paneer, tandoor, drinks..."
              className="glass-input w-full py-3 pl-10 pr-4 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => setVegOnly((prev) => !prev)}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold backdrop-blur-md transition-all ${
              vegOnly
                ? 'border-red-900/30 bg-rose-500/20 text-red-900 shadow-lg shadow-emerald-500/10'
                : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/20'
            }`}
          >
            <Leaf className="h-4 w-4" />
            Pure Veg Only
          </button>
        </div>

        {/* Category Tabs */}
        <CategoryTabs
          categories={categories}
          activeCategoryId={activeCategoryId}
          onSelect={setActiveCategoryId}
        />

        {/* Menu Content */}
        {menuLoading ? (
          <div className="glass-panel flex h-64 flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
            <p className="text-sm text-zinc-400">Loading today&apos;s fresh menu...</p>
          </div>
        ) : menuError ? (
          <div className="glass-panel flex flex-col items-center justify-center gap-3 border-rose-500/30 bg-rose-500/10 p-8 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-400" />
            <p className="text-sm font-semibold text-rose-200">{menuError}</p>
            <button
              type="button"
              onClick={loadMenu}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="glass-panel p-10 text-center">
            <p className="text-base font-semibold text-zinc-200">No dishes match your filter</p>
            <p className="mt-1 text-sm text-zinc-400">
              Try clearing the search box or switching categories.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                cartEntry={cartByItemId.get(item.id)}
                onAdd={(target) => addItem(target, 1)}
                onUpdateQuantity={updateQuantity}
                onUpdateNote={updateNote}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Glass Cart Button */}
      {totalCount > 0 && (
        <div className="fixed bottom-4 left-0 right-0 z-30 mx-auto max-w-md px-4">
          <button
            type="button"
            data-testid="floating-cart-btn"
            onClick={() => setDrawerOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl border border-amber-600/35 bg-red-900 px-5 py-3.5 text-white shadow-2xl shadow-ember-500/40 backdrop-blur-xl hover:bg-red-950 transition-all active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/25 text-sm font-extrabold">
                {totalCount}
              </span>
              <div className="text-left">
                <span className="block text-sm font-bold leading-tight">View Order</span>
                <span className="block text-[11px] text-orange-100">Table {tableNumber}</span>
              </div>
            </div>
            <span className="text-base font-extrabold">{formatCurrency(estimatedSubtotal)}</span>
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        tableNumber={tableNumber}
      />
    </div>
  );
}

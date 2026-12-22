import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UtensilsCrossed,
  Loader2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Flame,
  ClipboardList,
  Briefcase,
  Grid,
  Plus,
  Calendar,
  MapPin,
  Users,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { Navbar } from '../components/Navbar';
import { formatCurrency } from '../utils/format';

export function TablesPage() {
  const savedTable = Number(sessionStorage.getItem('restaurant_table_number')) || null;
  const [activeTab, setActiveTab] = useState('choose'); // 'choose' | 'available' | 'ordered' | 'contracts'
  const [tables, setTables] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Table Booking + Email OTP Verification state
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingStep, setBookingStep] = useState('form'); // 'form' | 'otp' | 'confirmed'
  const [bookingForm, setBookingForm] = useState({
    table_number: savedTable || 1,
    customer_name: '',
    customer_email: '',
    booking_date: new Date().toISOString().split('T')[0],
    booking_time: '19:30',
    guests: 2,
  });
  const [otpCode, setOtpCode] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setOtpError('');
    setOtpMessage('');
    setOtpLoading(true);
    try {
      const res = await apiFetch('/bookings/request-otp', {
        method: 'POST',
        body: JSON.stringify({
          ...bookingForm,
          table_number: Number(bookingForm.table_number),
          guests: Number(bookingForm.guests),
        }),
      });
      setOtpMessage(res.message || 'A 6-digit OTP has been sent to your email.');
      setResendCooldown(res.resendCooldownSeconds || 30);
      setBookingStep('otp');
    } catch (err) {
      setOtpError(err.message || 'Failed to send OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    setOtpLoading(true);
    try {
      const res = await apiFetch('/bookings/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          customer_email: bookingForm.customer_email,
          otp: otpCode.trim(),
        }),
      });
      setConfirmedBooking(res.booking);
      setBookingStep('confirmed');
      setOtpCode('');
    } catch (err) {
      setOtpError(err.message || 'Invalid or expired OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const loadData = useCallback(async () => {
    try {
      const [tablesRes, contractsRes] = await Promise.all([
        apiFetch('/tables'),
        apiFetch('/contracts').catch(() => ({ contracts: [] })),
      ]);
      setTables(tablesRes.tables || []);
      setContracts(contractsRes.contracts || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to load tables.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, [loadData]);

  const availableTables = tables.filter((t) => Number(t.active_orders) === 0);
  const orderedTables = tables.filter((t) => Number(t.active_orders) > 0);

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar tableNumber={savedTable} subtitle="Tables & Order Hub" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <div className="glass-panel p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-900">
              <ShieldCheck className="h-4 w-4" />
              Table Dining &amp; Hospitality
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-stone-900 sm:text-3xl">
              Choose Table, Active Tables &amp; Event Contracts
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              Select your dining table to browse the menu, check occupied tables, or review event
              catering bookings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShowBookingForm((prev) => !prev);
                setOtpError('');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-red-900/30 bg-white px-4 py-2.5 text-sm font-bold text-red-900 shadow-sm hover:bg-red-50"
            >
              <Calendar className="h-4 w-4" />
              {showBookingForm ? 'Close Booking' : 'Book a Table'}
            </button>
            {savedTable && (
              <Link
                to={`/menu?table=${savedTable}`}
                className="inline-flex items-center gap-2 rounded-xl bg-red-900 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ember-500/25 hover:bg-red-950"
              >
                Open Table {savedTable} Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>

        {showBookingForm && (
          <section className="glass-panel p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-stone-900">
                  Reserve a Table (Email OTP Verification)
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Verify your email with a 6-digit OTP to confirm your table reservation.
                </p>
              </div>
              {bookingStep === 'confirmed' && (
                <button
                  type="button"
                  onClick={() => {
                    setBookingStep('form');
                    setConfirmedBooking(null);
                    setOtpMessage('');
                    setOtpError('');
                  }}
                  className="text-xs font-bold text-red-900 hover:underline"
                >
                  New Booking
                </button>
              )}
            </div>

            {otpError && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                {otpError}
              </div>
            )}

            {bookingStep === 'form' && (
              <form onSubmit={handleRequestOtp} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Table Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={bookingForm.table_number}
                    onChange={(e) =>
                      setBookingForm((prev) => ({ ...prev, table_number: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your full name"
                    value={bookingForm.customer_name}
                    onChange={(e) =>
                      setBookingForm((prev) => ({ ...prev, customer_name: e.target.value }))
                    }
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
                    value={bookingForm.customer_email}
                    onChange={(e) =>
                      setBookingForm((prev) => ({ ...prev, customer_email: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Booking Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingForm.booking_date}
                    onChange={(e) =>
                      setBookingForm((prev) => ({ ...prev, booking_date: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Booking Time
                  </label>
                  <input
                    type="time"
                    required
                    value={bookingForm.booking_time}
                    onChange={(e) =>
                      setBookingForm((prev) => ({ ...prev, booking_time: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Number of Guests
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    required
                    value={bookingForm.guests}
                    onChange={(e) =>
                      setBookingForm((prev) => ({ ...prev, guests: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-red-950 disabled:opacity-60"
                  >
                    {otpLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Send 6-Digit OTP
                  </button>
                </div>
              </form>
            )}

            {bookingStep === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="space-y-4 max-w-md">
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
                  {otpMessage || 'A 6-digit OTP has been sent to your email.'}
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
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-lg font-bold tracking-widest text-stone-900"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={otpLoading || otpCode.length !== 6}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-950 disabled:opacity-60"
                  >
                    {otpLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Verify OTP
                  </button>
                  <button
                    type="button"
                    disabled={otpLoading || resendCooldown > 0}
                    onClick={() => handleRequestOtp()}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-50"
                  >
                    {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : 'Resend OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingStep('form');
                      setOtpError('');
                    }}
                    className="text-xs font-semibold text-stone-500 hover:text-stone-800"
                  >
                    Edit Details
                  </button>
                </div>
              </form>
            )}

            {bookingStep === 'confirmed' && confirmedBooking && (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-stone-900 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-base">
                  <CheckCircle2 className="h-5 w-5" />
                  Table Booking Confirmed!
                </div>
                <div className="grid gap-2 text-sm sm:grid-cols-2 pt-2">
                  <p><strong>Booking ID:</strong> {confirmedBooking.booking_code || confirmedBooking.id}</p>
                  <p><strong>Table Number:</strong> Table {confirmedBooking.table_number}</p>
                  <p><strong>Booking Date:</strong> {confirmedBooking.booking_date}</p>
                  <p><strong>Booking Time:</strong> {confirmedBooking.booking_time}</p>
                  <p><strong>Number of Guests:</strong> {confirmedBooking.guests}</p>
                  <p><strong>Status:</strong> {confirmedBooking.status}</p>
                </div>
              </div>
            )}
          </section>
        )}

        {/* 4 Clear Tabs: Choose Table | Available Tables | Orders Tables | Order Contracts */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('choose')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'choose'
                ? 'bg-red-900 text-white shadow-lg shadow-ember-500/25'
                : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10'
            }`}
          >
            <Grid className="h-4 w-4" />
            Choose Table ({tables.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('available')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'available'
                ? 'bg-red-900 text-white shadow-lg shadow-emerald-500/25'
                : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            Available Tables ({availableTables.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ordered')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'ordered'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-500/25'
                : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10'
            }`}
          >
            <Flame className="h-4 w-4" />
            Orders Tables ({orderedTables.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('contracts')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'contracts'
                ? 'bg-red-900 text-white shadow-lg shadow-ember-500/25'
                : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            Order Contracts ({contracts.length})
          </button>
        </div>

        {error && (
          <div className="glass-panel border-rose-500/40 bg-rose-500/15 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="glass-panel flex h-52 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
          </div>
        ) : (
          <>
            {/* 1. CHOOSE TABLE */}
            {activeTab === 'choose' && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                {tables.map((t) => {
                  const isOccupied = Number(t.active_orders) > 0;
                  const isCurrent = savedTable === t.table_number;
                  return (
                    <Link
                      key={t.id}
                      to={`/menu?table=${t.table_number}`}
                      className={`glass-card group flex flex-col justify-between p-5 transition-all ${
                        isCurrent
                          ? 'border-amber-400 bg-ember-500/20 shadow-lg shadow-ember-500/15'
                          : isOccupied
                            ? 'border-amber-600/35 bg-amber-50 hover:border-amber-600/35'
                            : 'hover:border-red-900/60 hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <UtensilsCrossed className="h-5 w-5 text-amber-700" />
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase border ${
                            isOccupied
                              ? 'border-amber-600/35 bg-amber-50 text-amber-700'
                              : 'border-red-900/30 bg-rose-500/15 text-red-900'
                          }`}
                        >
                          {isOccupied ? `${t.active_orders} Ordered` : 'Available'}
                        </span>
                      </div>

                      <div className="mt-4">
                        <p className="text-lg font-extrabold text-white group-hover:text-amber-700 transition-colors">
                          Table {t.table_number}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 group-hover:text-zinc-200">
                          Open Menu <ArrowRight className="h-3.5 w-3.5" />
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* 2. AVAILABLE TABLES */}
            {activeTab === 'available' && (
              availableTables.length === 0 ? (
                <div className="glass-panel p-8 text-center text-sm text-zinc-400">
                  All tables currently have active orders.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                  {availableTables.map((t) => (
                    <Link
                      key={t.id}
                      to={`/menu?table=${t.table_number}`}
                      className="glass-card group flex flex-col justify-between border-red-900/30 p-5 hover:border-red-900/30 hover:bg-rose-500/10 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <UtensilsCrossed className="h-5 w-5 text-red-900" />
                        <span className="rounded-full border border-red-900/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-red-900">
                          Available
                        </span>
                      </div>
                      <div className="mt-4">
                        <p className="text-lg font-extrabold text-white">Table {t.table_number}</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 group-hover:text-red-900">
                          Select &amp; Order <ArrowRight className="h-3.5 w-3.5" />
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )
            )}

            {/* 3. ORDERS TABLES */}
            {activeTab === 'ordered' && (
              orderedTables.length === 0 ? (
                <div className="glass-panel p-8 text-center text-sm text-zinc-400">
                  No tables have active orders right now.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {orderedTables.map((t) => (
                    <div
                      key={t.id}
                      className="glass-card flex flex-col justify-between border-amber-600/35 bg-amber-50 p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-extrabold text-white">
                          Table {t.table_number}
                        </span>
                        <span className="rounded-full border border-amber-600/35 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                          {t.active_orders} {t.active_orders === 1 ? 'Order' : 'Orders'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/menu?table=${t.table_number}`}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-red-900 px-3 py-2 text-xs font-bold text-white"
                        >
                          Order More
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => {
                            sessionStorage.setItem('restaurant_table_number', String(t.table_number));
                          }}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10"
                        >
                          <ClipboardList className="h-3.5 w-3.5 text-amber-700" />
                          Orders
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* 4. ORDER CONTRACTS */}
            {activeTab === 'contracts' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-white">Event Order Contracts</h2>
                  <Link
                    to="/place-contract"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-900 px-4 py-2 text-xs font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Place Event Contract
                  </Link>
                </div>

                {contracts.length === 0 ? (
                  <div className="glass-panel p-8 text-center text-sm text-zinc-400">
                    No event contracts placed yet.
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {contracts.map((c) => (
                      <article key={c.id} className="glass-card p-5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-amber-700">
                            Contract #{c.id} • {c.menu_package}
                          </span>
                          <span className="rounded-full border border-red-900/30 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-red-900">
                            {c.status}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-white">
                          {c.client_name} — {c.event_type}
                        </h3>
                        <div className="flex flex-wrap gap-3 text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-amber-400" />
                            {c.event_date}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-ember-400" />
                            {c.venue}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-red-900" />
                            {c.guests} Guests
                          </span>
                        </div>
                        <p className="text-sm font-extrabold text-amber-700">
                          {formatCurrency(c.total_amount)} ({formatCurrency(c.per_plate_rate)}/plate)
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

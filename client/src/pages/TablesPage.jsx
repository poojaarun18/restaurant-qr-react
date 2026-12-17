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
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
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

          {savedTable && (
            <Link
              to={`/menu?table=${savedTable}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ember-500/25 hover:from-ember-600 hover:to-amber-600"
            >
              Open Table {savedTable} Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* 4 Clear Tabs: Choose Table | Available Tables | Orders Tables | Order Contracts */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('choose')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'choose'
                ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-lg shadow-ember-500/25'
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
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25'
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
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25'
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
                ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-lg shadow-ember-500/25'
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
                            ? 'border-amber-400/35 bg-amber-500/10 hover:border-amber-400/70'
                            : 'hover:border-emerald-400/50 hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <UtensilsCrossed className="h-5 w-5 text-amber-300" />
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase border ${
                            isOccupied
                              ? 'border-amber-400/35 bg-amber-500/20 text-amber-200'
                              : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          {isOccupied ? `${t.active_orders} Ordered` : 'Available'}
                        </span>
                      </div>

                      <div className="mt-4">
                        <p className="text-lg font-extrabold text-white group-hover:text-amber-300 transition-colors">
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
                      className="glass-card group flex flex-col justify-between border-emerald-500/25 p-5 hover:border-emerald-400/60 hover:bg-emerald-500/10 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <UtensilsCrossed className="h-5 w-5 text-emerald-300" />
                        <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                          Available
                        </span>
                      </div>
                      <div className="mt-4">
                        <p className="text-lg font-extrabold text-white">Table {t.table_number}</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 group-hover:text-emerald-300">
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
                      className="glass-card flex flex-col justify-between border-amber-400/40 bg-amber-500/10 p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-extrabold text-white">
                          Table {t.table_number}
                        </span>
                        <span className="rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                          {t.active_orders} {t.active_orders === 1 ? 'Order' : 'Orders'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/menu?table=${t.table_number}`}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-3 py-2 text-xs font-bold text-white"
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
                          <ClipboardList className="h-3.5 w-3.5 text-amber-300" />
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-4 py-2 text-xs font-bold text-white"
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
                          <span className="font-mono text-xs font-bold text-amber-300">
                            Contract #{c.id} • {c.menu_package}
                          </span>
                          <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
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
                            <Users className="h-3.5 w-3.5 text-emerald-400" />
                            {c.guests} Guests
                          </span>
                        </div>
                        <p className="text-sm font-extrabold text-amber-300">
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

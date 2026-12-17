import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Loader2,
  ArrowRight,
  UtensilsCrossed,
  RefreshCw,
  Briefcase,
  Calendar,
  MapPin,
  Users,
  Plus,
  Grid,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { Navbar } from '../components/Navbar';
import { formatCurrency, formatDateTime } from '../utils/format';

export function OrdersListPage() {
  const [selectedTable, setSelectedTable] = useState(
    () => Number(sessionStorage.getItem('restaurant_table_number')) || null
  );
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'tables' | 'contracts'

  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllOrders = useCallback(async () => {
    try {
      const [tablesRes, contractsRes, tableOrdersRes] = await Promise.all([
        apiFetch('/tables'),
        apiFetch('/contracts'),
        selectedTable
          ? apiFetch(`/orders?table=${selectedTable}`).catch(() => ({ orders: [] }))
          : Promise.resolve({ orders: [] }),
      ]);
      setTables(tablesRes.tables || []);
      setContracts(contractsRes.contracts || []);
      setOrders(tableOrdersRes.orders || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [selectedTable]);

  useEffect(() => {
    fetchAllOrders();
    const timer = setInterval(fetchAllOrders, 5000);
    return () => clearInterval(timer);
  }, [fetchAllOrders]);

  async function handleSelectTable(tableNumber) {
    try {
      const res = await apiFetch(`/tables/${tableNumber}/validate`);
      sessionStorage.setItem('restaurant_table_number', String(tableNumber));
      if (res.tableToken) {
        sessionStorage.setItem('restaurant_table_token', res.tableToken);
      }
      setSelectedTable(tableNumber);
    } catch (err) {
      setError(err.message || `Could not open Table ${tableNumber}.`);
    }
  }

  const showTableSection = activeTab === 'all' || activeTab === 'tables';
  const showContracts = activeTab === 'all' || activeTab === 'contracts';

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar tableNumber={selectedTable} subtitle="Order Tables & Contract Orders" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <div className="glass-panel flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
              Order Tables List &amp; Contract Orders
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              View all dining tables with live order counts, inspect table orders, and review
              placed event contracts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fetchAllOrders}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <Link
              to="/place-contract"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-ember-500/20"
            >
              <Plus className="h-3.5 w-3.5" />
              Place Contract
            </Link>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'tables', label: `Order Tables (${tables.length})` },
            { id: 'contracts', label: `Contract Orders (${contracts.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-lg shadow-ember-500/25'
                  : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="glass-panel flex h-52 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
          </div>
        ) : error ? (
          <div className="glass-panel p-6 text-center text-sm text-rose-300 border-rose-500/30">
            {error}
          </div>
        ) : (
          <div className="space-y-8">
            {/* ORDER TABLES LIST */}
            {showTableSection && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
                    <Grid className="h-5 w-5 text-amber-300" />
                    Order Tables List
                  </h2>
                  <Link to="/tables" className="text-xs font-bold text-amber-300 hover:underline">
                    Open Full Table Floor →
                  </Link>
                </div>

                <div className="glass-panel overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-white/10 bg-black/35 text-xs uppercase tracking-wider text-zinc-400">
                        <tr>
                          <th className="px-4 py-3">Table</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Active Orders</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {tables.map((t) => {
                          const isOccupied = t.active_orders > 0;
                          const isSelected = selectedTable === t.table_number;
                          return (
                            <tr
                              key={t.id}
                              className={`transition-colors ${
                                isSelected ? 'bg-ember-500/15' : 'hover:bg-white/[0.03]'
                              }`}
                            >
                              <td className="px-4 py-3 font-extrabold text-white">
                                <span className="inline-flex items-center gap-2">
                                  <UtensilsCrossed className="h-4 w-4 text-amber-300" />
                                  Table {t.table_number}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                                    isOccupied
                                      ? 'border-amber-400/40 bg-amber-500/20 text-amber-300'
                                      : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                                  }`}
                                >
                                  {isOccupied ? 'Active Order' : 'Available'}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                                {t.active_orders}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSelectTable(t.table_number)}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors ${
                                      isSelected
                                        ? 'border-amber-400 bg-ember-500 text-white'
                                        : 'border-white/15 bg-white/[0.05] text-zinc-200 hover:bg-white/10'
                                    }`}
                                  >
                                    {isSelected ? 'Viewing Orders' : 'View Orders'}
                                  </button>
                                  <Link
                                    to={`/menu?table=${t.table_number}`}
                                    className="rounded-lg bg-gradient-to-r from-ember-500 to-amber-500 px-3 py-1.5 text-xs font-bold text-white"
                                  >
                                    Menu
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Selected Table's Orders */}
                {selectedTable && (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-amber-300">
                        Orders for Table {selectedTable}
                      </h3>
                      <Link
                        to={`/menu?table=${selectedTable}`}
                        className="text-xs font-bold text-amber-300 hover:underline"
                      >
                        + Add Dishes to Table {selectedTable}
                      </Link>
                    </div>

                    {orders.length === 0 ? (
                      <div className="glass-panel p-6 text-center text-sm text-zinc-400">
                        <ClipboardList className="mx-auto mb-2 h-7 w-7 text-zinc-500" />
                        No orders placed yet for Table {selectedTable}.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {orders.map((order) => (
                          <Link
                            key={order.id}
                            to={`/order/${order.id}`}
                            className="glass-card flex flex-wrap items-center justify-between gap-4 p-4 hover:border-amber-400/50 transition-all"
                          >
                            <div>
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono text-sm font-extrabold text-amber-300">
                                  Order #{order.id}
                                </span>
                                <span className="rounded-full border border-amber-400/40 bg-ember-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                                  {order.status}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-zinc-300">
                                {order.items
                                  .map(
                                    (i) => `${i.quantity}x ${i.name}${i.note ? ` (${i.note})` : ''}`
                                  )
                                  .join(', ')}
                              </p>
                              <p className="mt-0.5 text-[11px] text-zinc-500">
                                {formatDateTime(order.created_at)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-base font-extrabold text-white">
                                {formatCurrency(order.total)}
                              </span>
                              <ArrowRight className="h-4 w-4 text-amber-300" />
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* CONTRACT ORDERS LIST */}
            {showContracts && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
                    <Briefcase className="h-5 w-5 text-emerald-400" />
                    Contract Orders List
                  </h2>
                  <Link
                    to="/place-contract"
                    className="text-xs font-bold text-amber-300 hover:underline"
                  >
                    + New Event Contract
                  </Link>
                </div>

                {contracts.length === 0 ? (
                  <div className="glass-panel p-8 text-center space-y-3">
                    <Briefcase className="mx-auto h-9 w-9 text-zinc-500" />
                    <p className="text-sm font-semibold text-zinc-300">
                      No contract orders placed yet.
                    </p>
                    <Link
                      to="/place-contract"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-4 py-2 text-xs font-bold text-white"
                    >
                      Place Event Contract <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="glass-panel overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-white/10 bg-black/35 text-xs uppercase tracking-wider text-zinc-400">
                          <tr>
                            <th className="px-4 py-3">Contract</th>
                            <th className="px-4 py-3">Client &amp; Event</th>
                            <th className="px-4 py-3">Date &amp; Venue</th>
                            <th className="px-4 py-3">Guests / Package</th>
                            <th className="px-4 py-3">Total (INR)</th>
                            <th className="px-4 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {contracts.map((c) => (
                            <tr key={c.id} className="hover:bg-white/[0.03]">
                              <td className="px-4 py-3 font-mono text-xs font-bold text-amber-300">
                                #{c.id}
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-bold text-white">{c.client_name}</p>
                                <p className="text-xs text-zinc-400">{c.event_type}</p>
                              </td>
                              <td className="px-4 py-3 text-xs text-zinc-300">
                                <span className="inline-flex items-center gap-1 mr-2">
                                  <Calendar className="h-3.5 w-3.5 text-amber-400" />
                                  {c.event_date}
                                </span>
                                <span className="inline-flex items-center gap-1 text-zinc-400">
                                  <MapPin className="h-3.5 w-3.5 text-ember-400" />
                                  {c.venue}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs text-zinc-300">
                                <span className="inline-flex items-center gap-1 font-semibold">
                                  <Users className="h-3.5 w-3.5 text-emerald-400" />
                                  {c.guests}
                                </span>{' '}
                                • {c.menu_package} ({formatCurrency(c.per_plate_rate)}/plate)
                              </td>
                              <td className="px-4 py-3 font-extrabold text-amber-300">
                                {formatCurrency(c.total_amount)}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                                    c.status === 'Completed'
                                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                                      : c.status === 'Confirmed'
                                        ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                                        : 'border-white/15 bg-white/10 text-zinc-200'
                                  }`}
                                >
                                  {c.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

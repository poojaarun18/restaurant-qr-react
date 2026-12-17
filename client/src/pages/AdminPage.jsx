import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  Check,
  X,
  Utensils,
  Layers,
  Grid,
  History,
  IndianRupee,
  ShoppingBag,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { formatCurrency, formatDateTime } from '../utils/format';

const TABS = [
  { id: 'menu', label: 'Menu Items', icon: Utensils },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'tables', label: 'Tables & Occupancy', icon: Grid },
  { id: 'orders', label: 'Order History', icon: History },
  { id: 'contracts', label: 'Event Contracts', icon: Briefcase },
];

function AdminContent() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState('menu');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [orderHistory, setOrderHistory] = useState({
    orders: [],
    today_total: 0,
    today_count: 0,
    daily_totals: [],
  });

  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');

  const [newTableNumber, setNewTableNumber] = useState('');

  const [editingItemId, setEditingItemId] = useState(null);
  const [itemForm, setItemForm] = useState({
    category_id: '',
    name: '',
    price: '',
    image_url: '',
    is_veg: true,
    is_available: true,
  });

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [catRes, itemRes, tableRes, orderRes, contractRes] = await Promise.all([
        apiFetch('/admin/categories', { token }),
        apiFetch('/admin/menu-items', { token }),
        apiFetch('/admin/tables', { token }),
        apiFetch('/admin/orders', { token }),
        apiFetch('/admin/contracts', { token }),
      ]);
      const loadedCats = catRes.categories || [];
      setCategories(loadedCats);
      setMenuItems(itemRes.items || []);
      setTables(tableRes.tables || []);
      setOrderHistory(orderRes);
      setContracts(contractRes.contracts || []);
      setItemForm((prev) => ({
        ...prev,
        category_id: prev.category_id || (loadedCats[0]?.id ? String(loadedCats[0].id) : ''),
      }));
    } catch (err) {
      setError(err.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function resetItemForm() {
    setEditingItemId(null);
    setItemForm({
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      name: '',
      price: '',
      image_url: '',
      is_veg: true,
      is_available: true,
    });
  }

  async function handleSaveItem(e) {
    e.preventDefault();
    setActionBusy(true);
    setError(null);
    try {
      const payload = {
        category_id: Number(itemForm.category_id),
        name: itemForm.name,
        price: Number(itemForm.price),
        image_url: itemForm.image_url,
        is_veg: itemForm.is_veg,
        is_available: itemForm.is_available,
      };
      if (editingItemId) {
        await apiFetch(`/admin/menu-items/${editingItemId}`, {
          method: 'PUT',
          token,
          body: payload,
        });
      } else {
        await apiFetch('/admin/menu-items', {
          method: 'POST',
          token,
          body: payload,
        });
      }
      resetItemForm();
      await loadAll();
    } catch (err) {
      setError(err.message || 'Failed to save menu item.');
    } finally {
      setActionBusy(false);
    }
  }

  async function handleToggleAvailability(item) {
    setError(null);
    try {
      const res = await apiFetch(`/admin/menu-items/${item.id}/availability`, {
        method: 'PATCH',
        token,
        body: { is_available: !item.is_available },
      });
      setMenuItems((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, is_available: res.item.is_available } : m))
      );
    } catch (err) {
      setError(err.message || 'Failed to update availability.');
    }
  }

  async function handleDeleteItem(id) {
    setError(null);
    try {
      await apiFetch(`/admin/menu-items/${id}`, { method: 'DELETE', token });
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not delete menu item.');
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setActionBusy(true);
    setError(null);
    try {
      await apiFetch('/admin/categories', {
        method: 'POST',
        token,
        body: { name: newCategoryName.trim() },
      });
      setNewCategoryName('');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Failed to create category.');
    } finally {
      setActionBusy(false);
    }
  }

  async function handleSaveCategory(id) {
    if (!editingCategoryName.trim()) return;
    setActionBusy(true);
    setError(null);
    try {
      await apiFetch(`/admin/categories/${id}`, {
        method: 'PUT',
        token,
        body: { name: editingCategoryName.trim() },
      });
      setEditingCategoryId(null);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Failed to update category.');
    } finally {
      setActionBusy(false);
    }
  }

  async function handleDeleteCategory(id) {
    setError(null);
    try {
      await apiFetch(`/admin/categories/${id}`, { method: 'DELETE', token });
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not delete category.');
    }
  }

  async function handleAddTable(e) {
    e.preventDefault();
    if (!newTableNumber) return;
    setActionBusy(true);
    setError(null);
    try {
      await apiFetch('/admin/tables', {
        method: 'POST',
        token,
        body: { table_number: Number(newTableNumber) },
      });
      setNewTableNumber('');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Failed to add table.');
    } finally {
      setActionBusy(false);
    }
  }

  async function handleDeleteTable(id) {
    setError(null);
    try {
      await apiFetch(`/admin/tables/${id}`, { method: 'DELETE', token });
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not remove table.');
    }
  }

  const availableItemsCount = menuItems.filter((i) => i.is_available).length;
  const activeTablesCount = tables.filter((t) => t.active_orders > 0).length;

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar
        subtitle="Admin Glass Console"
        rightSlot={
          <Link
            to="/admin/qr-codes"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-ember-500/25 hover:from-ember-600 hover:to-amber-600 transition-all"
          >
            <QrCode className="h-4 w-4" />
            QR Codes Sheet
          </Link>
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
        {/* Glassy KPI Summary Row */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="glass-panel p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
              <span>Today&apos;s Revenue</span>
              <IndianRupee className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-amber-300">
              {formatCurrency(orderHistory.today_total)}
            </p>
          </div>

          <div className="glass-panel p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
              <span>Orders Today</span>
              <ShoppingBag className="h-4 w-4 text-ember-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">
              {orderHistory.today_count}
            </p>
          </div>

          <div className="glass-panel p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
              <span>Active Tables</span>
              <Grid className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">
              {activeTablesCount}{' '}
              <span className="text-sm font-medium text-zinc-400">/ {tables.length}</span>
            </p>
          </div>

          <div className="glass-panel p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
              <span>Available Dishes</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">
              {availableItemsCount}{' '}
              <span className="text-sm font-medium text-zinc-400">/ {menuItems.length}</span>
            </p>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold backdrop-blur-md transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-lg shadow-ember-500/25'
                    : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="glass-panel flex items-center gap-3 border-rose-500/40 bg-rose-500/15 p-4 text-sm text-rose-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="glass-panel flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
          </div>
        ) : (
          <>
            {/* MENU ITEMS TAB */}
            {activeTab === 'menu' && (
              <div className="grid gap-6 lg:grid-cols-3">
                <form
                  onSubmit={handleSaveItem}
                  className="glass-panel p-5 space-y-4 h-fit"
                >
                  <h2 className="text-lg font-bold text-white">
                    {editingItemId ? 'Edit Menu Item' : 'Add Menu Item'}
                  </h2>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-400">
                      Category
                    </label>
                    <select
                      required
                      value={itemForm.category_id}
                      onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })}
                      className="glass-input w-full px-3 py-2.5 text-sm"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id} className="bg-zinc-900">
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-400">
                      Dish Name
                    </label>
                    <input
                      type="text"
                      required
                      value={itemForm.name}
                      onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                      placeholder="e.g., Paneer Tikka Angara"
                      className="glass-input w-full px-3 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-400">
                      Price (₹ INR)
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      required
                      value={itemForm.price}
                      onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                      placeholder="280"
                      className="glass-input w-full px-3 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-400">
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={itemForm.image_url}
                      onChange={(e) => setItemForm({ ...itemForm, image_url: e.target.value })}
                      placeholder="/images/default-dish.jpg or https://..."
                      className="glass-input w-full px-3 py-2.5 text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-6 pt-1">
                    <label className="inline-flex items-center gap-2 text-sm text-zinc-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={itemForm.is_veg}
                        onChange={(e) => setItemForm({ ...itemForm, is_veg: e.target.checked })}
                        className="h-4 w-4 accent-emerald-500"
                      />
                      Pure Veg
                    </label>

                    <label className="inline-flex items-center gap-2 text-sm text-zinc-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={itemForm.is_available}
                        onChange={(e) =>
                          setItemForm({ ...itemForm, is_available: e.target.checked })
                        }
                        className="h-4 w-4 accent-ember-500"
                      />
                      Available
                    </label>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={actionBusy}
                      className="flex-1 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 py-2.5 text-sm font-bold text-white shadow-lg shadow-ember-500/20 hover:from-ember-600 hover:to-amber-600 disabled:opacity-50"
                    >
                      {editingItemId ? 'Update Dish' : 'Add Dish'}
                    </button>
                    {editingItemId && (
                      <button
                        type="button"
                        onClick={resetItemForm}
                        className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/10"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-2 space-y-3">
                  {menuItems.map((item) => (
                    <div
                      key={item.id}
                      className="glass-card flex flex-wrap items-center justify-between gap-3 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image_url || '/images/default-dish.jpg'}
                          alt={item.name}
                          className="h-12 w-12 rounded-xl object-cover bg-zinc-900"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${
                                item.is_veg ? 'bg-emerald-400' : 'bg-rose-400'
                              }`}
                            />
                            <h3 className="text-sm font-bold text-white">{item.name}</h3>
                          </div>
                          <p className="text-xs text-zinc-400">
                            {item.category_name} •{' '}
                            <strong className="text-amber-300">{formatCurrency(item.price)}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(item)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors ${
                            item.is_available
                              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                              : 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {item.is_available ? 'Available' : 'Unavailable'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingItemId(item.id);
                            setItemForm({
                              category_id: String(item.category_id),
                              name: item.name,
                              price: String(item.price),
                              image_url: item.image_url,
                              is_veg: item.is_veg,
                              is_available: item.is_available,
                            });
                          }}
                          className="rounded-lg border border-white/15 p-2 text-zinc-300 hover:bg-white/10"
                          title="Edit item"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="rounded-lg border border-white/15 p-2 text-zinc-400 hover:border-rose-400/40 hover:text-rose-400"
                          title="Delete item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CATEGORIES TAB */}
            {activeTab === 'categories' && (
              <div className="max-w-2xl space-y-4">
                <form
                  onSubmit={handleAddCategory}
                  className="glass-panel flex gap-2 p-4"
                >
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name..."
                    className="glass-input flex-1 px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={actionBusy}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-4 py-2.5 text-sm font-bold text-white hover:from-ember-600 hover:to-amber-600"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </form>

                <div className="space-y-2.5">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="glass-card flex items-center justify-between gap-3 p-4"
                    >
                      {editingCategoryId === cat.id ? (
                        <div className="flex flex-1 items-center gap-2">
                          <input
                            type="text"
                            value={editingCategoryName}
                            onChange={(e) => setEditingCategoryName(e.target.value)}
                            className="glass-input flex-1 px-3 py-1.5 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveCategory(cat.id)}
                            className="rounded-lg bg-emerald-500 p-2 text-white"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCategoryId(null)}
                            className="rounded-lg bg-white/10 p-2 text-zinc-300"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="font-bold text-white">{cat.name}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(cat.id);
                                setEditingCategoryName(cat.name);
                              }}
                              className="rounded-lg border border-white/15 p-2 text-zinc-300 hover:bg-white/10"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="rounded-lg border border-white/15 p-2 text-zinc-400 hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TABLES TAB */}
            {activeTab === 'tables' && (
              <div className="max-w-4xl space-y-4">
                <form
                  onSubmit={handleAddTable}
                  className="glass-panel flex flex-wrap items-center gap-3 p-4"
                >
                  <input
                    type="number"
                    min="1"
                    max="999"
                    required
                    value={newTableNumber}
                    onChange={(e) => setNewTableNumber(e.target.value)}
                    placeholder="New table number (e.g., 11)"
                    className="glass-input flex-1 px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={actionBusy}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-5 py-2.5 text-sm font-bold text-white hover:from-ember-600 hover:to-amber-600"
                  >
                    <Plus className="h-4 w-4" />
                    Add Table
                  </button>
                  <Link
                    to="/admin/qr-codes"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:border-amber-400/50"
                  >
                    <QrCode className="h-4 w-4 text-amber-300" />
                    Print QR Sheet
                  </Link>
                </form>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {tables.map((table) => {
                    const isOccupied = table.active_orders > 0;
                    return (
                      <div
                        key={table.id}
                        className={`glass-card flex flex-col justify-between p-4 ${
                          isOccupied ? 'border-amber-400/40 bg-amber-500/10' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              isOccupied
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                                : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                            }`}
                          >
                            {isOccupied ? `${table.active_orders} Active` : 'Available'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteTable(table.id)}
                            className="rounded-lg p-1 text-zinc-500 hover:bg-white/10 hover:text-rose-400"
                            title="Remove table"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3">
                          <p className="text-base font-extrabold text-white">
                            Table {table.table_number}
                          </p>
                          <Link
                            to={`/menu?table=${table.table_number}`}
                            className="text-xs font-semibold text-amber-300 hover:underline"
                          >
                            Open QR menu →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ORDER HISTORY TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="glass-panel p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Today&apos;s Revenue (INR)
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-amber-300">
                      {formatCurrency(orderHistory.today_total)}
                    </p>
                  </div>
                  <div className="glass-panel p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Orders Today
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-white">
                      {orderHistory.today_count}
                    </p>
                  </div>
                  <div className="glass-panel p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Total Recorded Orders
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-white">
                      {orderHistory.orders.length}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {orderHistory.orders.length === 0 ? (
                    <div className="glass-panel p-10 text-center text-sm text-zinc-400">
                      No orders placed yet.
                    </div>
                  ) : (
                    orderHistory.orders.map((order) => (
                      <div
                        key={order.id}
                        className="glass-card flex flex-wrap items-center justify-between gap-4 p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="rounded-lg border border-amber-400/35 bg-ember-500/20 px-2.5 py-0.5 text-sm font-extrabold text-amber-300">
                              Table {order.table_number}
                            </span>
                            <span className="font-mono text-sm font-bold text-white">
                              #{order.id}
                            </span>
                            <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                              {order.status}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-zinc-300">
                            {order.items
                              .map((i) => `${i.quantity}x ${i.name}${i.note ? ` (${i.note})` : ''}`)
                              .join(', ')}
                          </p>
                          <p className="mt-1 text-[11px] text-zinc-500">
                            {formatDateTime(order.created_at)}
                          </p>
                        </div>

                        <span className="text-lg font-extrabold text-amber-300">
                          {formatCurrency(order.total)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* EVENT CONTRACTS TAB */}
            {activeTab === 'contracts' && (
              <div className="space-y-4">
                {contracts.length === 0 ? (
                  <div className="glass-panel p-10 text-center text-sm text-zinc-400">
                    No event contracts submitted yet.
                  </div>
                ) : (
                  contracts.map((c) => (
                    <div
                      key={c.id}
                      className="glass-card flex flex-wrap items-center justify-between gap-4 p-5"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-xs font-bold text-amber-300">
                            Contract #{c.id}
                          </span>
                          <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-xs font-bold text-white">
                            {c.menu_package} ({formatCurrency(c.per_plate_rate)}/plate)
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                              c.status === 'Completed'
                                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                                : c.status === 'Confirmed'
                                  ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                                  : 'border-white/15 bg-white/10 text-zinc-300'
                            }`}
                          >
                            {c.status}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-white">
                          {c.client_name} — {c.event_type}
                        </h3>
                        <p className="text-xs text-zinc-400">
                          {c.event_date} • {c.venue} • {c.guests} Guests • Phone: {c.phone}
                        </p>
                        {c.notes && (
                          <p className="text-xs text-amber-200/90">Notes: {c.notes}</p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="text-xl font-extrabold text-amber-300">
                          {formatCurrency(c.total_amount)}
                        </span>
                        <div className="flex gap-2">
                          {c.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await apiFetch(`/contracts/${c.id}/status`, {
                                  method: 'PATCH',
                                  token,
                                  body: { status: 'Confirmed' },
                                });
                                await loadAll();
                              }}
                              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
                            >
                              Confirm Contract
                            </button>
                          )}
                          {c.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await apiFetch(`/contracts/${c.id}/status`, {
                                  method: 'PATCH',
                                  token,
                                  body: { status: 'Completed' },
                                });
                                await loadAll();
                              }}
                              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
                            >
                              Mark Completed
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export function AdminPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <AdminContent />
    </ProtectedRoute>
  );
}

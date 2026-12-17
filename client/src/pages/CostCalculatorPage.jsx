import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Users,
  Utensils,
  Plus,
  Minus,
  RotateCcw,
  Leaf,
  Loader2,
  IndianRupee,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { Navbar } from '../components/Navbar';
import { formatCurrency } from '../utils/format';

export function CostCalculatorPage() {
  const savedTable = Number(sessionStorage.getItem('restaurant_table_number')) || null;

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vegOnly, setVegOnly] = useState(false);

  // { [itemId]: plateCount }
  const [plateCounts, setPlateCounts] = useState({});
  const [customPlates, setCustomPlates] = useState(0);
  const [customPlatePrice, setCustomPlatePrice] = useState(350);
  const [members, setMembers] = useState(4);
  const [includeGst, setIncludeGst] = useState(true);
  const [servicePct, setServicePct] = useState(0);

  useEffect(() => {
    apiFetch('/menu')
      .then((res) => {
        const available = (res.items || []).filter((i) => i.is_available);
        setMenuItems(available);
        // Pre-select 2 popular dishes so user immediately sees live calculation
        if (available.length >= 2) {
          setPlateCounts({
            [available[0].id]: 2,
            [available[4]?.id || available[1].id]: 2,
          });
        }
      })
      .catch(() => setMenuItems([]))
      .finally(() => setLoading(false));
  }, []);

  function setCount(id, nextCount) {
    const safe = Math.max(0, Math.min(200, Math.floor(Number(nextCount) || 0)));
    setPlateCounts((prev) => {
      if (safe === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: safe };
    });
  }

  const visibleItems = useMemo(
    () => (vegOnly ? menuItems.filter((i) => i.is_veg) : menuItems),
    [menuItems, vegOnly]
  );

  const calc = useMemo(() => {
    let totalPlates = 0;
    let subtotal = 0;

    for (const item of menuItems) {
      const qty = plateCounts[item.id] || 0;
      if (qty > 0) {
        totalPlates += qty;
        subtotal += item.price * qty;
      }
    }

    const safeCustomPlates = Math.max(0, Number(customPlates) || 0);
    const safeCustomPrice = Math.max(0, Number(customPlatePrice) || 0);
    if (safeCustomPlates > 0 && safeCustomPrice > 0) {
      totalPlates += safeCustomPlates;
      subtotal += safeCustomPlates * safeCustomPrice;
    }

    const gstAmount = includeGst ? subtotal * 0.05 : 0;
    const serviceAmount = subtotal * (servicePct / 100);
    const grandTotal = subtotal + gstAmount + serviceAmount;
    const safeMembers = Math.max(1, Number(members) || 1);

    const perMemberCost = grandTotal / safeMembers;
    const perPlateCost = totalPlates > 0 ? grandTotal / totalPlates : 0;

    return {
      totalPlates,
      subtotal: Math.round(subtotal * 100) / 100,
      gstAmount: Math.round(gstAmount * 100) / 100,
      serviceAmount: Math.round(serviceAmount * 100) / 100,
      grandTotal: Math.round(grandTotal * 100) / 100,
      perMemberCost: Math.round(perMemberCost * 100) / 100,
      perPlateCost: Math.round(perPlateCost * 100) / 100,
    };
  }, [menuItems, plateCounts, customPlates, customPlatePrice, members, includeGst, servicePct]);

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar tableNumber={savedTable} subtitle="Per-Plate & Per-Member Calculator" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        {/* Header */}
        <section className="glass-panel p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Calculator className="h-4 w-4" />
              Live Cost Estimator
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-4xl">
              Per-Plate &amp; Per-Member Cost Calculator
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Adjust dishes, plate quantities, and member count to see live INR (₹) cost splits.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setPlateCounts({});
              setCustomPlates(0);
              setCustomPlatePrice(350);
              setMembers(4);
              setIncludeGst(true);
              setServicePct(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-zinc-200 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </section>

        {/* Live Calculation KPI Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="glass-panel p-4 border-amber-400/35 bg-ember-500/10">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
              <span>Per Member Cost</span>
              <Users className="h-4 w-4 text-amber-300" />
            </div>
            <p
              data-testid="per-member-cost"
              className="mt-2 text-2xl font-extrabold text-amber-300 sm:text-3xl"
            >
              {formatCurrency(calc.perMemberCost)}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              Split across {Math.max(1, members)} {members === 1 ? 'member' : 'members'}
            </p>
          </div>

          <div className="glass-panel p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
              <span>Avg Per Plate Cost</span>
              <Utensils className="h-4 w-4 text-ember-400" />
            </div>
            <p
              data-testid="per-plate-cost"
              className="mt-2 text-2xl font-extrabold text-white sm:text-3xl"
            >
              {formatCurrency(calc.perPlateCost)}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              Across {calc.totalPlates} {calc.totalPlates === 1 ? 'plate' : 'plates'}
            </p>
          </div>

          <div className="glass-panel p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
              <span>Dish Subtotal</span>
              <IndianRupee className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              {formatCurrency(calc.subtotal)}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">Before taxes &amp; charges</p>
          </div>

          <div className="glass-panel p-4 border-emerald-400/30 bg-emerald-500/10">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-200">
              <span>Grand Total (INR)</span>
              <IndianRupee className="h-4 w-4 text-emerald-300" />
            </div>
            <p
              data-testid="grand-total-cost"
              className="mt-2 text-2xl font-extrabold text-emerald-300 sm:text-3xl"
            >
              {formatCurrency(calc.grandTotal)}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              {includeGst ? 'Includes 5% GST' : 'Excludes GST'}
              {servicePct > 0 ? ` + ${servicePct}% service` : ''}
            </p>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Group & Tax Controls */}
          <aside className="glass-panel p-5 space-y-5 h-fit lg:sticky lg:top-20">
            <h2 className="text-lg font-bold text-white">Group &amp; Billing Controls</h2>

            {/* Members control */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Number of Members
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease members"
                  onClick={() => setMembers((m) => Math.max(1, m - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/40 text-white hover:bg-white/10"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={members}
                  onChange={(e) => setMembers(Math.max(1, Number(e.target.value) || 1))}
                  className="glass-input h-10 flex-1 text-center text-base font-extrabold"
                />
                <button
                  type="button"
                  aria-label="Increase members"
                  onClick={() => setMembers((m) => Math.min(500, m + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-ember-500 text-white hover:bg-ember-600"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Custom Plate Entry (works even offline or for custom buffet rates) */}
            <div className="rounded-xl border border-white/10 bg-black/30 p-3.5 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Custom Plates / Buffet Rate
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">Plates</label>
                  <input
                    type="number"
                    min="0"
                    max="5000"
                    value={customPlates}
                    onChange={(e) => setCustomPlates(Math.max(0, Number(e.target.value) || 0))}
                    className="glass-input w-full px-2.5 py-1.5 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">Price / Plate (₹)</label>
                  <input
                    type="number"
                    min="0"
                    max="50000"
                    value={customPlatePrice}
                    onChange={(e) =>
                      setCustomPlatePrice(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="glass-input w-full px-2.5 py-1.5 text-sm font-bold"
                  />
                </div>
              </div>
            </div>

            {/* GST Toggle */}
            <label className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 p-3.5 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-white">Restaurant GST (5%)</p>
                <p className="text-xs text-zinc-400">{formatCurrency(calc.gstAmount)}</p>
              </div>
              <input
                type="checkbox"
                checked={includeGst}
                onChange={(e) => setIncludeGst(e.target.checked)}
                className="h-4 w-4 accent-ember-500"
              />
            </label>

            {/* Service Charge */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Service Charge / Tip ({formatCurrency(calc.serviceAmount)})
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[0, 5, 10].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setServicePct(pct)}
                    className={`rounded-xl py-2 text-xs font-bold transition-all ${
                      servicePct === pct
                        ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white'
                        : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    {pct === 0 ? 'None' : `${pct}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Breakdown */}
            <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Total Plates</span>
                <span className="font-bold text-white">{calc.totalPlates}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Plates Subtotal</span>
                <span className="font-bold text-white">{formatCurrency(calc.subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>GST (5%)</span>
                <span className="font-bold text-white">{formatCurrency(calc.gstAmount)}</span>
              </div>
              {servicePct > 0 && (
                <div className="flex justify-between text-zinc-400">
                  <span>Service ({servicePct}%)</span>
                  <span className="font-bold text-white">{formatCurrency(calc.serviceAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/10 pt-2 text-base font-extrabold text-amber-300">
                <span>Per Member</span>
                <span>{formatCurrency(calc.perMemberCost)}</span>
              </div>
            </div>
          </aside>

          {/* Right: Plate Selector */}
          <section className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-white">Select Plates for Live Calculation</h2>
              <button
                type="button"
                onClick={() => setVegOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                  vegOnly
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/10 bg-white/[0.04] text-zinc-300'
                }`}
              >
                <Leaf className="h-3.5 w-3.5" />
                Pure Veg Only
              </button>
            </div>

            {loading ? (
              <div className="glass-panel flex h-56 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="glass-panel p-8 text-center space-y-2">
                <p className="text-sm font-bold text-white">
                  Menu dishes are waiting for database access
                </p>
                <p className="text-xs text-zinc-400">
                  You can still calculate live splits right now using the{' '}
                  <strong className="text-amber-300">Custom Plates / Buffet Rate</strong> box on
                  the left!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {visibleItems.map((item) => {
                  const qty = plateCounts[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className={`glass-card flex items-center justify-between gap-3 p-3.5 transition-all ${
                        qty > 0 ? 'border-amber-400/50 bg-ember-500/10' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image_url || '/images/default-dish.jpg'}
                          alt={item.name}
                          className="h-12 w-12 shrink-0 rounded-xl object-cover bg-zinc-900"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-white">{item.name}</h3>
                          <p className="text-xs font-semibold text-amber-300">
                            {formatCurrency(item.price)} / plate
                          </p>
                        </div>
                      </div>

                      <div className="inline-flex shrink-0 items-center rounded-xl border border-white/10 bg-black/40 p-1">
                        <button
                          type="button"
                          aria-label={`Remove plate of ${item.name}`}
                          onClick={() => setCount(item.id, qty - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-extrabold text-white">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add plate of ${item.name}`}
                          onClick={() => setCount(item.id, qty + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-ember-500 text-white hover:bg-ember-600"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

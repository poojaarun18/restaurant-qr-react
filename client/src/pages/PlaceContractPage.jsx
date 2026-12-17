import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Users,
  Calendar,
  MapPin,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { Navbar } from '../components/Navbar';
import { formatCurrency } from '../utils/format';

const PACKAGES = [
  {
    key: 'Silver',
    name: 'Silver Feast',
    rate: 450,
    details: '2 Starters, 2 Curries, Garlic Naan & Jeera Rice, 1 Dessert',
  },
  {
    key: 'Gold',
    name: 'Gold Heritage',
    rate: 680,
    details: '3 Starters, 3 Curries, Hyderabadi Dum Biryani, Mocktails, 2 Desserts',
  },
  {
    key: 'Royal',
    name: 'Royal Grandeur',
    rate: 950,
    details: 'Live Tandoor Counter, 4 Starters, 4 Mains, Biryani, Craft Mocktails, 3 Desserts',
  },
];

const EVENT_TYPES = [
  'Wedding Reception',
  'Corporate Summit',
  'Birthday / Anniversary',
  'Festival Gala',
  'Private Banquet',
];

export function PlaceContractPage() {
  const [form, setForm] = useState({
    client_name: '',
    phone: '',
    event_type: EVENT_TYPES[0],
    event_date: '',
    venue: '',
    guests: 100,
    menu_package: 'Gold',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [createdContract, setCreatedContract] = useState(null);

  const selectedPkg = PACKAGES.find((p) => p.key === form.menu_package) || PACKAGES[1];
  const estimatedTotal = Math.max(0, Number(form.guests) || 0) * selectedPkg.rate;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch('/contracts', {
        method: 'POST',
        body: {
          ...form,
          guests: Number(form.guests),
        },
      });
      setCreatedContract(res.contract);
    } catch (err) {
      setError(err.message || 'Could not submit contract. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar subtitle="Place Event Contract" />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
        <section className="glass-panel p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Banquet &amp; Catering Booking
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-4xl">
              Place an Event Catering Contract
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Choose a dining package, enter your guest count, and submit your event contract in
              INR (₹).
            </p>
          </div>

          <Link
            to="/contracts"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-zinc-200 hover:bg-white/10"
          >
            View Past Contracts &amp; Videos
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>

        {createdContract ? (
          <section className="glass-panel p-8 space-y-6 border-emerald-400/40 bg-emerald-500/10">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-400" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Contract Submitted
                </p>
                <h2 className="text-2xl font-extrabold text-white">
                  Contract #{createdContract.id} — {createdContract.menu_package} Package
                </h2>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4 rounded-2xl border border-white/10 bg-black/35 p-5 text-sm">
              <div>
                <p className="text-xs text-zinc-400">Client</p>
                <p className="font-bold text-white">{createdContract.client_name}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Event &amp; Date</p>
                <p className="font-bold text-white">
                  {createdContract.event_type} • {createdContract.event_date}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Guests × Rate</p>
                <p className="font-bold text-white">
                  {createdContract.guests} × {formatCurrency(createdContract.per_plate_rate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Total Contract Value</p>
                <p className="text-lg font-extrabold text-amber-300">
                  {formatCurrency(createdContract.total_amount)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setCreatedContract(null);
                  setForm({
                    client_name: '',
                    phone: '',
                    event_type: EVENT_TYPES[0],
                    event_date: '',
                    venue: '',
                    guests: 100,
                    menu_package: 'Gold',
                    notes: '',
                  });
                }}
                className="rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-5 py-2.5 text-sm font-bold text-white"
              >
                Place Another Contract
              </button>
              <Link
                to="/contracts"
                className="rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10"
              >
                Back to Contracts Showcase
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Package & Live Total Preview */}
            <aside className="space-y-4">
              <div className="glass-panel p-5 space-y-3">
                <h2 className="text-base font-bold text-white">1. Select Catering Package</h2>
                <div className="space-y-2.5">
                  {PACKAGES.map((pkg) => {
                    const active = form.menu_package === pkg.key;
                    return (
                      <button
                        key={pkg.key}
                        type="button"
                        onClick={() => setForm({ ...form, menu_package: pkg.key })}
                        className={`w-full rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? 'border-amber-400 bg-ember-500/20 shadow-lg shadow-ember-500/15'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-white">{pkg.name}</span>
                          <span className="text-sm font-extrabold text-amber-300">
                            {formatCurrency(pkg.rate)}/plate
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">{pkg.details}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="glass-panel p-5 space-y-2 border-amber-400/35 bg-ember-500/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                  Live Contract Estimate
                </p>
                <p className="text-3xl font-extrabold text-amber-300">
                  {formatCurrency(estimatedTotal)}
                </p>
                <p className="text-xs text-zinc-300">
                  {form.guests || 0} Guests × {formatCurrency(selectedPkg.rate)} ({selectedPkg.name})
                </p>
              </div>
            </aside>

            {/* Contract Form */}
            <form onSubmit={handleSubmit} className="glass-panel lg:col-span-2 p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">2. Event &amp; Contact Details</h2>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-sm text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-400">
                    Client / Organization Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.client_name}
                    onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                    placeholder="e.g., Arjun Kapoor / TechCorp"
                    className="glass-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-400">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="glass-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-400">
                    Event Type
                  </label>
                  <select
                    value={form.event_type}
                    onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                    className="glass-input w-full px-3.5 py-2.5 text-sm"
                  >
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-zinc-900">
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-amber-400" />
                      Event Date
                    </span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    className="glass-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" />
                      Venue / Location
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    placeholder="e.g., Palace Grounds, Bengaluru"
                    className="glass-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-emerald-400" />
                      Expected Guests (min 10)
                    </span>
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="5000"
                    required
                    value={form.guests}
                    onChange={(e) => setForm({ ...form, guests: e.target.value })}
                    className="glass-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-400">
                  Special Menu / Service Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Pure veg counters, Jain options, live chaat or tandoor requirements..."
                  className="glass-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 py-3.5 text-base font-extrabold text-white shadow-xl shadow-ember-500/25 hover:from-ember-600 hover:to-amber-600 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Submitting Contract...
                  </>
                ) : (
                  <>
                    <Briefcase className="h-5 w-5" />
                    Submit Event Contract ({formatCurrency(estimatedTotal)})
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Briefcase,
  Users,
  Calendar,
  MapPin,
  CheckCircle2,
  Calculator,
  ArrowRight,
  Film,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { Navbar } from '../components/Navbar';
import { formatCurrency } from '../utils/format';

const CONTRACTS = [
  {
    id: 1,
    title: 'Grand Heritage Wedding Banquet',
    client: 'Kapoor & Mehta Family',
    location: 'Palace Grounds, Bengaluru',
    date: 'Nov 2026',
    status: 'Completed Contract',
    guests: 800,
    perPlate: 950,
    duration: '0:45',
    highlights: ['Live Tandoor Counter', 'Hyderabadi Dum Biryani', 'Kesar Rasmalai'],
    frames: [
      '/images/chicken-biryani.jpg',
      '/images/paneer-tikka.jpg',
      '/images/rasmalai.jpg',
    ],
  },
  {
    id: 2,
    title: 'Annual Tech Summit Executive Catering',
    client: 'Bengaluru CloudCon 2026',
    location: 'Whitefield Convention Centre',
    date: 'Oct 2026',
    status: 'Completed Contract',
    guests: 450,
    perPlate: 680,
    duration: '0:38',
    highlights: ['Pure Veg & Non-Veg Buffets', 'Butter Chicken & Dal Makhani', 'Masala Chai Bar'],
    frames: [
      '/images/butter-chicken.jpg',
      '/images/dal-makhani.jpg',
      '/images/masala-chai.jpg',
    ],
  },
  {
    id: 3,
    title: 'Corporate Monthly Dining Contract',
    client: 'FinTech Park Campus',
    location: 'MG Road, Bengaluru',
    date: 'Ongoing (2026–2027)',
    status: 'Active Contract',
    guests: 220,
    perPlate: 420,
    duration: '0:30',
    highlights: ['Daily QR Table Ordering', 'Paneer Butter Masala & Naan', 'Fresh Mint Mojitos'],
    frames: [
      '/images/paneer-butter-masala.jpg',
      '/images/garlic-naan.jpg',
      '/images/mint-mojito.jpg',
    ],
  },
  {
    id: 4,
    title: 'Festive Gala & Dessert Showcase',
    client: 'Indiranagar Cultural Club',
    location: 'Indiranagar, Bengaluru',
    date: 'Sep 2026',
    status: 'Completed Contract',
    guests: 320,
    perPlate: 590,
    duration: '0:42',
    highlights: ['Tandoori Wings & Skewers', 'Sizzling Brownie Station', 'Warm Gulab Jamun'],
    frames: [
      '/images/tandoori-wings.jpg',
      '/images/sizzling-brownie.jpg',
      '/images/gulab-jamun.jpg',
    ],
  },
];

function EventVideoReel({ contract }) {
  const [playing, setPlaying] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % contract.frames.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [playing, contract.frames.length]);

  const currentSrc = contract.frames[frameIndex] || '/images/default-dish.jpg';

  return (
    <div className="relative h-56 w-full overflow-hidden bg-zinc-950">
      <img
        src={currentSrc}
        alt={contract.title}
        className={`h-full w-full object-cover transition-all duration-1000 ${
          playing ? 'scale-110' : 'scale-100'
        }`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />

      {/* Top badges */}
      <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${
            contract.status === 'Active Contract'
              ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
              : 'border-amber-400/40 bg-black/60 text-amber-300'
          }`}
        >
          <CheckCircle2 className="h-3 w-3" />
          {contract.status}
        </span>

        <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/65 px-2 py-1 font-mono text-[11px] font-bold text-zinc-200 backdrop-blur-md">
          <Film className="h-3 w-3 text-amber-300" />
          {playing ? 'PLAYING REEL' : contract.duration}
        </span>
      </div>

      {/* Center Play/Pause Button */}
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? `Pause ${contract.title} video` : `Play ${contract.title} video`}
        className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-ember-500/90 text-white shadow-2xl shadow-ember-500/40 backdrop-blur-md transition-transform hover:scale-110"
      >
        {playing ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
      </button>

      {/* Bottom timeline dots */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-white truncate">{contract.client}</span>
        <div className="flex items-center gap-1.5">
          {contract.frames.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setFrameIndex(idx)}
              aria-label={`Frame ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === frameIndex ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContractsPage() {
  const [placedContracts, setPlacedContracts] = useState([]);

  useEffect(() => {
    apiFetch('/contracts')
      .then((res) => setPlacedContracts(res.contracts || []))
      .catch(() => setPlacedContracts([]));
  }, []);

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar subtitle="Catering Contracts & Event Videos" />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <section className="glass-panel p-6 sm:p-9 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Briefcase className="h-4 w-4" />
              Proven Hospitality Track Record
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-4xl">
              Completed Contracts &amp; Event Videos
            </h1>
            <p className="mt-2 text-sm text-zinc-300">
              Watch highlights from weddings, corporate summits, and ongoing hotel dining contracts
              delivered by <strong className="text-white">Saffron &amp; Ember</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/place-contract"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-ember-500 to-amber-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-ember-500/25 hover:from-ember-600 hover:to-amber-600"
            >
              <Briefcase className="h-4 w-4" />
              Place Event Contract
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/cost-calculator"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-3.5 text-sm font-bold text-white hover:bg-white/10"
            >
              <Calculator className="h-4 w-4 text-amber-300" />
              Cost Calculator
            </Link>
          </div>
        </section>

        {placedContracts.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-white">Recently Placed Event Contracts</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {placedContracts.map((c) => (
                <div key={c.id} className="glass-card p-5 space-y-2">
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
                  <p className="text-xs text-zinc-400">
                    {c.event_date} • {c.venue} • {c.guests} Guests
                  </p>
                  <p className="text-sm font-extrabold text-amber-300">
                    {formatCurrency(c.total_amount)} ({formatCurrency(c.per_plate_rate)}/plate)
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="grid gap-6 md:grid-cols-2">
          {CONTRACTS.map((contract) => {
            const totalValue = contract.guests * contract.perPlate;
            return (
              <article key={contract.id} className="glass-card overflow-hidden flex flex-col">
                <EventVideoReel contract={contract} />

                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <h2 className="text-lg font-extrabold text-white">{contract.title}</h2>

                    <div className="flex flex-wrap gap-3 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-amber-400" />
                        {contract.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-ember-400" />
                        {contract.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-emerald-400" />
                        {contract.guests} Guests
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {contract.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-zinc-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Contract Value ({formatCurrency(contract.perPlate)}/plate)
                      </p>
                      <p className="text-lg font-extrabold text-amber-300">
                        {formatCurrency(totalValue)}
                      </p>
                    </div>

                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-bold text-white hover:border-amber-400/50 hover:bg-white/10"
                    >
                      Book Similar Contract
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

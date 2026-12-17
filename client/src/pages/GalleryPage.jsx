import { useEffect, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { Navbar } from '../components/Navbar';
import { formatCurrency } from '../utils/format';

export function GalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/menu')
      .then((res) => setItems(res.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar subtitle="Food & Ambience Gallery" />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <div className="glass-panel p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Camera className="h-4 w-4" />
              Visual Showcase
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-4xl">
              From Our Kitchen to Your Table
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Explore our signature Indian curries, biryanis, tandoor platters, mocktails, and
              desserts.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="glass-panel flex h-60 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <figure
                key={item.id}
                className="glass-card group overflow-hidden"
              >
                <div className="relative h-52 w-full overflow-hidden bg-zinc-950">
                  <img
                    src={item.image_url || '/images/default-dish.jpg'}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <figcaption className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold !text-white truncate">{item.name}</span>
                    <span className="shrink-0 rounded-lg bg-stone-900/85 px-2 py-0.5 text-xs font-extrabold !text-amber-300 border border-amber-300/40">
                      {formatCurrency(item.price)}
                    </span>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

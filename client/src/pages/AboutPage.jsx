import { Link } from 'react-router-dom';
import { Flame, Award, Users, ShieldCheck, ArrowRight, UtensilsCrossed } from 'lucide-react';
import { Navbar } from '../components/Navbar';

export function AboutPage() {
  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar subtitle="Our Story & Heritage" />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
        <section className="glass-panel p-7 sm:p-11 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              Est. 2018 • Bengaluru
            </span>
            <h1 className="text-3xl font-extrabold text-white sm:text-5xl">
              Crafted Over Charcoal,{' '}
              <span className="text-amber-300">Served With Warmth.</span>
            </h1>
            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              At <strong className="text-white">Saffron &amp; Ember</strong>, every dish begins with
              single-origin whole spices, slow-simmered gravies, and hand-tended clay tandoor
              embers. We pair timeless Indian hospitality with seamless QR table ordering so your
              meal arrives piping hot without waiting.
            </p>
            <div className="pt-2">
              <Link
                to="/tables"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-ember-500 to-amber-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-ember-500/25 hover:from-ember-600 hover:to-amber-600"
              >
                <UtensilsCrossed className="h-4 w-4" />
                Order Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <img
              src="/images/paneer-butter-masala.jpg"
              alt="Paneer Butter Masala"
              className="h-44 w-full rounded-2xl object-cover border border-white/15"
            />
            <img
              src="/images/tandoori-wings.jpg"
              alt="Tandoori Chicken"
              className="h-44 w-full rounded-2xl object-cover border border-white/15 mt-5"
            />
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="glass-card p-6 space-y-2">
            <Award className="h-7 w-7 text-amber-300" />
            <h2 className="text-lg font-bold text-white">Authentic Spices</h2>
            <p className="text-xs leading-relaxed text-zinc-400">
              Freshly stone-ground masalas roasted in-house every morning for bold, unmistakable
              aroma.
            </p>
          </div>
          <div className="glass-card p-6 space-y-2">
            <Users className="h-7 w-7 text-ember-400" />
            <h2 className="text-lg font-bold text-white">Master Chefs</h2>
            <p className="text-xs leading-relaxed text-zinc-400">
              Led by culinary veterans specializing in Mughlai, Hyderabadi Dum, and modern
              wood-fired fusion.
            </p>
          </div>
          <div className="glass-card p-6 space-y-2">
            <ShieldCheck className="h-7 w-7 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">100% Hygienic Kitchen</h2>
            <p className="text-xs leading-relaxed text-zinc-400">
              Separate prep stations for Pure Veg &amp; Non-Veg dishes with live kitchen order
              tracking.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

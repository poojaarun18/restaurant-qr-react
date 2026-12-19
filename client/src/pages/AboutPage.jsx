import { Link } from 'react-router-dom';
import {
  Flame,
  Award,
  Users,
  ShieldCheck,
  ArrowRight,
  UtensilsCrossed,
  Clock,
  MapPin,
  Sparkles,
  Leaf,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Tilt3DCard } from '../components/Tilt3DCard';

const CHEFS = [
  {
    name: 'Chef Vikramaditya Rao',
    role: 'Executive Head Chef',
    experience: '18 Years Experience',
    specialty: 'Hyderabadi Dum Biryani & Mughlai Slow-Cooked Curries',
    image: '/images/chicken-biryani.jpg',
  },
  {
    name: 'Chef Meenakshi Iyer',
    role: 'South Indian & Dessert Master',
    experience: '14 Years Experience',
    specialty: 'Mysore Ghee Roast Dosas, Kesar Rasmalai & Shahi Tukda',
    image: '/images/masala-dosa.jpg',
  },
  {
    name: 'Chef Harpreet Singh',
    role: 'Clay Tandoor Specialist',
    experience: '16 Years Experience',
    specialty: 'Charcoal Paneer Tikka, Reshmi Kababs & Garlic Naan',
    image: '/images/paneer-tikka.jpg',
  },
];

const MILESTONES = [
  { value: '2018', label: 'Founded on MG Road, Bengaluru' },
  { value: '46+', label: 'Authentic Dishes & Combos' },
  { value: '1,200+', label: 'Monthly Happy Diners' },
  { value: '50+', label: 'Weddings & Corporate Events' },
];

export function AboutPage() {
  return (
    <div className="min-h-screen pb-16 text-[#14241E]">
      <Navbar subtitle="Our Story & Heritage" />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-12">
        {/* Heritage Hero */}
        <section className="glass-panel p-7 sm:p-11 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800/20 bg-emerald-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <Flame className="h-3.5 w-3.5 text-amber-600" />
              Est. 2018 • MG Road, Bengaluru
            </span>
            <h1 className="text-3xl font-bold text-[#14241E] sm:text-5xl">
              Crafted Over Charcoal,{' '}
              <span className="text-emerald-700">Served With Warmth.</span>
            </h1>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              At <strong className="text-[#14241E]">Saffron &amp; Ember</strong>, every dish begins
              with single-origin whole spices, slow-simmered gravies, and hand-tended clay tandoor
              embers. Founded in 2018 in the heart of Bengaluru, we pair timeless Indian
              hospitality with effortless QR table ordering so your meal arrives piping hot without
              any waiting.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/tables"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-amber-700/25 hover:from-amber-600 hover:to-orange-700"
              >
                <UtensilsCrossed className="h-4 w-4" />
                Order Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-bold text-[#14241E] hover:bg-stone-50"
              >
                Explore Food Gallery
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <img
              src="/images/paneer-butter-masala.jpg"
              alt="Paneer Butter Masala"
              className="h-44 w-full rounded-2xl object-cover border border-stone-200 shadow-md"
            />
            <img
              src="/images/tandoori-wings.jpg"
              alt="Tandoori Chicken"
              className="h-44 w-full rounded-2xl object-cover border border-stone-200 shadow-md mt-5"
            />
          </div>
        </section>

        {/* Milestones Strip */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {MILESTONES.map((m) => (
            <div key={m.label} className="glass-panel p-5 text-center space-y-1">
              <p className="font-['Black_Ops_One'] text-2xl sm:text-3xl text-emerald-700">
                {m.value}
              </p>
              <p className="text-xs font-semibold text-stone-600">{m.label}</p>
            </div>
          ))}
        </section>

        {/* Core Pillars */}
        <section className="grid gap-5 sm:grid-cols-3">
          <Tilt3DCard maxTilt={8} className="glass-card p-6 space-y-2.5">
            <Award className="h-7 w-7 text-amber-600" />
            <h2 className="text-xl font-bold text-[#14241E]">Authentic Spices</h2>
            <p className="text-xs leading-relaxed text-stone-600">
              Freshly stone-ground masalas roasted in-house every morning using Kashmiri saffron,
              Malabar black pepper, and Guntur chilies.
            </p>
          </Tilt3DCard>
          <Tilt3DCard maxTilt={8} className="glass-card p-6 space-y-2.5">
            <Users className="h-7 w-7 text-emerald-700" />
            <h2 className="text-xl font-bold text-[#14241E]">Master Chefs</h2>
            <p className="text-xs leading-relaxed text-stone-600">
              Led by culinary veterans specializing in Mughlai curries, Hyderabadi Dum Biryani,
              crispy South Indian dosas, and royal desserts.
            </p>
          </Tilt3DCard>
          <Tilt3DCard maxTilt={8} className="glass-card p-6 space-y-2.5">
            <ShieldCheck className="h-7 w-7 text-emerald-700" />
            <h2 className="text-xl font-bold text-[#14241E]">100% Hygienic Kitchen</h2>
            <p className="text-xs leading-relaxed text-stone-600">
              Dedicated Pure Veg &amp; Non-Veg cooking stations, zero artificial food coloring, and
              live kitchen status tracking on your phone.
            </p>
          </Tilt3DCard>
        </section>

        {/* Meet Our Chefs */}
        <section className="space-y-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
              <Sparkles className="h-3.5 w-3.5" />
              Culinary Leadership
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#14241E]">Meet Our Master Chefs</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {CHEFS.map((chef) => (
              <Tilt3DCard key={chef.name} maxTilt={8} className="glass-card overflow-hidden">
                <div className="relative h-44 w-full overflow-hidden bg-stone-100">
                  <img
                    src={chef.image}
                    alt={chef.specialty}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-stone-900/85 px-3 py-1 text-[11px] font-bold !text-amber-300 backdrop-blur-md">
                    {chef.experience}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="text-lg font-bold text-[#14241E]">{chef.name}</h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    {chef.role}
                  </p>
                  <p className="text-xs leading-relaxed text-stone-600">
                    <strong>Specialty:</strong> {chef.specialty}
                  </p>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </section>

        {/* Dining Experience & Location Banner */}
        <section className="glass-panel p-7 sm:p-10 grid gap-6 md:grid-cols-2 items-center">
          <div className="space-y-3">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Leaf className="h-4 w-4" />
              Dine-In &amp; Event Catering
            </p>
            <h2 className="text-2xl font-bold text-[#14241E] sm:text-3xl">
              Visit Saffron &amp; Ember Today
            </h2>
            <div className="space-y-2 text-sm text-stone-600">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-700 shrink-0" />
                42, Church Street &amp; MG Road Junction, Bengaluru 560001
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-700 shrink-0" />
                Open Daily: 11:00 AM – 11:30 PM (Lunch, Dinner &amp; Weekend Buffets)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap md:justify-end gap-3">
            <Link
              to="/place-contract"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-700 to-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg"
            >
              Book Event Catering
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-bold text-[#14241E] hover:bg-stone-50"
            >
              Contact Us
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

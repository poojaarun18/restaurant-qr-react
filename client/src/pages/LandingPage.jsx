import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  ChefHat,
  ShieldCheck,
  ArrowRight,
  UtensilsCrossed,
  Sparkles,
  Clock,
  MapPin,
  Phone,
  Star,
  Calculator,
  Briefcase,
  Flame,
  Leaf,
  Award,
  Coffee,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { Navbar } from '../components/Navbar';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { formatCurrency } from '../utils/format';

const CATEGORY_HIGHLIGHTS = [
  { name: 'Starters & Tandoor', starting: '₹150', tag: 'Smoky & Crisp', icon: Flame },
  { name: 'Main Course & Curries', starting: '₹240', tag: 'Rich Gravies', icon: UtensilsCrossed },
  { name: 'Biryani & Breads', starting: '₹90', tag: 'Slow Dum Cooked', icon: Award },
  { name: 'South Indian & Dosa', starting: '₹110', tag: 'Ghee Roast', icon: Leaf },
  { name: 'Mocktails & Beverages', starting: '₹60', tag: 'Fresh & Chilled', icon: Coffee },
  { name: 'Indian & Classic Desserts', starting: '₹110', tag: 'Warm & Sweet', icon: Sparkles },
];

const CHEF_COMBOS = [
  {
    title: 'Royal Dum Biryani Feast',
    description: 'Hyderabadi Chicken Dum Biryani + Butter Garlic Naan + Kesar Mango Lassi.',
    price: 540,
    image: '/images/chicken-biryani.jpg',
    badge: 'Most Popular',
  },
  {
    title: 'Pure Veg Tandoor & Curry Platter',
    description: 'Tandoori Paneer Tikka + Dal Makhani + 2 Butter Garlic Naan + Hot Gulab Jamun.',
    price: 680,
    image: '/images/paneer-butter-masala.jpg',
    badge: 'Pure Veg',
  },
  {
    title: 'South Indian Dosa & Filter Coffee',
    description: 'Mysore Masala Dosa + Idli Vada Sambar Combo + South Indian Filter Cold Coffee.',
    price: 380,
    image: '/images/masala-dosa.jpg',
    badge: 'Chef Special',
  },
];

export function LandingPage() {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [scrollY, setScrollY] = useState(0);
  const savedTable = Number(sessionStorage.getItem('restaurant_table_number')) || 1;

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    apiFetch('/menu')
      .then((res) => {
        const available = (res.items || []).filter((i) => i.is_available);
        setFeaturedItems(available.slice(0, 6));
      })
      .catch(() => setFeaturedItems([]));
  }, []);

  return (
    <div className="min-h-screen text-[#14241E]">
      <Navbar subtitle="Royal Indian Dining" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-14">
        {/* Redesigned 3D Perspective Stage Hero */}
        <section className="glass-panel relative overflow-hidden p-7 sm:p-12 [perspective:1400px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
          />

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-800/20 bg-emerald-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Fine Indian Kitchen &amp; Tandoor
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-[#14241E] sm:text-5xl lg:text-6xl leading-[1.06]">
                Royal Flavors,{' '}
                <span className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-amber-700 bg-clip-text text-transparent">
                  Served Fresh at Your Table.
                </span>
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-stone-600 sm:text-base">
                Welcome to <strong className="text-[#14241E]">Saffron &amp; Ember</strong>. Savor
                charcoal-roasted tandoor delicacies, slow-simmered curries, crisp South Indian
                dosas, and aromatic Hyderabadi dum biryani—crafted fresh to order at your table.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/tables"
                  data-testid="hero-order-btn"
                  className="inline-flex items-center gap-2.5 rounded-2xl border-b-4 border-amber-900/50 bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 px-8 py-4 text-base font-extrabold text-white shadow-[0_14px_30px_rgba(180,83,9,0.35)] hover:from-amber-600 hover:to-orange-700 active:translate-y-1 active:border-b-0 transition-all"
                >
                  <UtensilsCrossed className="h-5 w-5" />
                  Order Now
                  <ArrowRight className="h-5 w-5" />
                </Link>

                <Link
                  to="/place-contract"
                  className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-950/30 bg-gradient-to-r from-emerald-700 to-emerald-800 px-6 py-4 text-sm font-bold text-white shadow-[0_10px_24px_rgba(6,78,59,0.25)] hover:from-emerald-800 hover:to-emerald-900 active:translate-y-1 active:border-b-0 transition-all"
                >
                  <Briefcase className="h-4 w-4 text-amber-300" />
                  Book Event Contract
                </Link>
              </div>

              {/* Editorial Stats Strip */}
              <div className="grid grid-cols-3 gap-3 border-t border-stone-200 pt-5 text-xs">
                <div>
                  <p className="flex items-center gap-1 font-extrabold text-sm text-[#14241E]">
                    <Star className="h-4 w-4 text-amber-500 fill-amber-500" /> 4.9 / 5
                  </p>
                  <p className="text-stone-500">1,200+ Diners</p>
                </div>
                <div>
                  <p className="font-extrabold text-sm text-[#14241E]">11 AM – 11:30 PM</p>
                  <p className="text-stone-500">Open Every Day</p>
                </div>
                <div>
                  <p className="flex items-center gap-1 font-extrabold text-sm text-emerald-700">
                    <Clock className="h-4 w-4" /> 15 Min
                  </p>
                  <p className="text-stone-500">Fresh Table Serve</p>
                </div>
              </div>
            </div>

            {/* 3D Floating & Scroll-Linked Dish Showcase */}
            <div
              className="lg:col-span-6 transition-transform duration-150 ease-out"
              style={{
                transform: `perspective(950px) rotateY(${Math.min(scrollY * 0.055, 22).toFixed(2)}deg) rotateX(${Math.max(-scrollY * 0.035, -14).toFixed(2)}deg) translateY(${Math.min(scrollY * 0.09, 36).toFixed(1)}px) scale(${Math.max(1 - scrollY * 0.00025, 0.92).toFixed(3)})`,
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="animate-float-3d grid grid-cols-2 gap-4">
                <Tilt3DCard maxTilt={12} className="glass-card overflow-hidden p-2">
                  <img
                    src="/images/chicken-biryani.jpg"
                    alt="Hyderabadi Chicken Dum Biryani"
                    className="h-48 w-full rounded-xl object-cover"
                  />
                  <div className="p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      House Signature
                    </p>
                    <p className="font-['Black_Ops_One'] text-base font-normal tracking-wide text-[#14241E]">
                      Hyderabadi Dum Biryani
                    </p>
                    <p className="text-xs font-bold text-emerald-700">₹360</p>
                  </div>
                </Tilt3DCard>

                <div className="space-y-4 pt-6">
                  <Tilt3DCard maxTilt={12} className="glass-card overflow-hidden p-2">
                    <img
                      src="/images/paneer-tikka.jpg"
                      alt="Tandoori Paneer Tikka"
                      className="h-36 w-full rounded-xl object-cover"
                    />
                    <div className="p-2.5 flex items-center justify-between">
                      <span className="font-['Black_Ops_One'] text-sm font-normal tracking-wide text-[#14241E]">
                        Paneer Tikka
                      </span>
                      <span className="text-xs font-bold text-emerald-700">₹260</span>
                    </div>
                  </Tilt3DCard>

                  <Tilt3DCard maxTilt={12} className="glass-card overflow-hidden p-2">
                    <img
                      src="/images/butter-chicken.jpg"
                      alt="Murgh Makhani"
                      className="h-28 w-full rounded-xl object-cover"
                    />
                  </Tilt3DCard>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3D Interactive Hospitality Feature Cards */}
        <section className="grid gap-5 sm:grid-cols-3">
          <Tilt3DCard maxTilt={9} className="glass-card p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <QrCode className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#14241E]">Table QR Ordering</h2>
            <p className="text-xs leading-relaxed text-stone-600">
              Scan your table&apos;s QR code or pick your table number to order fresh dishes and
              track live kitchen progress.
            </p>
            <Link
              to="/tables"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              Choose Table <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Tilt3DCard>

          <Tilt3DCard maxTilt={9} className="glass-card p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
              <Briefcase className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#14241E]">Event Catering Contracts</h2>
            <p className="text-xs leading-relaxed text-stone-600">
              Watch highlights from our completed banquets and book Silver, Gold, or Royal packages
              for your next event.
            </p>
            <Link
              to="/contracts"
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:underline"
            >
              Explore Contracts <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Tilt3DCard>

          <Tilt3DCard maxTilt={9} className="glass-card p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Calculator className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#14241E]">Live Per-Plate Cost Split</h2>
            <p className="text-xs leading-relaxed text-stone-600">
              Plan group dinners or banquets with real-time per-member and per-plate INR (₹)
              calculations.
            </p>
            <Link
              to="/cost-calculator"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              Open Calculator <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Tilt3DCard>
        </section>

        {/* Explore 6 Culinary Categories */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                40 Authentic Dishes
              </p>
              <h2 className="text-3xl font-bold text-[#14241E]">Explore Our Kitchen</h2>
            </div>
            <Link
              to="/tables"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              View Full Menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORY_HIGHLIGHTS.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={`/menu?table=${savedTable}`}
                  className="glass-card p-4 flex flex-col justify-between gap-3 hover:border-emerald-700/50 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-extrabold text-emerald-700">
                      From {cat.starting}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#14241E]">{cat.name}</h3>
                    <p className="mt-0.5 text-[11px] text-stone-500">{cat.tag}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Chef's Story & Culinary Craft */}
        <section className="glass-panel p-7 sm:p-10 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <img
              src="/images/kadai-paneer.jpg"
              alt="Kadai Paneer"
              className="h-44 w-full rounded-2xl object-cover border border-stone-200 shadow-md"
            />
            <img
              src="/images/rasmalai.jpg"
              alt="Kesar Pista Rasmalai"
              className="h-44 w-full rounded-2xl object-cover border border-stone-200 shadow-md mt-5"
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Our Culinary Philosophy
            </p>
            <h2 className="text-3xl font-bold text-[#14241E] sm:text-4xl">
              Stone-Ground Spices &amp; Charcoal Tandoor Craft
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              Every morning at 6:00 AM, our chefs roast whole spices from Kerala, Kashmir, and
              Guntur, simmer rich tomato-cashew gravies for four hours, and fire up our clay
              tandoor ovens. Whether you are dining at Table 1 or hosting an 800-guest banquet,
              quality never compromises.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                <p className="font-bold text-[#14241E]">Separate Veg Kitchen</p>
                <p className="text-stone-500 mt-0.5">Dedicated utensils &amp; prep</p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                <p className="font-bold text-[#14241E]">Zero Artificial Colors</p>
                <p className="text-stone-500 mt-0.5">Pure Kashmiri saffron &amp; herbs</p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                <p className="font-bold text-[#14241E]">Live Kitchen Updates</p>
                <p className="text-stone-500 mt-0.5">Track every dish on your phone</p>
              </div>
            </div>
          </div>
        </section>

        {/* Chef Recommended Combos */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Curated Meals
              </p>
              <h2 className="text-3xl font-bold text-[#14241E]">Today&apos;s Chef Combos</h2>
            </div>
            <Link
              to="/cost-calculator"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              Split Bill with Friends <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {CHEF_COMBOS.map((combo) => (
              <Tilt3DCard key={combo.title} maxTilt={8} className="glass-card overflow-hidden">
                <div className="relative h-44 w-full overflow-hidden bg-stone-100">
                  <img
                    src={combo.image}
                    alt={combo.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-stone-900/85 px-3 py-1 text-[11px] font-bold !text-amber-300 backdrop-blur-md">
                    {combo.badge}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-xl bg-stone-900/85 px-3 py-1 text-sm font-extrabold !text-white backdrop-blur-md">
                    {formatCurrency(combo.price)}
                  </span>
                </div>
                <div className="p-5 space-y-3">
                  <h3 className="text-lg font-bold text-[#14241E]">{combo.title}</h3>
                  <p className="text-xs leading-relaxed text-stone-600">{combo.description}</p>
                  <Link
                    to={`/menu?table=${savedTable}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Order Combo Now <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </section>

        {/* Signature Dishes 3D Gallery */}
        {featuredItems.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  Guest Favorites
                </p>
                <h2 className="text-3xl font-bold text-[#14241E]">Signature Dishes</h2>
              </div>
              <Link
                to="/tables"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
              >
                Order from Your Table <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredItems.map((item) => (
                <Tilt3DCard key={item.id} maxTilt={8} className="glass-card overflow-hidden">
                  <Link to={`/menu?table=${savedTable}`} className="block group">
                    <div className="relative h-48 w-full overflow-hidden bg-stone-100">
                      <img
                        src={item.image_url || '/images/default-dish.jpg'}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute bottom-3 right-3 rounded-xl border border-amber-300/40 bg-stone-900/85 px-3 py-1 text-sm font-extrabold !text-amber-300 backdrop-blur-md">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                    <div className="p-4 flex items-center justify-between">
                      <h3 className="text-lg font-bold text-[#14241E] group-hover:text-emerald-700 transition-colors">
                        {item.name}
                      </h3>
                      <span className="text-xs font-bold text-amber-700">Order →</span>
                    </div>
                  </Link>
                </Tilt3DCard>
              ))}
            </div>
          </section>
        )}

        {/* Private Events & Catering CTA Banner */}
        <section className="glass-panel p-7 sm:p-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Weddings • Corporate Summits • Private Banquets
            </p>
            <h2 className="text-2xl font-bold text-[#14241E] sm:text-3xl">
              Planning a Celebration or Corporate Event?
            </h2>
            <p className="text-sm text-stone-600">
              Choose from Silver (₹450/plate), Gold (₹680/plate), or Royal (₹950/plate) catering
              packages with live tandoor &amp; dessert counters.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/place-contract"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-amber-700/25"
            >
              Place Event Contract
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contracts"
              className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-bold text-[#14241E] hover:bg-stone-50"
            >
              Watch Event Videos
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 text-xs text-stone-600">
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-bold text-[#14241E]">Saffron &amp; Ember Restaurant</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-amber-700" />
              MG Road, Bengaluru
            </span>
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-emerald-700" />
              +91 98765 43210
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/kitchen"
              className="inline-flex items-center gap-1.5 text-stone-600 hover:text-emerald-700 transition-colors"
            >
              <ChefHat className="h-3.5 w-3.5" />
              Kitchen Portal
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-stone-600 hover:text-emerald-700 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Console
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

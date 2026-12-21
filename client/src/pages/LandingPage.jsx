import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChefHat,
  Leaf,
  Users,
  UtensilsCrossed,
  ShieldCheck,
  MapPin,
  Phone,
  Clock,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';

const FEATURE_STRIP = [
  { label: 'Diverse Menu', icon: UtensilsCrossed },
  { label: 'Fresh & Quality Ingredients', icon: Leaf },
  { label: 'Expert Chefs', icon: ChefHat },
  { label: 'Warm Ambience', icon: Users },
];

const SIGNATURE_SELECTIONS = [
  {
    title: 'Indian Classics',
    image: '/images/paneer-butter-masala.jpg',
    to: '/menu?table=1',
  },
  {
    title: 'Biryani & Tandoor',
    image: '/images/chicken-biryani.jpg',
    to: '/menu?table=1',
  },
  {
    title: 'South Indian Specials',
    image: '/images/masala-dosa.jpg',
    to: '/menu?table=1',
  },
  {
    title: 'Desserts & More',
    image: '/images/sizzling-brownie.jpg',
    to: '/menu?table=1',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#2C1D14]">
      <Navbar subtitle="Restaurant & Bistro" />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-0">
        {/* 1. Full-Width Warm Espresso Hero Banner */}
        <section className="overflow-hidden rounded-t-3xl bg-[#2C1D14] shadow-xl">
          <div className="grid items-center gap-6 md:grid-cols-12">
            <div className="md:col-span-6 p-8 sm:p-12 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E6B85C]">
                Restaurant &amp; Bistro
              </p>

              <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-[#FAF3E8]">
                A Culinary
                <br />
                Journey of
                <span className="block font-['Great_Vibes'] text-5xl sm:text-6xl font-normal text-[#E6B85C] mt-1">
                  Flavors
                </span>
              </h1>

              <p className="max-w-md text-sm leading-relaxed text-[#E7DDD0]">
                Multi-cuisine Indian dining with a perfect blend of royal tradition, freshly
                ground spices, and effortless QR table ordering.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/tables"
                  data-testid="hero-order-btn"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D9A441] px-7 py-3 text-sm font-bold text-[#2C1D14] shadow-md hover:bg-[#C69232] transition-colors"
                >
                  Book a Table
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/place-contract"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E6B85C]/60 px-6 py-3 text-sm font-bold text-[#FAF3E8] hover:bg-[#3E2A1E] transition-colors"
                >
                  Event Contracts
                </Link>
              </div>
            </div>

            <div className="md:col-span-6 h-72 sm:h-96 md:h-full">
              <img
                src="/images/chicken-biryani.jpg"
                alt="Steaming Hyderabadi Chicken Dum Biryani"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* 2. Solid Beige 4-Column Feature Strip */}
        <section className="grid grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#D9CEBF] bg-[#EDE4D6] px-4 py-6 sm:grid-cols-4 border-x border-[#E2D8C9]">
          {FEATURE_STRIP.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.label}
                className="flex flex-col items-center justify-center gap-2 px-4 py-3 text-center"
              >
                <Icon className="h-7 w-7 text-[#8B5A2B]" strokeWidth={1.6} />
                <span className="text-xs font-bold text-[#2C1D14]">{feat.label}</span>
              </div>
            );
          })}
        </section>

        {/* 3. "Our Signature Selections" */}
        <section className="bg-[#F5EFE6] px-4 py-12 sm:px-8 space-y-8 border-x border-[#E2D8C9]">
          <div className="flex items-center justify-center gap-4">
            <span className="h-px flex-1 max-w-[120px] bg-[#C9B9A6]" />
            <h2 className="text-center font-['Playfair_Display'] text-2xl sm:text-3xl italic font-semibold text-[#2C1D14]">
              Our Signature Selections
            </h2>
            <span className="h-px flex-1 max-w-[120px] bg-[#C9B9A6]" />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
            {SIGNATURE_SELECTIONS.map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="group overflow-hidden rounded-2xl border border-[#DFD4C4] bg-white shadow-sm hover:shadow-md transition-all"
              >
                <div className="h-36 sm:h-44 w-full overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="bg-[#3B261A] px-3 py-3 text-center">
                  <p className="text-xs sm:text-sm font-bold text-[#FAF3E8]">{item.title}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center">
            <Link
              to="/menu?table=1"
              className="inline-flex items-center gap-2 rounded-full border border-[#2C1D14] bg-transparent px-7 py-2.5 text-xs font-bold uppercase tracking-wider text-[#2C1D14] hover:bg-[#2C1D14] hover:text-[#FAF3E8] transition-colors"
            >
              Explore Full Menu (46 Dishes)
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* 4. About Us Split Section — "More Than a Restaurant" */}
        <section className="grid overflow-hidden bg-[#EDE4D6] md:grid-cols-12 border border-[#E2D8C9]">
          <div className="md:col-span-6 h-64 sm:h-80 md:h-auto">
            <img
              src="/images/paneer-tikka.jpg"
              alt="Saffron & Ember Dining Experience"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="md:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B5A2B]">
                About Us
              </span>
              <span className="h-px w-12 bg-[#8B5A2B]" />
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-[#2C1D14]">
              More Than
              <span className="block italic text-[#B47B2B]">a Restaurant</span>
            </h2>

            <p className="max-w-md text-sm leading-relaxed text-[#4F3B2E]">
              A warm place to unwind, celebrate, and savor great food—crafted with passion, pure
              Indian spices, and served with heartfelt hospitality.
            </p>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[#8B5A2B] px-6 py-2.5 text-xs font-bold text-[#2C1D14] hover:bg-[#2C1D14] hover:text-[#FAF3E8] hover:border-[#2C1D14] transition-colors"
              >
                Learn More
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 5. Deep Burgundy Bottom CTA Banner */}
        <section className="rounded-b-3xl bg-[#6E1D1B] px-6 py-8 sm:px-10 text-center space-y-4 shadow-lg">
          <h2 className="inline-flex items-center justify-center gap-2.5 font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#FAF3E8]">
            <UtensilsCrossed className="h-6 w-6 text-[#E6B85C]" />
            Dine With Us Today!
          </h2>
          <p className="text-xs sm:text-sm text-[#F0DFDD]">
            Browse our menu, split group costs in INR (₹), or book catering for your next event.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/tables"
              className="rounded-full bg-[#D9A441] px-6 py-2.5 text-xs font-bold text-[#2C1D14] hover:bg-[#C69232] transition-colors"
            >
              Order Now
            </Link>
            <Link
              to="/cost-calculator"
              className="rounded-full border border-[#E6B85C]/70 px-6 py-2.5 text-xs font-bold text-[#FAF3E8] hover:bg-[#822522] transition-colors"
            >
              Cost Split Calculator
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t border-[#DFD4C4] bg-[#EDE4D6]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 text-xs text-[#4F3B2E]">
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-bold text-[#2C1D14]">Saffron &amp; Ember</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#8B5A2B]" />
              MG Road, Bengaluru
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#8B5A2B]" />
              11:00 AM – 11:30 PM
            </span>
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-[#8B5A2B]" />
              +91 98765 43210
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/kitchen"
              className="inline-flex items-center gap-1.5 font-semibold hover:text-[#6E1D1B]"
            >
              <ChefHat className="h-3.5 w-3.5" />
              Kitchen
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 font-semibold hover:text-[#6E1D1B]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

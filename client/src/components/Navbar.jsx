import { Link, useLocation } from 'react-router-dom';
import {
  UtensilsCrossed,
  ChefHat,
  ShieldCheck,
  LogOut,
  BookOpen,
  Grid,
  ClipboardList,
  ArrowRight,
  Home,
  Info,
  Camera,
  Star,
  Phone,
  Calculator,
  Film,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

const WEBSITE_PATHS = new Set([
  '/',
  '/about',
  '/gallery',
  '/reviews',
  '/contact',
  '/cost-calculator',
  '/contracts',
  '/place-contract',
]);

export function Navbar({ tableNumber = null, subtitle = null, rightSlot = null }) {
  const location = useLocation();
  const { role, token, logout } = useAuth();
  const isStaffRoute =
    location.pathname.startsWith('/kitchen') || location.pathname.startsWith('/admin');
  const isWebsitePage = WEBSITE_PATHS.has(location.pathname);
  const activeTable =
    tableNumber || Number(sessionStorage.getItem('restaurant_table_number')) || null;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-stone-200/90 bg-white/85 backdrop-blur-xl shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <BrandLogo size={42} />
            <div className="leading-tight">
              <span className="block font-['Black_Ops_One'] text-xl leading-tight font-normal tracking-wide text-[#14241E] group-hover:text-emerald-700 transition-colors">
                Saffron &amp; Ember
              </span>
              {subtitle && (
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
                  {subtitle}
                </span>
              )}
            </div>
          </Link>

          {tableNumber ? (
            <div
              data-testid="table-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-ember-400/40 bg-ember-500/15 px-3 py-1 text-sm font-bold text-amber-300 shadow-sm backdrop-blur-md"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <UtensilsCrossed className="h-3.5 w-3.5" />
              <span>Table {tableNumber}</span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Public Restaurant Website Navigation: Home | About | Gallery | Reviews | Contact */}
          {!isStaffRoute && isWebsitePage && (
            <nav className="hidden md:flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md">
              <Link
                to="/"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                Home
              </Link>
              <Link
                to="/about"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/about'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Info className="h-3.5 w-3.5" />
                About
              </Link>
              <Link
                to="/gallery"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/gallery'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                Gallery
              </Link>
              <Link
                to="/reviews"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/reviews'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Star className="h-3.5 w-3.5" />
                Reviews
              </Link>
              <Link
                to="/contracts"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/contracts' || location.pathname === '/place-contract'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                Contracts
              </Link>
              <Link
                to="/cost-calculator"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/cost-calculator'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                Cost Split
              </Link>
              <Link
                to="/contact"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/contact'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Phone className="h-3.5 w-3.5" />
                Contact
              </Link>
            </nav>
          )}

          {/* Customer Ordering Navigation: shown ONLY after clicking Order */}
          {!isStaffRoute && !isWebsitePage && (
            <nav className="hidden sm:flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white transition-all"
              >
                <Home className="h-3.5 w-3.5" />
                Home
              </Link>
              <Link
                to={activeTable ? `/menu?table=${activeTable}` : '/menu?table=1'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/menu'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Menu
              </Link>
              <Link
                to="/tables"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/tables'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                Table
              </Link>
              <Link
                to="/orders"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/orders' || location.pathname.startsWith('/order/')
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                Orders
              </Link>
            </nav>
          )}

          {/* Website Order & Admin CTAs */}
          {isWebsitePage && (
            <div className="flex items-center gap-2">
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-2.5 sm:px-3 py-2 text-xs font-semibold text-stone-700 hover:border-emerald-600/50 hover:text-emerald-700 transition-all"
                title="Admin Glass Console"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Admin
              </Link>
              <Link
                to="/tables"
                className="inline-flex items-center gap-1.5 rounded-xl border-b-[3px] border-amber-900/50 bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-amber-700/30 hover:from-amber-600 hover:to-orange-700 active:translate-y-[2px] active:border-b-0 transition-all"
              >
                Order
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {rightSlot}

          {isStaffRoute && (
            <nav className="hidden sm:flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md">
              <Link
                to="/kitchen"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname === '/kitchen'
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <ChefHat className="h-3.5 w-3.5" />
                Kitchen
              </Link>
              <Link
                to="/admin"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-md shadow-ember-500/25'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </Link>
            </nav>
          )}

          {isStaffRoute && token && (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 hover:text-white transition-colors backdrop-blur-md"
              title={`Signed in as ${role}`}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation strip for Website */}
      {!isStaffRoute && isWebsitePage && (
        <div className="no-scrollbar flex md:hidden overflow-x-auto border-t border-white/10 px-4 py-1.5 gap-2">
          {[
            { to: '/', label: 'Home' },
            { to: '/about', label: 'About' },
            { to: '/gallery', label: 'Gallery' },
            { to: '/contracts', label: 'Contracts' },
            { to: '/cost-calculator', label: 'Cost Split' },
            { to: '/reviews', label: 'Reviews' },
            { to: '/contact', label: 'Contact' },
            { to: '/admin', label: 'Admin' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${
                location.pathname === item.to
                  ? 'bg-ember-500 text-white'
                  : 'text-zinc-300 bg-white/[0.04]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}

      {/* Mobile navigation strip for Ordering Pages */}
      {!isStaffRoute && !isWebsitePage && (
        <div className="flex sm:hidden border-t border-white/10 px-4 py-1.5 gap-2">
          <Link
            to={activeTable ? `/menu?table=${activeTable}` : '/menu?table=1'}
            className={`flex-1 text-center rounded-lg py-1.5 text-xs font-bold ${
              location.pathname === '/menu'
                ? 'bg-ember-500 text-white'
                : 'text-zinc-300 bg-white/[0.04]'
            }`}
          >
            Menu
          </Link>
          <Link
            to="/tables"
            className={`flex-1 text-center rounded-lg py-1.5 text-xs font-bold ${
              location.pathname === '/tables'
                ? 'bg-ember-500 text-white'
                : 'text-zinc-300 bg-white/[0.04]'
            }`}
          >
            Table
          </Link>
          <Link
            to="/orders"
            className={`flex-1 text-center rounded-lg py-1.5 text-xs font-bold ${
              location.pathname === '/orders' || location.pathname.startsWith('/order/')
                ? 'bg-ember-500 text-white'
                : 'text-zinc-300 bg-white/[0.04]'
            }`}
          >
            Orders
          </Link>
        </div>
      )}
    </header>
  );
}

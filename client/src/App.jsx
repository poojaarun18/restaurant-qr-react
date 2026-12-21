import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SiteAuthGate } from './components/SiteAuthGate';
import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { GalleryPage } from './pages/GalleryPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ContactPage } from './pages/ContactPage';
import { CostCalculatorPage } from './pages/CostCalculatorPage';
import { ContractsPage } from './pages/ContractsPage';
import { PlaceContractPage } from './pages/PlaceContractPage';
import { MenuPage } from './pages/MenuPage';
import { TablesPage } from './pages/TablesPage';
import { OrdersListPage } from './pages/OrdersListPage';
import { CartPage } from './pages/CartPage';
import { OrderStatusPage } from './pages/OrderStatusPage';
import { KitchenDashboardPage } from './pages/KitchenDashboardPage';
import { AdminPage } from './pages/AdminPage';
import { AdminQRCodesPage } from './pages/AdminQRCodesPage';

function GlobalClickRipple() {
  useEffect(() => {
    const handlePointerDown = (event) => {
      const target = event.target?.closest?.('button, a, [role="button"]');
      if (!target || target.disabled) return;

      const x = event.clientX;
      const y = event.clientY;

      const ring = document.createElement('span');
      ring.className = 'click-ripple-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      document.body.appendChild(ring);

      const outerRing = document.createElement('span');
      outerRing.className = 'click-ripple-ring-outer';
      outerRing.style.left = `${x}px`;
      outerRing.style.top = `${y}px`;
      document.body.appendChild(outerRing);

      const sparks = [];
      for (let i = 0; i < 6; i += 1) {
        const angle = (Math.PI * 2 * i) / 6 + (Math.random() * 0.4 - 0.2);
        const distance = 36 + Math.random() * 24;
        const spark = document.createElement('span');
        spark.className = 'click-spark-dot';
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        spark.style.setProperty('--tx', `${Math.round(Math.cos(angle) * distance)}px`);
        spark.style.setProperty('--ty', `${Math.round(Math.sin(angle) * distance)}px`);
        document.body.appendChild(spark);
        sparks.push(spark);
      }

      setTimeout(() => {
        ring.remove();
        outerRing.remove();
        for (const s of sparks) s.remove();
      }, 750);
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return null;
}

function GlobalScroll3D() {
  useEffect(() => {
    const selector = 'main section, main .glass-panel, main .glass-card';

    const observeAll = () => {
      const elements = Array.from(document.querySelectorAll(selector));
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '120px 0px 120px 0px' }
      );

      elements.forEach((el, idx) => {
        if (!el.classList.contains('scroll-3d-item')) {
          el.classList.add('scroll-3d-item');
          el.style.transitionDelay = `${Math.min((idx % 6) * 45, 225)}ms`;
        }
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add('is-visible');
        } else {
          observer.observe(el);
        }
      });

      return observer;
    };

    let activeObserver = observeAll();
    const mutationObserver = new MutationObserver(() => {
      activeObserver.disconnect();
      activeObserver = observeAll();
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      activeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <GlobalClickRipple />
        <GlobalScroll3D />
        <SiteAuthGate>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/cost-calculator" element={<CostCalculatorPage />} />
              <Route path="/contracts" element={<ContractsPage />} />
              <Route path="/place-contract" element={<PlaceContractPage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/tables" element={<TablesPage />} />
              <Route path="/orders" element={<OrdersListPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/order/:id" element={<OrderStatusPage />} />
              <Route path="/kitchen" element={<KitchenDashboardPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/admin/qr-codes" element={<AdminQRCodesPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </SiteAuthGate>
      </CartProvider>
    </AuthProvider>
  );
}

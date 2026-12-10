/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/layout/Navbar';
import { Hero } from './components/home/Hero';
import { SignatureDishes } from './components/home/SignatureDishes';
import { ExperienceSection } from './components/home/ExperienceSection';
import { CustomerReviews } from './components/home/CustomerReviews';
import { ReservationSection } from './components/home/ReservationSection';
import { LocationSection } from './components/home/LocationSection';
import { MenuPage } from './components/menu/MenuPage';
import { AboutPage } from './components/about/AboutPage';
import { GalleryPage } from './components/gallery/GalleryPage';
import { ContactPage } from './components/contact/ContactPage';
import { CartDrawer } from './components/cart/CartDrawer';
import { FloatingCartBar } from './components/cart/FloatingCartBar';
import { OrderSuccessModal } from './components/orders/OrderSuccessModal';
import { CustomerOrderTracker } from './components/orders/CustomerOrderTracker';
import { UserModal } from './components/auth/UserModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminGlobalNotifier } from './components/admin/AdminGlobalNotifier';
import { Footer } from './components/layout/Footer';
import { MobileStickyActionBar } from './components/layout/MobileStickyActionBar';
import {
  seedInitialDataIfNeeded,
  getCategories,
  getMenuItems,
  getClassicDishesPricing,
  getReviews,
  getGallery,
  getRestaurantSettings,
  getOrderById,
} from './services/dbService';
import {
  MenuCategory,
  MenuItem,
  ClassicDishPricing,
  Review,
  GalleryItem,
  RestaurantInfo,
  HomepageSettings,
  Order,
} from './types';
import {
  INITIAL_CATEGORIES,
  INITIAL_MENU_ITEMS,
  INITIAL_CLASSIC_DISHES,
  INITIAL_REVIEWS,
  INITIAL_GALLERY,
  INITIAL_RESTAURANT_INFO,
  INITIAL_HOMEPAGE_SETTINGS,
} from './data/initialData';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { MAINTENANCE_MODE } from './config/maintenance';

function MainApp() {
  const { user, isAdmin, authError, clearAuthError } = useAuth();
  const [currentView, setCurrentView] = useState<string>('home');
  const [categories, setCategories] = useState<MenuCategory[]>(INITIAL_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [classicDishes, setClassicDishes] = useState<ClassicDishPricing[]>(INITIAL_CLASSIC_DISHES);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantInfo>(INITIAL_RESTAURANT_INFO);
  const [homepageSettings, setHomepageSettings] = useState<HomepageSettings>(INITIAL_HOMEPAGE_SETTINGS);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userModalTab, setUserModalTab] = useState<'reservations' | 'orders'>('orders');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // History & Exit Protection
  const lastExitPressRef = useRef<number>(0);
  const [showExitToast, setShowExitToast] = useState(false);
  const exitToastTimerRef = useRef<any>(null);
  const cartOpenedByHistoryRef = useRef(false);
  const ignoreNextPopStateRef = useRef(false);
  const [adminInitialTab, setAdminInitialTab] = useState<string | undefined>(undefined);
  const [showMobileStickyBar, setShowMobileStickyBar] = useState(false);

  const { isCartOpen, setIsCartOpen, itemCount } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setShowMobileStickyBar(window.scrollY > 150);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // URL query handling for Stripe returns
  const [paymentNotice, setPaymentNotice] = useState<{ type: 'cancelled' | 'success'; message: string } | null>(null);

  // Unified in-app view navigation with full browser history support
  const navigateToView = (view: string, options?: { replace?: boolean; adminTab?: string }) => {
    const hasActiveOverlay = Boolean(window.history.state?.overlay);
    const targetHash = view === 'admin'
      ? (options?.adminTab ? `#admin-${options.adminTab}` : '#admin')
      : (view === 'home' ? '#home' : `#${view}`);

    // If already on the view and tab, clean up any lingering overlay history state and scroll top
    if (view === currentView && (!options?.adminTab || options.adminTab === adminInitialTab)) {
      if (hasActiveOverlay) {
        window.history.replaceState({ view, adminTab: options?.adminTab, isAppActive: true }, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (options?.replace || hasActiveOverlay) {
      window.history.replaceState({ view, adminTab: options?.adminTab, isAppActive: true }, '', targetHash);
    } else {
      window.history.pushState({ view, adminTab: options?.adminTab, isAppActive: true }, '', targetHash);
    }

    if (view === 'admin' && options?.adminTab) {
      setAdminInitialTab(options.adminTab);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    // Check initial path or hash
    const path = window.location.pathname;
    const search = window.location.search;
    const params = new URLSearchParams(search);
    const hash = window.location.hash;

    let initialV = 'home';
    let initialAdminSub: string | undefined = undefined;

    if (path.includes('/admin') || hash.startsWith('#admin')) {
      initialV = 'admin';
      if (hash.startsWith('#admin-')) {
        initialAdminSub = hash.replace('#admin-', '');
      }
    } else if (hash) {
      const cleanHash = hash.replace('#', '');
      const validViews = ['home', 'about', 'menu', 'gallery', 'reviews', 'contact'];
      if (validViews.includes(cleanHash)) {
        initialV = cleanHash;
      }
    }

    setCurrentView(initialV);
    if (initialAdminSub) {
      setAdminInitialTab(initialAdminSub);
    }

    // Anchor history base so back button never falls off into void
    const initialTargetHash = initialV === 'admin'
      ? (initialAdminSub ? `#admin-${initialAdminSub}` : '#admin')
      : (initialV === 'home' ? '#home' : `#${initialV}`);

    window.history.replaceState({ view: initialV, adminTab: initialAdminSub, isBase: true }, '', initialTargetHash);
    window.history.pushState({ view: initialV, adminTab: initialAdminSub, isAppActive: true }, '', initialTargetHash);

    if (params.get('payment') === 'cancelled') {
      setPaymentNotice({
        type: 'cancelled',
        message: 'Your payment was not completed. Your order is still available. You can try again.',
      });
    }

    if (params.get('session_id') || path.includes('/order/success')) {
      const sessionId = params.get('session_id');
      setPaymentNotice({
        type: 'success',
        message: `Thank you for your order! Checkout Session ${sessionId || ''} confirmed.`,
      });
    }

    // Seed & load live database data
    async function init() {
      try {
        await seedInitialDataIfNeeded();
        const [cats, items, classics, revs, gals, settings] = await Promise.all([
          getCategories(),
          getMenuItems(),
          getClassicDishesPricing(),
          getReviews(),
          getGallery(),
          getRestaurantSettings(),
        ]);

        if (cats && cats.length > 0) setCategories(cats);
        if (items && items.length > 0) setMenuItems(items);
        if (classics && classics.length > 0) setClassicDishes(classics);
        if (revs && revs.length > 0) setReviews(revs);
        if (gals && gals.length > 0) setGallery(gals);
        if (settings?.info) setRestaurantInfo(settings.info);
        if (settings?.homepage) setHomepageSettings(settings.homepage);
      } catch (err) {
        console.warn('Initial data load warning:', err);
      }
    }

    init();
  }, []);

  // Monitor Cart Drawer opening to create history snapshot for phone back button
  useEffect(() => {
    if (isCartOpen) {
      if (!cartOpenedByHistoryRef.current) {
        window.history.pushState({ overlay: 'cart', view: currentView }, '', window.location.hash);
      }
      cartOpenedByHistoryRef.current = false;
    }
  }, [isCartOpen, currentView]);

  // Comprehensive popstate (Phone / Browser Back Button) handler
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (ignoreNextPopStateRef.current) {
        ignoreNextPopStateRef.current = false;
        return;
      }

      // 1. If Mobile/Tablet Drawer is open, back button cleanly closes it without changing page
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }

      // 2. If Cart Drawer is open, back button cleanly closes it without changing page
      if (isCartOpen) {
        cartOpenedByHistoryRef.current = true;
        setIsCartOpen(false);
        return;
      }

      // 3. If User Modal is open, back button cleanly closes it
      if (userModalOpen) {
        setUserModalOpen(false);
        return;
      }

      // 4. If Order Success Modal is open, back button closes it
      if (completedOrder) {
        setCompletedOrder(null);
        return;
      }

      const state = event.state;
      const hash = window.location.hash;

      // Check if navigation goes to or within admin
      if (state?.view === 'admin' || hash.startsWith('#admin')) {
        const sub = state?.adminTab || (hash.startsWith('#admin-') ? hash.replace('#admin-', '') : undefined);
        if (sub) {
          setAdminInitialTab(sub);
        }
        setCurrentView('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Normal website views
      const targetView = state?.view || (hash ? hash.replace('#', '') : 'home');
      const validViews = ['home', 'about', 'menu', 'gallery', 'reviews', 'contact'];
      const nextView = validViews.includes(targetView) ? targetView : 'home';

      // Accidental exit protection on root Home page:
      if (currentView === 'home' && nextView === 'home') {
        const now = Date.now();
        if (now - lastExitPressRef.current < 2500) {
          // Double press back within 2.5s -> allow user to exit website
          window.history.back();
          return;
        } else {
          // First press -> show cushion toast and keep user inside site
          lastExitPressRef.current = now;
          window.history.pushState({ view: 'home', isAppActive: true }, '', '#home');
          setShowExitToast(true);
          if (exitToastTimerRef.current) clearTimeout(exitToastTimerRef.current);
          exitToastTimerRef.current = setTimeout(() => setShowExitToast(false), 2500);
          return;
        }
      }

      if (nextView !== currentView) {
        setCurrentView(nextView);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [mobileMenuOpen, isCartOpen, userModalOpen, completedOrder, currentView, setIsCartOpen]);

  const handleOpenMobileMenu = () => {
    setMobileMenuOpen(true);
    window.history.pushState({ overlay: 'mobileMenu', view: currentView }, '', window.location.hash);
  };

  const handleCloseMobileMenu = (options?: { skipHistoryBack?: boolean }) => {
    setMobileMenuOpen(false);
    if (window.history.state?.overlay === 'mobileMenu') {
      if (options?.skipHistoryBack) {
        const targetHash = currentView === 'home' ? '#home' : `#${currentView}`;
        window.history.replaceState({ view: currentView, isAppActive: true }, '', targetHash);
      } else {
        ignoreNextPopStateRef.current = true;
        window.history.back();
      }
    }
  };

  const handleOpenBooking = () => {
    if (currentView !== 'home') {
      navigateToView('home');
      setTimeout(() => {
        document.getElementById('reservations')?.scrollIntoView({ behavior: 'smooth' });
      }, 200);
    } else {
      document.getElementById('reservations')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleStickyOrderNow = () => {
    if (!MAINTENANCE_MODE && currentView === 'menu' && itemCount > 0) {
      setIsCartOpen(true);
      return;
    }
    navigateToView('menu');
  };

  const isMobileStickyBarVisible =
    showMobileStickyBar &&
    !isAdmin &&
    !mobileMenuOpen &&
    !isCartOpen &&
    !userModalOpen &&
    !completedOrder;

  const handleOpenUserModal = (tab: 'reservations' | 'orders' = 'reservations') => {
    setUserModalTab(tab);
    setUserModalOpen(true);
    if (window.history.state?.overlay === 'mobileMenu') {
      window.history.replaceState({ overlay: 'userModal', view: currentView }, '', window.location.hash);
    } else {
      window.history.pushState({ overlay: 'userModal', view: currentView }, '', window.location.hash);
    }
  };

  const handleCloseUserModal = () => {
    setUserModalOpen(false);
    if (window.history.state?.overlay === 'userModal') {
      ignoreNextPopStateRef.current = true;
      window.history.back();
    }
  };

  const handleCloseCart = () => {
    setIsCartOpen(false);
    if (window.history.state?.overlay === 'cart') {
      ignoreNextPopStateRef.current = true;
      window.history.back();
    }
  };

  const handleOrderSuccess = (order: Order) => {
    setCompletedOrder(order);
    window.history.pushState({ overlay: 'orderSuccess', view: currentView }, '', window.location.hash);
  };

  const handleCloseCompletedOrder = () => {
    setCompletedOrder(null);
    if (window.history.state?.overlay === 'orderSuccess') {
      ignoreNextPopStateRef.current = true;
      window.history.back();
    }
  };

  const handleNavigateToAdmin = (targetTab?: string) => {
    navigateToView('admin', { adminTab: targetTab });
  };

  const handleReturnToSite = () => {
    setAdminInitialTab(undefined);
    navigateToView('home');
    getClassicDishesPricing()
      .then((classics) => {
        if (classics && classics.length > 0) setClassicDishes(classics);
      })
      .catch(() => {});
  };

  return (
    <>
      {/* Global Admin Live Order & Booking Notifier (Persistent 24/7 listener and sound chime) */}
      {isAdmin && (
        <AdminGlobalNotifier
          currentView={currentView}
          onNavigateToAdmin={handleNavigateToAdmin}
        />
      )}

      {currentView === 'admin' ? (
        <AdminDashboard
          initialTab={adminInitialTab}
          onReturnToSite={handleReturnToSite}
        />
      ) : (
        <div className="min-h-screen bg-[#080808] text-[#F5F1EA] flex flex-col font-sans">
      
      {/* Navbar */}
      <Navbar
        currentView={currentView}
        setCurrentView={navigateToView}
        onOpenBooking={handleOpenBooking}
        onOpenUserModal={() => handleOpenUserModal('reservations')}
        onOpenOrders={() => handleOpenUserModal('orders')}
        mobileMenuOpen={mobileMenuOpen}
        onOpenMobileMenu={handleOpenMobileMenu}
        onCloseMobileMenu={handleCloseMobileMenu}
      />

      {/* Stripe Payment Notification Banner if returning from Stripe */}
      {paymentNotice && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-lg w-full px-4">
          <div
            className={`p-4 rounded-xl border shadow-2xl flex items-start justify-between space-x-3 text-xs ${
              paymentNotice.type === 'cancelled'
                ? 'bg-amber-950/90 border-amber-500 text-amber-200'
                : 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              {paymentNotice.type === 'cancelled' ? (
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              )}
              <p>{paymentNotice.message}</p>
            </div>
            <button
              onClick={() => setPaymentNotice(null)}
              className="text-[#858078] hover:text-[#F5F1EA]"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Public Pages */}
      <main className={MAINTENANCE_MODE ? 'flex-1 pt-12 sm:pt-10' : 'flex-1'}>
        {currentView === 'home' && (
          <>
            <Hero
              settings={homepageSettings}
              onBookTable={handleOpenBooking}
              onExploreMenu={() => navigateToView('menu')}
              onGoToAdmin={() => navigateToView('admin')}
            />
            <SignatureDishes
              dishes={menuItems}
              onViewMenu={() => navigateToView('menu')}
            />
            <ReservationSection
              onGoToAdmin={() => navigateToView('admin')}
            />
            <ExperienceSection />
            <CustomerReviews reviews={reviews} />
            <LocationSection info={restaurantInfo} />
          </>
        )}

        {currentView === 'about' && (
          <AboutPage
            settings={homepageSettings}
            info={restaurantInfo}
            onBookTable={handleOpenBooking}
            onViewMenu={() => navigateToView('menu')}
          />
        )}

        {currentView === 'menu' && (
          <MenuPage
            categories={categories}
            menuItems={menuItems}
            classicDishes={classicDishes}
          />
        )}

        {currentView === 'gallery' && <GalleryPage items={gallery} />}

        {currentView === 'reviews' && (
          <div className="pt-28 pb-12">
            <CustomerReviews reviews={reviews} />
          </div>
        )}

        {currentView === 'contact' && <ContactPage info={restaurantInfo} />}
      </main>

      {/* Footer */}
      <Footer
        info={restaurantInfo}
        onNavigate={(view) => navigateToView(view)}
        onOpenBooking={handleOpenBooking}
      />

      {/* Cart Drawer */}
      <CartDrawer onOrderSuccess={handleOrderSuccess} onCloseCart={handleCloseCart} />

      {/* Floating Cart & Quick Checkout Bar */}
      <FloatingCartBar hasMobileBottomBar={isMobileStickyBarVisible} />

      {/* Sticky Bottom Book & Order Bar for Phone & Tablet on Scroll */}
      <MobileStickyActionBar
        isVisible={isMobileStickyBarVisible}
        currentView={currentView}
        itemCount={itemCount}
        onBookTable={handleOpenBooking}
        onOrderNow={handleStickyOrderNow}
      />

      {/* Order Success Receipt Modal */}
      <OrderSuccessModal
        order={completedOrder}
        onClose={handleCloseCompletedOrder}
      />

      {/* User Account / History Modal */}
      <UserModal
        isOpen={userModalOpen}
        onClose={handleCloseUserModal}
        initialTab={userModalTab}
      />

      {/* Accidental Exit Cushion Toast on Home Screen */}
      {showExitToast && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            isMobileStickyBarVisible ? 'bottom-24 lg:bottom-6' : 'bottom-6'
          }`}
        >
          <div className="px-5 py-3 rounded-full bg-[#181114]/95 border border-[#800020] text-white text-xs font-medium shadow-2xl flex items-center space-x-2.5 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#E23D5B] animate-pulse"></span>
            <span>Press back again to exit website</span>
          </div>
        </div>
      )}

      {/* Auth Error Notification Modal */}
      {authError && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl bg-[#1F181C] border border-[#A51C30] shadow-2xl p-6 text-white text-left space-y-4">
            <div className="flex items-center space-x-3 text-[#E23D5B]">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="font-serif text-lg font-bold text-white">Sign In Assistance</h3>
            </div>
            
            <p className="text-xs text-[#E2DDD7] leading-relaxed">
              {authError}
            </p>

            <div className="p-3.5 rounded-xl bg-[#161013] border border-[#A51C30]/40 text-xs text-[#ABA29B] space-y-1.5">
              <p className="font-semibold text-white">Quick Fix for Vercel / Custom Domain:</p>
              <p>1. Open <a href="https://console.firebase.google.com/project/gen-lang-client-0919101230/authentication/settings" target="_blank" rel="noopener noreferrer" className="text-[#E23D5B] underline font-bold">Firebase Console &gt; Authentication &gt; Settings</a></p>
              <p>2. Scroll down to <strong>Authorized domains</strong></p>
              <p>3. Click <strong>Add domain</strong> and enter: <span className="font-mono text-white font-bold">{typeof window !== 'undefined' ? window.location.hostname : 'your-domain.vercel.app'}</span></p>
            </div>

            <button
              onClick={clearAuthError}
              className="w-full py-2.5 nav-burgundy-btn text-white font-semibold text-xs uppercase tracking-wider rounded-lg shadow-md cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Customer Live Real-Time Takeaway Order Tracker */}
      {!isAdmin && (
        <CustomerOrderTracker
          onOpenOrders={() => {
            setUserModalTab('orders');
            setUserModalOpen(true);
          }}
        />
      )}

    </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <MainApp />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

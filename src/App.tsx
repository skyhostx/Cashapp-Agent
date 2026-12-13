import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { AccountCategory, AccountProduct, CartItem, OrderDetails, PageView, ProductVariant } from './types';
import {
  calculateOrderPricing,
  createCartItem,
  getCartItemUnitPrice,
  normalizeCartItem,
} from './utils/pricing';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { Footer } from './components/Footer';
import { FloatingContactBar } from './components/FloatingContactBar';
import { LiveOrderNotification } from './components/LiveOrderNotification';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { AmbientMotionBackground } from './components/AmbientMotionBackground';
import { ScrollReveal } from './components/ScrollReveal';

// Lazy-loaded below-the-fold Home sections for ultra-fast first paint
const AccountCalculator = lazy(() => import('./components/AccountCalculator').then((m) => ({ default: m.AccountCalculator })));
const VirtualAccountPreview = lazy(() => import('./components/VirtualAccountPreview').then((m) => ({ default: m.VirtualAccountPreview })));
const ComparisonTable = lazy(() => import('./components/ComparisonTable').then((m) => ({ default: m.ComparisonTable })));
const CryptoRateCalculator = lazy(() => import('./components/CryptoRateCalculator').then((m) => ({ default: m.CryptoRateCalculator })));
const SafeLoginGuide = lazy(() => import('./components/SafeLoginGuide').then((m) => ({ default: m.SafeLoginGuide })));
const BulkOrderConfigurator = lazy(() => import('./components/BulkOrderConfigurator').then((m) => ({ default: m.BulkOrderConfigurator })));
const AccountFeatures = lazy(() => import('./components/AccountFeatures').then((m) => ({ default: m.AccountFeatures })));
const SeoContentArticle = lazy(() => import('./components/SeoContentArticle').then((m) => ({ default: m.SeoContentArticle })));
const Testimonials = lazy(() => import('./components/Testimonials').then((m) => ({ default: m.Testimonials })));
const FaqSection = lazy(() => import('./components/FaqSection').then((m) => ({ default: m.FaqSection })));
const ContactSection = lazy(() => import('./components/ContactSection').then((m) => ({ default: m.ContactSection })));

// Lazy-loaded Interactive Modals (pre-warmed on idle for 0ms open)
const loadCryptoCheckoutModal = () => import('./components/CryptoCheckoutModal').then((m) => ({ default: m.CryptoCheckoutModal }));
const loadCartDrawer = () => import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }));
const loadOrderLookupModal = () => import('./components/OrderLookupModal').then((m) => ({ default: m.OrderLookupModal }));

const CryptoCheckoutModal = lazy(loadCryptoCheckoutModal);
const CartDrawer = lazy(loadCartDrawer);
const OrderLookupModal = lazy(loadOrderLookupModal);

// Lazy-loaded Dedicated Page View Components (split per route for instant page load)
const AllAccountsPage = lazy(() => import('./components/pages/AllAccountsPage').then((m) => ({ default: m.AllAccountsPage })));
const BtcAccountsPage = lazy(() => import('./components/pages/BtcAccountsPage').then((m) => ({ default: m.BtcAccountsPage })));
const NonBtcAccountsPage = lazy(() => import('./components/pages/NonBtcAccountsPage').then((m) => ({ default: m.NonBtcAccountsPage })));
const BlogPage = lazy(() => import('./components/pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const FaqPage = lazy(() => import('./components/pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const SafetyGuidePage = lazy(() => import('./components/pages/SafetyGuidePage').then((m) => ({ default: m.SafetyGuidePage })));
const BulkOrdersPage = lazy(() => import('./components/pages/BulkOrdersPage').then((m) => ({ default: m.BulkOrdersPage })));
const ContactPage = lazy(() => import('./components/pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const SitemapPage = lazy(() => import('./components/pages/SitemapPage').then((m) => ({ default: m.SitemapPage })));
const ProductPage = lazy(() => import('./components/pages/ProductPage').then((m) => ({ default: m.ProductPage })));
const NotFoundPage = lazy(() => import('./components/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

import { getPageFromLocation, PAGE_ROUTES, navigateWithFullReload } from './utils/navigation';
import { applySeoMetadata } from './utils/seo';
import { initInstantPrefetch } from './utils/prefetch';
import { 
  initGoogleAnalytics, 
  trackPageView, 
  trackAddToCart, 
  trackBeginCheckout, 
  trackPurchase 
} from './utils/analytics';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>(() => getPageFromLocation());

  // Initialize Google Analytics & instant hover/idle prefetching on mount
  useEffect(() => {
    initGoogleAnalytics();
    return initInstantPrefetch(() => {
      void loadCryptoCheckoutModal();
      void loadCartDrawer();
      void loadOrderLookupModal();
    });
  }, []);

  // Dynamically update Rank Math SEO metadata, titles, canonicals, OpenGraph & JSON-LD + Google Analytics Page Views
  useEffect(() => {
    applySeoMetadata(currentPage);
    const route = PAGE_ROUTES[currentPage] || PAGE_ROUTES.home;
    trackPageView(route.path, document.title);
  }, [currentPage]);

  const [selectedCategory, setSelectedCategory] = useState<'all' | AccountCategory>('all');
  
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('cashappagent_cart') || localStorage.getItem('cashappsagent_cart');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      const mergedMap = new Map<string, CartItem>();
      for (const rawItem of parsed) {
        if (!rawItem || !rawItem.product) continue;
        const normalized = normalizeCartItem(rawItem);
        const existing = mergedMap.get(normalized.cartKey);
        if (existing) {
          mergedMap.set(normalized.cartKey, {
            ...existing,
            quantity: existing.quantity + normalized.quantity,
          });
        } else {
          mergedMap.set(normalized.cartKey, normalized);
        }
      }
      return Array.from(mergedMap.values());
    } catch {
      return [];
    }
  });

  const [savedOrders, setSavedOrders] = useState<OrderDetails[]>(() => {
    try {
      const saved = localStorage.getItem('cashappagent_orders') || localStorage.getItem('cashappsagent_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [cartPromoCode, setCartPromoCode] = useState('');
  const [checkoutPromoCode, setCheckoutPromoCode] = useState('');
  const [isOrderLookupOpen, setIsOrderLookupOpen] = useState(false);

  // Sync browser back/forward history and hash changes
  useEffect(() => {
    const handleLocationChange = () => {
      const page = getPageFromLocation();
      setCurrentPage(page);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Sync cart to local storage
  useEffect(() => {
    try {
      localStorage.setItem('cashappagent_cart', JSON.stringify(cart));
    } catch {
      // safe fallback
    }
  }, [cart]);

  // Sync orders to local storage
  useEffect(() => {
    try {
      localStorage.setItem('cashappagent_orders', JSON.stringify(savedOrders));
    } catch {
      // safe fallback
    }
  }, [savedOrders]);

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalCartSubtotal = cart.reduce(
    (acc, item) => acc + getCartItemUnitPrice(item) * item.quantity,
    0
  );
  const cartPricing = calculateOrderPricing(totalCartSubtotal, cartPromoCode);
  const totalCartAmount = cartPricing.finalTotalUsd;

  const handleAddToCart = (product: AccountProduct, variant?: ProductVariant) => {
    const newItem = createCartItem(product, variant, 1);
    trackAddToCart(product, 1);
    setCart((prev) => {
      const exists = prev.find((i) => i.cartKey === newItem.cartKey);
      if (exists) {
        return prev.map((i) =>
          i.cartKey === newItem.cartKey ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, newItem];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (cartKey: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(cartKey);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.cartKey === cartKey ? { ...i, quantity } : i))
    );
  };

  const handleRemoveFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const handleBuyNow = (product: AccountProduct, variant?: ProductVariant) => {
    const item = createCartItem(product, variant, 1);
    const items = [item];
    const pricing = calculateOrderPricing(getCartItemUnitPrice(item));
    trackBeginCheckout(items, pricing.finalTotalUsd);
    setCheckoutItems(items);
    setCheckoutPromoCode('');
    setIsCheckoutOpen(true);
  };

  const handleProceedCartToCheckout = (appliedPromoCode?: string) => {
    if (cart.length === 0) return;
    const promo = appliedPromoCode !== undefined ? appliedPromoCode : cartPromoCode;
    const pricing = calculateOrderPricing(totalCartSubtotal, promo);
    trackBeginCheckout(cart, pricing.finalTotalUsd);
    setCheckoutItems([...cart]);
    setCheckoutPromoCode(pricing.promoApplied && pricing.promoCode ? pricing.promoCode : '');
    setIsCheckoutOpen(true);
  };

  const handleBulkCheckout = (items: CartItem[], promoCode?: string) => {
    const normalizedItems = items.map((item) => normalizeCartItem(item));
    const bulkSubtotal = normalizedItems.reduce(
      (sum, item) => sum + getCartItemUnitPrice(item) * item.quantity,
      0
    );
    const pricing = calculateOrderPricing(bulkSubtotal, promoCode);
    trackBeginCheckout(normalizedItems, pricing.finalTotalUsd);
    setCheckoutItems(normalizedItems);
    setCheckoutPromoCode(pricing.promoApplied && pricing.promoCode ? pricing.promoCode : '');
    setIsCheckoutOpen(true);
  };

  const handleOrderCreated = (order: OrderDetails) => {
    trackPurchase(order);
    setSavedOrders((prev) => [order, ...prev]);
    setCart([]);
    setCartPromoCode('');
    setCheckoutPromoCode('');
  };

  /**
   * Instant full-page navigation whenever a page link or logo is clicked
   */
  const navigateTo = useCallback((page: PageView) => {
    const route = PAGE_ROUTES[page] || PAGE_ROUTES.home;
    navigateWithFullReload(route.path);
  }, []);

  const scrollToAccounts = () => {
    navigateTo('all-accounts');
  };

  const handleSelectBtc = () => {
    navigateTo('btc-accounts');
  };

  return (
    <div className="min-h-screen bg-[#0b0f12] text-slate-100 selection:bg-[#00D632] selection:text-black flex flex-col font-['Plus_Jakarta_Sans',sans-serif] relative">
      {/* Sleek Neon-Emerald Custom Cursor */}
      <CustomCursor />

      {/* Top Scroll Progress Beam */}
      <ScrollProgressBar />

      {/* Continuous Living Ambient Background Orbs & Particles */}
      <AmbientMotionBackground />

      {/* Header with Navigation & Announcement bar */}
      <Header
        cartCount={totalCartCount}
        cartTotal={totalCartAmount}
        currentPage={currentPage}
        onNavigate={navigateTo}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrderLookup={() => setIsOrderLookupOpen(true)}
      />

      <main className="flex-grow relative z-10">
        {currentPage !== 'home' && (
          <Suspense fallback={<div className="min-h-[60vh]" />}>
        {/* VIEW 1: Dedicated All Accounts Page (/Buy-Verified-CashApp-Accounts) */}
        {currentPage === 'all-accounts' && (
          <AllAccountsPage
            onBuyNow={handleBuyNow}
            onAddToCart={handleAddToCart}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {/* VIEW 2: Dedicated BTC Enabled Accounts Page (/buy-btc-enabled-cashapp-accounts) */}
        {currentPage === 'btc-accounts' && (
          <BtcAccountsPage
            onBuyNow={handleBuyNow}
            onAddToCart={handleAddToCart}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {/* VIEW 3: Dedicated Non-BTC USD Accounts Page (/Buy-non-btc-CashApp-accounts) */}
        {currentPage === 'non-btc-accounts' && (
          <NonBtcAccountsPage
            onBuyNow={handleBuyNow}
            onAddToCart={handleAddToCart}
            onNavigateHome={() => navigateTo('home')}
          />
        )}

        {/* VIEW 4: Dedicated Official Blog & Guides Page (/blog) */}
        {currentPage === 'blog' && (
          <BlogPage
            onNavigateHome={() => navigateTo('home')}
            onExploreAccounts={() => navigateTo('all-accounts')}
          />
        )}

        {/* VIEW 5: Dedicated FAQ & Warranty Page (/faq) */}
        {currentPage === 'faq' && (
          <FaqPage
            onNavigateHome={() => navigateTo('home')}
            onOpenContact={() => navigateTo('contact')}
          />
        )}

        {/* VIEW 6: Dedicated Safety & Anti-Ban Warm-up Guide Page (/safety-guide) */}
        {currentPage === 'safety-guide' && (
          <SafetyGuidePage
            onNavigateHome={() => navigateTo('home')}
            onExploreAccounts={() => navigateTo('all-accounts')}
          />
        )}

        {/* VIEW 7: Dedicated Bulk Orders & Wholesale Page (/bulk-orders) */}
        {currentPage === 'bulk-orders' && (
          <BulkOrdersPage
            onNavigateHome={() => navigateTo('home')}
            onBulkCheckout={handleBulkCheckout}
          />
        )}

        {/* VIEW 8: Dedicated Contact & Official Support Desk Page (/contact) */}
        {currentPage === 'contact' && (
          <ContactPage
            onNavigateHome={() => navigateTo('home')}
            onOpenOrderLookup={() => setIsOrderLookupOpen(true)}
          />
        )}

        {/* VIEW 9: HTML & XML Sitemap Index (/sitemap) */}
        {currentPage === 'sitemap' && (
          <SitemapPage
            onNavigate={(page) => navigateTo(page)}
            onSelectProduct={(product) => handleBuyNow(product)}
            onOpenOrderLookup={() => setIsOrderLookupOpen(true)}
          />
        )}

        {/* VIEW 10: Dedicated Standalone Product Page (/product/:id) */}
        {currentPage === 'product' && (
          <ProductPage
            onBuyNow={handleBuyNow}
            onAddToCart={handleAddToCart}
            onNavigateHome={() => navigateTo('home')}
            onExploreAccounts={() => navigateTo('all-accounts')}
          />
        )}

        {/* VIEW 11: 404 Not Found Page */}
        {currentPage === 'not-found' && (
          <NotFoundPage
            onNavigateHome={() => navigateTo('home')}
            onNavigate={(page) => navigateTo(page)}
            onOpenOrderLookup={() => setIsOrderLookupOpen(true)}
          />
        )}
          </Suspense>
        )}

        {/* VIEW 11: Primary Home Overview (/) */}
        {currentPage === 'home' && (
          <>
            {/* Hero Section — Immediate 0ms Paint */}
            <Hero
              onExploreClick={scrollToAccounts}
              onSelectBtc={handleSelectBtc}
            />

            {/* Product Cards Grid with Filters — Immediate 0ms Paint */}
            <ProductGrid
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              onBuyNow={handleBuyNow}
              onAddToCart={handleAddToCart}
            />

            {/* Below-the-fold Sections in Isolated Suspense */}
            <Suspense fallback={null}>
              {/* Smart Limit Calculator & Account Tier Recommender */}
              <ScrollReveal variant="fade-up">
                <AccountCalculator onSelectProduct={handleBuyNow} />
              </ScrollReveal>

              {/* Interactive Virtual Account Inspector & Mockup */}
              <ScrollReveal variant="blur-up">
                <VirtualAccountPreview />
              </ScrollReveal>

              {/* Comparison Matrix */}
              <ScrollReveal variant="fade-up">
                <ComparisonTable onBuyNow={handleBuyNow} />
              </ScrollReveal>

              {/* Live Crypto Price & Network Fee Estimator */}
              <ScrollReveal variant="zoom-in">
                <CryptoRateCalculator />
              </ScrollReveal>

              {/* Anti-Ban 7-Day Warm-up Blueprint & Checklist */}
              <ScrollReveal variant="fade-up">
                <SafeLoginGuide />
              </ScrollReveal>

              {/* Wholesale & Custom Agency Bundle Builder */}
              <ScrollReveal variant="blur-up">
                <BulkOrderConfigurator onBulkCheckout={handleBulkCheckout} />
              </ScrollReveal>

              {/* Features & 4-Step Delivery Process (internally staggered) */}
              <AccountFeatures />

              {/* In-depth 1200-1500 word SEO Content Article */}
              <ScrollReveal variant="fade-up">
                <SeoContentArticle />
              </ScrollReveal>

              {/* Verified Customer Reviews (internally staggered) */}
              <Testimonials />

              {/* Frequently Asked Questions */}
              <ScrollReveal variant="fade-up">
                <FaqSection />
              </ScrollReveal>

              {/* Contact Us Channels */}
              <ScrollReveal variant="zoom-in">
                <ContactSection />
              </ScrollReveal>
            </Suspense>
          </>
        )}
      </main>

      {/* Styled Cash App Footer */}
      <div className="relative z-10">
        <ScrollReveal variant="fade-up" duration={650}>
          <Footer
            onSelectProduct={(p) => {
              handleBuyNow(p);
            }}
            onOpenOrderLookup={() => setIsOrderLookupOpen(true)}
            onNavigate={navigateTo}
          />
        </ScrollReveal>
      </div>

      {/* Lazy-Loaded Interactive Modals (pre-warmed on idle for instant 0ms opening) */}
      <Suspense fallback={null}>
        {isCheckoutOpen && (
          <CryptoCheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            items={checkoutItems}
            initialPromoCode={checkoutPromoCode}
            onOrderCreated={handleOrderCreated}
          />
        )}

        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            items={cart}
            promoCode={cartPromoCode}
            onPromoCodeChange={setCartPromoCode}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveFromCart}
            onProceedToCheckout={handleProceedCartToCheckout}
          />
        )}

        {isOrderLookupOpen && (
          <OrderLookupModal
            isOpen={isOrderLookupOpen}
            onClose={() => setIsOrderLookupOpen(false)}
            savedOrders={savedOrders}
          />
        )}
      </Suspense>

      {/* Floating Telegram & WhatsApp Bar (Bottom Right) */}
      <FloatingContactBar
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Real-time Live Order Notification (Bottom Left) */}
      <LiveOrderNotification
        onOpenOrderLookup={() => setIsOrderLookupOpen(true)}
      />
    </div>
  );
}

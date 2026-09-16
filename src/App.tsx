import { useState, useMemo, useEffect, useCallback } from 'react';
import AnnouncementBar from './components/AnnouncementBar';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import CategoryGrid from './components/CategoryGrid';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import TrustSection from './components/TrustSection';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import Footer from './components/Footer';
import AdminPinModal from './components/AdminPinModal';
import AdminPanel from './components/AdminPanel';
import CompareBar from './components/CompareBar';
import ComparisonModal from './components/ComparisonModal';
import { PRODUCTS, CATEGORIES } from './data/products';
import { CartItem, CategoryId, Product } from './types';
import { STORE_PHONE_RAW } from './utils/formatters';
import {
  SlidersHorizontal,
  X,
  Sparkles,
  PackageSearch,
  ChevronDown,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const CART_STORAGE_KEY = 'hm_computer_cart_v2';
const PRODUCTS_STORAGE_KEY = 'hm_computer_products_v1';
const COMPARE_STORAGE_KEY = 'hm_computer_compared_v1';
const INITIAL_ITEMS_PER_PAGE = 8;
const MAX_COMPARE_ITEMS = 3;

export default function App() {
  // Navigation & Search state
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_ITEMS_PER_PAGE);

  // Products state with localStorage persistence
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return PRODUCTS;
  });

  // Sync products state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // ignore storage quota error
    }
  }, [products]);

  // Admin Portal & Authentication state
  const [isAdminPinModalOpen, setIsAdminPinModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  // Open admin flow
  const handleOpenAdmin = useCallback(() => {
    if (isAdminAuthenticated) {
      setIsAdminPanelOpen(true);
    } else {
      setIsAdminPinModalOpen(true);
    }
  }, [isAdminAuthenticated]);

  // Product CRUD actions for Admin
  const handleAddProduct = useCallback((newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
  }, []);

  const handleUpdateProduct = useCallback((updatedProduct: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    setSelectedProduct((prev) => (prev?.id === updatedProduct.id ? updatedProduct : prev));
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === updatedProduct.id
          ? { ...item, product: updatedProduct }
          : item
      )
    );
  }, []);

  const handleDeleteProduct = useCallback((productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
    setSelectedProduct((prev) => (prev?.id === productId ? null : prev));
  }, []);

  const handleResetDefaultProducts = useCallback(() => {
    setProducts(PRODUCTS);
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(PRODUCTS));
    } catch {
      // ignore
    }
  }, []);

  // Product Comparison state (max 3 items)
  const [comparedProductIds, setComparedProductIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(COMPARE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, MAX_COMPARE_ITEMS);
      }
    } catch {
      // ignore parse errors
    }
    return [];
  });

  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);

  // Sync compared products to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(comparedProductIds));
    } catch {
      // ignore quota error
    }
  }, [comparedProductIds]);

  // Memoized compared products list
  const comparedProducts = useMemo(() => {
    return comparedProductIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => !!p);
  }, [products, comparedProductIds]);

  // Toggle product comparison
  const handleToggleCompare = useCallback((product: Product) => {
    setComparedProductIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        setCompareNotice(`You can compare up to ${MAX_COMPARE_ITEMS} products at once. Remove one to add another.`);
        setTimeout(() => setCompareNotice(null), 3800);
        return prev;
      }
      return [...prev, product.id];
    });
  }, []);

  const handleRemoveCompared = useCallback((productId: string) => {
    setComparedProductIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const handleClearCompared = useCallback(() => {
    setComparedProductIds([]);
    setIsComparisonModalOpen(false);
  }, []);

  const handleOpenComparisonModal = useCallback(() => {
    setIsComparisonModalOpen(true);
  }, []);

  const handleCloseComparisonModal = useCallback(() => {
    setIsComparisonModalOpen(false);
  }, []);

  // Cart state with localStorage persistence - starts completely empty []
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      // Remove legacy storage key from older versions that may have stored demo items
      if (typeof window !== 'undefined' && localStorage.getItem('hm_computer_cart_v1')) {
        localStorage.removeItem('hm_computer_cart_v1');
      }

      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore JSON parse errors
    }
    return [];
  });

  // Sync cart state with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Checkout modal state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutDiscount, setCheckoutDiscount] = useState(0);
  const [checkoutPromoCode, setCheckoutPromoCode] = useState('');

  // Quick view product detail modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Reset pagination when filter criteria change
  useEffect(() => {
    setVisibleCount(INITIAL_ITEMS_PER_PAGE);
  }, [selectedCategory, searchQuery, sortBy, onlyInStock]);

  // Filtered & Sorted products list
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Category match
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      // Stock match
      if (onlyInStock && !product.inStock) {
        return false;
      }
      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesSpecs = product.shortSpecs.toLowerCase().includes(q);
        const matchesBrand = product.brand.toLowerCase().includes(q);
        const matchesDesc = product.description.toLowerCase().includes(q);
        return matchesName || matchesSpecs || matchesBrand || matchesDesc;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      // Default: featured first, then rating
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return b.rating - a.rating;
    });
  }, [products, selectedCategory, searchQuery, sortBy, onlyInStock]);

  // Visible sliced products to avoid rendering all items at once
  const visibleProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  // Cart count memo
  const totalCartCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  // Scroll to products helper
  const handleScrollToProducts = useCallback(() => {
    const el = document.getElementById('products-showcase-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Handlers wrapped in useCallback for performance
  const handleAddToCart = useCallback((product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const handleRemoveFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleUpdateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, [handleRemoveFromCart]);

  const handleOpenCheckout = useCallback((discount: number, promoCode: string) => {
    setCheckoutDiscount(discount);
    setCheckoutPromoCode(promoCode);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const handleOrderCompleted = useCallback(() => {
    setCart([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // ignore
    }
    setCheckoutDiscount(0);
    setCheckoutPromoCode('');
  }, []);

  const handleSelectCategory = useCallback((cat: CategoryId) => {
    setSelectedCategory(cat);
    handleScrollToProducts();
  }, [handleScrollToProducts]);

  const handleSearchChange = useCallback((q: string) => {
    setSearchQuery(q);
    if (q) {
      handleScrollToProducts();
    }
  }, [handleScrollToProducts]);

  const handleQuickView = useCallback((product: Product) => {
    setSelectedProduct(product);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  const handleOpenCart = useCallback(() => {
    setIsCartOpen(true);
  }, []);

  const handleCloseCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  const handleCloseCheckout = useCallback(() => {
    setIsCheckoutOpen(false);
  }, []);

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + INITIAL_ITEMS_PER_PAGE, filteredProducts.length));
  }, [filteredProducts.length]);

  const handleShowAll = useCallback(() => {
    setVisibleCount(filteredProducts.length);
  }, [filteredProducts.length]);

  const currentCategoryName =
    CATEGORIES.find((c) => c.id === selectedCategory)?.name || 'All Hardware';

  return (
    <div className="min-h-screen flex flex-col bg-[#0b1120] text-slate-100 selection:bg-cyan-500 selection:text-slate-950 font-sans">
      {/* On-screen Page Viewport (automatically hidden during print/PDF) */}
      <div id="app-viewport-content" className="flex-1 flex flex-col print:hidden">
        {/* 1. Announcement Bar */}
        <AnnouncementBar />

        {/* 2. Header / Navigation */}
        <Header
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          cartItemCount={totalCartCount}
          onOpenCart={handleOpenCart}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          onOpenAdmin={handleOpenAdmin}
        />

        {/* 3. Hero Section */}
        <HeroSection
          onExploreClick={handleScrollToProducts}
          onSelectCategory={handleSelectCategory}
        />

        {/* 4. Category Grid Filter */}
        <CategoryGrid
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />

        {/* 5. Product Showcase Grid */}
        <main
          id="products-showcase-section"
          className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-24"
        >
          {/* Showcase Header Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800 mb-8">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {searchQuery ? `Search results for "${searchQuery}"` : currentCategoryName}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-400 font-mono text-xs font-bold">
                  {filteredProducts.length} Items
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {searchQuery
                  ? 'Showing genuine hardware matching your search terms'
                  : '100% Genuine with Cash on Delivery across Pakistan & 7-Day Warranty'}
              </p>
            </div>

            {/* Filter / Sort Bar */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Clear search or filter badge */}
              {(selectedCategory !== 'all' || searchQuery || onlyInStock) && (
                <button
                  id="reset-all-filters-btn"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                    setOnlyInStock(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-rose-400" />
                  <span>Reset Filters</span>
                </button>
              )}

              {/* In Stock toggle */}
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl hover:border-slate-700">
                <input
                  id="in-stock-only-checkbox"
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="rounded text-cyan-500 focus:ring-cyan-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                />
                <span>In Stock Only</span>
              </label>

              {/* Sort Selector */}
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-slate-400 hidden sm:inline">Sort:</span>
                <select
                  id="products-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-white focus:outline-none cursor-pointer pr-2 font-medium"
                >
                  <option value="featured" className="bg-slate-900 text-white">
                    Featured & Best Deals
                  </option>
                  <option value="price-asc" className="bg-slate-900 text-white">
                    Price: Low to High
                  </option>
                  <option value="price-desc" className="bg-slate-900 text-white">
                    Price: High to Low
                  </option>
                  <option value="rating" className="bg-slate-900 text-white">
                    Top Customer Rating
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Cards Grid: 1 col mobile, 2 col tablet, 4 col desktop */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 px-4 bg-slate-900/40 rounded-2xl border border-slate-800/80">
              <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto text-slate-400 mb-4">
                <PackageSearch className="w-8 h-8 text-cyan-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-1">
                No matching computer parts found
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mb-6">
                We couldn&apos;t find any products matching &quot;{searchQuery}&quot;. Try checking for spelling or contact us on WhatsApp for custom part orders.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setOnlyInStock(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors"
                >
                  Reset Search Filters
                </button>
                <a
                  href={`https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent(
                    `Salam HM Computer! I am looking for a part not listed on your website: ${searchQuery}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs transition-colors"
                >
                  Inquire on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <>
              {/* Product Grid - Responsive 1 col mobile, 2 col sm, 3 col md, 4 col lg */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 w-full">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={(p) => handleAddToCart(p, 1)}
                    onQuickView={handleQuickView}
                    isCompared={comparedProductIds.includes(product.id)}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>

              {/* Load More Products Controls */}
              {visibleProducts.length < filteredProducts.length ? (
                <div className="mt-10 flex flex-col items-center justify-center gap-3 py-6 px-4 rounded-2xl bg-slate-900/50 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                    <span>Showing</span>
                    <span className="font-bold text-cyan-400">{visibleProducts.length}</span>
                    <span>of</span>
                    <span className="font-bold text-white">{filteredProducts.length}</span>
                    <span>products</span>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="w-full max-w-xs h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-300"
                      style={{ width: `${(visibleProducts.length / filteredProducts.length) * 100}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
                    <button
                      id="load-more-products-btn"
                      onClick={handleLoadMore}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all hover:scale-[1.02] active:scale-95 shadow-md shadow-cyan-500/20"
                    >
                      <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                      <span>Load More Products (+{Math.min(INITIAL_ITEMS_PER_PAGE, filteredProducts.length - visibleCount)})</span>
                    </button>

                    <button
                      id="show-all-products-btn"
                      onClick={handleShowAll}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs transition-colors"
                    >
                      Show All ({filteredProducts.length})
                    </button>
                  </div>
                </div>
              ) : filteredProducts.length > INITIAL_ITEMS_PER_PAGE ? (
                <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400 font-mono">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Showing all {filteredProducts.length} hardware products</span>
                </div>
              ) : null}
            </>
          )}

          {/* Bottom Fast Inquiry Banner */}
          <div className="mt-14 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950/30 to-slate-900 border border-cyan-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">
                  Looking for a specific model or bulk order?
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  We supply computer labs, gaming centers, and corporate offices with volume discounts across Pakistan.
                </p>
              </div>
            </div>

            <a
              id="bulk-inquiry-whatsapp-btn"
              href={`https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent(
                'Salam HM Computer! I want to inquire about a bulk hardware quote or specific laptop battery.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs tracking-wide shadow-lg shadow-emerald-600/25 transition-all"
            >
              Get WhatsApp Quote
            </a>
          </div>
        </main>

        {/* 6. Pakistani Market Trust & Info Section */}
        <TrustSection />

        {/* 7. Footer */}
        <Footer
          onSelectCategory={handleSelectCategory}
          onOpenAdmin={handleOpenAdmin}
        />
      </div>

      {/* 8. Slide-over Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={handleCloseCart}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onOpenCheckout={handleOpenCheckout}
      />

      {/* 9. Pakistani Cash on Delivery Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={handleCloseCheckout}
        items={cart}
        discount={checkoutDiscount}
        promoCode={checkoutPromoCode}
        onOrderCompleted={handleOrderCompleted}
      />

      {/* 10. Product Quick View & Specs Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={handleCloseDetailModal}
        onAddToCart={handleAddToCart}
        isCompared={selectedProduct ? comparedProductIds.includes(selectedProduct.id) : false}
        onToggleCompare={handleToggleCompare}
      />

      {/* 11. Store Admin Authentication PIN Modal */}
      <AdminPinModal
        isOpen={isAdminPinModalOpen}
        onClose={() => setIsAdminPinModalOpen(false)}
        onSuccess={() => {
          setIsAdminAuthenticated(true);
          setIsAdminPinModalOpen(false);
          setIsAdminPanelOpen(true);
        }}
      />

      {/* 12. Full Store Admin Management Panel (CRUD, Pricing, Stock) */}
      <AdminPanel
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        products={products}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetCatalog={handleResetDefaultProducts}
      />

      {/* 13. Floating Compare Bar (Visible when items selected) */}
      <CompareBar
        comparedProducts={comparedProducts}
        onRemove={handleRemoveCompared}
        onClear={handleClearCompared}
        onOpenComparison={handleOpenComparisonModal}
        maxItems={MAX_COMPARE_ITEMS}
      />

      {/* 14. Side-by-Side Product Comparison Modal */}
      <ComparisonModal
        isOpen={isComparisonModalOpen}
        onClose={handleCloseComparisonModal}
        products={comparedProducts}
        onRemoveProduct={handleRemoveCompared}
        onAddToCart={(p) => handleAddToCart(p, 1)}
        onQuickView={handleQuickView}
      />

      {/* Compare Limit Toast Notification */}
      {compareNotice && (
        <div
          id="compare-limit-notice"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs border border-amber-300 animate-bounce"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{compareNotice}</span>
          <button
            onClick={() => setCompareNotice(null)}
            className="ml-2 text-slate-950 hover:opacity-75"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 15. Floating WhatsApp Quick Action Button */}
      <FloatingWhatsApp />
    </div>
  );
}

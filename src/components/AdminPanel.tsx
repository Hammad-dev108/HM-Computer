import React, { useState, useMemo, useRef } from 'react';
import {
  X,
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  Percent,
  Package,
  Layers,
  Sparkles,
  Link,
  Upload,
  RefreshCw,
  Eye,
  AlertCircle,
  Tag,
  Boxes,
  DollarSign,
  Info
} from 'lucide-react';
import { Product, CategoryId, ProductBadge } from '../types';
import { CATEGORIES } from '../data/products';
import { formatPKR, getDiscountPercentage } from '../utils/formatters';
import { compressAndConvertToBase64 } from '../utils/imageCompressor';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onResetCatalog: () => void;
}

const BADGE_OPTIONS: (ProductBadge | 'None')[] = [
  'None',
  'Sale',
  'Best Seller',
  'Hot Deal',
  'New Arrival',
  'In Stock',
];

const CATEGORY_OPTIONS: { id: CategoryId; name: string }[] = [
  { id: 'batteries', name: 'Laptop Batteries' },
  { id: 'storage', name: 'SSDs & Hard Disks' },
  { id: 'portable', name: 'Portable Drives' },
  { id: 'ram', name: 'RAM Modules' },
  { id: 'peripherals', name: 'Mouse & Keyboards' },
  { id: 'headphones', name: 'Headphones' },
];

const DEFAULT_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&auto=format&fit=crop&q=80';

export default function AdminPanel({
  isOpen,
  onClose,
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetCatalog,
}: AdminPanelProps) {
  // Navigation tabs inside admin
  const [activeTab, setActiveTab] = useState<'inventory' | 'form'>('inventory');

  // Search & Filter state
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'inStock' | 'outOfStock'>('all');
  const [discountFilter, setDiscountFilter] = useState(false);

  // Form State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryId>('storage');
  const [formPrice, setFormPrice] = useState<string>('');
  const [formOriginalPrice, setFormOriginalPrice] = useState<string>('');
  const [formStockCount, setFormStockCount] = useState<string>('10');
  const [formInStock, setFormInStock] = useState<boolean>(true);
  const [formBadge, setFormBadge] = useState<ProductBadge | 'None'>('None');
  const [formWarranty, setFormWarranty] = useState<string>('7-Day Checking Warranty');
  const [formShortSpecs, setFormShortSpecs] = useState<string>('');
  const [formSpecsText, setFormSpecsText] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formCompatibilityNote, setFormCompatibilityNote] = useState<string>('');

  // Dual Image State
  const [imageInputMode, setImageInputMode] = useState<'file' | 'url'>('url');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [uploadedBase64, setUploadedBase64] = useState<string>('');
  const [isProcessingImage, setIsProcessingImage] = useState<boolean>(false);
  const [imagePreviewError, setImagePreviewError] = useState<boolean>(false);
  const [dragOver, setDragOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete confirmation modal state
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Reset confirmation state
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Success Toast notification
  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Inventory Metrics
  const metrics = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.inStock).length;
    const outOfStock = total - inStock;
    const discounted = products.filter((p) => p.originalPrice && p.originalPrice > p.price).length;
    const totalValuation = products.reduce((sum, p) => sum + p.price * p.stockCount, 0);

    return { total, inStock, outOfStock, discounted, totalValuation };
  }, [products]);

  // Filtered Products Table
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
      if (stockFilter === 'inStock' && !product.inStock) return false;
      if (stockFilter === 'outOfStock' && product.inStock) return false;
      if (discountFilter && (!product.originalPrice || product.originalPrice <= product.price)) return false;

      if (searchFilter.trim()) {
        const q = searchFilter.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesBrand = product.brand.toLowerCase().includes(q);
        const matchesSpecs = product.shortSpecs.toLowerCase().includes(q);
        return matchesName || matchesBrand || matchesSpecs;
      }
      return true;
    });
  }, [products, categoryFilter, stockFilter, discountFilter, searchFilter]);

  // Open Form for Adding New Product
  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setFormName('');
    setFormBrand('');
    setFormCategory('storage');
    setFormPrice('');
    setFormOriginalPrice('');
    setFormStockCount('15');
    setFormInStock(true);
    setFormBadge('None');
    setFormWarranty('1-Year Brand Warranty');
    setFormShortSpecs('');
    setFormSpecsText('');
    setFormDescription('');
    setFormCompatibilityNote('');
    setImageInputMode('url');
    setImageUrlInput('');
    setUploadedBase64('');
    setImagePreviewError(false);
    setActiveTab('form');
  };

  // Open Form for Editing Existing Product
  const handleOpenEditForm = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormBrand(product.brand);
    setFormCategory(product.category);
    setFormPrice(product.price.toString());
    setFormOriginalPrice(product.originalPrice ? product.originalPrice.toString() : '');
    setFormStockCount(product.stockCount.toString());
    setFormInStock(product.inStock);
    setFormBadge(product.badge || 'None');
    setFormWarranty(product.warranty || '7-Day Checking Warranty');
    setFormShortSpecs(product.shortSpecs);
    setFormSpecsText(product.specs ? product.specs.join('\n') : '');
    setFormDescription(product.description || '');
    setFormCompatibilityNote(product.compatibilityNote || '');

    if (product.image.startsWith('data:image/')) {
      setImageInputMode('file');
      setUploadedBase64(product.image);
      setImageUrlInput('');
    } else {
      setImageInputMode('url');
      setImageUrlInput(product.image);
      setUploadedBase64('');
    }
    setImagePreviewError(false);
    setActiveTab('form');
  };

  // File Upload Handler with Canvas Compression
  const handleFileProcess = async (file: File) => {
    try {
      setIsProcessingImage(true);
      const base64 = await compressAndConvertToBase64(file);
      setUploadedBase64(base64);
      setImagePreviewError(false);
      showToast('Image file converted and optimized successfully');
    } catch (err) {
      console.error(err);
      alert('Could not process image file. Please choose a valid JPG/PNG/WEBP file.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileProcess(file);
  };

  // Quick discount calculation buttons
  const applyPresetDiscount = (percent: number) => {
    const currentPrice = Number(formPrice) || Number(formOriginalPrice);
    if (!currentPrice || currentPrice <= 0) {
      alert('Please enter a base price first to calculate discounts.');
      return;
    }
    // Set current price as original price if not set
    const original = formOriginalPrice ? Number(formOriginalPrice) : currentPrice;
    const discounted = Math.round(original * (1 - percent / 100));
    setFormOriginalPrice(original.toString());
    setFormPrice(discounted.toString());
    setFormBadge('Sale');
  };

  // One-click stock toggle
  const handleToggleStock = (product: Product) => {
    const updated: Product = {
      ...product,
      inStock: !product.inStock,
      stockCount: !product.inStock ? (product.stockCount > 0 ? product.stockCount : 10) : 0,
    };
    onUpdateProduct(updated);
    showToast(`Stock updated: ${product.name} is now ${updated.inStock ? 'In Stock' : 'Out of Stock'}`);
  };

  // Quick discount toggle on table row
  const handleQuickRowDiscount = (product: Product, percent: number) => {
    const base = product.originalPrice && product.originalPrice > product.price ? product.originalPrice : product.price;
    const newPrice = Math.round(base * (1 - percent / 100));
    const updated: Product = {
      ...product,
      originalPrice: base,
      price: newPrice,
      badge: percent > 0 ? 'Sale' : product.badge,
    };
    onUpdateProduct(updated);
    showToast(`Applied ${percent}% discount to ${product.name}`);
  };

  // Form Submit Handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      alert('Please enter a product title.');
      return;
    }
    const priceNum = Number(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Please enter a valid price in PKR.');
      return;
    }

    const origPriceNum = formOriginalPrice.trim() ? Number(formOriginalPrice) : undefined;
    const stockCountNum = Number(formStockCount) || (formInStock ? 10 : 0);

    // Final Image Choice
    let finalImage = DEFAULT_IMAGE_FALLBACK;
    if (imageInputMode === 'file' && uploadedBase64) {
      finalImage = uploadedBase64;
    } else if (imageInputMode === 'url' && imageUrlInput.trim()) {
      finalImage = imageUrlInput.trim();
    } else if (editingProduct?.image) {
      finalImage = editingProduct.image;
    }

    // Parse Specs
    const parsedSpecs = formSpecsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const productPayload: Product = {
      id: editingProduct ? editingProduct.id : `hm-prod-${Date.now()}`,
      name: formName.trim(),
      category: formCategory,
      brand: formBrand.trim() || 'HM Computer',
      price: priceNum,
      originalPrice: origPriceNum && origPriceNum > priceNum ? origPriceNum : undefined,
      image: finalImage,
      shortSpecs: formShortSpecs.trim() || parsedSpecs[0] || 'Genuine Computer Hardware',
      specs: parsedSpecs.length > 0 ? parsedSpecs : ['100% Genuine Tested Part', 'Dispatched from Karachi'],
      inStock: formInStock && stockCountNum > 0,
      stockCount: stockCountNum,
      badge: formBadge !== 'None' ? formBadge : undefined,
      rating: editingProduct ? editingProduct.rating : 4.9,
      reviewsCount: editingProduct ? editingProduct.reviewsCount : 12,
      warranty: formWarranty.trim() || '7-Day Checking Warranty',
      codAvailable: true,
      featured: editingProduct ? editingProduct.featured : false,
      description: formDescription.trim() || `${formName} with genuine quality guarantee and fast COD across Pakistan.`,
      compatibilityNote: formCompatibilityNote.trim() || undefined,
    };

    if (editingProduct) {
      onUpdateProduct(productPayload);
      showToast(`Updated "${productPayload.name}" successfully!`);
    } else {
      onAddProduct(productPayload);
      showToast(`Added new product "${productPayload.name}" to store!`);
    }

    setActiveTab('inventory');
  };

  if (!isOpen) return null;

  return (
    <div
      id="admin-panel-portal"
      className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="admin-panel-container"
        className="relative w-full max-w-7xl h-[94vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Admin Header Bar */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Boxes className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  HM Computer Admin Portal
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  LIVE SYNC
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Manage inventory, update prices, apply discounts &amp; upload product images in real-time.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Reset Defaults button */}
            <button
              id="admin-reset-catalog-btn"
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors border border-slate-700"
              title="Reset products to default starter catalog"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Reset Defaults</span>
            </button>

            {/* Exit Admin Button */}
            <button
              id="admin-exit-btn"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-cyan-500/20"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Back to Store</span>
              <X className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>
        </div>

        {/* Quick Toast Notification */}
        {notification && (
          <div className="absolute top-16 right-6 z-50 bg-emerald-950 border border-emerald-500 text-emerald-300 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xl flex items-center gap-2 animate-fadeIn">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{notification}</span>
          </div>
        )}

        {/* Catalog Metrics Strip */}
        <div className="px-4 sm:px-6 py-3 bg-slate-950/60 border-b border-slate-800/80 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs shrink-0">
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-slate-400 block">Total Items</span>
            <span className="text-base font-extrabold text-white">{metrics.total} Products</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-emerald-400 block">In Stock</span>
            <span className="text-base font-extrabold text-emerald-400">{metrics.inStock} Active</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-rose-400 block">Out of Stock</span>
            <span className="text-base font-extrabold text-rose-400">{metrics.outOfStock} Items</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-mono text-amber-400 block">Active Deals</span>
            <span className="text-base font-extrabold text-amber-400">{metrics.discounted} on Sale</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase font-mono text-cyan-400 block">Inventory Value</span>
            <span className="text-sm sm:text-base font-extrabold text-cyan-300 font-mono">
              {formatPKR(metrics.totalValuation)}
            </span>
          </div>
        </div>

        {/* Tab Navigation & Search Tools */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-800 bg-slate-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              id="admin-tab-inventory-btn"
              onClick={() => setActiveTab('inventory')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'inventory'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>Manage Products ({products.length})</span>
            </button>

            <button
              id="admin-tab-add-product-btn"
              onClick={handleOpenAddForm}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'form'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{editingProduct ? 'Edit Product' : 'Add New Product'}</span>
            </button>
          </div>

          {activeTab === 'inventory' && (
            <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
              {/* Search Bar */}
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search catalog..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* Stock Filter */}
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as 'all' | 'inStock' | 'outOfStock')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
              >
                <option value="all">All Stock</option>
                <option value="inStock">In Stock Only</option>
                <option value="outOfStock">Out of Stock Only</option>
              </select>

              {/* Discount Filter Toggle */}
              <button
                onClick={() => setDiscountFilter(!discountFilter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  discountFilter
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                % Discounts Only
              </button>
            </div>
          )}
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeTab === 'inventory' ? (
            /* Table View */
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Item &amp; Image</th>
                        <th className="py-3 px-3">Category / Brand</th>
                        <th className="py-3 px-3">Pricing (PKR)</th>
                        <th className="py-3 px-3">Stock Status</th>
                        <th className="py-3 px-3">Quick Promotion</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 font-sans">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-12 text-slate-500">
                            <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p className="text-sm font-medium">No products match your filters</p>
                            <button
                              onClick={() => {
                                setSearchFilter('');
                                setCategoryFilter('all');
                                setStockFilter('all');
                                setDiscountFilter(false);
                              }}
                              className="mt-2 text-cyan-400 hover:underline text-xs"
                            >
                              Clear all filters
                            </button>
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((product) => {
                          const discount = getDiscountPercentage(product.price, product.originalPrice);
                          return (
                            <tr
                              key={product.id}
                              id={`admin-product-row-${product.id}`}
                              className="hover:bg-slate-900/80 transition-colors"
                            >
                              {/* Product & Image */}
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-800 overflow-hidden shrink-0 relative">
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="w-full h-full object-cover"
                                      loading="lazy"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = DEFAULT_IMAGE_FALLBACK;
                                      }}
                                    />
                                    {product.image.startsWith('data:image/') && (
                                      <span
                                        className="absolute bottom-0 inset-x-0 bg-cyan-600/90 text-[8px] text-center font-mono font-bold text-white"
                                        title="Custom uploaded image"
                                      >
                                        UPLOAD
                                      </span>
                                    )}
                                  </div>
                                  <div className="min-w-0 max-w-xs sm:max-w-sm">
                                    <h4 className="font-bold text-white line-clamp-1 text-xs sm:text-sm">
                                      {product.name}
                                    </h4>
                                    <p className="text-[11px] text-slate-400 line-clamp-1 font-mono">
                                      {product.shortSpecs}
                                    </p>
                                    {product.badge && (
                                      <span className="inline-block mt-1 px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-cyan-950 text-cyan-400 border border-cyan-700/60">
                                        {product.badge}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>

                              {/* Category / Brand */}
                              <td className="py-3 px-3">
                                <span className="inline-block px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-cyan-300 uppercase">
                                  {product.category}
                                </span>
                                <div className="text-[11px] text-slate-400 mt-1 font-medium">
                                  {product.brand}
                                </div>
                              </td>

                              {/* Pricing with Strikethrough */}
                              <td className="py-3 px-3 font-mono">
                                <div className="text-sm font-bold text-cyan-400">
                                  {formatPKR(product.price)}
                                </div>
                                {product.originalPrice && product.originalPrice > product.price && (
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[11px] text-slate-400 line-through">
                                      {formatPKR(product.originalPrice)}
                                    </span>
                                    <span className="px-1.5 py-0.2 rounded bg-rose-950 text-rose-300 text-[10px] font-bold border border-rose-800">
                                      -{discount}%
                                    </span>
                                  </div>
                                )}
                              </td>

                              {/* Stock status toggle */}
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleToggleStock(product)}
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold transition-all ${
                                      product.inStock
                                        ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-900'
                                        : 'bg-rose-950/80 text-rose-400 border border-rose-500/50 hover:bg-rose-900'
                                    }`}
                                    title="Click to toggle stock status"
                                  >
                                    {product.inStock ? '● In Stock' : '✕ Out of Stock'}
                                  </button>
                                  <span className="text-[11px] text-slate-400 font-mono">
                                    ({product.stockCount} units)
                                  </span>
                                </div>
                              </td>

                              {/* Quick discount applicator */}
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-1 flex-wrap">
                                  <button
                                    onClick={() => handleQuickRowDiscount(product, 5)}
                                    className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-amber-950 hover:text-amber-300 border border-slate-700 text-[10px] font-mono"
                                    title="Apply 5% Off"
                                  >
                                    -5%
                                  </button>
                                  <button
                                    onClick={() => handleQuickRowDiscount(product, 10)}
                                    className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-amber-950 hover:text-amber-300 border border-slate-700 text-[10px] font-mono"
                                    title="Apply 10% Off"
                                  >
                                    -10%
                                  </button>
                                  <button
                                    onClick={() => handleQuickRowDiscount(product, 15)}
                                    className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-amber-950 hover:text-amber-300 border border-slate-700 text-[10px] font-mono"
                                    title="Apply 15% Off"
                                  >
                                    -15%
                                  </button>
                                  {product.originalPrice && product.originalPrice > product.price && (
                                    <button
                                      onClick={() => {
                                        const updated: Product = {
                                          ...product,
                                          price: product.originalPrice!,
                                          originalPrice: undefined,
                                          badge: product.badge === 'Sale' ? undefined : product.badge,
                                        };
                                        onUpdateProduct(updated);
                                        showToast(`Reset price to regular: ${formatPKR(product.originalPrice!)}`);
                                      }}
                                      className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-400"
                                      title="Remove discount"
                                    >
                                      Reset
                                    </button>
                                  )}
                                </div>
                              </td>

                              {/* Action Buttons */}
                              <td className="py-3 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    id={`admin-edit-btn-${product.id}`}
                                    onClick={() => handleOpenEditForm(product)}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-900 hover:text-cyan-300 text-slate-300 transition-colors"
                                    title="Edit details, specs & price"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    id={`admin-delete-btn-${product.id}`}
                                    onClick={() => setProductToDelete(product)}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900 hover:text-rose-300 text-slate-300 transition-colors"
                                    title="Delete product"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            /* Add / Edit Form */
            <form onSubmit={handleFormSubmit} className="max-w-4xl mx-auto space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Hardware Product'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Changes save instantly to the live storefront and persist across visits.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel and view table
                </button>
              </div>

              {/* Basic Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Title */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Samsung 990 PRO 1TB PCIe 4.0 NVMe SSD"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Brand */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Samsung, HP, Kingston, Dell"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CategoryId)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Badge */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Product Badge
                  </label>
                  <select
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value as ProductBadge | 'None')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    {BADGE_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Warranty */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Warranty Term
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1-Year Brand Warranty, 7-Day Checking"
                    value={formWarranty}
                    onChange={(e) => setFormWarranty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Pricing & Promotion Manager Card */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4" />
                    Pricing &amp; Promotion Manager
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-400">Quick Discounts:</span>
                    <button
                      type="button"
                      onClick={() => applyPresetDiscount(5)}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-amber-300 hover:bg-slate-800"
                    >
                      5% Off
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetDiscount(10)}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-amber-300 hover:bg-slate-800"
                    >
                      10% Off
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetDiscount(15)}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-amber-300 hover:bg-slate-800"
                    >
                      15% Off
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetDiscount(20)}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-amber-300 hover:bg-slate-800"
                    >
                      20% Off
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Selling Price */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Sale Price (PKR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={100}
                      placeholder="e.g. 14500"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-cyan-400 font-mono font-bold focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  {/* Regular / Original Price */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Original / Regular Price (PKR)
                    </label>
                    <input
                      type="number"
                      min={100}
                      placeholder="e.g. 16500 (for strikethrough)"
                      value={formOriginalPrice}
                      onChange={(e) => setFormOriginalPrice(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  {/* Live Discount Calculator Preview */}
                  <div className="flex flex-col justify-center">
                    <span className="text-[11px] text-slate-400 mb-1">Calculated Customer Savings:</span>
                    {formOriginalPrice && Number(formOriginalPrice) > Number(formPrice) ? (
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md bg-rose-950 text-rose-300 border border-rose-700 text-xs font-bold">
                          -{getDiscountPercentage(Number(formPrice), Number(formOriginalPrice))}% OFF
                        </span>
                        <span className="text-xs text-slate-400">
                          Save {formatPKR(Number(formOriginalPrice) - Number(formPrice))}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 italic">No active discount applied</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Stock Management */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Stock Quantity (Units)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formStockCount}
                    onChange={(e) => {
                      setFormStockCount(e.target.value);
                      if (Number(e.target.value) === 0) {
                        setFormInStock(false);
                      } else {
                        setFormInStock(true);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex items-center justify-between sm:justify-start gap-4 pt-6">
                  <label className="text-xs font-semibold text-slate-300 cursor-pointer flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formInStock}
                      onChange={(e) => setFormInStock(e.target.checked)}
                      className="w-4 h-4 rounded text-cyan-500 bg-slate-900 border-slate-700 focus:ring-0"
                    />
                    <span>Available for Cash on Delivery (In Stock)</span>
                  </label>
                </div>
              </div>

              {/* DUAL IMAGE INPUT: FILE UPLOAD OR URL LINK */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-cyan-400" />
                    Product Image (File Upload or Web URL)
                  </span>

                  {/* Mode Selector Tabs */}
                  <div className="flex rounded-lg bg-slate-900 p-0.5 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setImageInputMode('file')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
                        imageInputMode === 'file'
                          ? 'bg-cyan-500 text-slate-950 shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Image File</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageInputMode('url')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
                        imageInputMode === 'url'
                          ? 'bg-cyan-500 text-slate-950 shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Link className="w-3.5 h-3.5" />
                      <span>Image URL Link</span>
                    </button>
                  </div>
                </div>

                {imageInputMode === 'file' ? (
                  /* File Upload Mode with Drag & Drop */
                  <div className="space-y-3">
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOver(true);
                      }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`p-6 border-2 border-dashed rounded-xl cursor-pointer text-center transition-all ${
                        dragOver
                          ? 'border-cyan-400 bg-cyan-950/30'
                          : 'border-slate-700 bg-slate-900/50 hover:border-slate-500 hover:bg-slate-900'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileInputChange}
                      />
                      <Upload className="w-8 h-8 text-cyan-400 mx-auto mb-2 opacity-80" />
                      <p className="text-xs font-semibold text-white">
                        Click to browse or drag and drop image file here
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Supports JPG, PNG, WEBP. Automatically optimized to lightweight Base64.
                      </p>
                      {isProcessingImage && (
                        <p className="text-xs text-cyan-400 mt-2 font-mono animate-pulse">
                          Optimizing image dimensions...
                        </p>
                      )}
                    </div>

                    {uploadedBase64 && (
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <img
                          src={uploadedBase64}
                          alt="Preview"
                          className="w-16 h-16 object-cover rounded-lg border border-slate-700 bg-slate-950"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Image Ready &amp; Saved
                          </span>
                          <span className="text-[11px] text-slate-400 block mt-0.5 truncate">
                            Base64 Data String (~{Math.round(uploadedBase64.length / 1024)} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setUploadedBase64('')}
                          className="text-xs text-rose-400 hover:text-rose-300 p-1"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Web URL Mode with Live Preview Box */
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Direct Image URL Link *
                      </label>
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/... or https://example.com/item.jpg"
                        value={imageUrlInput}
                        onChange={(e) => {
                          setImageUrlInput(e.target.value);
                          setImagePreviewError(false);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                      />
                    </div>

                    {/* Live Preview Box below input field */}
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-4">
                      <div className="w-20 h-20 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden shrink-0 relative flex items-center justify-center">
                        {imageUrlInput.trim() ? (
                          <img
                            src={imageUrlInput.trim()}
                            alt="Live URL Preview"
                            className="w-full h-full object-cover"
                            onError={() => setImagePreviewError(true)}
                            onLoad={() => setImagePreviewError(false)}
                          />
                        ) : (
                          <Eye className="w-6 h-6 text-slate-600" />
                        )}
                      </div>

                      <div className="text-xs text-slate-400">
                        <span className="font-semibold text-white block">Live URL Preview Test</span>
                        {imageUrlInput.trim() ? (
                          imagePreviewError ? (
                            <span className="text-rose-400 flex items-center gap-1 mt-1">
                              <AlertCircle className="w-3.5 h-3.5" /> URL failed to load. Check image link.
                            </span>
                          ) : (
                            <span className="text-emerald-400 flex items-center gap-1 mt-1">
                              <Check className="w-3.5 h-3.5" /> Image link verified successfully!
                            </span>
                          )
                        ) : (
                          <span className="text-slate-500 italic mt-1 block">
                            Paste an image URL above to preview how it looks on cards and modals.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Specs & Description */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Short Headline Specs (Shown on Card)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1TB NVMe PCIe Gen4 | Read 7000MB/s | 5-Yr Warranty"
                    value={formShortSpecs}
                    onChange={(e) => setFormShortSpecs(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Technical Specifications (One bullet point per line)
                  </label>
                  <textarea
                    rows={4}
                    placeholder={"PCIe 4.0 NVMe M.2 2280 Form Factor\nUp to 7450 MB/s Sequential Read\nUp to 6900 MB/s Sequential Write\n100% Genuine with Warranty"}
                    value={formSpecsText}
                    onChange={(e) => setFormSpecsText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Compatibility Note (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Compatible with Dell Latitude 5400, 5410, 7400 series laptops"
                      value={formCompatibilityNote}
                      onChange={(e) => setFormCompatibilityNote(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Detailed Description
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Product summary and key features for customers..."
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="admin-submit-product-btn"
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 text-xs font-bold transition-all shadow-lg shadow-cyan-500/25 active:scale-95"
                >
                  {editingProduct ? 'Save Product Changes' : 'Publish Product to Store'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={() => setProductToDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-10 rounded-xl bg-rose-950 border border-rose-500/40 text-rose-400 flex items-center justify-center mb-3">
              <Trash2 className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-white mb-1">Delete Product?</h4>
            <p className="text-xs text-slate-400 mb-4">
              Are you sure you want to remove <strong className="text-white">{productToDelete.name}</strong> from the catalog? This will remove it from the storefront.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                id="confirm-delete-product-btn"
                type="button"
                onClick={() => {
                  onDeleteProduct(productToDelete.id);
                  setProductToDelete(null);
                  showToast(`Deleted ${productToDelete.name}`);
                }}
                className="py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/30"
              >
                Delete Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Catalog Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={() => setShowResetConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-500/40 text-amber-400 flex items-center justify-center mb-3">
              <RefreshCw className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-white mb-1">Reset to Starter Catalog?</h4>
            <p className="text-xs text-slate-400 mb-4">
              This will restore all default HM Computer laptop batteries, SSDs, RAM, and peripherals.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetCatalog();
                  setShowResetConfirm(false);
                  showToast('Catalog reset to original default inventory');
                }}
                className="py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

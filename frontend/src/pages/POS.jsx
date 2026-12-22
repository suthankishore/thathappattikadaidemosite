import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Search, Loader2, RefreshCw } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { CategoryTabs } from '../components/pos/CategoryTabs';
import { ProductCard } from '../components/pos/ProductCard';
import { CartPanel } from '../components/pos/CartPanel';
import { PaymentModal } from '../components/pos/PaymentModal';
import { ReceiptModal } from '../components/pos/ReceiptModal';
import { useCart } from '../hooks/useCart';
import { api } from '../services/api';

export const POS = () => {
  const { items, addItem, clearCart } = useCart();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [completedBill, setCompletedBill] = useState(null);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catsRes, prodsRes] = await Promise.all([
        api.getCategories(),
        api.getProducts({ include_inactive: false })
      ]);
      if (!isMountedRef.current) return;
      setCategories(catsRes.categories || []);
      setProducts(prodsRes.products || []);
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(err.message || 'Failed to load menu. Please check backend connection.');
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [catsRes, prodsRes] = await Promise.all([
          api.getCategories(),
          api.getProducts({ include_inactive: false })
        ]);
        if (!active) return;
        setCategories(catsRes.categories || []);
        setProducts(prodsRes.products || []);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load menu. Please check backend connection.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Filter products by active category and search term
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = activeCategoryId === null || p.category_id === activeCategoryId;
      const matchesSearch = !searchQuery.trim() || 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.category_name && p.category_name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCat && matchesSearch;
    });
  }, [products, activeCategoryId, searchQuery]);

  // Cart quantity map for quick badge lookup
  const cartQtyMap = useMemo(() => {
    const map = {};
    items.forEach((item) => {
      map[item.product_id] = item.quantity;
    });
    return map;
  }, [items]);

  const handleBillCompleted = (bill) => {
    setIsPaymentOpen(false);
    setIsMobileCartOpen(false);
    setCompletedBill(bill);
  };

  const handleStartNewBill = () => {
    setCompletedBill(null);
    clearCart();
  };

  return (
    <AppLayout 
      title="Counter POS"
      onToggleMobileCart={() => setIsMobileCartOpen(!isMobileCartOpen)}
    >
      <div className="flex flex-col lg:flex-row gap-5 h-[calc(100vh-5rem)]">
        {/* Left / Center Menu Area */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {/* Top Controls: Search and Categories */}
          <div className="space-y-3 mb-3 shrink-0">
            <div className="relative">
              <Search 
                size={18} 
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" 
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search parotta, dosa, chicken, egg..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200/90 rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <CategoryTabs
              categories={categories}
              activeCategoryId={activeCategoryId}
              onSelectCategory={setActiveCategoryId}
            />
          </div>

          {/* Product Grid Area */}
          <div className="flex-1 overflow-y-auto pr-1">
            {loading ? (
              <div className="h-64 flex flex-col items-center justify-center text-zinc-400 gap-2">
                <Loader2 size={32} className="animate-spin text-brand-yellow" />
                <p className="text-sm font-medium">Loading delicious items...</p>
              </div>
            ) : error ? (
              <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-center text-red-700">
                <p className="font-bold text-sm mb-1">Failed to load products</p>
                <p className="text-xs mb-3">{error}</p>
                <button
                  onClick={fetchData}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow"
                >
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center text-zinc-400">
                <p className="font-bold text-sm text-zinc-600">No products found</p>
                <p className="text-xs mt-1">Try another search keyword or category tab.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 pb-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={addItem}
                    cartQuantity={cartQtyMap[product.id] || 0}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Cart Panel (Desktop) */}
        <div className="hidden lg:block w-96 shrink-0 h-full">
          <CartPanel
            onProceedToPayment={() => setIsPaymentOpen(true)}
          />
        </div>

        {/* Mobile Slide-over Drawer for Cart */}
        {isMobileCartOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex flex-col">
            <div 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsMobileCartOpen(false)}
            />
            <div className="relative mt-auto w-full h-[85vh] bg-white rounded-t-3xl shadow-2xl overflow-hidden z-10">
              <CartPanel
                onClose={() => setIsMobileCartOpen(false)}
                onProceedToPayment={() => {
                  setIsMobileCartOpen(false);
                  setIsPaymentOpen(true);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        onBillCompleted={handleBillCompleted}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={!!completedBill}
        bill={completedBill}
        onClose={() => setCompletedBill(null)}
        onStartNewBill={handleStartNewBill}
      />
    </AppLayout>
  );
};

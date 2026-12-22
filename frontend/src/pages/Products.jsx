import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Plus, 
  Edit, 
  Power, 
  PowerOff, 
  Loader2, 
  X, 
  AlertCircle, 
  UtensilsCrossed,
  Image as ImageIcon,
  Check,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { formatCurrency } from '../utils/formatters';
import { api } from '../services/api';

const DISH_IMAGE_PRESETS = [
  { label: 'Parotta', url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&auto=format&fit=crop&q=80' },
  { label: 'Dosa', url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
  { label: 'Chapathi', url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80' },
  { label: 'Chicken Fry', url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80' },
  { label: 'Kothu Parotta', url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
  { label: 'Beef Curry', url: 'https://images.unsplash.com/photo-1545247181-516773cae754?w=600&auto=format&fit=crop&q=80' },
  { label: 'Beef Roast', url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80' },
  { label: 'Omelette', url: 'https://images.unsplash.com/photo-1510693206972-df098062cb71?w=600&auto=format&fit=crop&q=80' },
  { label: 'Tea / Coffee', url: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?w=600&auto=format&fit=crop&q=80' },
];

export const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Selected Category filter
  const [selectedCatId, setSelectedCatId] = useState('');

  // Modal State (Add or Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    current_price: '',
    image_url: '',
    display_order: '0',
  });
  const [previewError, setPreviewError] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);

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
        api.getProducts({ include_inactive: true })
      ]);
      if (!isMountedRef.current) return;
      setCategories(catsRes.categories || []);
      setProducts(prodsRes.products || []);
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(err.message || 'Failed to load products list.');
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
          api.getProducts({ include_inactive: true })
        ]);
        if (!active) return;
        setCategories(catsRes.categories || []);
        setProducts(prodsRes.products || []);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load products list.');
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

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category_id: categories.length > 0 ? categories[0].id : '',
      current_price: '',
      image_url: '',
      display_order: String(products.length + 1),
    });
    setPreviewError(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      category_id: prod.category_id,
      current_price: String(prod.current_price),
      image_url: prod.image_url || '',
      display_order: String(prod.display_order),
    });
    setPreviewError(false);
    setFormError(null);
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!formData.category_id) {
      setFormError('Please select a category.');
      return;
    }
    if (formData.current_price === '' || Number(formData.current_price) < 0) {
      setFormError('Price must be greater than or equal to 0.');
      return;
    }

    setFormLoading(true);
    setFormError(null);

    const payload = {
      name: formData.name.trim(),
      category_id: formData.category_id,
      current_price: Number(formData.current_price),
      image_url: formData.image_url.trim() || null,
      display_order: Number(formData.display_order) || 0,
    };

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.message || 'Failed to save product.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleStatus = async (prod) => {
    try {
      await api.toggleProductStatus(prod.id, !prod.is_active);
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, is_active: !p.is_active } : p))
      );
    } catch (err) {
      alert(err.message || 'Failed to update product status.');
    }
  };

  const filtered = selectedCatId
    ? products.filter((p) => String(p.category_id) === String(selectedCatId))
    : products;

  return (
    <AppLayout title="Product Management">
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Top Header Card */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base sm:text-lg text-zinc-900 leading-tight">
              Menu & Price Management
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Add mouthwatering dish photos and manage menu pricing for POS counter.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedCatId}
              onChange={(e) => setSelectedCatId(e.target.value)}
              className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-brand-yellow"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-4 py-2 bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 font-bold text-xs sm:text-sm rounded-xl shadow-brand ring-1 ring-yellow-400 transition-transform active:scale-95"
            >
              <Plus size={18} className="stroke-[2.5]" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Historical Price Protection Notice */}
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
          <AlertCircle size={18} className="shrink-0 text-amber-600 mt-0.5" />
          <div>
            <span className="font-bold">Historical Data Safe: </span>
            <span>
              Updating product images and prices only affects future orders. Past completed bills, receipts, and revenue reports permanently retain their original recorded figures.
            </span>
          </div>
        </div>

        {/* Product List Table */}
        <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-sm overflow-hidden">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center text-zinc-400 gap-2">
              <Loader2 size={32} className="animate-spin text-brand-yellow" />
              <p className="text-sm font-medium">Loading products list...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-600 bg-red-50/60">
              <p className="font-bold text-sm mb-1">Failed to load products</p>
              <p className="text-xs mb-4">{error}</p>
              <button
                type="button"
                onClick={fetchData}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow"
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-zinc-400">
              <p className="font-bold text-sm text-zinc-600">No products found</p>
              <p className="text-xs mt-1">Click Add Product above to create a new item.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-zinc-50 text-zinc-500 uppercase font-semibold text-xs border-b border-zinc-200">
                    <th className="px-4 py-3 w-16 text-center">Image</th>
                    <th className="px-5 py-3">Product Name</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3 text-right">Current Price</th>
                    <th className="px-5 py-3 text-center">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80">
                  {filtered.map((prod) => (
                    <tr
                      key={prod.id}
                      className={`hover:bg-zinc-50/80 transition-colors ${
                        !prod.is_active ? 'opacity-60 bg-zinc-50' : ''
                      }`}
                    >
                      {/* Image Thumbnail Cell */}
                      <td className="px-4 py-2.5 text-center">
                        <div className="w-11 h-11 mx-auto rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0 flex items-center justify-center shadow-xs">
                          {prod.image_url ? (
                            <img
                              src={prod.image_url}
                              alt={prod.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                if (e.currentTarget.nextSibling) {
                                  e.currentTarget.nextSibling.style.display = 'flex';
                                }
                              }}
                            />
                          ) : null}
                          <div className={`w-full h-full flex items-center justify-center text-zinc-400 ${prod.image_url ? 'hidden' : ''}`}>
                            <UtensilsCrossed size={16} />
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3 font-bold text-zinc-900">
                        {prod.name}
                      </td>
                      <td className="px-5 py-3 text-zinc-600 font-medium">
                        {prod.category_name}
                      </td>
                      <td className="px-5 py-3 text-right font-black text-zinc-950">
                        {formatCurrency(prod.current_price)}
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            prod.is_active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-zinc-200 text-zinc-600'
                          }`}
                        >
                          {prod.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(prod)}
                            title="Edit Product"
                            className="p-1.5 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(prod)}
                            title={prod.is_active ? 'Disable Product' : 'Enable Product'}
                            className={`p-1.5 rounded-lg transition-colors ${
                              prod.is_active
                                ? 'text-zinc-400 hover:text-red-500 hover:bg-red-50'
                                : 'text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50'
                            }`}
                          >
                            {prod.is_active ? <PowerOff size={16} /> : <Power size={16} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-zinc-200 flex flex-col max-h-[90vh]">
            <div className="p-4 bg-zinc-950 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ImageIcon size={18} className="text-brand-yellow" />
                <h4 className="font-bold text-base">
                  {editingProduct ? 'Edit Product & Image' : 'Add New Product'}
                </h4>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Parotta, Chicken Fry"
                  className="w-full px-3.5 py-2 border border-zinc-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full px-3.5 py-2 border border-zinc-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none bg-white"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1">
                    Price (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={formData.current_price}
                    onChange={(e) => setFormData({ ...formData, current_price: e.target.value })}
                    placeholder="e.g. 50"
                    className="w-full px-3.5 py-2 border border-zinc-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
                    placeholder="0"
                    className="w-full px-3.5 py-2 border border-zinc-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                  />
                </div>
              </div>

              {/* Product Image Section */}
              <div className="pt-2 border-t border-zinc-100 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider">
                      Product Image URL
                    </label>
                    <span className="text-[11px] text-zinc-400 font-medium">
                      CDN / Object Storage URL
                    </span>
                  </div>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => {
                      setPreviewError(false);
                      setFormData({ ...formData, image_url: e.target.value });
                    }}
                    placeholder="https://... (Unsplash, Cloudinary, S3, or public image URL)"
                    className="w-full px-3.5 py-2 border border-zinc-300 rounded-xl text-xs sm:text-sm font-medium focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Stores directly in the database. Fully persistent across cloud deployments without disk dependency.
                  </p>
                </div>

                {/* Live Image Preview Card */}
                <div className="p-3 bg-zinc-50 border border-zinc-200/90 rounded-2xl flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-200 border border-zinc-300 shrink-0 flex items-center justify-center relative shadow-inner">
                    {formData.image_url && !previewError ? (
                      <img
                        src={formData.image_url}
                        alt="Dish Preview"
                        className="w-full h-full object-cover"
                        onError={() => setPreviewError(true)}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 p-1 text-center bg-zinc-100">
                        <UtensilsCrossed size={20} className="text-zinc-400 mb-0.5" />
                        <span className="text-[9px] font-bold text-zinc-400 leading-none">
                          {previewError ? 'Invalid' : 'Placeholder'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-zinc-900">
                        {formData.image_url ? (previewError ? 'Image Failed to Load' : 'Live Image Preview') : 'Default Fallback Placeholder'}
                      </span>
                      {formData.image_url && !previewError && (
                        <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px]">
                          <Check size={10} className="stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2">
                      {formData.image_url 
                        ? (previewError ? 'Please check that the image link is public and starts with http(s)://' : 'Image is ready to display prominently on the POS card.')
                        : 'If no image is provided, a clean branded food icon placeholder is displayed.'}
                    </p>
                    {formData.image_url && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, image_url: '' });
                          setPreviewError(false);
                        }}
                        className="text-[11px] font-bold text-red-600 hover:text-red-700 hover:underline mt-1 inline-block"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Presets for Popular Tamil Dishes */}
                <div>
                  <div className="flex items-center gap-1 mb-1.5">
                    <Sparkles size={13} className="text-amber-500" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      Quick Pick Presets:
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DISH_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, image_url: preset.url });
                          setPreviewError(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                          formData.image_url === preset.url
                            ? 'bg-brand-yellow text-zinc-950 border-yellow-400 font-bold shadow-xs'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={formLoading}
                  className="px-4 py-2.5 rounded-xl border border-zinc-300 font-bold text-xs text-zinc-700 hover:bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2.5 rounded-xl bg-brand-yellow hover:bg-brand-yellowHover text-zinc-950 font-black text-xs shadow-brand ring-1 ring-yellow-400 disabled:opacity-50"
                >
                  {formLoading ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

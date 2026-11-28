import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Copy,
  Package,
  Wrench,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertTriangle,
  X,
  Laptop,
  Monitor,
  HardDrive,
  Wifi,
  Printer,
  KeyRound,
  Upload,
  ShoppingCart,
  Download,
} from 'lucide-react';
import type {
  BillingDatabase,
  BillingProduct,
  BillingServiceItem,
  StockMovementType,
} from '../../types/billing.ts';
import type { MediaItem } from '../../types/cms.ts';
import { exportRowsToCsv, formatINR } from '../../utils/billingCalc.ts';
import { billingT } from '../../utils/billingI18n.ts';
import { useSite } from '../../context/SiteContext.tsx';
import { Button, Card, EmptyState, useToast } from '../../components/DesignSystem.tsx';
import { BillingPurchasesSection, type PurchaseSubTab } from './BillingPurchasesSection.tsx';

interface BillingCatalogInventoryProps {
  mode: 'catalog' | 'inventory';
  initialSubTab?: 'products' | 'services' | 'stock' | PurchaseSubTab;
  billing: BillingDatabase;
  media: MediaItem[];
  api: (url: string, options?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
}

const PRODUCT_CATEGORIES = [
  'Laptop',
  'Desktop Computer',
  'Storage & RAM',
  'Accessories',
  'Networking',
  'Printer & Peripherals',
  'Software License',
];

const SERVICE_CATEGORIES = [
  'Computer & Laptop Repair',
  'Data Recovery',
  'Web & Software',
  'Digital Marketing',
  'IT & AMC Support',
  'Networking & CCTV',
];

function ProductCategoryThumb({
  category,
  imageUrl,
  name,
  sizeClass = 'w-10 h-10',
}: {
  category: string;
  imageUrl?: string;
  name?: string;
  sizeClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  React.useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const cleanUrl = (imageUrl || '').trim();
  const isSafeLocalOrUploaded =
    cleanUrl.length > 0 &&
    !imgFailed &&
    !/via\.placeholder|placehold\.co|picsum\.photos|dummyimage/i.test(cleanUrl);

  if (isSafeLocalOrUploaded) {
    return (
      <img
        src={cleanUrl}
        alt={name || category}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0 bg-white`}
      />
    );
  }

  const cat = (category || '').toLowerCase();
  let Icon = Package;
  if (cat.includes('laptop')) Icon = Laptop;
  else if (cat.includes('desktop') || cat.includes('computer')) Icon = Monitor;
  else if (cat.includes('storage') || cat.includes('ram') || cat.includes('ssd')) Icon = HardDrive;
  else if (cat.includes('network') || cat.includes('wifi') || cat.includes('cctv')) Icon = Wifi;
  else if (cat.includes('printer') || cat.includes('peripheral')) Icon = Printer;
  else if (cat.includes('software') || cat.includes('license')) Icon = KeyRound;

  return (
    <div
      className={`${sizeClass} rounded-lg bg-[#0B1F4D]/8 dark:bg-white/10 border border-[#0B1F4D]/12 dark:border-white/12 flex items-center justify-center shrink-0`}
      title={category}
    >
      <Icon className="w-4 h-4 text-[#FF7A00]" />
    </div>
  );
}

export function BillingCatalogInventoryView({
  mode,
  initialSubTab,
  billing,
  media,
  api,
  onRefresh,
}: BillingCatalogInventoryProps) {
  const { lang } = useSite();
  const { pushToast } = useToast();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [billModalSignal, setBillModalSignal] = useState(0);
  const [subTab, setSubTab] = useState<
    'products' | 'services' | 'stock' | PurchaseSubTab
  >(initialSubTab || (mode === 'catalog' ? 'products' : 'stock'));
  React.useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    } else {
      setSubTab(mode === 'catalog' ? 'products' : 'stock');
    }
  }, [mode, initialSubTab]);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  // Product modal state
  const [prodModal, setProdModal] = useState(false);
  const [editProdId, setEditProdId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    sku: '',
    barcode: '',
    brand: '',
    category: 'Laptop',
    model: '',
    imageUrl: '',
    purchasePrice: '0',
    sellingPrice: '0',
    mrp: '0',
    discountPercent: '0',
    taxRate: '18',
    hsnCode: '84713010',
    stockQty: '1',
    minStockQty: '2',
    warranty: '1 Year Warranty',
    serialNumber: '',
    supplierId: '',
    description: '',
    processor: '',
    ram: '',
    storage: '',
    display: '',
    graphics: '',
    os: '',
    condition: 'New' as 'New' | 'Refurbished' | 'Open Box',
    status: 'active' as 'active' | 'inactive',
  });

  // Service modal state
  const [srvModal, setSrvModal] = useState(false);
  const [editSrvId, setEditSrvId] = useState<string | null>(null);
  const [srvForm, setSrvForm] = useState({
    name: '',
    category: 'Computer & Laptop Repair',
    description: '',
    price: '500',
    taxRate: '18',
    sacCode: '998716',
    warranty: '30 Days Service Warranty',
    customPricing: true,
    status: 'active' as 'active' | 'inactive',
  });

  // Stock adjustment modal
  const [stockModal, setStockModal] = useState(false);
  const [stockForm, setStockForm] = useState({
    productId: billing.products[0]?.id || '',
    movementType: 'stock_in' as StockMovementType,
    quantity: '1',
    direction: '1',
    referenceCode: '',
    notes: '',
  });

  const [saving, setSaving] = useState(false);

  const handleProductPhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      pushToast('Product photo must be under 4 MB.', 'error');
      return;
    }
    setUploadingPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsDataURL(file);
      });
      const res = await api('/api/admin/media/upload', {
        method: 'POST',
        body: JSON.stringify({
          dataUrl,
          originalName: file.name,
          category: 'Products',
          altText: prodForm.name || file.name,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) {
        pushToast(json.error || 'Could not upload photo.', 'error');
        return;
      }
      setProdForm((prev) => ({ ...prev, imageUrl: json.url }));
      pushToast('Product photo uploaded.', 'success');
    } catch {
      pushToast('Could not read selected image file.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // ---- Product Handlers ----
  const openCreateProduct = () => {
    setEditProdId(null);
    setProdForm({
      name: '',
      sku: '',
      barcode: '',
      brand: '',
      category: 'Laptop',
      model: '',
      imageUrl: '',
      purchasePrice: '0',
      sellingPrice: '0',
      mrp: '0',
      discountPercent: '0',
      taxRate: '18',
      hsnCode: '84713010',
      stockQty: '1',
      minStockQty: '2',
      warranty: '1 Year Warranty',
      serialNumber: '',
      supplierId: '',
      description: '',
      processor: '',
      ram: '',
      storage: '',
      display: '',
      graphics: '',
      os: '',
      condition: 'New',
      status: 'active',
    });
    setProdModal(true);
  };

  const openEditProduct = (p: BillingProduct) => {
    setEditProdId(p.id);
    setProdForm({
      name: p.name,
      sku: p.sku,
      barcode: p.barcode,
      brand: p.brand,
      category: p.category,
      model: p.model,
      imageUrl: p.imageUrl,
      purchasePrice: String(p.purchasePrice),
      sellingPrice: String(p.sellingPrice),
      mrp: String(p.mrp),
      discountPercent: String(p.discountPercent),
      taxRate: String(p.taxRate),
      hsnCode: p.hsnCode,
      stockQty: String(p.stockQty),
      minStockQty: String(p.minStockQty),
      warranty: p.warranty,
      serialNumber: p.serialNumber,
      supplierId: p.supplierId,
      description: p.description,
      processor: p.specs?.processor || '',
      ram: p.specs?.ram || '',
      storage: p.specs?.storage || '',
      display: p.specs?.display || '',
      graphics: p.specs?.graphics || '',
      os: p.specs?.os || '',
      condition: p.specs?.condition || 'New',
      status: p.status,
    });
    setProdModal(true);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: prodForm.name,
        sku: prodForm.sku,
        barcode: prodForm.barcode,
        brand: prodForm.brand,
        category: prodForm.category,
        model: prodForm.model,
        imageUrl: prodForm.imageUrl,
        purchasePrice: Number(prodForm.purchasePrice) || 0,
        sellingPrice: Number(prodForm.sellingPrice) || 0,
        mrp: Number(prodForm.mrp) || 0,
        discountPercent: Number(prodForm.discountPercent) || 0,
        taxRate: Number(prodForm.taxRate) || 0,
        hsnCode: prodForm.hsnCode,
        stockQty: Number(prodForm.stockQty) || 0,
        minStockQty: Number(prodForm.minStockQty) || 0,
        warranty: prodForm.warranty,
        serialNumber: prodForm.serialNumber,
        supplierId: prodForm.supplierId,
        description: prodForm.description,
        specs: {
          processor: prodForm.processor,
          ram: prodForm.ram,
          storage: prodForm.storage,
          display: prodForm.display,
          graphics: prodForm.graphics,
          os: prodForm.os,
          condition: prodForm.condition,
        },
        status: prodForm.status,
      };
      const res = await api(
        editProdId ? `/api/admin/billing/products/${editProdId}` : '/api/admin/billing/products',
        { method: editProdId ? 'PUT' : 'POST', body: JSON.stringify(payload) }
      );
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        pushToast(j.error || 'Could not save product.', 'error');
        return;
      }
      pushToast(editProdId ? 'Product updated.' : 'Product added to catalog.', 'success');
      setProdModal(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const duplicateProduct = async (p: BillingProduct) => {
    const res = await api(`/api/admin/billing/products/${p.id}/duplicate`, { method: 'POST' });
    if (res.ok) {
      pushToast(`Duplicated "${p.name}".`, 'success');
      await onRefresh();
    }
  };

  const deleteProduct = async (p: BillingProduct) => {
    const res = await api(`/api/admin/billing/products/${p.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast(`Deleted "${p.name}".`, 'success');
      await onRefresh();
    }
  };

  // ---- Service Handlers ----
  const openCreateService = () => {
    setEditSrvId(null);
    setSrvForm({
      name: '',
      category: 'Computer & Laptop Repair',
      description: '',
      price: '500',
      taxRate: '18',
      sacCode: '998716',
      warranty: '30 Days Service Warranty',
      customPricing: true,
      status: 'active',
    });
    setSrvModal(true);
  };

  const openEditService = (s: BillingServiceItem) => {
    setEditSrvId(s.id);
    setSrvForm({
      name: s.name,
      category: s.category,
      description: s.description,
      price: String(s.price),
      taxRate: String(s.taxRate),
      sacCode: s.sacCode,
      warranty: s.warranty,
      customPricing: s.customPricing,
      status: s.status,
    });
    setSrvModal(true);
  };

  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api(
        editSrvId ? `/api/admin/billing/services/${editSrvId}` : '/api/admin/billing/services',
        {
          method: editSrvId ? 'PUT' : 'POST',
          body: JSON.stringify({
            ...srvForm,
            price: Number(srvForm.price) || 0,
            taxRate: Number(srvForm.taxRate) || 0,
          }),
        }
      );
      if (!res.ok) {
        pushToast('Could not save service.', 'error');
        return;
      }
      pushToast(editSrvId ? 'Service updated.' : 'Service added to catalog.', 'success');
      setSrvModal(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const deleteService = async (s: BillingServiceItem) => {
    const res = await api(`/api/admin/billing/services/${s.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast(`Deleted service "${s.name}".`, 'success');
      await onRefresh();
    }
  };

  // ---- Stock Adjustment ----
  const saveStockAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api('/api/admin/billing/stock/adjust', {
        method: 'POST',
        body: JSON.stringify({
          productId: stockForm.productId,
          movementType: stockForm.movementType,
          quantity: Number(stockForm.quantity) || 0,
          direction: Number(stockForm.direction) || 1,
          referenceCode: stockForm.referenceCode,
          notes: stockForm.notes,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(j.error || 'Stock adjustment failed.', 'error');
        return;
      }
      pushToast('Stock updated & movement logged.', 'success');
      setStockModal(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return billing.products.filter((p) => {
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q)
      );
    });
  }, [billing.products, search, catFilter]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return billing.services.filter((s) => {
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
    });
  }, [billing.services, search]);

  const lowStock = useMemo(
    () => billing.products.filter((p) => p.status === 'active' && p.stockQty <= p.minStockQty),
    [billing.products]
  );

  return (
    <div className="space-y-5">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shadow-sm shadow-orange-500/20 shrink-0">
            {subTab === 'services' ? (
              <Wrench className="w-4.5 h-4.5" />
            ) : (
              <ShoppingCart className="w-4.5 h-4.5" />
            )}
          </div>
          <div>
            <h2 className="text-xl sm:text-[22px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-tight">
              {subTab === 'products'
                ? 'Products & Stock'
                : subTab === 'services'
                  ? 'Services & Repair Catalog'
                  : mode === 'catalog'
                    ? billingT(lang, 'catTitle')
                    : billingT(lang, 'invtTitle')}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {mode === 'catalog' ? billingT(lang, 'catEyebrow') : billingT(lang, 'invtEyebrow')}
            </p>
          </div>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0E1E3C] border border-[#E5EBF5] dark:border-white/12 shadow-[0_2px_8px_rgba(11,31,75,0.04)]">
          {mode === 'catalog' ? (
            <>
              <button
                type="button"
                onClick={() => setSubTab('products')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  subTab === 'products'
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F4B]'
                }`}
              >
                {billingT(lang, 'tabProducts')} ({billing.products.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab('services')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  subTab === 'services'
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F4B]'
                }`}
              >
                {billingT(lang, 'tabServices')} ({billing.services.length})
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setSubTab('stock')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  subTab === 'stock'
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {billingT(lang, 'tabStock')}
              </button>
              <button
                type="button"
                onClick={() => setSubTab('purchase_orders')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  subTab === 'purchase_orders'
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {billingT(lang, 'tabPurchaseOrders')} ({(billing.purchaseOrders || []).length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab('purchases')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  subTab === 'purchases'
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {billingT(lang, 'tabPurchaseBills')} ({billing.purchases.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab('debit_notes')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  subTab === 'debit_notes'
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {billingT(lang, 'tabDebitNotes')} ({(billing.purchaseReturns || []).length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab('serials')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  subTab === 'serials'
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {billingT(lang, 'tabSerialRegistry')} ({(billing.productSerials || []).length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab('suppliers')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  subTab === 'suppliers'
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {billingT(lang, 'tabSuppliers')} ({billing.suppliers.length})
              </button>
            </>
          )}
        </div>
      </div>

      {/* ============================ PRODUCTS TAB ============================ */}
      {subTab === 'products' ? (
        <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_4px_18px_rgba(11,31,75,0.05)] overflow-hidden">
          {/* Toolbar matching Image 1 */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-white/10 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'} ·{' '}
                  <span className="text-[#FF6A13] font-extrabold">{lowStock.length} low stock</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-xs font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{billingT(lang, 'addProduct')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportRowsToCsv(
                      `hkcomputers-products-${new Date().toISOString().slice(0, 10)}.csv`,
                      ['Product Name', 'SKU', 'Category', 'HSN', 'Purchase Price', 'Selling Price', 'GST %', 'Stock', 'Min Stock', 'Status'],
                      filteredProducts.map((p) => [
                        p.name,
                        p.sku,
                        p.category,
                        p.hsnCode,
                        p.purchasePrice,
                        p.sellingPrice,
                        p.taxRate,
                        p.stockQty,
                        p.minStockQty,
                        p.stockQty <= p.minStockQty ? 'Low Stock' : 'In Stock',
                      ])
                    );
                    pushToast('Exported products catalog CSV.', 'success');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#071124] border border-slate-200 dark:border-white/15 hover:border-[#0B1F4B]/40 text-[#0B1F4B] dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="sm:w-48 px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-[#E2E8F0] dark:border-white/12 text-xs font-bold text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
              >
                <option value="all">All Categories</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product by name, SKU or barcode..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-[#E2E8F0] dark:border-white/12 text-xs font-medium text-[#0B1F4B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#FF6A13]"
                />
              </div>
            </div>
          </div>

          {/* Mobile Product Cards */}
          <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
            {filteredProducts.map((p) => {
              const isLow = p.stockQty <= p.minStockQty;
              return (
                <div key={p.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start gap-3">
                    <ProductCategoryThumb category={p.category} imageUrl={p.imageUrl} name={p.name} sizeClass="w-11 h-11" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-[#0B1F4B] dark:text-white leading-snug">{p.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {p.category} · SKU {p.sku} · GST {p.taxRate}%
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-bold shrink-0 ${
                        p.status !== 'active'
                          ? 'bg-slate-100 text-slate-500'
                          : isLow
                            ? 'bg-[#FFF3E8] text-[#EA580C]'
                            : 'bg-[#E6F8EE] text-[#15803D]'
                      }`}
                    >
                      {p.status !== 'active' ? 'Inactive' : isLow ? 'Low Stock' : 'In Stock'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 tabular-nums">
                    <div>
                      <span className="font-extrabold text-[#0B1F4B] dark:text-white">{formatINR(p.sellingPrice)}</span>
                      <span className="text-[11px] text-slate-400 ml-2">Cost {formatINR(p.purchasePrice)}</span>
                    </div>
                    <span className={`font-extrabold ${isLow ? 'text-[#EA580C]' : 'text-[#0B1F4B] dark:text-emerald-400'}`}>
                      Stock: {p.stockQty}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditProduct(p)}
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 font-bold text-[#0B1F4B] dark:text-slate-200 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateProduct(p)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 cursor-pointer"
                      aria-label="Duplicate product"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-red-100 dark:border-white/15 text-red-500 cursor-pointer"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Product Table matching Image 1 */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-[#F4F7FC] dark:bg-[#071124] border-b border-slate-200/80 dark:border-white/10 text-[11px] font-bold text-[#0B1F4B]/80 dark:text-slate-300">
                  <th className="py-3 px-4 w-10">#</th>
                  <th className="py-3 px-3">Product Name</th>
                  <th className="py-3 px-3">SKU</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 text-right">Price (₹)</th>
                  <th className="py-3 px-3 text-center">Stock</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                {filteredProducts.map((p, idx) => {
                  const isLow = p.stockQty <= p.minStockQty;
                  return (
                    <tr key={p.id} className="hover:bg-[#F8FAFD] dark:hover:bg-white/[0.03] transition-colors">
                      <td className="py-3 px-4 text-slate-400 font-semibold">{idx + 1}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <ProductCategoryThumb category={p.category} imageUrl={p.imageUrl} name={p.name} sizeClass="w-10 h-10" />
                          <div className="min-w-0">
                            <p className="font-bold text-[#0B1F4B] dark:text-white leading-snug">{p.name}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                              {[p.brand, p.model, p.specs?.processor, p.specs?.ram, p.specs?.storage]
                                .filter(Boolean)
                                .join(' · ') || p.warranty}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-300">
                        <p className="font-semibold">{p.sku || '—'}</p>
                        <p className="text-[10px] text-slate-400">HSN: {p.hsnCode || '—'} · {p.taxRate}%</p>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-medium">{p.category}</td>
                      <td className="py-3 px-3 text-right">
                        <p className="font-extrabold text-[#0B1F4B] dark:text-white">
                          {p.sellingPrice.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[10px] text-slate-400">Cost: {formatINR(p.purchasePrice, false)}</p>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`text-[13px] font-extrabold ${
                            isLow ? 'text-[#EA580C]' : 'text-[#0B1F4B] dark:text-white'
                          }`}
                        >
                          {p.stockQty}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold ${
                            p.status !== 'active'
                              ? 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                              : isLow
                                ? 'bg-[#FFF3E8] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                                : 'bg-[#E6F8EE] text-[#15803D] dark:bg-emerald-500/20 dark:text-emerald-300'
                          }`}
                        >
                          {p.status !== 'active' ? 'Inactive' : isLow ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end items-center gap-1.5">
                          <button
                            type="button"
                            title="Edit Product"
                            onClick={() => openEditProduct(p)}
                            className="p-1.5 rounded-lg text-[#0B1F4B] dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Duplicate Product"
                            onClick={() => duplicateProduct(p)}
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete Product"
                            onClick={() => deleteProduct(p)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* ============================ SERVICES TAB ============================ */}
      {subTab === 'services' ? (
        <div className="space-y-4">
          <Card variant="white" className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search IT, repair, data recovery, or web services..."
                className="hk-input pl-9 pr-3 py-2 text-xs"
              />
            </div>
            <Button variant="primary" size="sm" onClick={openCreateService} className="min-h-[44px]">
              <Plus className="w-4 h-4" />
              <span>{billingT(lang, 'addService')}</span>
            </Button>
          </Card>

          <Card variant="white" className="overflow-hidden">
            {/* Mobile Service Cards */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
              {filteredServices.map((s) => (
                <div key={s.id} className="p-4 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B1F4D] dark:text-white">{s.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {s.category} · SAC {s.sacCode || '—'} · GST {s.taxRate}%
                      </p>
                    </div>
                    <span className="font-extrabold text-[#0B1F4D] dark:text-white tabular-nums shrink-0">
                      {formatINR(s.price)}
                    </span>
                  </div>
                  {s.description ? <p className="text-[11px] text-slate-500 line-clamp-2">{s.description}</p> : null}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditService(s)}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteService(s)}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-red-600 cursor-pointer"
                      aria-label="Delete service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Service Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">SAC / GST</th>
                    <th className="py-3 px-4 text-right">Standard Price</th>
                    <th className="py-3 px-4">Warranty</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                  {filteredServices.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#0B1F4D] dark:text-white">{s.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md truncate">
                          {s.description}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{s.category}</td>
                      <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                        {s.sacCode || '—'} · {s.taxRate}%
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-[#0B1F4D] dark:text-white">
                        {formatINR(s.price)}
                        {s.customPricing ? (
                          <span className="block text-[10px] font-normal text-slate-400">Custom pricing enabled</span>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{s.warranty || '—'}</td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditService(s)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteService(s)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ============================ STOCK & HISTORY TAB ============================ */}
      {subTab === 'stock' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3 text-xs">
              <Card variant="white" className="px-4 py-3">
                <span className="text-slate-500">Total SKUs: </span>
                <span className="font-extrabold text-[#0B1F4D] dark:text-white">{billing.products.length}</span>
              </Card>
              <Card variant="white" className="px-4 py-3">
                <span className="text-slate-500">Units in Stock: </span>
                <span className="font-extrabold text-[#0B1F4D] dark:text-white tabular-nums">
                  {billing.products.reduce((acc, p) => acc + p.stockQty, 0)}
                </span>
              </Card>
              <Card variant="white" className="px-4 py-3">
                <span className="text-slate-500">Low Stock Items: </span>
                <span className="font-extrabold text-amber-600 tabular-nums">{lowStock.length}</span>
              </Card>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="min-h-[44px]"
                onClick={() => {
                  setStockForm({
                    productId: billing.products[0]?.id || '',
                    movementType: 'stock_in',
                    quantity: '1',
                    direction: '1',
                    referenceCode: '',
                    notes: '',
                  });
                  setStockModal(true);
                }}
              >
                <ArrowDownToLine className="w-4 h-4 text-emerald-600" />
                <span>{billingT(lang, 'stockAdjust')}</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSubTab('purchases');
                  setBillModalSignal((n) => n + 1);
                }}
                className="min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>{billingT(lang, 'createPurchaseBill')}</span>
              </Button>
            </div>
          </div>

          {lowStock.length > 0 ? (
            <Card variant="white" className="p-4 border-amber-300 dark:border-amber-500/40 bg-amber-50/40 dark:bg-amber-950/20">
              <div className="flex items-center gap-2 text-xs font-extrabold text-amber-700 dark:text-amber-400 mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Low Stock Items Requiring Reorder</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                {lowStock.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#0E1E3C] border border-amber-200 dark:border-white/10"
                  >
                    <span className="font-bold text-[#0B1F4D] dark:text-white truncate">{p.name}</span>
                    <span className="font-mono font-extrabold text-red-600 shrink-0 ml-2">
                      {p.stockQty} / {p.minStockQty}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          <Card variant="white" className="overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                Stock Movement Audit Trail
              </h3>
              <p className="text-xs text-slate-500">
                Every invoice sale, edit adjustment, cancellation return, supplier purchase &amp; manual change
              </p>
            </div>
            {billing.stockMovements.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<ArrowUpFromLine className="w-6 h-6" />}
                  title="No stock movements recorded yet"
                  description="Creating invoices, supplier purchases, or stock adjustments will automatically build a complete inventory audit trail."
                />
              </div>
            ) : (
              <>
              <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
                {billing.stockMovements.slice(0, 50).map((m) => (
                  <div key={m.id} className="p-4 space-y-1.5 text-xs tabular-nums">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-[#0B1F4D] dark:text-white truncate">{m.productName}</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {m.createdAt.slice(0, 10)} · {m.movementType.replace(/_/g, ' ').toUpperCase()}
                        </p>
                      </div>
                      <span className={`font-extrabold ${m.quantityDelta >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Stock: {m.previousStock} → <strong>{m.newStock}</strong> {m.referenceCode ? `· ${m.referenceCode}` : ''}
                    </p>
                  </div>
                ))}
              </div>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Movement</th>
                      <th className="py-3 px-4 text-right">Change</th>
                      <th className="py-3 px-4 text-right">Stock (Prev → New)</th>
                      <th className="py-3 px-4">Reference &amp; Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                    {billing.stockMovements.slice(0, 50).map((m) => (
                      <tr key={m.id}>
                        <td className="py-2.5 px-4 font-mono text-slate-500">{m.createdAt.slice(0, 10)}</td>
                        <td className="py-2.5 px-4 font-bold text-[#0B1F4D] dark:text-white">
                          {m.productName}
                          <span className="block text-[10px] font-mono text-slate-400">{m.sku}</span>
                        </td>
                        <td className="py-2.5 px-4 uppercase text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {m.movementType.replace(/_/g, ' ')}
                        </td>
                        <td
                          className={`py-2.5 px-4 text-right font-extrabold ${
                            m.quantityDelta >= 0 ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-slate-600 dark:text-slate-300">
                          {m.previousStock} → <span className="font-bold text-[#0B1F4D] dark:text-white">{m.newStock}</span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                          <span className="font-mono font-semibold">{m.referenceCode}</span> · {m.notes}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </Card>
        </div>
      ) : null}

      {/* ============================ PURCHASES / POs / DEBIT NOTES / SERIALS / SUPPLIERS ============================ */}
      {subTab === 'purchase_orders' ||
      subTab === 'purchases' ||
      subTab === 'debit_notes' ||
      subTab === 'serials' ||
      subTab === 'suppliers' ? (
        <BillingPurchasesSection
          subTab={subTab}
          billing={billing}
          api={api}
          onRefresh={onRefresh}
          onSwitchSubTab={(nextTab) => setSubTab(nextTab)}
          openBillModalSignal={billModalSignal}
        />
      ) : null}

      {/* ============================ MODALS ============================ */}
      {prodModal ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs overflow-y-auto p-4">
          <form
            onSubmit={saveProduct}
            className="max-w-3xl mx-auto bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#0B1F4D] text-white flex items-center justify-between">
              <h3 className="text-sm font-extrabold">{editProdId ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" onClick={() => setProdModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required placeholder="Product Name *" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} className="hk-input px-3 py-2" />
                <select value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} className="hk-input px-3 py-2">
                  {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input placeholder="SKU (auto if blank)" value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} className="hk-input px-3 py-2 font-mono" />
                <input placeholder="Barcode" value={prodForm.barcode} onChange={(e) => setProdForm({ ...prodForm, barcode: e.target.value })} className="hk-input px-3 py-2 font-mono" />
                <input placeholder="Brand (Dell, HP, Crucial...)" value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })} className="hk-input px-3 py-2" />
                <input placeholder="Model" value={prodForm.model} onChange={(e) => setProdForm({ ...prodForm, model: e.target.value })} className="hk-input px-3 py-2" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block font-bold mb-1">Purchase ₹</label>
                  <input type="number" step="any" value={prodForm.purchasePrice} onChange={(e) => setProdForm({ ...prodForm, purchasePrice: e.target.value })} className="hk-input px-2.5 py-2 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Selling ₹ *</label>
                  <input type="number" required step="any" value={prodForm.sellingPrice} onChange={(e) => setProdForm({ ...prodForm, sellingPrice: e.target.value })} className="hk-input px-2.5 py-2 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold mb-1">MRP ₹</label>
                  <input type="number" step="any" value={prodForm.mrp} onChange={(e) => setProdForm({ ...prodForm, mrp: e.target.value })} className="hk-input px-2.5 py-2 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold mb-1">GST %</label>
                  <input type="number" step="any" value={prodForm.taxRate} onChange={(e) => setProdForm({ ...prodForm, taxRate: e.target.value })} className="hk-input px-2.5 py-2 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold mb-1">HSN Code</label>
                  <input value={prodForm.hsnCode} onChange={(e) => setProdForm({ ...prodForm, hsnCode: e.target.value })} className="hk-input px-2.5 py-2 font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold mb-1">Stock Qty</label>
                  <input type="number" value={prodForm.stockQty} onChange={(e) => setProdForm({ ...prodForm, stockQty: e.target.value })} className="hk-input px-2.5 py-2 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Min Stock Alert</label>
                  <input type="number" value={prodForm.minStockQty} onChange={(e) => setProdForm({ ...prodForm, minStockQty: e.target.value })} className="hk-input px-2.5 py-2 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Warranty</label>
                  <input value={prodForm.warranty} onChange={(e) => setProdForm({ ...prodForm, warranty: e.target.value })} className="hk-input px-2.5 py-2" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Supplier</label>
                  <select value={prodForm.supplierId} onChange={(e) => setProdForm({ ...prodForm, supplierId: e.target.value })} className="hk-input px-2.5 py-2">
                    <option value="">None</option>
                    {billing.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10 space-y-2.5">
                <p className="font-extrabold text-[#0B1F4D] dark:text-white">
                  Optional Computer &amp; Laptop Specifications
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <input placeholder="Processor (e.g. Core i5 12th Gen)" value={prodForm.processor} onChange={(e) => setProdForm({ ...prodForm, processor: e.target.value })} className="hk-input px-2.5 py-1.5" />
                  <input placeholder="RAM (e.g. 16GB DDR4)" value={prodForm.ram} onChange={(e) => setProdForm({ ...prodForm, ram: e.target.value })} className="hk-input px-2.5 py-1.5" />
                  <input placeholder="Storage (e.g. 512GB NVMe SSD)" value={prodForm.storage} onChange={(e) => setProdForm({ ...prodForm, storage: e.target.value })} className="hk-input px-2.5 py-1.5" />
                  <input placeholder="Display (e.g. 15.6 FHD)" value={prodForm.display} onChange={(e) => setProdForm({ ...prodForm, display: e.target.value })} className="hk-input px-2.5 py-1.5" />
                  <input placeholder="OS (e.g. Windows 11 Pro)" value={prodForm.os} onChange={(e) => setProdForm({ ...prodForm, os: e.target.value })} className="hk-input px-2.5 py-1.5" />
                  <select value={prodForm.condition} onChange={(e) => setProdForm({ ...prodForm, condition: e.target.value as 'New' | 'Refurbished' | 'Open Box' })} className="hk-input px-2.5 py-1.5">
                    <option value="New">New</option>
                    <option value="Refurbished">Refurbished</option>
                    <option value="Open Box">Open Box</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                <div className="space-y-2">
                  <label className="block font-bold">Product Photo (Upload or Media Library)</label>
                  <div className="flex items-center gap-3">
                    <ProductCategoryThumb
                      category={prodForm.category}
                      imageUrl={prodForm.imageUrl}
                      name={prodForm.name || prodForm.category}
                      sizeClass="w-12 h-12"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1F4D] text-white font-bold cursor-pointer hover:bg-[#14337a]">
                        <Upload className="w-3.5 h-3.5 text-[#FF7A00]" />
                        <span>{uploadingPhoto ? 'Uploading...' : billingT(lang, 'uploadPhoto')}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => handleProductPhotoUpload(e.target.files?.[0])}
                        />
                      </label>
                      {prodForm.imageUrl ? (
                        <button
                          type="button"
                          onClick={() => setProdForm({ ...prodForm, imageUrl: '' })}
                          className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-red-600 font-bold cursor-pointer"
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <select
                    value={prodForm.imageUrl}
                    onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                    className="hk-input px-3 py-2"
                  >
                    <option value="">-- Use Category Icon Fallback (or choose Media Library) --</option>
                    {media.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.originalName || m.filename}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Serial Number (optional)</label>
                  <input value={prodForm.serialNumber} onChange={(e) => setProdForm({ ...prodForm, serialNumber: e.target.value })} className="hk-input px-3 py-2 font-mono" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setProdModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</Button>
            </div>
          </form>
        </div>
      ) : null}

      {srvModal ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={saveService} className="max-w-lg w-full bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between">
              <h3 className="text-sm font-extrabold flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#FF7A00]" />
                <span>{editSrvId ? 'Edit Service' : 'Add Service Item'}</span>
              </h3>
              <button type="button" onClick={() => setSrvModal(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <input required placeholder="Service Name *" value={srvForm.name} onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })} className="hk-input px-3 py-2" />
              <select value={srvForm.category} onChange={(e) => setSrvForm({ ...srvForm, category: e.target.value })} className="hk-input px-3 py-2">
                {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <textarea rows={2} placeholder="Description" value={srvForm.description} onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })} className="hk-input px-3 py-2" />
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-bold mb-1">Price ₹ *</label>
                  <input type="number" required value={srvForm.price} onChange={(e) => setSrvForm({ ...srvForm, price: e.target.value })} className="hk-input px-2.5 py-2 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold mb-1">GST %</label>
                  <input type="number" value={srvForm.taxRate} onChange={(e) => setSrvForm({ ...srvForm, taxRate: e.target.value })} className="hk-input px-2.5 py-2 tabular-nums" />
                </div>
                <div>
                  <label className="block font-bold mb-1">SAC Code</label>
                  <input value={srvForm.sacCode} onChange={(e) => setSrvForm({ ...srvForm, sacCode: e.target.value })} className="hk-input px-2.5 py-2 font-mono" />
                </div>
              </div>
              <input placeholder="Warranty / Support Note" value={srvForm.warranty} onChange={(e) => setSrvForm({ ...srvForm, warranty: e.target.value })} className="hk-input px-3 py-2" />
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={srvForm.customPricing} onChange={(e) => setSrvForm({ ...srvForm, customPricing: e.target.checked })} />
                <span>Allow custom pricing override during billing</span>
              </label>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="xs" onClick={() => setSrvModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary" size="xs" disabled={saving}>{saving ? 'Saving...' : 'Save Service'}</Button>
            </div>
          </form>
        </div>
      ) : null}

      {stockModal ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={saveStockAdjustment} className="max-w-md w-full bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Stock In / Stock Out / Return</h3>
              <button type="button" onClick={() => setStockModal(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Product *</label>
                <select required value={stockForm.productId} onChange={(e) => setStockForm({ ...stockForm, productId: e.target.value })} className="hk-input px-3 py-2">
                  {billing.products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (Current: {p.stockQty})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Movement Type</label>
                  <select value={stockForm.movementType} onChange={(e) => setStockForm({ ...stockForm, movementType: e.target.value as StockMovementType })} className="hk-input px-3 py-2">
                    <option value="stock_in">Stock In (+)</option>
                    <option value="stock_out">Stock Out (-)</option>
                    <option value="customer_return">Customer Return (+)</option>
                    <option value="adjustment">Manual Adjustment (+)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Quantity *</label>
                  <input type="number" min="1" required value={stockForm.quantity} onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })} className="hk-input px-3 py-2 tabular-nums" />
                </div>
              </div>
              <input placeholder="Reference Code (Challan / Return #)" value={stockForm.referenceCode} onChange={(e) => setStockForm({ ...stockForm, referenceCode: e.target.value })} className="hk-input px-3 py-2" />
              <input placeholder="Notes" value={stockForm.notes} onChange={(e) => setStockForm({ ...stockForm, notes: e.target.value })} className="hk-input px-3 py-2" />
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="xs" onClick={() => setStockModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary" size="xs" disabled={saving}>{saving ? 'Updating...' : 'Apply Stock Change'}</Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

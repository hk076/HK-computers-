import { useMemo, useState } from 'react';
import {
  Plus,
  FileText,
  Wrench,
  AlertTriangle,
  Eye,
  ArrowRight,
  ShoppingCart,
  Receipt,
  Calendar,
  BarChart2,
  PieChart,
  Laptop,
  Monitor,
  HardDrive,
  Package,
  CheckCircle2,
  Wallet,
} from 'lucide-react';
import type {
  BillingDatabase,
  BillingInvoice,
  BillingInvoiceType,
  BillingRolePermissions,
  BillingStaffRole,
} from '../../types/billing.ts';
import { INVOICE_TYPE_LABELS, formatINR } from '../../utils/billingCalc.ts';
import { billingT } from '../../utils/billingI18n.ts';
import { useSite } from '../../context/SiteContext.tsx';
import { Button, EmptyState } from '../../components/DesignSystem.tsx';
import { InvoicePreviewModal, normalizeInvoiceDoc } from '../../components/InvoiceTemplates.tsx';

type DateRangeKey = 'today' | 'week' | 'month' | 'year' | 'all';

interface BillingDashboardProps {
  billing: BillingDatabase;
  api: (url: string, options?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  onNavigateTab: (tab: string) => void;
  onQuickCreateInvoice: (type: BillingInvoiceType) => void;
  currentRole?: BillingStaffRole;
  permissions?: BillingRolePermissions;
  displayName?: string;
}

function isWithinRange(dateStr: string, range: DateRangeKey): boolean {
  if (range === 'all') return true;
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const ts = d.getTime();

  if (range === 'today') return ts >= startOfToday;
  if (range === 'week') return ts >= startOfToday - 6 * 86400000;
  if (range === 'month') return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  if (range === 'year') return d.getFullYear() === now.getFullYear();
  return true;
}

function LowStockThumb({ category }: { category: string }) {
  const c = (category || '').toLowerCase();
  if (c.includes('laptop')) return <Laptop className="w-4 h-4 text-[#0B1F4B] dark:text-[#60A5FA]" />;
  if (c.includes('desktop') || c.includes('computer'))
    return <Monitor className="w-4 h-4 text-[#0B1F4B] dark:text-[#60A5FA]" />;
  if (c.includes('storage') || c.includes('ram') || c.includes('ssd'))
    return <HardDrive className="w-4 h-4 text-[#0B1F4B] dark:text-[#60A5FA]" />;
  return <Package className="w-4 h-4 text-[#0B1F4B] dark:text-[#60A5FA]" />;
}

export function BillingDashboardView({
  billing,
  api,
  onRefresh,
  onNavigateTab,
  onQuickCreateInvoice,
  permissions,
  displayName,
}: BillingDashboardProps) {
  const { lang } = useSite();
  const [range, setRange] = useState<DateRangeKey>('month');
  const [previewInvoice, setPreviewInvoice] = useState<BillingInvoice | null>(null);
  const canCreateInvoice = permissions ? permissions.canManageInvoices : true;

  const metrics = useMemo(() => {
    const activeInvoices = billing.invoices.filter(
      (i) =>
        i.paymentStatus !== 'cancelled' &&
        i.invoiceType !== 'proforma_invoice' &&
        i.invoiceType !== 'delivery_challan'
    );
    const filtered = activeInvoices.filter((i) => isWithinRange(i.issueDate, range));

    let totalSales = 0;
    let productSales = 0;
    let serviceSales = 0;
    let gstCollected = 0;
    let pendingDues = 0;

    const categoryTotals: Record<string, number> = {
      Laptops: 0,
      Computers: 0,
      'IT Services': 0,
      Accessories: 0,
      Other: 0,
    };

    for (const inv of filtered) {
      const sign = inv.invoiceType === 'credit_note' ? -1 : 1;
      totalSales += sign * inv.grandTotal;
      gstCollected += sign * inv.taxTotal;
      if (sign > 0) pendingDues += inv.balanceDue;

      for (const item of inv.items) {
        if (item.itemType === 'product') {
          productSales += sign * item.lineTotal;
        } else {
          serviceSales += sign * item.lineTotal;
        }
      }

      if (sign > 0) {
        if (inv.invoiceType === 'laptop_sales') {
          categoryTotals.Laptops += inv.grandTotal;
        } else if (inv.invoiceType === 'computer_sales') {
          categoryTotals.Computers += inv.grandTotal;
        } else if (inv.invoiceType === 'repair_invoice' || inv.invoiceType === 'service_invoice') {
          categoryTotals['IT Services'] += inv.grandTotal;
        } else if (inv.invoiceType === 'gst_invoice' || inv.invoiceType === 'cash_memo') {
          categoryTotals.Accessories += inv.grandTotal;
        } else {
          categoryTotals.Other += inv.grandTotal;
        }
      }
    }

    const filteredExpenses = billing.expenses
      .filter((e) => isWithinRange(e.expenseDate, range))
      .reduce((acc, e) => acc + e.amount, 0);

    const filteredPayments = billing.payments
      .filter((p) => isWithinRange(p.paidAt, range))
      .reduce((acc, p) => acc + p.amount, 0);

    const lowStockProducts = billing.products
      .filter((p) => p.status === 'active' && p.stockQty <= p.minStockQty)
      .sort((a, b) => a.stockQty - b.stockQty);

    // Build 14-day sales series (Product vs Service) strictly from real invoices
    const today = new Date();
    const days = Array.from({ length: 14 }, (_, idx) => {
      const dt = new Date(today);
      dt.setHours(0, 0, 0, 0);
      dt.setDate(dt.getDate() - (13 - idx));
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
        dt.getDate()
      ).padStart(2, '0')}`;
      return {
        key,
        label: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        product: 0,
        service: 0,
      };
    });
    const dayMap = new Map(days.map((d) => [d.key, d]));

    for (const inv of activeInvoices) {
      const slot = dayMap.get(inv.issueDate.slice(0, 10));
      if (!slot) continue;
      for (const item of inv.items) {
        if (item.itemType === 'product') slot.product += item.lineTotal;
        else slot.service += item.lineTotal;
      }
    }

    const has14DaySales = days.some((d) => d.product > 0 || d.service > 0);

    const categoryBreakdown = Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .filter((c) => c.value > 0)
      .sort((a, b) => b.value - a.value);

    const paidCount = filtered.filter((i) => i.paymentStatus === 'paid').length;

    return {
      totalSales,
      productSales,
      serviceSales,
      gstCollected,
      pendingDues,
      filteredExpenses,
      filteredPayments,
      netProfit: totalSales - filteredExpenses,
      invoiceCount: filtered.length,
      paidCount,
      lowStockProducts,
      days,
      has14DaySales,
      categoryBreakdown,
    };
  }, [billing, range]);

  // Exact Image 1 Donut Palette: Blue, Orange, Green, Purple, Slate Gray
  const DONUT_COLORS = ['#2563EB', '#FF7A00', '#16A34A', '#9333EA', '#94A3B8'];

  const renderSalesAreaChart = () => {
    if (!metrics.has14DaySales) {
      return (
        <EmptyState
          icon={<BarChart2 className="w-5 h-5" />}
          title={billingT(lang, 'chartSalesEmptyTitle')}
          description={billingT(lang, 'chartSalesEmptyDesc')}
          action={
            <Button variant="primary" size="sm" onClick={() => onQuickCreateInvoice('gst_invoice')}>
              <Plus className="w-4 h-4" />
              <span>{billingT(lang, 'newGstInvoice')}</span>
            </Button>
          }
        />
      );
    }

    const series = metrics.days;
    const maxVal = Math.max(1000, ...series.map((d) => Math.max(d.product, d.service)));
    const w = 540;
    const h = 195;
    const padL = 42;
    const padR = 16;
    const padT = 16;
    const padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const toPts = (getter: (d: (typeof series)[number]) => number) =>
      series.map((d, i) => ({
        x: padL + (i / Math.max(1, series.length - 1)) * plotW,
        y: padT + plotH - (getter(d) / maxVal) * plotH,
        val: getter(d),
        label: d.label,
      }));

    const prodPts = toPts((d) => d.product);
    const srvPts = toPts((d) => d.service);

    const buildSmoothPath = (pts: { x: number; y: number }[]) => {
      if (pts.length === 0) return '';
      if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    };

    const prodLine = buildSmoothPath(prodPts);
    const srvLine = buildSmoothPath(srvPts);
    const prodArea = `${prodLine} L ${prodPts[prodPts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(
      1
    )} L ${prodPts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
    const srvArea = `${srvLine} L ${srvPts[srvPts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(
      1
    )} L ${srvPts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const formatCompactY = (val: number) => {
      if (val >= 100000) return `${(val / 100000).toFixed(1)}L`;
      if (val >= 1000) return `${Math.round(val / 1000)}K`;
      return String(Math.round(val));
    };

    return (
      <div className="w-full">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52 overflow-visible">
          <defs>
            <linearGradient id="hkSalesBlueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="hkSalesOrangeArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF7A00" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FF7A00" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
            const y = padT + plotH * frac;
            const yVal = maxVal * (1 - frac);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={w - padR}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-white/10"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-semibold"
                >
                  {formatCompactY(yVal)}
                </text>
              </g>
            );
          })}

          <path d={prodArea} fill="url(#hkSalesBlueArea)" />
          <path d={srvArea} fill="url(#hkSalesOrangeArea)" />

          <path
            d={prodLine}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={srvLine}
            fill="none"
            stroke="#FF7A00"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {prodPts.map((pt, i) => (
            <circle
              key={`p-${i}`}
              cx={pt.x}
              cy={pt.y}
              r="3"
              fill="#FFFFFF"
              stroke="#2563EB"
              strokeWidth="2"
            >
              <title>{`${pt.label}: Product Sales ${formatINR(pt.val)}`}</title>
            </circle>
          ))}
          {srvPts.map((pt, i) => (
            <circle
              key={`s-${i}`}
              cx={pt.x}
              cy={pt.y}
              r="2.8"
              fill="#FFFFFF"
              stroke="#FF7A00"
              strokeWidth="2"
            >
              <title>{`${pt.label}: Service Sales ${formatINR(pt.val)}`}</title>
            </circle>
          ))}

          {[0, 3, 6, 9, 11, 13].map((idx) => {
            const pt = prodPts[idx];
            if (!pt) return null;
            return (
              <text
                key={`lbl-${idx}`}
                x={pt.x}
                y={h - 6}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-medium"
              >
                {pt.label}
              </text>
            );
          })}
        </svg>
      </div>
    );
  };

  const renderCategoryDonut = () => {
    const total = metrics.categoryBreakdown.reduce((acc, c) => acc + c.value, 0);
    if (metrics.categoryBreakdown.length === 0 || total <= 0) {
      return (
        <EmptyState
          icon={<PieChart className="w-5 h-5" />}
          title={billingT(lang, 'chartCatEmptyTitle')}
          description={billingT(lang, 'chartCatEmptyDesc')}
        />
      );
    }

    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-5 pt-1">
        <div className="relative w-40 h-40 shrink-0">
          <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90">
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke="currentColor"
              className="text-slate-100 dark:text-white/10"
              strokeWidth="20"
            />
            {metrics.categoryBreakdown.map((seg, idx) => {
              const pct = seg.value / total;
              const dash = Math.max(0, pct * circumference - 2);
              const segOffset = offset;
              offset += pct * circumference;
              return (
                <circle
                  key={seg.name}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={DONUT_COLORS[idx % DONUT_COLORS.length]}
                  strokeWidth="20"
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={-segOffset}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
            <span className="font-heading text-sm font-extrabold text-[#0B1F4B] dark:text-white tabular-nums leading-tight">
              {formatINR(total, false)}
            </span>
            <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
              Total Sales
            </span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2.5 text-xs">
          {metrics.categoryBreakdown.map((seg, idx) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <div key={seg.name} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                    className="w-3 h-3 rounded-full shrink-0"
                  />
                  <span className="text-slate-700 dark:text-slate-200 font-semibold truncate">
                    {seg.name}
                  </span>
                </div>
                <span className="font-heading font-extrabold text-[#0B1F4B] dark:text-white tabular-nums shrink-0">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* =====================================================================
          1. DASHBOARD HEADER: Title + Welcome back + Month Selector + Quick New Invoice
         ===================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-[28px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-tight">
            {lang === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
          </h1>
          <p className="text-sm font-medium text-[#5B6B82] dark:text-slate-400 mt-0.5">
            {lang === 'hi'
              ? `वापसी पर स्वागत है, ${displayName || 'हरिओम कुशवाह'}`
              : `Welcome back, ${displayName || 'Hariom Kushwah'}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date Range Pill Dropdown matching Image 1 */}
          <label className="relative inline-flex items-center bg-white dark:bg-[#0E1E3C] border border-[#DCE4F0] dark:border-white/14 rounded-xl px-3.5 py-2 shadow-xs">
            <Calendar className="w-4 h-4 text-[#0B1F4B] dark:text-[#FF8A00] mr-2 shrink-0" />
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as DateRangeKey)}
              aria-label="Filter dashboard date range"
              className="bg-transparent text-xs font-bold text-[#0B1F4B] dark:text-white focus:outline-none pr-1 cursor-pointer"
            >
              <option value="today">{billingT(lang, 'rangeToday')}</option>
              <option value="week">{billingT(lang, 'rangeWeek')}</option>
              <option value="month">{billingT(lang, 'rangeMonth')}</option>
              <option value="year">{billingT(lang, 'rangeYear')}</option>
              <option value="all">{billingT(lang, 'rangeAll')}</option>
            </select>
          </label>

          {canCreateInvoice ? (
            <>
              <button
                type="button"
                onClick={() => onQuickCreateInvoice('repair_invoice')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0B1F4B] hover:bg-[#132E6B] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5 text-[#FF8A00]" />
                <span>{lang === 'hi' ? 'नया रिपेयर बिल' : 'New Repair Invoice'}</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickCreateInvoice('gst_invoice')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-xs font-bold shadow-[0_8px_18px_-6px_rgba(255,106,19,0.55)] transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{billingT(lang, 'newGstInvoice')}</span>
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* =====================================================================
          2. FOUR KPI CARDS (Exact Image 1 Style: Blue, Orange, Purple, Green)
         ===================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Sales */}
        <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_24px_-10px_rgba(11,31,75,0.12)] p-4 sm:p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-[0_8px_16px_-4px_rgba(37,99,235,0.45)]">
            <Wallet className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#5B6B82] dark:text-slate-400">
              {lang === 'hi' ? 'कुल बिक्री' : 'Total Sales'}
            </p>
            <p className="font-heading text-xl sm:text-[22px] font-extrabold text-[#0B1F4B] dark:text-white tabular-nums leading-tight mt-0.5 truncate">
              {formatINR(metrics.totalSales, false)}
            </p>
            <p className="text-[11.5px] font-bold text-[#16A34A] dark:text-[#4ADE80] mt-0.5 tabular-nums">
              GST {formatINR(metrics.gstCollected, false)} · Collected {formatINR(metrics.filteredPayments, false)}
            </p>
          </div>
        </div>

        {/* Card 2: Product Sales */}
        <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_24px_-10px_rgba(11,31,75,0.12)] p-4 sm:p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF8A00] to-[#FF6A13] text-white flex items-center justify-center shrink-0 shadow-[0_8px_16px_-4px_rgba(255,106,19,0.45)]">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#5B6B82] dark:text-slate-400">
              {lang === 'hi' ? 'उत्पाद बिक्री' : 'Product Sales'}
            </p>
            <p className="font-heading text-xl sm:text-[22px] font-extrabold text-[#0B1F4B] dark:text-white tabular-nums leading-tight mt-0.5 truncate">
              {formatINR(metrics.productSales, false)}
            </p>
            <p className="text-[11.5px] font-bold text-[#16A34A] dark:text-[#4ADE80] mt-0.5 tabular-nums">
              {billing.products.length} Active SKUs
            </p>
          </div>
        </div>

        {/* Card 3: Service Sales */}
        <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_24px_-10px_rgba(11,31,75,0.12)] p-4 sm:p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#A855F7] to-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-[0_8px_16px_-4px_rgba(124,58,237,0.45)]">
            <Wrench className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#5B6B82] dark:text-slate-400">
              {lang === 'hi' ? 'सेवा बिक्री' : 'Service Sales'}
            </p>
            <p className="font-heading text-xl sm:text-[22px] font-extrabold text-[#0B1F4B] dark:text-white tabular-nums leading-tight mt-0.5 truncate">
              {formatINR(metrics.serviceSales, false)}
            </p>
            <p className="text-[11.5px] font-bold text-[#16A34A] dark:text-[#4ADE80] mt-0.5 tabular-nums">
              {billing.services.length} Service Plans
            </p>
          </div>
        </div>

        {/* Card 4: Total Invoices */}
        <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_24px_-10px_rgba(11,31,75,0.12)] p-4 sm:p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white flex items-center justify-center shrink-0 shadow-[0_8px_16px_-4px_rgba(22,163,74,0.45)]">
            <Receipt className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#5B6B82] dark:text-slate-400">
              {lang === 'hi' ? 'कुल इनवॉइस' : 'Total Invoices'}
            </p>
            <p className="font-heading text-xl sm:text-[22px] font-extrabold text-[#0B1F4B] dark:text-white tabular-nums leading-tight mt-0.5">
              {metrics.invoiceCount}
            </p>
            <p className="text-[11.5px] font-bold text-[#16A34A] dark:text-[#4ADE80] mt-0.5 tabular-nums">
              {metrics.paidCount} Paid · Due {formatINR(metrics.pendingDues, false)}
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. CHARTS ROW: SALES OVERVIEW LINE CHART + SALES BY CATEGORY DONUT
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_24px_-10px_rgba(11,31,75,0.12)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white">
              {lang === 'hi' ? 'बिक्री अवलोकन' : 'Sales Overview'}
            </h2>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                <span>{lang === 'hi' ? 'उत्पाद बिक्री' : 'Product Sales'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF7A00]" />
                <span>{lang === 'hi' ? 'सेवा बिक्री' : 'Service Sales'}</span>
              </span>
            </div>
          </div>
          {renderSalesAreaChart()}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_24px_-10px_rgba(11,31,75,0.12)] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white">
              {lang === 'hi' ? 'श्रेणी अनुसार बिक्री' : 'Sales by Category'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('billing-reports')}
              className="text-xs font-bold text-[#FF6A13] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{lang === 'hi' ? 'रिपोर्ट्स' : 'Reports'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {renderCategoryDonut()}
        </div>
      </div>

      {/* =====================================================================
          4. BOTTOM ROW: RECENT INVOICES TABLE (Left) + LOW STOCK ALERTS (Right)
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Recent Invoices Card */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_24px_-10px_rgba(11,31,75,0.12)] overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#EBF0F7] dark:border-white/10 flex items-center justify-between gap-3">
            <h3 className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white">
              {lang === 'hi' ? 'हाल के इनवॉइस' : 'Recent Invoices'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('billing-invoices')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6A13] hover:text-[#0B1F4B] dark:hover:text-white transition-colors cursor-pointer"
            >
              <span>{lang === 'hi' ? 'सभी देखें' : 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {billing.invoices.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<FileText className="w-6 h-6" />}
                title={billingT(lang, 'chartSalesEmptyTitle')}
                description={billingT(lang, 'chartSalesEmptyDesc')}
                action={
                  <Button variant="primary" size="sm" onClick={() => onQuickCreateInvoice('gst_invoice')}>
                    <Plus className="w-4 h-4" />
                    <span>{billingT(lang, 'newGstInvoice')}</span>
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-[#F4F7FC] dark:bg-[#071124] border-b border-[#EBF0F7] dark:border-white/10 text-[#5B6B82] dark:text-slate-400 font-bold">
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-3">Customer</th>
                    <th className="py-3 px-3 text-right">Amount</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F4FA] dark:divide-white/8 tabular-nums">
                  {billing.invoices.slice(0, 6).map((inv) => {
                    const isPaid = inv.paymentStatus === 'paid';
                    const isPartial = inv.paymentStatus === 'partial';
                    const isCancelled = inv.paymentStatus === 'cancelled';
                    return (
                      <tr
                        key={inv.id}
                        className="hover:bg-[#F8FAFD] dark:hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="py-3 px-4 font-mono font-bold text-[#0B1F4B] dark:text-white whitespace-nowrap">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-[#0B1F4B] dark:text-white truncate max-w-[180px]">
                            {inv.customerSnapshot.name}
                          </p>
                          <p className="text-[10.5px] text-slate-400">
                            {INVOICE_TYPE_LABELS[inv.invoiceType]?.[lang] || inv.invoiceType}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-[#0B1F4B] dark:text-white whitespace-nowrap">
                          {formatINR(inv.grandTotal, false)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold capitalize ${
                              isPaid
                                ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-emerald-500/20 dark:text-emerald-300'
                                : isPartial
                                  ? 'bg-[#DBEAFE] text-[#1D4ED8] dark:bg-blue-500/20 dark:text-blue-300'
                                  : isCancelled
                                    ? 'bg-slate-100 text-slate-500 line-through'
                                    : 'bg-[#FFEDD5] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                            }`}
                          >
                            {isPaid
                              ? 'Paid'
                              : isPartial
                                ? 'Partial'
                                : isCancelled
                                  ? 'Cancelled'
                                  : 'Pending'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setPreviewInvoice(inv)}
                            title={billingT(lang, 'viewPrint')}
                            className="inline-flex items-center justify-center p-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/15 text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] hover:text-[#FF6A13] transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts Card (Exact Image 1 Right Panel) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_24px_-10px_rgba(11,31,75,0.12)] overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#EBF0F7] dark:border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#FF6A13] shrink-0" />
              <h3 className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'कम स्टॉक अलर्ट' : 'Low Stock Alerts'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('billing-catalog')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6A13] hover:text-[#0B1F4B] dark:hover:text-white transition-colors cursor-pointer"
            >
              <span>{lang === 'hi' ? 'सभी देखें' : 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {metrics.lowStockProducts.length === 0 ? (
            <div className="p-8 flex-1 flex flex-col items-center justify-center text-center">
              <span className="w-11 h-11 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mb-2.5">
                <CheckCircle2 className="w-6 h-6" />
              </span>
              <p className="text-sm font-bold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'सभी उत्पादों का स्टॉक पर्याप्त है' : 'All product stock levels are healthy'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {billing.products.length} products tracked in inventory
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#F0F4FA] dark:divide-white/8 px-5 py-2 flex-1">
              {metrics.lowStockProducts.slice(0, 6).map((prod) => (
                <li
                  key={prod.id}
                  onClick={() => onNavigateTab('billing-catalog')}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-[#F8FAFD] dark:hover:bg-white/[0.03] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F4F7FC] dark:bg-white/10 border border-[#E6ECF5] dark:border-white/12 flex items-center justify-center shrink-0">
                      <LowStockThumb category={prod.category} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-bold text-[#0B1F4B] dark:text-white truncate">
                        {prod.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        SKU: {prod.sku} · Min: {prod.minStockQty}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#FEE2E2] text-[#DC2626] dark:bg-red-500/20 dark:text-red-300 text-[11px] font-extrabold shrink-0 tabular-nums">
                    Stock: {prod.stockQty}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewInvoice ? (
        <InvoicePreviewModal
          doc={normalizeInvoiceDoc(previewInvoice)}
          business={billing.settings}
          customFieldsDef={billing.customFields}
          payments={billing.payments.filter((p) => p.invoiceId === previewInvoice.id)}
          initialTemplate={previewInvoice.templateId}
          initialPaperSize={previewInvoice.paperSize}
          onClose={() => setPreviewInvoice(null)}
          onRotateToken={async () => {
            const res = await api(`/api/admin/billing/invoices/${previewInvoice.id}/rotate-token`, {
              method: 'POST',
            });
            if (!res.ok) return null;
            const json = await res.json();
            await onRefresh();
            return json.shareToken || null;
          }}
        />
      ) : null}
    </div>
  );
}

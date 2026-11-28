import React, { useMemo, useState } from 'react';
import {
  Download,
  Printer,
  Save,
  Upload,
  Plus,
  Trash2,
  Check,
  QrCode,
  FileSpreadsheet,
  SlidersHorizontal,
  ShieldCheck,
  Building2,
  Eye,
  BarChart3,
  ReceiptText,
  Package,
  Wrench,
  TrendingUp,
  ClipboardList,
  Users,
  Wallet,
  IndianRupee,
  UserPlus,
  UserCheck,
  UserX,
  History,
  KeyRound,
  Search,
} from 'lucide-react';
import type {
  BillingBusinessSettings,
  BillingCustomField,
  BillingDatabase,
  BillingRolePermissions,
  BillingStaffRole,
  BillingStaffUser,
  CustomFieldType,
  InvoicePaperSize,
  InvoiceTemplateId,
} from '../../types/billing.ts';
import {
  BILLING_ROLE_META,
  createSamplePreviewInvoice,
  createSampleRepairPreviewInvoice,
  exportRowsToCsv,
  formatINR,
  getRolePermissions,
} from '../../utils/billingCalc.ts';
import { billingT } from '../../utils/billingI18n.ts';
import { useSite } from '../../context/SiteContext.tsx';
import { Button, Card, useToast } from '../../components/DesignSystem.tsx';
import {
  InvoiceDocumentSheet,
  InvoicePreviewModal,
  normalizeInvoiceDoc,
} from '../../components/InvoiceTemplates.tsx';

type ReportType =
  | 'daily_sales'
  | 'monthly_sales'
  | 'yearly_sales'
  | 'product_sales'
  | 'service_sales'
  | 'gst_report'
  | 'non_gst_report'
  | 'payments'
  | 'outstanding'
  | 'inventory'
  | 'expenses'
  | 'customers'
  | 'suppliers'
  | 'profit_loss';

const REPORT_OPTIONS: { id: ReportType; label: string }[] = [
  { id: 'daily_sales', label: 'Daily Sales' },
  { id: 'monthly_sales', label: 'Monthly Sales' },
  { id: 'yearly_sales', label: 'Yearly Sales' },
  { id: 'product_sales', label: 'Product Sales' },
  { id: 'service_sales', label: 'Service Sales' },
  { id: 'gst_report', label: 'GST Tax Summary' },
  { id: 'non_gst_report', label: 'Non-GST Sales' },
  { id: 'payments', label: 'Payments Collected' },
  { id: 'outstanding', label: 'Outstanding Dues' },
  { id: 'inventory', label: 'Inventory Valuation' },
  { id: 'expenses', label: 'Expenses Report' },
  { id: 'customers', label: 'Customer Ledger' },
  { id: 'suppliers', label: 'Supplier Purchases' },
  { id: 'profit_loss', label: 'Profit & Loss Analytics' },
];

interface BillingReportsSettingsProps {
  mode: 'reports' | 'settings';
  billing: BillingDatabase;
  api: (url: string, options?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  currentRole?: BillingStaffRole;
  permissions?: BillingRolePermissions;
}

export function BillingReportsSettingsView({
  mode,
  billing,
  api,
  onRefresh,
  currentRole = 'super_admin',
  permissions,
}: BillingReportsSettingsProps) {
  const { lang } = useSite();
  const { pushToast } = useToast();
  const canManageStaff = permissions ? permissions.canManageStaff : currentRole === 'super_admin';
  const canViewAudit =
    currentRole === 'super_admin' || currentRole === 'admin' || currentRole === 'accountant';
  const canManageSettings = permissions ? permissions.canManageSettings : true;

  // Reports state
  const [reportType, setReportType] = useState<ReportType>('monthly_sales');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Settings state
  const [setTab, setSetTab] = useState<
    'branding' | 'gst' | 'upi' | 'templates' | 'fields' | 'staff' | 'audit' | 'backup'
  >(canManageSettings ? 'branding' : canViewAudit ? 'audit' : 'templates');
  const [form, setForm] = useState<BillingBusinessSettings>(billing.settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState<string | null>(null);
  const [samplePreviewState, setSamplePreviewState] = useState<{
    templateId: InvoiceTemplateId;
    paperSize: InvoicePaperSize;
  } | null>(null);

  const sampleDoc = useMemo(() => normalizeInvoiceDoc(createSamplePreviewInvoice(form)), [form]);
  const sampleRepairDoc = useMemo(
    () => normalizeInvoiceDoc(createSampleRepairPreviewInvoice(form)),
    [form]
  );

  // Staff RBAC form state
  const [staffForm, setStaffForm] = useState({
    username: '',
    displayName: '',
    email: '',
    phone: '',
    role: 'billing_operator' as BillingStaffRole,
    password: '',
  });
  const [staffSaving, setStaffSaving] = useState(false);
  const [resetPwTarget, setResetPwTarget] = useState<{ id: string; username: string; password: string } | null>(null);
  const [auditSearch, setAuditSearch] = useState('');

  // New custom field form
  const [cfLabel, setCfLabel] = useState('');
  const [cfType, setCfType] = useState<CustomFieldType>('text');
  const [cfOptions, setCfOptions] = useState('');
  const [cfRequired, setCfRequired] = useState(false);

  React.useEffect(() => {
    setForm(billing.settings);
  }, [billing.settings]);

  const inDateRange = (isoDate: string): boolean => {
    if (!isoDate) return true;
    const d = isoDate.slice(0, 10);
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  };

  // Compute dynamic report table (headers, rows, summary cards)
  const reportData = useMemo(() => {
    const activeInvs = billing.invoices.filter(
      (i) =>
        i.paymentStatus !== 'cancelled' &&
        i.invoiceType !== 'proforma_invoice' &&
        i.invoiceType !== 'delivery_challan' &&
        inDateRange(i.issueDate)
    );
    const filteredPayments = billing.payments.filter((p) => inDateRange(p.paidAt));
    const filteredExpenses = billing.expenses.filter((e) => inDateRange(e.expenseDate));
    const filteredPurchases = billing.purchases.filter((po) => inDateRange(po.purchaseDate));

    if (reportType === 'daily_sales' || reportType === 'monthly_sales' || reportType === 'yearly_sales') {
      const sliceLen = reportType === 'daily_sales' ? 10 : reportType === 'monthly_sales' ? 7 : 4;
      const buckets = new Map<string, { count: number; taxable: number; tax: number; total: number; paid: number }>();
      for (const inv of activeInvs) {
        const sign = inv.invoiceType === 'credit_note' ? -1 : 1;
        const key = inv.issueDate.slice(0, sliceLen);
        const cur = buckets.get(key) || { count: 0, taxable: 0, tax: 0, total: 0, paid: 0 };
        cur.count += 1;
        cur.taxable += sign * inv.taxableValue;
        cur.tax += sign * inv.taxTotal;
        cur.total += sign * inv.grandTotal;
        cur.paid += sign > 0 ? inv.paidAmount : 0;
        buckets.set(key, cur);
      }
      const rows = Array.from(buckets.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([period, v]) => [
          period,
          v.count,
          v.taxable.toFixed(2),
          v.tax.toFixed(2),
          v.total.toFixed(2),
          v.paid.toFixed(2),
        ]);
      return {
        headers: ['Period', 'Invoices', 'Taxable (₹)', 'GST (₹)', 'Grand Total (₹)', 'Collected (₹)'],
        rows,
        summary: [
          { label: 'Total Invoices', value: String(activeInvs.length) },
          {
            label: 'Net Sales',
            value: formatINR(
              activeInvs.reduce((a, b) => a + (b.invoiceType === 'credit_note' ? -b.grandTotal : b.grandTotal), 0)
            ),
          },
          {
            label: 'Net GST',
            value: formatINR(
              activeInvs.reduce((a, b) => a + (b.invoiceType === 'credit_note' ? -b.taxTotal : b.taxTotal), 0)
            ),
          },
        ],
      };
    }

    if (reportType === 'product_sales' || reportType === 'service_sales') {
      const targetType = reportType === 'product_sales' ? 'product' : 'service';
      const map = new Map<string, { name: string; hsn: string; qty: number; taxable: number; tax: number; total: number }>();
      for (const inv of activeInvs) {
        for (const it of inv.items) {
          const isMatch = targetType === 'product' ? it.itemType === 'product' : it.itemType !== 'product';
          if (!isMatch) continue;
          const k = it.name.toLowerCase();
          const cur = map.get(k) || { name: it.name, hsn: it.hsnSac || '—', qty: 0, taxable: 0, tax: 0, total: 0 };
          cur.qty += it.quantity;
          cur.taxable += it.taxableValue;
          cur.tax += it.cgstAmount + it.sgstAmount + it.igstAmount;
          cur.total += it.lineTotal;
          map.set(k, cur);
        }
      }
      const rows = Array.from(map.values())
        .sort((a, b) => b.total - a.total)
        .map((r) => [r.name, r.hsn, r.qty, r.taxable.toFixed(2), r.tax.toFixed(2), r.total.toFixed(2)]);
      return {
        headers: ['Item Name', 'HSN/SAC', 'Qty Sold', 'Taxable (₹)', 'Tax (₹)', 'Total (₹)'],
        rows,
        summary: [
          { label: 'Unique Items', value: String(rows.length) },
          {
            label: 'Total Revenue',
            value: formatINR(Array.from(map.values()).reduce((a, b) => a + b.total, 0)),
          },
        ],
      };
    }

    if (reportType === 'gst_report' || reportType === 'non_gst_report') {
      const list = activeInvs.filter((i) =>
        reportType === 'gst_report' ? i.taxMode !== 'non_gst' : i.taxMode === 'non_gst'
      );
      return {
        headers: ['Invoice #', 'Date', 'Customer', 'GSTIN', 'Taxable (₹)', 'CGST (₹)', 'SGST (₹)', 'IGST (₹)', 'Total (₹)'],
        rows: list.map((i) => [
          i.invoiceNumber,
          i.issueDate,
          i.customerSnapshot.name,
          i.customerSnapshot.gstin || 'Unregistered',
          i.taxableValue.toFixed(2),
          i.cgstTotal.toFixed(2),
          i.sgstTotal.toFixed(2),
          i.igstTotal.toFixed(2),
          i.grandTotal.toFixed(2),
        ]),
        summary: [
          { label: 'Bills Count', value: String(list.length) },
          { label: 'CGST + SGST', value: formatINR(list.reduce((a, b) => a + b.cgstTotal + b.sgstTotal, 0)) },
          { label: 'IGST', value: formatINR(list.reduce((a, b) => a + b.igstTotal, 0)) },
        ],
      };
    }

    if (reportType === 'payments') {
      return {
        headers: ['Receipt #', 'Date', 'Invoice #', 'Customer', 'Mode', 'Ref #', 'Amount (₹)'],
        rows: filteredPayments.map((p) => [
          p.receiptNumber,
          p.paidAt,
          p.invoiceNumber,
          p.customerName,
          p.method.toUpperCase(),
          p.referenceNo || '—',
          p.amount.toFixed(2),
        ]),
        summary: [
          { label: 'Total Receipts', value: String(filteredPayments.length) },
          { label: 'Collected Total', value: formatINR(filteredPayments.reduce((a, b) => a + b.amount, 0)) },
        ],
      };
    }

    if (reportType === 'outstanding') {
      const dues = activeInvs.filter((i) => i.balanceDue > 0.01);
      return {
        headers: ['Invoice #', 'Issue Date', 'Due Date', 'Customer', 'Phone', 'Total (₹)', 'Paid (₹)', 'Due (₹)'],
        rows: dues.map((i) => [
          i.invoiceNumber,
          i.issueDate,
          i.dueDate,
          i.customerSnapshot.name,
          i.customerSnapshot.phone || '—',
          i.grandTotal.toFixed(2),
          i.paidAmount.toFixed(2),
          i.balanceDue.toFixed(2),
        ]),
        summary: [
          { label: 'Pending Invoices', value: String(dues.length) },
          { label: 'Total Receivable', value: formatINR(dues.reduce((a, b) => a + b.balanceDue, 0)) },
        ],
      };
    }

    if (reportType === 'inventory') {
      const totalStockCost = billing.products.reduce((a, p) => a + p.purchasePrice * p.stockQty, 0);
      const totalStockSale = billing.products.reduce((a, p) => a + p.sellingPrice * p.stockQty, 0);
      return {
        headers: ['SKU', 'Product', 'Category', 'Stock', 'Min Stock', 'Purchase (₹)', 'Selling (₹)', 'Stock Value (₹)'],
        rows: billing.products.map((p) => [
          p.sku,
          p.name,
          p.category,
          p.stockQty,
          p.minStockQty,
          p.purchasePrice.toFixed(2),
          p.sellingPrice.toFixed(2),
          (p.purchasePrice * p.stockQty).toFixed(2),
        ]),
        summary: [
          { label: 'Cost Valuation', value: formatINR(totalStockCost) },
          { label: 'Retail Valuation', value: formatINR(totalStockSale) },
          { label: 'Low Stock SKUs', value: String(billing.products.filter((p) => p.stockQty <= p.minStockQty).length) },
        ],
      };
    }

    if (reportType === 'expenses') {
      return {
        headers: ['Date', 'Title', 'Category', 'Vendor', 'Mode', 'Amount (₹)'],
        rows: filteredExpenses.map((e) => [
          e.expenseDate,
          e.title,
          e.category,
          e.vendor || '—',
          e.paymentMethod.toUpperCase(),
          e.amount.toFixed(2),
        ]),
        summary: [
          { label: 'Expense Entries', value: String(filteredExpenses.length) },
          { label: 'Total Expenses', value: formatINR(filteredExpenses.reduce((a, b) => a + b.amount, 0)) },
        ],
      };
    }

    if (reportType === 'customers') {
      const rows = billing.customers.map((c) => {
        const invs = activeInvs.filter((i) => i.customerId === c.id);
        const billed = invs.reduce((a, b) => a + b.grandTotal, 0);
        const paid = invs.reduce((a, b) => a + b.paidAmount, 0);
        const due = invs.reduce((a, b) => a + b.balanceDue, 0);
        return [c.name, c.phone || '—', c.businessName || '—', invs.length, billed.toFixed(2), paid.toFixed(2), due.toFixed(2)];
      });
      return {
        headers: ['Customer', 'Phone', 'Business', 'Bills', 'Billed (₹)', 'Paid (₹)', 'Due (₹)'],
        rows,
        summary: [{ label: 'Total Customers', value: String(billing.customers.length) }],
      };
    }

    if (reportType === 'suppliers') {
      return {
        headers: ['PO #', 'Date', 'Supplier', 'Bill #', 'Subtotal (₹)', 'Tax (₹)', 'Grand Total (₹)', 'Status'],
        rows: filteredPurchases.map((po) => [
          po.purchaseNumber,
          po.purchaseDate,
          po.supplierName,
          po.billNumber || '—',
          po.subtotal.toFixed(2),
          po.taxTotal.toFixed(2),
          po.grandTotal.toFixed(2),
          po.paymentStatus.toUpperCase(),
        ]),
        summary: [
          { label: 'Purchase Orders', value: String(filteredPurchases.length) },
          { label: 'Purchase Spend', value: formatINR(filteredPurchases.reduce((a, b) => a + b.grandTotal, 0)) },
        ],
      };
    }

    // Profit & Loss Analytics
    const revenue = activeInvs.reduce((a, b) => a + b.taxableValue, 0);
    const gstOut = activeInvs.reduce((a, b) => a + b.taxTotal, 0);
    const purchasesCost = filteredPurchases.reduce((a, b) => a + b.subtotal, 0);
    const operatingExp = filteredExpenses.reduce((a, b) => a + b.amount, 0);
    const netProfit = revenue - purchasesCost - operatingExp;
    return {
      headers: ['Financial Metric', 'Amount (₹)'],
      rows: [
        ['Gross Taxable Revenue (Excl. GST)', revenue.toFixed(2)],
        ['Output GST Collected', gstOut.toFixed(2)],
        ['Supplier Purchase Cost (COGS)', purchasesCost.toFixed(2)],
        ['Operating Expenses', operatingExp.toFixed(2)],
        ['Estimated Net Profit (Revenue - COGS - Expenses)', netProfit.toFixed(2)],
      ],
      summary: [
        { label: 'Taxable Revenue', value: formatINR(revenue) },
        { label: 'Expenses + Purchases', value: formatINR(purchasesCost + operatingExp) },
        { label: 'Net Profit', value: formatINR(netProfit) },
      ],
    };
  }, [billing, reportType, fromDate, toDate]);

  // =========================================================================
  // REPORTS MODE
  // =========================================================================
  if (mode === 'reports') {
    const activeReportLabel = REPORT_OPTIONS.find((r) => r.id === reportType)?.label || 'Report';
    const PRIMARY_REPORT_TILES: {
      id: ReportType;
      title: string;
      icon: React.ComponentType<{ className?: string }>;
      iconBg: string;
      iconColor: string;
    }[] = [
      { id: 'monthly_sales', title: 'Sales Report', icon: BarChart3, iconBg: 'bg-orange-50 dark:bg-orange-500/15', iconColor: 'text-[#FF6A13]' },
      { id: 'gst_report', title: 'GST Report', icon: ReceiptText, iconBg: 'bg-amber-50 dark:bg-amber-500/15', iconColor: 'text-amber-600' },
      { id: 'product_sales', title: 'Product Report', icon: Package, iconBg: 'bg-orange-50 dark:bg-orange-500/15', iconColor: 'text-[#F97316]' },
      { id: 'service_sales', title: 'Service Report', icon: Wrench, iconBg: 'bg-amber-50 dark:bg-amber-500/15', iconColor: 'text-[#FF6A13]' },
      { id: 'profit_loss', title: 'Profit & Loss', icon: TrendingUp, iconBg: 'bg-rose-50 dark:bg-rose-500/15', iconColor: 'text-[#EA580C]' },
      { id: 'inventory', title: 'Stock Report', icon: ClipboardList, iconBg: 'bg-orange-50 dark:bg-orange-500/15', iconColor: 'text-[#FF6A13]' },
      { id: 'customers', title: 'Customer Report', icon: Users, iconBg: 'bg-amber-50 dark:bg-amber-500/15', iconColor: 'text-[#F97316]' },
      { id: 'outstanding', title: 'Due Payments', icon: Wallet, iconBg: 'bg-orange-50 dark:bg-orange-500/15', iconColor: 'text-[#EA580C]' },
      { id: 'expenses', title: 'Expense Report', icon: IndianRupee, iconBg: 'bg-amber-50 dark:bg-amber-500/15', iconColor: 'text-[#FF6A13]' },
    ];
    const SECONDARY_REPORTS = REPORT_OPTIONS.filter(
      (opt) => !PRIMARY_REPORT_TILES.some((t) => t.id === opt.id)
    );

    return (
      <div className="space-y-5">
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shadow-sm shadow-orange-500/20 shrink-0">
              <BarChart3 className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-[22px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-tight">
                Reports &amp; Analytics
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {billingT(lang, 'repEyebrow')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                exportRowsToCsv(
                  `hkcomputers-${reportType}-${new Date().toISOString().slice(0, 10)}.csv`,
                  reportData.headers,
                  reportData.rows
                );
                pushToast(`Exported ${activeReportLabel} CSV.`, 'success');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/15 hover:border-[#0B1F4B]/40 text-[#0B1F4B] dark:text-slate-200 text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{billingT(lang, 'exportCsv')}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-xs font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{billingT(lang, 'printPdf')}</span>
            </button>
          </div>
        </div>

        {/* 3x3 Colorful Icon Tile Grid matching Image 1 */}
        <div className="no-print bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_4px_18px_rgba(11,31,75,0.05)] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PRIMARY_REPORT_TILES.map((tile) => {
              const Icon = tile.icon;
              const active = reportType === tile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => setReportType(tile.id)}
                  className={`flex flex-col items-center justify-center gap-2.5 px-3 py-4 rounded-2xl border text-center transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FFF7F1] dark:bg-[#FF6A13]/15 border-[#FF6A13] shadow-[0_6px_18px_rgba(255,106,19,0.12)]'
                      : 'bg-white dark:bg-[#071124]/60 border-[#EAEFF8] dark:border-white/10 hover:border-[#FF6A13]/40 hover:shadow-sm'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tile.iconBg} ${tile.iconColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs font-extrabold ${
                      active ? 'text-[#FF6A13]' : 'text-[#0B1F4B] dark:text-white'
                    }`}
                  >
                    {tile.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Extra Report Modes + Date Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400 mr-1">More:</span>
              {SECONDARY_REPORTS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setReportType(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    reportType === opt.id
                      ? 'bg-[#0B1F4B] text-white'
                      : 'bg-[#F4F7FC] dark:bg-[#071124] text-slate-600 dark:text-slate-300 hover:text-[#0B1F4B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <label className="flex items-center gap-1.5">
                <span className="font-bold text-slate-500">From:</span>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/15 text-xs font-semibold text-[#0B1F4B] dark:text-white"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <span className="font-bold text-slate-500">To:</span>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/15 text-xs font-semibold text-[#0B1F4B] dark:text-white"
                />
              </label>
              {fromDate || toDate ? (
                <button
                  type="button"
                  onClick={() => {
                    setFromDate('');
                    setToDate('');
                  }}
                  className="text-[#FF6A13] font-bold hover:underline cursor-pointer"
                >
                  Reset
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {reportData.summary.map((s) => (
            <div
              key={s.label}
              className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_4px_14px_rgba(11,31,75,0.04)] p-4"
            >
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="text-xl font-extrabold text-[#0B1F4B] dark:text-white tabular-nums mt-1">
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Report Table */}
        <Card variant="white" className="overflow-hidden rounded-2xl border-[#E5EBF5]">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
              {billing.settings.businessName} — {activeReportLabel}
            </h3>
            <span className="text-xs font-mono text-slate-500">{reportData.rows.length} row(s)</span>
          </div>
          {reportData.rows.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No records match this report and date range yet.
            </div>
          ) : (
            <>
              {/* Mobile Report Cards */}
              <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
                {reportData.rows.map((row, idx) => (
                  <div key={idx} className="p-4 space-y-1.5 text-xs tabular-nums">
                    <p className="font-extrabold text-[#0B1F4D] dark:text-white">{row[0]}</p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1">
                      {row.slice(1).map((cell, ci) => (
                        <div key={ci} className="min-w-0">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                            {reportData.headers[ci + 1]}
                          </span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200 break-words">
                            {cell}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                      {reportData.headers.map((h) => (
                        <th key={h} className="py-3 px-4 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                    {reportData.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                        {row.map((cell, ci) => (
                          <td key={ci} className="py-2.5 px-4 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      </div>
    );
  }

  // =========================================================================
  // SETTINGS, BRANDING, GST, UPI QR, TEMPLATES, CUSTOM FIELDS, BACKUP/RESTORE
  // =========================================================================
  const saveBillingSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await api('/api/admin/billing/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        pushToast('Failed to save billing settings.', 'error');
        return;
      }
      pushToast('Billing, GST & Branding settings saved.', 'success');
      await onRefresh();
    } finally {
      setSavingSettings(false);
    }
  };

  const handleImageUpload = async (
    field: 'logoUrl' | 'upiQrUrl' | 'signatureUrl' | 'stampUrl',
    file: File | undefined
  ) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      pushToast('Image must be under 4 MB.', 'error');
      return;
    }
    setUploadingAsset(field);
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
          category: field === 'logoUrl' ? 'Logo' : 'General',
          altText: `${form.businessName} ${field}`,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) {
        pushToast(json.error || 'Upload failed.', 'error');
        return;
      }
      setForm((prev) => ({ ...prev, [field]: json.url }));
      pushToast('Image uploaded! Click Save Settings to apply.', 'success');
    } finally {
      setUploadingAsset(null);
    }
  };

  const addCustomField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfLabel.trim()) return;
    const res = await api('/api/admin/billing/custom-fields', {
      method: 'POST',
      body: JSON.stringify({
        label: cfLabel.trim(),
        fieldType: cfType,
        options: cfOptions,
        required: cfRequired,
        showOnInvoice: true,
        active: true,
      }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      pushToast(j.error || 'Could not add custom field.', 'error');
      return;
    }
    setCfLabel('');
    setCfOptions('');
    setCfRequired(false);
    pushToast(`Added custom field "${j.label}".`, 'success');
    await onRefresh();
  };

  const toggleCustomField = async (cf: BillingCustomField, patch: Partial<BillingCustomField>) => {
    const res = await api(`/api/admin/billing/custom-fields/${cf.id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    if (res.ok) await onRefresh();
  };

  const deleteCustomField = async (cf: BillingCustomField) => {
    const res = await api(`/api/admin/billing/custom-fields/${cf.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast(`Removed custom field "${cf.label}".`, 'success');
      await onRefresh();
    }
  };

  const handleExportBackup = async () => {
    const res = await api('/api/admin/billing/backup/export');
    if (!res.ok) {
      pushToast('Backup export failed.', 'error');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hkcomputers-billing-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Billing backup JSON downloaded.', 'success');
  };

  const handleRestoreBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await api('/api/admin/billing/backup/restore', {
        method: 'POST',
        body: JSON.stringify(parsed),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(j.error || 'Invalid backup file.', 'error');
        return;
      }
      pushToast('Billing & ERP database restored successfully!', 'success');
      await onRefresh();
    } catch {
      pushToast('Could not read JSON backup file.', 'error');
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.username.trim() || !staffForm.displayName.trim() || staffForm.password.length < 8) {
      pushToast('Enter username, full name, and a password of at least 8 characters.', 'error');
      return;
    }
    setStaffSaving(true);
    try {
      const res = await api('/api/admin/billing/staff', {
        method: 'POST',
        body: JSON.stringify({
          username: staffForm.username.trim(),
          displayName: staffForm.displayName.trim(),
          email: staffForm.email.trim(),
          phone: staffForm.phone.trim(),
          role: staffForm.role,
          password: staffForm.password,
          active: true,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Could not create staff user.', 'error');
        return;
      }
      setStaffForm({
        username: '',
        displayName: '',
        email: '',
        phone: '',
        role: 'billing_operator',
        password: '',
      });
      pushToast(`Created staff account "${json.username}" (${BILLING_ROLE_META[json.role as BillingStaffRole]?.label || json.role}).`, 'success');
      await onRefresh();
    } finally {
      setStaffSaving(false);
    }
  };

  const handleUpdateStaff = async (
    staff: BillingStaffUser,
    patch: { role?: BillingStaffRole; active?: boolean; password?: string }
  ) => {
    const res = await api(`/api/admin/billing/staff/${staff.id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      pushToast(json.error || 'Could not update staff account.', 'error');
      return;
    }
    pushToast(`Updated ${staff.displayName}.`, 'success');
    await onRefresh();
  };

  const handleDeleteStaff = async (staff: BillingStaffUser) => {
    const res = await api(`/api/admin/billing/staff/${staff.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast(`Removed staff user "${staff.username}".`, 'success');
      await onRefresh();
    } else {
      const json = await res.json().catch(() => ({}));
      pushToast(json.error || 'Could not remove staff account.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.1em] uppercase text-[#FF7A00]">
            {billingT(lang, 'setEyebrow')}
          </p>
          <h2 className="text-xl font-extrabold text-[#0B1F4D] dark:text-white">
            {billingT(lang, 'setTitle')}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="min-h-[44px]"
            onClick={() =>
              setSamplePreviewState({
                templateId: form.defaultTemplate,
                paperSize: form.defaultPaperSize,
              })
            }
          >
            <Eye className="w-4 h-4 text-[#FF7A00]" />
            <span>{billingT(lang, 'previewSampleBill')}</span>
          </Button>
          {canManageSettings &&
          setTab !== 'fields' &&
          setTab !== 'backup' &&
          setTab !== 'staff' &&
          setTab !== 'audit' ? (
            <Button
              variant="primary"
              size="sm"
              className="min-h-[44px]"
              disabled={savingSettings}
              onClick={() => saveBillingSettings()}
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? billingT(lang, 'saving') : billingT(lang, 'saveSettings')}</span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Settings Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ...(canManageSettings
              ? ([
                  ['branding', billingT(lang, 'tabBranding'), Building2],
                  ['gst', billingT(lang, 'tabGst'), FileSpreadsheet],
                  ['upi', billingT(lang, 'tabUpi'), QrCode],
                  ['templates', billingT(lang, 'tabTemplates'), Printer],
                  ['fields', billingT(lang, 'tabFields'), SlidersHorizontal],
                ] as const)
              : ([['templates', billingT(lang, 'tabTemplates'), Printer]] as const)),
            ...(canManageStaff ? ([['staff', 'Staff & Roles (RBAC)', Users]] as const) : []),
            ...(canViewAudit ? ([['audit', 'Audit Trail', History]] as const) : []),
            ...(canManageSettings ? ([['backup', billingT(lang, 'tabBackup'), ShieldCheck]] as const) : []),
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSetTab(id)}
            className={`min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              setTab === id
                ? 'bg-[#0B1F4D] text-white'
                : 'bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:border-[#FF7A00]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 text-[#FF7A00]" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* BRANDING TAB */}
      {setTab === 'branding' ? (
        <Card variant="white" className="p-6 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold mb-1">Business Name</label>
              <input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="hk-input px-3 py-2" />
            </div>
            <div>
              <label className="block font-bold mb-1">Tagline</label>
              <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="hk-input px-3 py-2" />
            </div>
            <div>
              <label className="block font-bold mb-1">Authorized Signatory Name</label>
              <input value={form.authorizedSignatory} onChange={(e) => setForm({ ...form, authorizedSignatory: e.target.value })} className="hk-input px-3 py-2" />
            </div>
            <div>
              <label className="block font-bold mb-1">Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="hk-input px-3 py-2" />
            </div>
            <div>
              <label className="block font-bold mb-1">Email</label>
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="hk-input px-3 py-2" />
            </div>
            <div>
              <label className="block font-bold mb-1">Website</label>
              <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="hk-input px-3 py-2" />
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1">Full Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="hk-input px-3 py-2" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block font-bold mb-1">Primary Navy Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="w-10 h-9 rounded cursor-pointer" />
                <input value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="hk-input px-2.5 py-2 font-mono" />
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">Accent Orange Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="w-10 h-9 rounded cursor-pointer" />
                <input value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="hk-input px-2.5 py-2 font-mono" />
              </div>
            </div>

            {(['logoUrl', 'signatureUrl', 'stampUrl'] as const).map((assetKey) => (
              <div key={assetKey}>
                <label className="block font-bold mb-1 capitalize">
                  {assetKey === 'logoUrl' ? 'Business Logo' : assetKey === 'signatureUrl' ? 'Signature Image' : 'Official Stamp'}
                </label>
                <div className="flex items-center gap-2">
                  {form[assetKey] ? (
                    <img src={form[assetKey]} alt={assetKey} referrerPolicy="no-referrer" className="w-9 h-9 object-contain rounded border border-slate-200 bg-white p-0.5" />
                  ) : null}
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#071124] cursor-pointer font-bold">
                    <Upload className="w-3.5 h-3.5 text-[#FF7A00]" />
                    <span>{uploadingAsset === assetKey ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleImageUpload(assetKey, e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold mb-1">Default Terms &amp; Conditions</label>
              <textarea rows={4} value={form.termsAndConditions} onChange={(e) => setForm({ ...form, termsAndConditions: e.target.value })} className="hk-input px-3 py-2" />
            </div>
            <div className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Invoice Footer Line</label>
                <input value={form.footerText} onChange={(e) => setForm({ ...form, footerText: e.target.value })} className="hk-input px-3 py-2" />
              </div>
              <div>
                <label className="block font-bold mb-1">Thank You Message</label>
                <input value={form.thankYouMessage} onChange={(e) => setForm({ ...form, thankYouMessage: e.target.value })} className="hk-input px-3 py-2" />
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {/* GST & NUMBERING TAB */}
      {setTab === 'gst' ? (
        <Card variant="white" className="p-6 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block font-bold mb-1">Business GSTIN</label>
              <input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} placeholder="23XXXXX0000X1Z5" className="hk-input px-3 py-2 font-mono" />
            </div>
            <div>
              <label className="block font-bold mb-1">PAN Number</label>
              <input value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })} className="hk-input px-3 py-2 font-mono" />
            </div>
            <div>
              <label className="block font-bold mb-1">State &amp; Code</label>
              <div className="flex gap-2">
                <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="hk-input px-2.5 py-2" />
                <input value={form.stateCode} onChange={(e) => setForm({ ...form, stateCode: e.target.value })} className="hk-input w-16 px-2 py-2 font-mono text-center" />
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">Default GST Rate (%)</label>
              <input type="number" value={form.defaultTaxRate} onChange={(e) => setForm({ ...form, defaultTaxRate: Number(e.target.value) || 0 })} className="hk-input px-3 py-2 tabular-nums" />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 font-bold">
            <input type="checkbox" checked={form.gstEnabledByDefault} onChange={(e) => setForm({ ...form, gstEnabledByDefault: e.target.checked })} />
            <span>Enable GST (CGST/SGST/IGST) by default on new invoices</span>
          </label>

          <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
            <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
              Configurable Invoice &amp; Document Numbering Series
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  ['gstPrefix', 'GST Invoice Prefix'],
                  ['nonGstPrefix', 'Non-GST Prefix'],
                  ['servicePrefix', 'Service Invoice Prefix'],
                  ['laptopPrefix', 'Laptop Sales Prefix'],
                  ['computerPrefix', 'Computer Sales Prefix'],
                  ['repairPrefix', 'Repair Invoice Prefix'],
                  ['proformaPrefix', 'Proforma Prefix'],
                  ['quotationPrefix', 'Quotation Prefix'],
                  ['receiptPrefix', 'Payment Receipt Prefix'],
                ] as const
              ).map(([k, lbl]) => (
                <div key={k}>
                  <label className="block font-semibold text-slate-500 mb-1">{lbl}</label>
                  <input
                    value={form.numbering[k]}
                    onChange={(e) =>
                      setForm({ ...form, numbering: { ...form.numbering, [k]: e.target.value } })
                    }
                    className="hk-input px-2.5 py-2 font-mono"
                  />
                </div>
              ))}
              <div>
                <label className="block font-semibold text-slate-500 mb-1">Next Invoice #</label>
                <input
                  type="number"
                  min="1"
                  value={form.numbering.nextInvoiceSeq}
                  onChange={(e) =>
                    setForm({ ...form, numbering: { ...form.numbering, nextInvoiceSeq: Number(e.target.value) || 1 } })
                  }
                  className="hk-input px-2.5 py-2 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-500 mb-1">Next Quotation #</label>
                <input
                  type="number"
                  min="1"
                  value={form.numbering.nextQuotationSeq}
                  onChange={(e) =>
                    setForm({ ...form, numbering: { ...form.numbering, nextQuotationSeq: Number(e.target.value) || 1 } })
                  }
                  className="hk-input px-2.5 py-2 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-500 mb-1">Next Receipt #</label>
                <input
                  type="number"
                  min="1"
                  value={form.numbering.nextReceiptSeq}
                  onChange={(e) =>
                    setForm({ ...form, numbering: { ...form.numbering, nextReceiptSeq: Number(e.target.value) || 1 } })
                  }
                  className="hk-input px-2.5 py-2 font-mono tabular-nums"
                />
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {/* UPI QR & BANK TAB */}
      {setTab === 'upi' ? (
        <Card variant="white" className="p-6 space-y-5 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                UPI QR &amp; Online Payment Instructions
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Your UPI QR appears on A4, A5, and Thermal invoices. Opening an invoice or scanning the QR never marks a bill as paid automatically—you always confirm and record payments inside Payments.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Business UPI ID</label>
                  <input value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} placeholder="hkcomputers@upi" className="hk-input px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block font-bold mb-1">UPI Payee Name</label>
                  <input value={form.upiPayeeName} onChange={(e) => setForm({ ...form, upiPayeeName: e.target.value })} className="hk-input px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Payment Instructions on Invoice</label>
                <textarea rows={2} value={form.upiInstructions} onChange={(e) => setForm({ ...form, upiInstructions: e.target.value })} className="hk-input px-3 py-2" />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Bank Name</label>
                  <input value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} className="hk-input px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Account Number</label>
                  <input value={form.bankAccountNumber} onChange={(e) => setForm({ ...form, bankAccountNumber: e.target.value })} className="hk-input px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block font-bold mb-1">IFSC Code</label>
                  <input value={form.bankIfsc} onChange={(e) => setForm({ ...form, bankIfsc: e.target.value.toUpperCase() })} className="hk-input px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Branch</label>
                  <input value={form.bankBranch} onChange={(e) => setForm({ ...form, bankBranch: e.target.value })} className="hk-input px-3 py-2" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10 text-center space-y-3">
              <p className="font-extrabold text-[#0B1F4D] dark:text-white">Business UPI QR Image</p>
              {form.upiQrUrl ? (
                <img
                  src={form.upiQrUrl}
                  alt="Uploaded Business UPI QR"
                  referrerPolicy="no-referrer"
                  className="w-44 h-44 object-contain mx-auto bg-white p-2 rounded-xl border border-slate-200"
                />
              ) : (
                <div className="w-44 h-44 mx-auto rounded-xl border-2 border-dashed border-slate-300 dark:border-white/20 flex flex-col items-center justify-center text-slate-400 p-4">
                  <QrCode className="w-10 h-10 mb-2" />
                  <span className="text-[11px]">No custom QR uploaded yet (auto fallback active)</span>
                </div>
              )}
              <div className="flex justify-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1F4D] text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#FF7A00]" />
                  <span>{uploadingAsset === 'upiQrUrl' ? 'Uploading...' : 'Upload UPI QR'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => handleImageUpload('upiQrUrl', e.target.files?.[0])}
                  />
                </label>
                {form.upiQrUrl ? (
                  <Button type="button" variant="secondary" size="xs" onClick={() => setForm({ ...form, upiQrUrl: '' })}>
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {/* TEMPLATES TAB WITH LIVE VISUAL PREVIEWS */}
      {setTab === 'templates' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {billing.templates.map((tpl) => {
            const tplId = tpl.id as InvoiceTemplateId;
            const selected = form.defaultTemplate === tplId;
            const previewSize = (tpl.supportedSizes[0] || 'A4') as InvoicePaperSize;
            const isThermal = tplId === 'thermal_receipt';
            const cardDoc = tplId === 'repair_service_a4' ? sampleRepairDoc : sampleDoc;

            return (
              <Card
                key={tpl.id}
                variant="white"
                className={`p-4 flex flex-col justify-between gap-4 border-2 transition-colors ${
                  selected ? 'border-[#FF7A00]' : 'border-slate-200 dark:border-white/12'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF7A00]">
                      {tpl.supportedSizes.join(' / ')}
                    </span>
                    {selected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                        <Check className="w-3.5 h-3.5" /> Active Default
                      </span>
                    ) : null}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">{tpl.name}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">
                      {tpl.subtitle}
                    </p>
                  </div>

                  {/* Live Scaled Visual Preview using real current settings & sample data */}
                  <div
                    onClick={() => setSamplePreviewState({ templateId: tplId, paperSize: previewSize })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSamplePreviewState({ templateId: tplId, paperSize: previewSize });
                      }
                    }}
                    title="Click to open full-size print preview"
                    className="relative h-80 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-[#071124] overflow-hidden cursor-pointer group"
                  >
                    <div
                      className="pointer-events-none select-none origin-top-left"
                      style={
                        isThermal
                          ? { width: '320px', transform: 'scale(0.72)', marginLeft: 'auto', marginRight: 'auto', transformOrigin: 'top center' }
                          : { width: '800px', transform: 'scale(0.45)', transformOrigin: 'top left' }
                      }
                    >
                      <InvoiceDocumentSheet
                        doc={cardDoc}
                        business={form}
                        customFieldsDef={billing.customFields}
                        templateId={tplId}
                        paperSize={previewSize}
                        copyLabel="ORIGINAL FOR RECIPIENT"
                        isAdminPreview={true}
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-900/75 via-slate-900/30 to-transparent flex items-end justify-center pb-2.5 opacity-95 group-hover:opacity-100 transition-opacity">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white text-[#0B1F4D] text-[11px] font-extrabold shadow-sm">
                        <Eye className="w-3.5 h-3.5 text-[#FF7A00]" />
                        <span>Preview Full Size</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-white/10">
                  <div className="flex flex-wrap gap-1.5">
                    {tpl.supportedSizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setForm({ ...form, defaultTemplate: tplId, defaultPaperSize: sz as InvoicePaperSize })
                        }
                        className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                          selected && form.defaultPaperSize === sz
                            ? 'bg-[#0B1F4D] text-white border-[#0B1F4D]'
                            : 'border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:border-[#FF7A00]'
                        }`}
                      >
                        Use {sz}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setSamplePreviewState({ templateId: tplId, paperSize: previewSize })}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold border border-[#FF7A00]/40 text-[#FF7A00] hover:bg-[#FF7A00]/10 cursor-pointer ml-auto"
                    >
                      Test Print
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* CUSTOM FIELDS TAB */}
      {setTab === 'fields' ? (
        <div className="space-y-4">
          <Card variant="white" className="p-5">
            <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white mb-3">
              Add Dynamic Invoice Field
            </h3>
            <form onSubmit={addCustomField} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-xs">
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">Field Label *</label>
                <input required value={cfLabel} onChange={(e) => setCfLabel(e.target.value)} placeholder="e.g. Battery Serial / Pickup Date" className="hk-input px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">Type</label>
                <select value={cfType} onChange={(e) => setCfType(e.target.value as CustomFieldType)} className="hk-input px-3 py-2">
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="dropdown">Dropdown</option>
                  <option value="date">Date</option>
                  <option value="checkbox">Checkbox</option>
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="block font-bold mb-1">Dropdown Options (comma-separated)</label>
                <input disabled={cfType !== 'dropdown'} value={cfOptions} onChange={(e) => setCfOptions(e.target.value)} placeholder="Option 1, Option 2, Option 3" className="hk-input px-3 py-2 disabled:opacity-50" />
              </div>
              <div className="sm:col-span-1">
                <label className="inline-flex items-center gap-1.5 font-bold py-2">
                  <input type="checkbox" checked={cfRequired} onChange={(e) => setCfRequired(e.target.checked)} />
                  <span>Req</span>
                </label>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" variant="primary" size="sm" className="w-full">
                  <Plus className="w-4 h-4" />
                  <span>Add Field</span>
                </Button>
              </div>
            </form>
          </Card>

          <Card variant="white" className="overflow-hidden">
            {/* Mobile Custom Field Cards */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
              {billing.customFields.map((cf) => (
                <div key={cf.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#0B1F4D] dark:text-white">{cf.label}</p>
                      <p className="text-[10.5px] font-mono text-slate-400">
                        {cf.key} · {cf.fieldType.toUpperCase()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCustomField(cf)}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-red-600 cursor-pointer"
                      aria-label="Delete custom field"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 font-semibold">
                      <input
                        type="checkbox"
                        checked={cf.showOnInvoice}
                        onChange={(e) => toggleCustomField(cf, { showOnInvoice: e.target.checked })}
                      />
                      <span>Print on Invoice</span>
                    </label>
                    <label className="inline-flex items-center gap-2 font-semibold">
                      <input
                        type="checkbox"
                        checked={cf.active}
                        onChange={(e) => toggleCustomField(cf, { active: e.target.checked })}
                      />
                      <span>Active</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Label &amp; Key</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Options</th>
                    <th className="py-3 px-4">Print on Invoice</th>
                    <th className="py-3 px-4">Active</th>
                    <th className="py-3 px-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/8">
                  {billing.customFields.map((cf) => (
                    <tr key={cf.id}>
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#0B1F4D] dark:text-white">{cf.label}</p>
                        <p className="text-[10.5px] font-mono text-slate-400">{cf.key}</p>
                      </td>
                      <td className="py-3 px-4 uppercase font-mono text-slate-600 dark:text-slate-300">{cf.fieldType}</td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">
                        {cf.options.length > 0 ? cf.options.join(', ') : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={cf.showOnInvoice}
                          onChange={(e) => toggleCustomField(cf, { showOnInvoice: e.target.checked })}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={cf.active}
                          onChange={(e) => toggleCustomField(cf, { active: e.target.checked })}
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => deleteCustomField(cf)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* STAFF & ROLES (5-ROLE RBAC) TAB */}
      {setTab === 'staff' && canManageStaff ? (
        <div className="space-y-5">
          <Card variant="white" className="p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#FF7A00]" />
                  <span>Add Staff Account (Role-Based Access Control)</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Staff sign in via the same Admin Login screen and receive server-enforced module permissions.
                </p>
              </div>
            </div>
            <form onSubmit={handleCreateStaff} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
              <div>
                <label className="block font-bold mb-1">Username *</label>
                <input
                  required
                  value={staffForm.username}
                  onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })}
                  placeholder="e.g. rahul_billing"
                  className="hk-input px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Full Name *</label>
                <input
                  required
                  value={staffForm.displayName}
                  onChange={(e) => setStaffForm({ ...staffForm, displayName: e.target.value })}
                  placeholder="e.g. Rahul Verma"
                  className="hk-input px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Role *</label>
                <select
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value as BillingStaffRole })}
                  className="hk-input px-2.5 py-2 font-bold"
                >
                  {(Object.keys(BILLING_ROLE_META) as BillingStaffRole[]).map((rk) => (
                    <option key={rk} value={rk}>
                      {BILLING_ROLE_META[rk].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Phone</label>
                <input
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                  placeholder="+91 98XXXXXX"
                  className="hk-input px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Password (8+ chars) *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={staffForm.password}
                  onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                  placeholder="Min 8 characters"
                  className="hk-input px-3 py-2"
                />
              </div>
              <div>
                <Button type="submit" variant="primary" size="sm" disabled={staffSaving} className="w-full min-h-[38px]">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{staffSaving ? 'Creating...' : 'Create Staff'}</span>
                </Button>
              </div>
            </form>
          </Card>

          <Card variant="white" className="overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                Configured Staff Accounts ({(billing.staffUsers || []).length})
              </h3>
              <span className="text-[11px] font-semibold text-slate-500">
                Primary Owner always holds Super Admin access
              </span>
            </div>
            {(billing.staffUsers || []).length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No additional staff accounts created yet. Add a Billing Operator, Inventory Manager, or Accountant above.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Staff Member</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Last Login</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/8">
                    {(billing.staffUsers || []).map((st) => (
                      <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#0B1F4D] dark:text-white">{st.displayName}</p>
                          <p className="text-[11px] font-mono text-slate-500">
                            @{st.username} {st.phone ? `· ${st.phone}` : ''}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={st.role}
                            onChange={(e) =>
                              handleUpdateStaff(st, { role: e.target.value as BillingStaffRole })
                            }
                            className="hk-input px-2.5 py-1.5 text-xs font-bold w-auto"
                          >
                            {(Object.keys(BILLING_ROLE_META) as BillingStaffRole[]).map((rk) => (
                              <option key={rk} value={rk}>
                                {BILLING_ROLE_META[rk].label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleUpdateStaff(st, { active: !st.active })}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                              st.active
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                            }`}
                          >
                            {st.active ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                            <span>{st.active ? 'Active' : 'Disabled'}</span>
                          </button>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                          {st.lastLoginAt ? st.lastLoginAt.slice(0, 16).replace('T', ' ') : 'Never'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {resetPwTarget?.id === st.id ? (
                              <div className="inline-flex items-center gap-1">
                                <input
                                  type="password"
                                  value={resetPwTarget.password}
                                  onChange={(e) =>
                                    setResetPwTarget({ ...resetPwTarget, password: e.target.value })
                                  }
                                  placeholder="New 8+ pass"
                                  className="hk-input w-28 px-2 py-1 text-[11px]"
                                />
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (resetPwTarget.password.length < 8) {
                                      pushToast('Password must be at least 8 chars.', 'error');
                                      return;
                                    }
                                    await handleUpdateStaff(st, { password: resetPwTarget.password });
                                    setResetPwTarget(null);
                                  }}
                                  className="px-2 py-1 rounded bg-[#0B1F4D] text-white text-[11px] font-bold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setResetPwTarget(null)}
                                  className="px-2 py-1 rounded border border-slate-300 text-[11px] cursor-pointer"
                                >
                                  ×
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                title="Reset Password"
                                onClick={() => setResetPwTarget({ id: st.id, username: st.username, password: '' })}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-[#0B1F4D] dark:text-slate-200 hover:border-[#FF7A00] cursor-pointer"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              title="Remove Staff"
                              onClick={() => handleDeleteStaff(st)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-red-600 hover:border-red-500 cursor-pointer"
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
            )}
          </Card>

          {/* 5-Role Permission Matrix */}
          <Card variant="white" className="p-5 space-y-3 text-xs">
            <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
              Role Capability Matrix
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 uppercase">
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 px-2 text-center">Invoices</th>
                    <th className="py-2 px-2 text-center">Delete / Manual #</th>
                    <th className="py-2 px-2 text-center">Inventory</th>
                    <th className="py-2 px-2 text-center">Reports &amp; Audit</th>
                    <th className="py-2 px-2 text-center">Settings</th>
                    <th className="py-2 px-2 text-center">Staff RBAC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/8">
                  {(Object.keys(BILLING_ROLE_META) as BillingStaffRole[]).map((rk) => {
                    const p = getRolePermissions(rk);
                    const tick = (ok: boolean) =>
                      ok ? (
                        <span className="text-emerald-600 font-extrabold">✓</span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      );
                    return (
                      <tr key={rk}>
                        <td className="py-2.5 pr-4">
                          <p className="font-bold text-[#0B1F4D] dark:text-white">
                            {BILLING_ROLE_META[rk].label}
                          </p>
                          <p className="text-[10.5px] text-slate-500">{BILLING_ROLE_META[rk].description}</p>
                        </td>
                        <td className="py-2.5 px-2 text-center">{tick(p.canManageInvoices)}</td>
                        <td className="py-2.5 px-2 text-center">{tick(p.canDeleteInvoices)}</td>
                        <td className="py-2.5 px-2 text-center">{tick(p.canManageInventory)}</td>
                        <td className="py-2.5 px-2 text-center">{tick(p.canViewReports)}</td>
                        <td className="py-2.5 px-2 text-center">{tick(p.canManageSettings)}</td>
                        <td className="py-2.5 px-2 text-center">{tick(p.canManageStaff)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* BILLING AUDIT TRAIL TAB */}
      {setTab === 'audit' && canViewAudit ? (
        <Card variant="white" className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-[#FF7A00]" />
                <span>Billing Security &amp; Audit Trail</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Server-recorded audit log of invoice creations, edits, deletions, payments, and RBAC changes.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search actor, invoice #, action..."
                className="hk-input pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
          </div>
          {(() => {
            const q = auditSearch.trim().toLowerCase();
            const logs = (billing.auditLogs || []).filter((lg) => {
              if (!q) return true;
              return (
                lg.actorUsername.toLowerCase().includes(q) ||
                lg.action.toLowerCase().includes(q) ||
                (lg.referenceNumber || '').toLowerCase().includes(q) ||
                lg.summary.toLowerCase().includes(q)
              );
            });
            if (logs.length === 0) {
              return (
                <div className="p-10 text-center text-xs text-slate-500">
                  No billing audit entries recorded yet.
                </div>
              );
            }
            return (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Actor &amp; Role</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/8">
                    {logs.slice(0, 100).map((lg) => (
                      <tr key={lg.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                        <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          {lg.createdAt.slice(0, 19).replace('T', ' ')}
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <span className="font-bold text-[#0B1F4D] dark:text-white">
                            {lg.actorUsername}
                          </span>
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                            {BILLING_ROLE_META[lg.actorRole]?.label || lg.actorRole}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] font-bold text-[#FF7A00] whitespace-nowrap">
                          {lg.action}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-[#0B1F4D] dark:text-slate-200 whitespace-nowrap">
                          {lg.referenceNumber || '—'}
                        </td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{lg.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </Card>
      ) : null}

      {/* BACKUP & RESTORE TAB */}
      {setTab === 'backup' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card variant="white" className="p-6 space-y-3">
            <h3 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">
              Download Complete Billing Backup
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Export all invoices, quotations, payments, products, services, customers, suppliers, inventory movements, expenses, custom fields, and branding settings into a verified JSON snapshot.
            </p>
            <Button variant="primary" size="sm" onClick={handleExportBackup}>
              <Download className="w-4 h-4" />
              <span>Export Billing Backup (.json)</span>
            </Button>
          </Card>

          <Card variant="white" className="p-6 space-y-3">
            <h3 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">
              Restore from Verified Backup File
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Upload a previously exported <span className="font-mono">hk-billing-v1</span> backup JSON file to restore your billing data. The server validates schema integrity before applying changes.
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1F4D] text-white text-xs font-bold cursor-pointer hover:bg-[#132f72]">
              <Upload className="w-4 h-4 text-[#FF7A00]" />
              <span>Select Backup JSON &amp; Restore</span>
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => handleRestoreBackup(e.target.files?.[0])}
              />
            </label>
          </Card>
        </div>
      ) : null}

      {/* Sample Bill Print Preview Modal (never writes to DB) */}
      {samplePreviewState ? (
        <InvoicePreviewModal
          doc={samplePreviewState.templateId === 'repair_service_a4' ? sampleRepairDoc : sampleDoc}
          business={form}
          customFieldsDef={billing.customFields}
          payments={[]}
          initialTemplate={samplePreviewState.templateId}
          initialPaperSize={samplePreviewState.paperSize}
          isSamplePreview={true}
          onClose={() => setSamplePreviewState(null)}
        />
      ) : null}
    </div>
  );
}

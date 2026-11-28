import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Printer,
  Download,
  Copy,
  Check,
  MessageCircle,
  Mail,
  X,
  RefreshCw,
  ExternalLink,
  QrCode,
  ShieldCheck,
  AlertTriangle,
  Files,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  Globe,
  Wrench,
  Laptop,
  User,
  FileText,
  Settings,
  Database,
  Code2,
  Megaphone,
  Cog,
  Banknote,
  Map as MapIcon,
} from 'lucide-react';
import type {
  BillingBusinessSettings,
  BillingCustomField,
  BillingInvoice,
  BillingInvoiceType,
  BillingPayment,
  BillingPricingMode,
  BillingQuotation,
  DeliveryChallanStatus,
  InvoiceCopyLabel,
  InvoiceDiscountType,
  InvoicePaperSize,
  InvoiceTemplateId,
  RepairJobStatus,
} from '../types/billing.ts';
import {
  DELIVERY_STATUS_LABELS,
  INVOICE_TYPE_LABELS,
  REPAIR_STATUS_LABELS,
  amountToWordsINR,
  buildUpiPaymentUri,
  computeHsnSummary,
  formatINR,
} from '../utils/billingCalc.ts';
import { downloadInvoicePdf } from '../utils/invoicePdf.ts';
import { sanitizeHref } from '../utils/safeUrl.ts';

function formatNiceDate(isoDate: string): string {
  if (!isoDate) return '—';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!m) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mo = Number(m[2]) - 1;
  return `${m[3]} ${months[mo] || m[2]} ${m[1]}`;
}

export type InvoicePrintLang = 'en' | 'bilingual';

/**
 * Real scannable QR code rendered as a crisp PNG Data URL via `qrcode` library.
 * Generates genuine UPI QR codes (upi://pay?pa=...&am=...) that scan in GPay, PhonePe, Paytm, BHIM.
 */
function RealUpiQrImage({ value, size = 96 }: { value: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!value) {
      setDataUrl('');
      return;
    }
    QRCode.toDataURL(value, {
      width: Math.max(180, size * 2),
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0B1F4D', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="bg-slate-50 border border-slate-200 rounded-md flex items-center justify-center shrink-0"
      >
        <QrCode className="w-6 h-6 text-slate-300" />
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt="UPI Payment QR Code"
      style={{ width: size, height: size }}
      className="bg-white p-1 border border-slate-200 rounded-md shrink-0 object-contain"
    />
  );
}

export interface InvoiceRenderDoc {
  kind: 'invoice' | 'quotation';
  invoiceType?: BillingInvoiceType;
  number: string;
  badge: string;
  taxMode: 'intra_state' | 'inter_state' | 'non_gst';
  pricingMode?: BillingPricingMode;
  repairStatus?: RepairJobStatus;
  warrantySummary?: string;
  paymentModeLabel?: string;
  issueDate: string;
  dueDateLabel: string;
  dueDate: string;
  customer: BillingInvoice['customerSnapshot'];
  items: BillingInvoice['items'];
  subtotal: number;
  lineDiscountTotal?: number;
  invoiceDiscountType?: InvoiceDiscountType;
  invoiceDiscountValue?: number;
  invoiceDiscountAmount?: number;
  totalDiscount: number;
  taxableValue: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  taxTotal: number;
  roundOff: number;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: string;
  customFields: Record<string, string | boolean>;
  notes: string;
  terms: string;
  shareToken: string;
  referenceInvoiceNumber?: string;
  deliveryStatus?: DeliveryChallanStatus;
}

export function normalizeInvoiceDoc(inv: BillingInvoice): InvoiceRenderDoc {
  return {
    kind: 'invoice',
    invoiceType: inv.invoiceType,
    number: inv.invoiceNumber,
    badge: INVOICE_TYPE_LABELS[inv.invoiceType]?.badge || 'INVOICE',
    taxMode: inv.taxMode,
    pricingMode: inv.pricingMode || 'tax_exclusive',
    repairStatus: inv.repairStatus,
    warrantySummary: inv.warrantySummary,
    paymentModeLabel: inv.paymentModeLabel,
    issueDate: inv.issueDate,
    dueDateLabel: 'Due Date',
    dueDate: inv.dueDate,
    customer: inv.customerSnapshot,
    items: inv.items,
    subtotal: inv.subtotal,
    lineDiscountTotal: inv.lineDiscountTotal,
    invoiceDiscountType: inv.invoiceDiscountType,
    invoiceDiscountValue: inv.invoiceDiscountValue,
    invoiceDiscountAmount: inv.invoiceDiscountAmount,
    totalDiscount: inv.totalDiscount,
    taxableValue: inv.taxableValue,
    cgstTotal: inv.cgstTotal,
    sgstTotal: inv.sgstTotal,
    igstTotal: inv.igstTotal,
    taxTotal: inv.taxTotal,
    roundOff: inv.roundOff,
    grandTotal: inv.grandTotal,
    paidAmount: inv.paidAmount,
    balanceDue: inv.balanceDue,
    paymentStatus: inv.paymentStatus,
    customFields: inv.customFields || {},
    notes: inv.notes || '',
    terms: inv.terms || '',
    shareToken: inv.shareToken,
    referenceInvoiceNumber: inv.referenceInvoiceNumber || '',
    deliveryStatus: inv.deliveryStatus,
  };
}

export function normalizeQuotationDoc(qtn: BillingQuotation): InvoiceRenderDoc {
  return {
    kind: 'quotation',
    number: qtn.quotationNumber,
    badge: 'QUOTATION',
    taxMode: qtn.taxMode,
    issueDate: qtn.issueDate,
    dueDateLabel: 'Valid Until',
    dueDate: qtn.validUntil,
    customer: qtn.customerSnapshot,
    items: qtn.items,
    subtotal: qtn.subtotal,
    lineDiscountTotal: qtn.lineDiscountTotal,
    invoiceDiscountType: qtn.invoiceDiscountType,
    invoiceDiscountValue: qtn.invoiceDiscountValue,
    invoiceDiscountAmount: qtn.invoiceDiscountAmount,
    totalDiscount: qtn.totalDiscount,
    taxableValue: qtn.taxableValue,
    cgstTotal: qtn.cgstTotal,
    sgstTotal: qtn.sgstTotal,
    igstTotal: qtn.igstTotal,
    taxTotal: qtn.taxTotal,
    roundOff: qtn.roundOff,
    grandTotal: qtn.grandTotal,
    paidAmount: 0,
    balanceDue: qtn.grandTotal,
    paymentStatus: qtn.status,
    customFields: qtn.customFields || {},
    notes: qtn.notes || '',
    terms: qtn.terms || '',
    shareToken: qtn.shareToken,
  };
}

interface InvoiceSheetProps {
  doc: InvoiceRenderDoc;
  business: BillingBusinessSettings;
  customFieldsDef: BillingCustomField[];
  payments?: BillingPayment[];
  templateId: InvoiceTemplateId;
  paperSize: InvoicePaperSize;
  copyLabel?: InvoiceCopyLabel;
  isAdminPreview?: boolean;
  printLang?: InvoicePrintLang;
}

export function InvoiceDocumentSheet({
  doc,
  business,
  customFieldsDef,
  payments = [],
  templateId,
  paperSize,
  copyLabel = '',
  isAdminPreview = false,
  printLang = 'en',
}: InvoiceSheetProps) {
  const primary = business.primaryColor || '#0B1F4D';
  const accent = business.accentColor || '#FF7A00';
  const isGst = doc.taxMode !== 'non_gst';
  const isBi = printLang === 'bilingual';

  // Hide DISC% column when no row has a line discount
  const hasLineDiscount = doc.items.some(
    (item) => Number(item.discountPercent) > 0 || Number(item.discountAmount) > 0
  );
  const invDiscountAmt = Number(doc.invoiceDiscountAmount || 0);
  const lineDiscountTotal =
    doc.lineDiscountTotal !== undefined
      ? doc.lineDiscountTotal
      : Math.max(0, Number(doc.totalDiscount || 0) - invDiscountAmt);

  const hsnRows = computeHsnSummary(doc.items, doc.taxMode);

  const activeCustomEntries = customFieldsDef
    .filter((f) => f.active && f.showOnInvoice)
    .map((f) => {
      const val = doc.customFields[f.key];
      if (val === undefined || val === '' || val === false) return null;
      return {
        label: f.label,
        value: typeof val === 'boolean' ? 'Yes' : String(val),
      };
    })
    .filter((x): x is { label: string; value: string } => Boolean(x));

  const hasUpiId = Boolean(business.upiId && business.upiId.trim());
  const payableAmount =
    doc.kind === 'invoice'
      ? doc.balanceDue > 0
        ? doc.balanceDue
        : doc.grandTotal
      : doc.grandTotal;

  const upiUri = hasUpiId
    ? buildUpiPaymentUri(
        business.upiId.trim(),
        business.upiPayeeName || business.businessName,
        payableAmount,
        `${doc.number} ${doc.customer.name}`
      )
    : '';

  const hasBankDetails = Boolean(
    business.bankName?.trim() ||
      business.bankAccountNumber?.trim() ||
      business.bankIfsc?.trim()
  );

  const roundOffFormatted =
    doc.roundOff >= 0 ? `+${doc.roundOff.toFixed(2)}` : doc.roundOff.toFixed(2);

  const lbl = (en: string, hi: string) => (isBi ? `${en} / ${hi}` : en);

  const renderQrBlock = (compact = false) => {
    if (!hasUpiId) {
      if (!isAdminPreview) return null;
      return (
        <div className="no-print border border-dashed border-amber-400 bg-amber-50 text-amber-900 rounded-lg px-3 py-2 text-[10.5px] flex items-center gap-2 max-w-[230px]">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span className="font-semibold">Set UPI ID in Billing Setup</span>
        </div>
      );
    }

    const imgSize = compact ? (paperSize === '58mm' ? 74 : 86) : 96;
    return (
      <div
        className={`flex items-start gap-3 ${
          compact ? 'flex-col items-center text-center gap-1.5' : ''
        }`}
      >
        <RealUpiQrImage value={upiUri} size={imgSize} />
        <div className="text-[11px] leading-snug text-slate-700 space-y-0.5 min-w-0">
          <p className="font-bold text-[#0B1F4D]">
            {lbl('Scan & Pay via UPI', 'UPI से भुगतान करें')}
          </p>
          <p className="font-mono text-[10px] font-semibold text-slate-800 break-all">
            {business.upiId.trim()}
          </p>
          <p className="text-[10.5px] font-extrabold text-[#0B1F4D] tabular-nums">
            {doc.kind === 'invoice' && doc.balanceDue > 0
              ? `Pay Balance: ${formatINR(doc.balanceDue)}`
              : `Amount: ${formatINR(payableAmount)}`}
          </p>
          <p className="text-[9.5px] text-slate-500">GPay · PhonePe · Paytm · BHIM</p>
          {!compact && business.upiInstructions ? (
            <p className="text-[9.5px] text-slate-500 max-w-[210px] pt-0.5">
              {business.upiInstructions}
            </p>
          ) : null}
        </div>
      </div>
    );
  };

  const renderBankBlock = (bordered = true) => {
    if (!hasBankDetails) return null;
    return (
      <div
        className={`text-[11px] text-slate-600 space-y-0.5 ${
          bordered && hasUpiId ? 'sm:border-l sm:border-slate-200 sm:pl-3.5' : ''
        }`}
      >
        <p className="font-bold text-[#0B1F4D]">
          {lbl('Bank Transfer Details', 'बैंक विवरण')}
        </p>
        {business.bankName ? <p>Bank: {business.bankName}</p> : null}
        {business.bankAccountNumber ? (
          <p className="font-mono font-semibold text-slate-800">
            A/C: {business.bankAccountNumber}
          </p>
        ) : null}
        {business.bankIfsc ? (
          <p className="font-mono font-semibold text-slate-800">IFSC: {business.bankIfsc}</p>
        ) : null}
        {business.bankBranch ? <p>Branch: {business.bankBranch}</p> : null}
      </div>
    );
  };

  const renderHsnTable = (compact = false) => {
    if (!isGst || hsnRows.length === 0) return null;
    return (
      <div className={`border border-slate-200 rounded-lg overflow-hidden ${compact ? 'text-[10px]' : 'text-[11px]'}`}>
        <div className="bg-slate-100 px-3 py-1.5 font-bold text-[#0B1F4D] text-[10px] uppercase tracking-wider border-b border-slate-200">
          {lbl('HSN / SAC Tax Summary', 'HSN / SAC कर विवरण')}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-[10px] border-b border-slate-200">
                <th className="py-1.5 px-2.5 text-left font-bold">HSN / SAC</th>
                <th className="py-1.5 px-2.5 text-right font-bold">Taxable Value</th>
                {doc.taxMode === 'intra_state' ? (
                  <>
                    <th className="py-1.5 px-2.5 text-right font-bold">CGST</th>
                    <th className="py-1.5 px-2.5 text-right font-bold">SGST</th>
                  </>
                ) : (
                  <th className="py-1.5 px-2.5 text-right font-bold">IGST</th>
                )}
                <th className="py-1.5 px-2.5 text-right font-bold">Total Tax</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {hsnRows.map((row) => (
                <tr key={`${row.hsnSac}-${row.taxRate}`}>
                  <td className="py-1.5 px-2.5 font-mono font-semibold text-slate-800">
                    {row.hsnSac}
                  </td>
                  <td className="py-1.5 px-2.5 text-right text-slate-700">
                    {formatINR(row.taxableValue)}
                  </td>
                  {doc.taxMode === 'intra_state' ? (
                    <>
                      <td className="py-1.5 px-2.5 text-right text-slate-700">
                        {formatINR(row.cgstAmount)}{' '}
                        <span className="text-[9.5px] text-slate-500">({row.cgstRate}%)</span>
                      </td>
                      <td className="py-1.5 px-2.5 text-right text-slate-700">
                        {formatINR(row.sgstAmount)}{' '}
                        <span className="text-[9.5px] text-slate-500">({row.sgstRate}%)</span>
                      </td>
                    </>
                  ) : (
                    <td className="py-1.5 px-2.5 text-right text-slate-700">
                      {formatINR(row.igstAmount)}{' '}
                      <span className="text-[9.5px] text-slate-500">({row.igstRate}%)</span>
                    </td>
                  )}
                  <td className="py-1.5 px-2.5 text-right font-bold text-[#0B1F4D]">
                    {formatINR(row.totalTax)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSignatoryBlock = (compact = false) => {
    const hasSigOrStamp = Boolean(business.signatureUrl || business.stampUrl);
    return (
      <div className="text-right space-y-1 shrink-0">
        <div
          className={`flex items-end justify-end gap-3 ${
            compact ? 'min-h-[42px]' : 'min-h-[54px]'
          }`}
        >
          {business.stampUrl ? (
            <img
              src={business.stampUrl}
              alt="Company Stamp"
              referrerPolicy="no-referrer"
              className={`${compact ? 'h-11 w-11' : 'h-14 w-14'} object-contain opacity-90`}
            />
          ) : null}
          {business.signatureUrl ? (
            <img
              src={business.signatureUrl}
              alt="Authorized Signature"
              referrerPolicy="no-referrer"
              className={`${compact ? 'h-10 max-w-[115px]' : 'h-12 max-w-[140px]'} object-contain`}
            />
          ) : null}
          {!hasSigOrStamp ? <div className={compact ? 'h-9 w-36' : 'h-11 w-44'} /> : null}
        </div>
        <div className="border-t border-slate-400 pt-1.5 ml-auto w-44">
          <p className="text-xs font-extrabold text-[#0B1F4D]">
            {lbl('Authorized Signatory', 'अधिकृत हस्ताक्षर')}
          </p>
          <p className="text-[10.5px] font-semibold text-slate-600">
            {business.authorizedSignatory || `For ${business.businessName}`}
          </p>
        </div>
      </div>
    );
  };

  // =========================================================================
  // TEMPLATE 4: PIXEL-EXACT REPAIR & SERVICE INVOICE (A4)
  // =========================================================================
  if (templateId === 'repair_service_a4') {
    const repairStatusKey: RepairJobStatus =
      doc.repairStatus && REPAIR_STATUS_LABELS[doc.repairStatus]
        ? doc.repairStatus
        : 'ready_for_delivery';
    const customRepairText =
      typeof doc.customFields?.repair_status === 'string' && doc.customFields.repair_status.trim()
        ? doc.customFields.repair_status.trim()
        : '';
    const repairMeta = REPAIR_STATUS_LABELS[repairStatusKey];
    const displayRepairStatus = doc.repairStatus ? repairMeta.en : customRepairText || repairMeta.en;
    const repairPillColors =
      repairMeta.tone === 'green'
        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
        : repairMeta.tone === 'amber'
          ? 'bg-amber-50 border-amber-500 text-amber-800'
          : repairMeta.tone === 'blue'
            ? 'bg-sky-50 border-sky-500 text-sky-800'
            : 'bg-slate-100 border-slate-400 text-slate-700';

    const resolvedWarranty =
      (doc.warrantySummary || '').trim() ||
      (typeof doc.customFields?.warranty_period === 'string'
        ? doc.customFields.warranty_period.trim()
        : '') ||
      doc.items.find((i) => i.warranty?.trim())?.warranty?.trim() ||
      '15 Days Software Support';

    const resolvedPaymentMode = (
      doc.paymentModeLabel ||
      payments[0]?.method?.replace('_', ' ') ||
      (doc.paymentStatus === 'paid' ? 'CASH' : doc.paymentStatus)
    ).toUpperCase();

    const termsLines = (
      doc.terms ||
      business.termsAndConditions ||
      'This is a repair/service invoice.\nWarranty is valid for software support only.\nPhysical damage, virus or misuse is not covered under warranty.\nFor any support or issues, contact us at ' +
        business.phone
    )
      .split(/\r?\n/)
      .map((line) => line.replace(/^\d+\.\s*/, '').trim())
      .filter(Boolean);

    const repairBannerImg = '/src/assets/images/hero_laptop_repair_bench_1795570174243.jpg';
    const defaultItemThumb = '/src/assets/images/service_hardware_repair_1795320752475.jpg';

    const hasCustomOtherFields = activeCustomEntries.filter(
      (cf) =>
        !['repair status', 'warranty', 'warranty coverage'].includes(cf.label.trim().toLowerCase())
    );

    const servicesShowcase = [
      { icon: Laptop, label: 'Computer &\nLaptop Repair' },
      { icon: Database, label: 'Data\nRecovery' },
      { icon: Code2, label: 'Website &\nApp Development' },
      { icon: Megaphone, label: 'Digital\nMarketing' },
      { icon: Cog, label: 'Business\nAutomation' },
    ];

    const nameParts = (business.businessName || 'HK COMPUTERS').trim().split(/\s+/);
    const brandPrefix = nameParts[0] || 'HK';
    const brandRest = nameParts.slice(1).join(' ') || 'COMPUTERS';

    return (
      <div
        data-paper-size="A4"
        className="hk-print-sheet mx-auto max-w-[840px] bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-md overflow-hidden print:shadow-none print:border-0 print:rounded-none text-xs"
      >
        {/* TOP BRANDED HEADER WITH CURVED LAPTOP REPAIR BANNER */}
        <div className="relative bg-gradient-to-br from-[#F8FAFE] via-white to-[#F2F6FC] overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-7 px-6 pt-5 pb-4 z-10 space-y-2.5">
              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: primary }}
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-xs overflow-hidden border border-[#0B1F4D]/15"
                >
                  {business.logoUrl && business.logoUrl !== '/favicon.svg' ? (
                    <img
                      src={business.logoUrl}
                      alt={business.businessName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain bg-white p-1"
                    />
                  ) : (
                    <span
                      style={{ color: accent }}
                      className="text-xl font-black tracking-tight leading-none"
                    >
                      HK
                    </span>
                  )}
                </div>
                <div className="border-l-2 border-slate-200 pl-3 min-w-0">
                  <h2 className="text-2xl sm:text-[26px] font-black tracking-tight leading-none">
                    <span style={{ color: accent }}>{brandPrefix}</span>{' '}
                    <span style={{ color: primary }}>
                      {brandRest}
                      <sup className="text-[11px] font-bold ml-0.5">®</sup>
                    </span>
                  </h2>
                  <p className="text-[9.5px] font-extrabold tracking-[0.16em] uppercase text-[#0B1F4D]/80 mt-1">
                    {business.tagline || 'WE DESIGN | WE DEVELOP | WE DELIVER'}
                  </p>
                  <p className="text-[11.5px] font-extrabold text-[#0B1F4D] mt-0.5">
                    H K Computer Data Recovery &amp; IT Services
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-[11px] text-[#0B1F4D] font-semibold pt-0.5">
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#FF7A00] shrink-0 mt-0.5" />
                  <span>
                    {business.address}
                    {business.pincode ? ` – ${business.pincode}` : ''}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                    <span className="tabular-nums">{business.phone}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                    <span>{business.email}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5">
                  {business.website ? (
                    <p className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                      <span>{business.website.replace(/^https?:\/\//i, '')}</span>
                    </p>
                  ) : null}
                  {business.gstin ? (
                    <p className="text-[10.5px] font-bold text-[#0B1F4D]">
                      GSTIN: <span className="font-mono">{business.gstin}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Right Curved Repair Workbench Photo Banner */}
            <div className="hidden sm:block sm:col-span-5 relative min-h-[155px]">
              <svg
                viewBox="0 0 120 180"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute left-0 top-0 h-full w-16 z-20 pointer-events-none"
              >
                <path d="M0,0 L72,0 C18,52 12,132 52,180 L0,180 Z" fill="#F6F9FE" />
                <path
                  d="M72,0 C18,52 12,132 52,180 L38,180 C0,132 6,52 58,0 Z"
                  fill={accent}
                />
                <path
                  d="M58,0 C6,52 0,132 38,180 L28,180 C-10,132 -2,52 46,0 Z"
                  fill={primary}
                  opacity="0.12"
                />
              </svg>
              <img
                src={repairBannerImg}
                alt="Computer & Laptop Repair Services"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F4D]/25 via-transparent to-transparent" />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 space-y-3.5">
          {/* NAVY REPAIR INVOICE RIBBON */}
          <div
            style={{
              background: `linear-gradient(95deg, ${primary} 0%, #143578 58%, ${primary} 100%)`,
            }}
            className="rounded-xl px-5 py-3 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-center gap-3.5">
              <div
                style={{ backgroundColor: accent }}
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-xs"
              >
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black tracking-wide leading-none uppercase">
                  {doc.badge || 'REPAIR INVOICE'}
                </p>
                <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-slate-200 mt-1">
                  {copyLabel || 'ORIGINAL FOR RECIPIENT'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:border-l sm:border-white/25 sm:pl-5">
              <div className="w-10 h-10 rounded-full bg-[#FF7A00]/20 border border-[#FF7A00]/60 flex items-center justify-center shrink-0">
                <Laptop className="w-5 h-5 text-[#FF9B3D]" />
              </div>
              <div className="leading-tight">
                <p className="text-xs font-extrabold text-white">Computer &amp; Laptop</p>
                <p className="text-xs font-semibold text-slate-200">Repair Services</p>
              </div>
            </div>
          </div>

          {/* SPLIT BILL TO & INVOICE DETAILS CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            {/* Left: Bill To Card */}
            <div className="sm:col-span-6 rounded-xl border border-[#DCE5F2] bg-gradient-to-br from-[#F9FBFF] to-[#F1F6FE] overflow-hidden">
              <div
                style={{
                  background: `linear-gradient(90deg, ${accent} 0%, #FF9F43 45%, #F1F6FE 85%)`,
                }}
                className="px-3.5 py-1.5 flex items-center gap-2 text-white font-extrabold text-xs"
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>{lbl('Bill To:', 'ग्राहक विवरण:')}</span>
              </div>
              <div className="px-4 py-3 space-y-1 text-[11.5px]">
                <p className="text-base font-black text-[#0B1F4D] leading-snug">
                  {doc.customer.name || 'Walk-in Customer'}
                </p>
                {doc.customer.businessName ? (
                  <p className="font-bold text-[#0B1F4D]/85">{doc.customer.businessName}</p>
                ) : null}
                {doc.customer.address ? (
                  <p className="flex items-start gap-1.5 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-[#FF7A00] shrink-0 mt-0.5" />
                    <span>{doc.customer.address}</span>
                  </p>
                ) : null}
                <p className="flex items-center gap-1.5 text-slate-700">
                  <Phone className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                  <span>
                    Mobile:{' '}
                    <strong className="text-[#0B1F4D] tabular-nums">
                      {doc.customer.phone || '—'}
                    </strong>
                  </span>
                </p>
                <p className="flex items-center gap-1.5 text-slate-700">
                  <MapIcon className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                  <span>
                    Place of Supply:{' '}
                    <strong className="text-[#0B1F4D]">
                      {doc.customer.state || business.state}
                      {doc.customer.stateCode ? ` (${doc.customer.stateCode})` : ''}
                    </strong>
                  </span>
                </p>
                {doc.customer.gstin ? (
                  <p className="text-[11px] font-bold text-[#0B1F4D] pt-0.5">
                    GSTIN: <span className="font-mono">{doc.customer.gstin}</span>
                  </p>
                ) : null}
              </div>
            </div>

            {/* Right: Invoice Details Card */}
            <div className="sm:col-span-6 rounded-xl border border-[#DCE5F2] bg-white overflow-hidden">
              <div className="px-3.5 py-1.5 bg-gradient-to-r from-[#FFF1E2] to-[#FAFBFD] border-b border-[#EFE3D5] flex items-center gap-2">
                <span
                  style={{ backgroundColor: accent }}
                  className="w-5 h-5 rounded flex items-center justify-center text-white shrink-0"
                >
                  <FileText className="w-3 h-3" />
                </span>
                <span className="font-extrabold text-xs text-[#9A3412]">
                  {lbl('Invoice Details', 'इनवॉइस विवरण')}
                </span>
              </div>
              <div className="px-4 py-3 space-y-2 text-xs tabular-nums">
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5 text-slate-600 font-semibold">Invoice No.</span>
                  <span className="col-span-1 text-slate-400 font-bold">:</span>
                  <span className="col-span-6 text-right font-mono font-extrabold text-[#0B1F4D]">
                    {doc.number}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5 text-slate-600 font-semibold">
                    {lbl('Invoice Date', 'दिनांक')}
                  </span>
                  <span className="col-span-1 text-slate-400 font-bold">:</span>
                  <span className="col-span-6 text-right font-extrabold text-[#0B1F4D]">
                    {formatNiceDate(doc.issueDate)}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5 text-slate-600 font-semibold">{doc.dueDateLabel}</span>
                  <span className="col-span-1 text-slate-400 font-bold">:</span>
                  <span className="col-span-6 text-right font-extrabold text-[#0B1F4D]">
                    {formatNiceDate(doc.dueDate)}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-5 text-slate-600 font-semibold">Payment Mode</span>
                  <span className="col-span-1 text-slate-400 font-bold">:</span>
                  <span className="col-span-6 flex items-center justify-end gap-1.5 font-extrabold text-[#0B1F4D]">
                    <Banknote className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                    <span>{resolvedPaymentMode}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* REPAIR STATUS & WARRANTY HORIZONTAL BAR */}
          <div className="rounded-xl border border-[#DCE5F2] bg-[#FAFBFD] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Settings className="w-4 h-4 text-[#FF7A00] shrink-0" />
              <span className="font-extrabold text-[#D95B00]">Repair Status:</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-bold text-[11px] ${repairPillColors}`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{displayRepairStatus}</span>
              </span>
            </div>

            <div className="hidden sm:block h-4 w-px bg-amber-300/80" />

            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FF7A00] shrink-0" />
              <span className="font-extrabold text-[#D95B00]">Warranty:</span>
              <span className="font-bold text-[#0B1F4D]">{resolvedWarranty}</span>
            </div>
          </div>

          {/* EXTRA CUSTOM FIELDS (Device Model, Technician, Serial/IMEI) IF POPULATED */}
          {hasCustomOtherFields.length > 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2 flex flex-wrap gap-x-5 gap-y-1 text-[11px]">
              {hasCustomOtherFields.map((cf) => (
                <span key={cf.label} className="text-slate-600">
                  <strong className="text-[#0B1F4D]">{cf.label}:</strong> {cf.value}
                </span>
              ))}
            </div>
          ) : null}

          {/* SERVICE & REPAIR LINE ITEMS TABLE */}
          <div className="rounded-xl border border-[#DCE5F2] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr
                    style={{ backgroundColor: primary }}
                    className="text-white text-[11px] font-bold"
                  >
                    <th className="py-2.5 px-3 text-center w-10">#</th>
                    <th className="py-2.5 px-3 text-left">
                      {lbl('Description (Service)', 'सेवा / विवरण')}
                    </th>
                    {isGst ? <th className="py-2.5 px-2.5 text-center">HSN/SAC</th> : null}
                    <th className="py-2.5 px-3 text-center w-16">{lbl('Qty', 'मात्रा')}</th>
                    <th className="py-2.5 px-3 text-right w-24">{lbl('Rate (₹)', 'दर (₹)')}</th>
                    {isGst ? <th className="py-2.5 px-2.5 text-right w-16">GST</th> : null}
                    <th className="py-2.5 px-3 text-right w-28">{lbl('Amount (₹)', 'राशि (₹)')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums bg-white">
                  {doc.items.map((item, idx) => (
                    <tr key={item.id} className="align-middle">
                      <td className="py-3.5 px-3 text-center font-bold text-[#0B1F4D] border-r border-slate-100">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3 border-r border-slate-100">
                        <div className="flex items-start gap-3">
                          <img
                            src={item.imageUrl || defaultItemThumb}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-16 h-12 rounded-lg object-cover border border-slate-200 bg-slate-50 shrink-0"
                          />
                          <div className="min-w-0 space-y-1">
                            <p className="text-[13px] font-extrabold text-[#0B1F4D] leading-snug">
                              {item.name}
                            </p>
                            {item.description ? (
                              <p className="text-[11px] text-slate-600 leading-relaxed">
                                {item.description}
                              </p>
                            ) : null}
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {item.warranty ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-bold text-[#0B1F4D]">
                                  <Settings className="w-3 h-3 text-[#0B1F4D] shrink-0" />
                                  <span>Warranty: {item.warranty}</span>
                                </span>
                              ) : null}
                              {item.serialOrImei ? (
                                <span className="text-[10px] font-mono font-semibold text-slate-600">
                                  SN: {item.serialOrImei}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </td>
                      {isGst ? (
                        <td className="py-3 px-2.5 text-center font-mono text-[11px] text-slate-600 border-r border-slate-100">
                          {item.hsnSac || '—'}
                        </td>
                      ) : null}
                      <td className="py-3 px-3 text-center text-sm font-bold text-[#0B1F4D] border-r border-slate-100">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-3 text-right text-sm font-semibold text-slate-800 border-r border-slate-100">
                        {item.unitPrice.toLocaleString('en-IN')}
                      </td>
                      {isGst ? (
                        <td className="py-3 px-2.5 text-right text-[11px] font-semibold text-slate-700 border-r border-slate-100">
                          {item.taxRate}%
                        </td>
                      ) : null}
                      <td className="py-3 px-3 text-right text-sm font-black text-[#0B1F4D]">
                        {item.lineTotal.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {isGst && hsnRows.length > 0 ? <div>{renderHsnTable(false)}</div> : null}

          {/* SCAN & PAY (UPI) + SUBTOTAL / GRAND TOTAL / AMOUNT IN WORDS */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            {/* Left: Scan & Pay UPI Card */}
            <div className="sm:col-span-6 rounded-xl border border-[#DCE5F2] bg-white p-3.5 flex flex-col justify-between space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: accent }}
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0"
                  >
                    <QrCode className="w-3 h-3" />
                  </span>
                  <span className="font-extrabold text-xs text-[#0B1F4D]">
                    {lbl('Scan & Pay (UPI)', 'स्कैन करें और UPI से भुगतान करें')}
                  </span>
                </div>
                <span className="font-black italic tracking-tight text-sm text-[#0B1F4D]">
                  UPI<span className="text-[#16A34A] not-italic ml-0.5">▸</span>
                </span>
              </div>

              {hasUpiId ? (
                <div className="flex items-center gap-3.5">
                  <RealUpiQrImage value={upiUri} size={92} />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="rounded-lg bg-[#F4F7FC] border border-[#E2E8F0] px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        UPI ID
                      </p>
                      <p className="font-mono text-xs font-extrabold text-[#0B1F4D] break-all">
                        {business.upiId.trim()}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
                      <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[#0B1F4D]">
                        <span className="text-[#4285F4]">G</span> Pay
                      </span>
                      <span className="px-2 py-0.5 rounded bg-purple-50 border border-purple-200 text-[#5F259F]">
                        PhonePe
                      </span>
                      <span className="px-2 py-0.5 rounded bg-sky-50 border border-sky-200 text-[#002970]">
                        Pay<span className="text-[#00BAF2]">tm</span>
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3 py-3 text-[11px] text-amber-900">
                  <p className="font-bold">UPI QR ready once UPI ID is configured</p>
                  <p className="text-[10.5px] text-amber-800 mt-0.5">
                    Set your business UPI ID in Billing Settings to embed a live scannable payment QR here.
                  </p>
                </div>
              )}
            </div>

            {/* Right: Totals + Orange Grand Total + Amount in Words */}
            <div className="sm:col-span-6 rounded-xl border border-[#DCE5F2] bg-white overflow-hidden flex flex-col justify-between">
              <div className="px-4 py-2.5 space-y-1.5 text-xs tabular-nums">
                <div className="flex justify-between items-center text-slate-700 font-semibold">
                  <span>{lbl('Sub Total', 'उप-योग')}</span>
                  <span className="font-extrabold text-[#0B1F4D] text-sm">
                    {formatINR(doc.subtotal, false)}
                  </span>
                </div>
                {doc.totalDiscount > 0 ? (
                  <div className="flex justify-between items-center text-emerald-700 font-semibold">
                    <span>Discount</span>
                    <span>-{formatINR(doc.totalDiscount)}</span>
                  </div>
                ) : null}
                {isGst && doc.cgstTotal > 0 ? (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>CGST</span>
                      <span>{formatINR(doc.cgstTotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>SGST</span>
                      <span>{formatINR(doc.sgstTotal)}</span>
                    </div>
                  </>
                ) : null}
                {isGst && doc.igstTotal > 0 ? (
                  <div className="flex justify-between text-slate-600">
                    <span>IGST</span>
                    <span>{formatINR(doc.igstTotal)}</span>
                  </div>
                ) : null}
                {Math.abs(doc.roundOff) > 0.001 ? (
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>Round Off</span>
                    <span>{roundOffFormatted}</span>
                  </div>
                ) : null}
              </div>

              <div className="mx-3 rounded-lg bg-gradient-to-r from-[#FFE3BF] via-[#FFDCAA] to-[#FFD294] border border-[#F5B971] px-3.5 py-2 flex items-center justify-between tabular-nums">
                <span className="text-sm font-black text-[#0B1F4D]">
                  {lbl('Grand Total', 'कुल योग')}
                </span>
                <span className="text-lg font-black text-[#0B1F4D]">
                  {formatINR(doc.grandTotal, false)}
                </span>
              </div>

              {doc.kind === 'invoice' && doc.balanceDue > 0 ? (
                <div className="px-4 pt-2 flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-emerald-700 font-bold">
                    Paid: {formatINR(doc.paidAmount)}
                  </span>
                  <span className="text-red-700 font-extrabold">
                    Balance Due: {formatINR(doc.balanceDue)}
                  </span>
                </div>
              ) : null}

              <div className="px-4 py-2.5 text-[11px]">
                <p className="font-extrabold text-[#0B1F4D]">
                  {lbl('Amount in Words:', 'शब्दों में राशि:')}
                </p>
                <p className="italic font-bold text-[#0B1F4D] mt-0.5">
                  {amountToWordsINR(doc.grandTotal)}.
                </p>
              </div>
            </div>
          </div>

          {/* OUR SERVICES SHOWCASE STRIP */}
          <div className="rounded-xl border border-[#DCE5F2] bg-white overflow-hidden flex flex-col sm:flex-row items-stretch">
            <div
              style={{
                background: `linear-gradient(135deg, ${primary} 0%, #15357A 100%)`,
                borderRight: `4px solid ${accent}`,
              }}
              className="px-4 py-3 flex items-center justify-center sm:w-32 shrink-0"
            >
              <span className="text-xs font-black text-white tracking-wide whitespace-nowrap">
                Our Services
              </span>
            </div>
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 py-2">
              {servicesShowcase.map((svc) => {
                const Icon = svc.icon;
                return (
                  <div
                    key={svc.label}
                    className="px-2 py-1.5 flex flex-col items-center justify-center text-center gap-1"
                  >
                    <Icon className="w-5 h-5 text-[#FF7A00] shrink-0" />
                    <p className="text-[10px] font-extrabold text-[#0B1F4D] leading-tight whitespace-pre-line">
                      {svc.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TERMS & CONDITIONS + AUTHORIZED SIGNATURE */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-12 gap-5 items-end">
            <div className="sm:col-span-7 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#FF7A00] shrink-0" />
                <p className="text-xs font-extrabold text-[#0B1F4D]">
                  {lbl('Terms & Conditions:', 'नियम व शर्तें:')}
                </p>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-700 pl-1">
                {termsLines.slice(0, 6).map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF7A00] shrink-0 mt-1.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              {doc.notes ? (
                <p className="text-[10.5px] text-slate-600 pt-1">
                  <strong className="text-[#0B1F4D]">Notes:</strong> {doc.notes}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-5 sm:border-l sm:border-slate-200 sm:pl-5 flex flex-col items-end justify-end text-center">
              <div className="flex items-end justify-center gap-3 min-h-[54px] w-48">
                {business.stampUrl ? (
                  <img
                    src={business.stampUrl}
                    alt="Company Stamp"
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 object-contain opacity-90"
                  />
                ) : null}
                {business.signatureUrl ? (
                  <img
                    src={business.signatureUrl}
                    alt="Authorized Signature"
                    referrerPolicy="no-referrer"
                    className="h-12 max-w-[140px] object-contain"
                  />
                ) : null}
              </div>
              <div className="border-t border-slate-400 pt-1.5 w-48 text-center">
                <p className="text-[11px] font-bold text-[#0B1F4D]">
                  {lbl('Authorized Signature', 'अधिकृत हस्ताक्षर')}
                </p>
                <p
                  style={{ color: accent }}
                  className="text-xs font-black tracking-wide uppercase mt-0.5"
                >
                  {business.businessName || 'HK COMPUTERS'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CURVED NAVY & ORANGE FOOTER WAVE */}
        <div
          style={{
            background: `linear-gradient(90deg, ${accent} 0%, ${primary} 12%, ${primary} 88%, ${accent} 100%)`,
          }}
          className="px-6 py-3.5 text-center flex items-center justify-center gap-3 mt-2"
        >
          <span className="hidden sm:inline-block h-[2px] w-16 bg-[#FF9B3D]/80 rounded-full" />
          <p className="text-sm font-extrabold text-white tracking-wide">
            Thank You for Choosing{' '}
            <span style={{ color: '#FF9B3D' }}>{business.businessName || 'HK COMPUTERS'}</span>
          </p>
          <span className="hidden sm:inline-block h-[2px] w-16 bg-[#FF9B3D]/80 rounded-full" />
        </div>
      </div>
    );
  }

  // =========================================================================
  // TEMPLATE 3: THERMAL POS RECEIPT (58mm / 80mm)
  // =========================================================================
  if (templateId === 'thermal_receipt') {
    const is58 = paperSize === '58mm';
    const widthStyle = is58 ? '216px' : '296px';
    return (
      <div
        data-paper-size={is58 ? '58mm' : '80mm'}
        style={{ width: widthStyle, maxWidth: '100%' }}
        className={`hk-print-sheet mx-auto bg-white text-black font-mono ${
          is58 ? 'text-[10px] p-2' : 'text-[11px] p-3'
        } leading-tight border border-slate-300 shadow-sm overflow-hidden break-words print:shadow-none print:border-0`}
      >
        <div className="text-center pb-2 border-b border-dashed border-black space-y-0.5">
          <p className={`${is58 ? 'text-xs' : 'text-sm'} font-black tracking-tight uppercase`}>
            {business.businessName}
          </p>
          {business.tagline ? <p className="text-[8.5px] font-semibold">{business.tagline}</p> : null}
          <p className="text-[9.5px] break-words">{business.address}</p>
          <p className="text-[9.5px]">Ph: {business.phone}</p>
          {business.gstin ? (
            <p className="text-[9.5px] font-bold">GSTIN: {business.gstin}</p>
          ) : null}
          {business.pan ? <p className="text-[9.5px]">PAN: {business.pan}</p> : null}
        </div>

        <div className="text-center py-1.5 border-b border-dashed border-black">
          <p className="text-[11px] font-extrabold uppercase">{doc.badge}</p>
          {copyLabel ? <p className="text-[8.5px] font-bold mt-0.5">{copyLabel}</p> : null}
        </div>

        <div className="py-1.5 border-b border-dashed border-black text-[9.5px] space-y-0.5">
          <div className="flex justify-between gap-1">
            <span>No:</span>
            <span className="font-bold text-right truncate">{doc.number}</span>
          </div>
          <div className="flex justify-between gap-1">
            <span>Date:</span>
            <span>{doc.issueDate}</span>
          </div>
          <div className="flex justify-between gap-1">
            <span>Customer:</span>
            <span className="font-bold text-right truncate">{doc.customer.name}</span>
          </div>
          {doc.customer.phone ? (
            <div className="flex justify-between gap-1">
              <span>Phone:</span>
              <span className="text-right truncate">{doc.customer.phone}</span>
            </div>
          ) : null}
          {doc.customer.gstin ? (
            <div className="flex justify-between gap-1">
              <span>GSTIN:</span>
              <span className="font-bold text-right truncate">{doc.customer.gstin}</span>
            </div>
          ) : null}
          {doc.referenceInvoiceNumber ? (
            <div className="flex justify-between gap-1">
              <span>Ref Bill:</span>
              <span className="font-bold text-right truncate">{doc.referenceInvoiceNumber}</span>
            </div>
          ) : null}
          {doc.deliveryStatus ? (
            <div className="flex justify-between gap-1">
              <span>Delivery:</span>
              <span className="font-bold uppercase text-right truncate">
                {DELIVERY_STATUS_LABELS[doc.deliveryStatus]?.en || doc.deliveryStatus}
              </span>
            </div>
          ) : null}
          {activeCustomEntries.map((cf) => (
            <div key={cf.label} className="flex justify-between gap-1">
              <span className="shrink-0">{cf.label}:</span>
              <span className="text-right truncate">{cf.value}</span>
            </div>
          ))}
        </div>

        <table className="w-full table-fixed text-[9.5px] my-1.5">
          <thead>
            <tr className="border-b border-dashed border-black">
              <th className="text-left py-1 w-[56%]">Item</th>
              <th className="text-right py-1 w-[14%]">Qty</th>
              <th className="text-right py-1 w-[30%]">Amt</th>
            </tr>
          </thead>
          <tbody>
            {doc.items.map((item) => (
              <tr key={item.id} className="border-b border-dotted border-slate-300 align-top">
                <td className="py-1 pr-1 break-words">
                  <div className="font-bold break-words">{item.name}</div>
                  <div className="text-[8.5px] text-slate-600">
                    @{item.unitPrice.toFixed(2)}
                    {item.discountPercent > 0 ? ` -${item.discountPercent}%` : ''}
                    {isGst && item.taxRate > 0 ? ` · ${item.taxRate}%` : ''}
                  </div>
                  {item.serialOrImei ? (
                    <div className="text-[8.5px] text-slate-700 break-all">
                      SN: {item.serialOrImei}
                    </div>
                  ) : null}
                </td>
                <td className="text-right py-1 tabular-nums">{item.quantity}</td>
                <td className="text-right py-1 font-bold tabular-nums">
                  {item.lineTotal.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pt-1.5 border-t border-dashed border-black space-y-0.5 text-[9.5px] tabular-nums">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{doc.subtotal.toFixed(2)}</span>
          </div>
          {lineDiscountTotal > 0 ? (
            <div className="flex justify-between">
              <span>Item Disc</span>
              <span>-{lineDiscountTotal.toFixed(2)}</span>
            </div>
          ) : null}
          {invDiscountAmt > 0 ? (
            <div className="flex justify-between">
              <span>Bill Disc</span>
              <span>-{invDiscountAmt.toFixed(2)}</span>
            </div>
          ) : null}
          {isGst && doc.cgstTotal > 0 ? (
            <>
              <div className="flex justify-between">
                <span>CGST</span>
                <span>{doc.cgstTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST</span>
                <span>{doc.sgstTotal.toFixed(2)}</span>
              </div>
            </>
          ) : null}
          {isGst && doc.igstTotal > 0 ? (
            <div className="flex justify-between">
              <span>IGST</span>
              <span>{doc.igstTotal.toFixed(2)}</span>
            </div>
          ) : null}
          <div className="flex justify-between">
            <span>Round Off</span>
            <span>{roundOffFormatted}</span>
          </div>
          <div className="flex justify-between text-[11.5px] font-black pt-1 border-t border-dashed border-black">
            <span>TOTAL</span>
            <span>{formatINR(doc.grandTotal)}</span>
          </div>
          {doc.kind === 'invoice' ? (
            <>
              <div className="flex justify-between pt-0.5">
                <span>Paid</span>
                <span>{formatINR(doc.paidAmount)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Balance</span>
                <span>{formatINR(doc.balanceDue)}</span>
              </div>
              <div className="flex justify-between uppercase text-[8.5px] pt-0.5">
                <span>Status</span>
                <span className="font-bold">{doc.paymentStatus}</span>
              </div>
            </>
          ) : null}
        </div>

        {(hasUpiId || isAdminPreview) ? (
          <div className="mt-2 pt-2 border-t border-dashed border-black flex flex-col items-center">
            {renderQrBlock(true)}
          </div>
        ) : null}

        <div className="mt-2 pt-2 border-t border-dashed border-black text-center text-[9px] space-y-0.5">
          <p className="font-bold">{business.thankYouMessage || 'Thank you for your business!'}</p>
          <p className="break-all">{business.website}</p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TEMPLATE 2: MINIMAL PROFESSIONAL INVOICE (A4 / A5)
  // =========================================================================
  if (templateId === 'minimal_a4_a5') {
    const isA5 = paperSize === 'A5';
    return (
      <div
        data-paper-size={isA5 ? 'A5' : 'A4'}
        className={`hk-print-sheet mx-auto bg-white text-slate-900 border border-slate-200 shadow-sm print:shadow-none print:border-0 ${
          isA5 ? 'max-w-[560px] p-5 text-[11px]' : 'max-w-[820px] p-8 text-xs'
        }`}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            {business.logoUrl ? (
              <img
                src={business.logoUrl}
                alt={business.businessName}
                referrerPolicy="no-referrer"
                className={`${isA5 ? 'w-9 h-9' : 'w-11 h-11'} object-contain rounded-lg border border-slate-200 p-1 shrink-0`}
              />
            ) : null}
            <div>
              <h2
                style={{ color: primary }}
                className={`${isA5 ? 'text-base' : 'text-xl'} font-extrabold tracking-tight`}
              >
                {business.businessName}
              </h2>
              <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                {business.tagline}
              </p>
              <p className="text-[11px] text-slate-600 mt-1">
                {business.address} · {business.phone} · {business.email}
              </p>
              {(business.gstin || business.pan) ? (
                <p className="text-[11px] font-semibold text-slate-800 mt-0.5">
                  {business.gstin
                    ? `GSTIN: ${business.gstin} (State: ${business.stateCode})`
                    : ''}
                  {business.gstin && business.pan ? '  ·  ' : ''}
                  {business.pan ? `PAN: ${business.pan}` : ''}
                </p>
              ) : null}
            </div>
          </div>

          <div className="text-right shrink-0">
            <p
              style={{ color: accent }}
              className="text-xs font-extrabold tracking-[0.14em] uppercase"
            >
              {doc.badge}
            </p>
            {copyLabel ? (
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">
                {copyLabel}
              </p>
            ) : null}
            <p className="text-base font-extrabold text-slate-900 font-mono tabular-nums mt-0.5">
              {doc.number}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {lbl('Date', 'दिनांक')}: {doc.issueDate}
            </p>
            <p className="text-[11px] text-slate-500 tabular-nums">
              {doc.dueDateLabel}: {doc.dueDate}
            </p>
          </div>
        </div>

        {/* Customer & Custom Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-slate-200">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              {lbl('Billed To', 'ग्राहक विवरण')}
            </p>
            <p className="font-bold text-slate-900 text-sm">{doc.customer.name}</p>
            {doc.customer.businessName ? (
              <p className="font-semibold text-slate-700">{doc.customer.businessName}</p>
            ) : null}
            {doc.customer.address ? (
              <p className="text-slate-600 mt-0.5">{doc.customer.address}</p>
            ) : null}
            <p className="text-slate-600 mt-0.5">
              {doc.customer.phone}
              {doc.customer.email ? ` · ${doc.customer.email}` : ''}
            </p>
            {doc.customer.gstin ? (
              <p className="text-slate-800 font-semibold mt-0.5">
                Customer GSTIN: {doc.customer.gstin}
              </p>
            ) : null}
          </div>

          <div className="sm:text-right space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {lbl('Status & Details', 'स्थिति व विवरण')}
            </p>
            <p className="text-xs font-bold uppercase text-slate-800">
              Status:{' '}
              <span
                className={
                  doc.paymentStatus === 'paid' || doc.paymentStatus === 'approved'
                    ? 'text-emerald-700'
                    : doc.paymentStatus === 'cancelled' || doc.paymentStatus === 'rejected'
                      ? 'text-red-700'
                      : 'text-amber-700'
                }
              >
                {doc.paymentStatus}
              </span>
            </p>
            {doc.referenceInvoiceNumber ? (
              <p className="text-[11px] text-slate-700">
                <span className="font-semibold text-slate-800">Ref Invoice:</span>{' '}
                <span className="font-mono font-bold">{doc.referenceInvoiceNumber}</span>
              </p>
            ) : null}
            {doc.deliveryStatus ? (
              <p className="text-[11px] text-slate-700">
                <span className="font-semibold text-slate-800">Delivery Status:</span>{' '}
                <span className="font-bold uppercase text-[#0B1F4D]">
                  {DELIVERY_STATUS_LABELS[doc.deliveryStatus]?.en || doc.deliveryStatus}
                </span>
              </p>
            ) : null}
            {activeCustomEntries.map((cf) => (
              <p key={cf.label} className="text-[11px] text-slate-600">
                <span className="font-semibold text-slate-800">{cf.label}:</span> {cf.value}
              </p>
            ))}
          </div>
        </div>

        {/* Line Items Table */}
        <div className="py-4 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-900 text-left text-[10px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-2">#</th>
                <th className="py-2 pr-2">{lbl('Item / Service', 'विवरण')}</th>
                {isGst ? <th className="py-2 px-2">HSN/SAC</th> : null}
                <th className="py-2 px-2 text-right">{lbl('Qty', 'मात्रा')}</th>
                <th className="py-2 px-2 text-right">{lbl('Rate', 'दर')}</th>
                {hasLineDiscount ? <th className="py-2 px-2 text-right">Disc%</th> : null}
                {isGst ? <th className="py-2 px-2 text-right">GST</th> : null}
                <th className="py-2 pl-2 text-right">{lbl('Total', 'राशि')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 tabular-nums">
              {doc.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-2 text-slate-500">{idx + 1}</td>
                  <td className="py-2.5 pr-2">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    {item.description ? (
                      <p className="text-[10px] text-slate-500">{item.description}</p>
                    ) : null}
                    {item.serialOrImei || item.warranty ? (
                      <p className="text-[10px] text-slate-600 mt-0.5">
                        {item.serialOrImei ? `SN/IMEI: ${item.serialOrImei}` : ''}
                        {item.serialOrImei && item.warranty ? ' · ' : ''}
                        {item.warranty ? `Warranty: ${item.warranty}` : ''}
                      </p>
                    ) : null}
                  </td>
                  {isGst ? (
                    <td className="py-2.5 px-2 text-slate-600 font-mono">{item.hsnSac || '—'}</td>
                  ) : null}
                  <td className="py-2.5 px-2 text-right">{item.quantity}</td>
                  <td className="py-2.5 px-2 text-right">{formatINR(item.unitPrice)}</td>
                  {hasLineDiscount ? (
                    <td className="py-2.5 px-2 text-right">
                      {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                    </td>
                  ) : null}
                  {isGst ? <td className="py-2.5 px-2 text-right">{item.taxRate}%</td> : null}
                  <td className="py-2.5 pl-2 text-right font-bold text-slate-900">
                    {formatINR(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* HSN-wise Tax Summary */}
        {isGst && hsnRows.length > 0 ? <div className="pb-4">{renderHsnTable(isA5)}</div> : null}

        {/* Totals, UPI QR & Bank */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 pt-4 border-t border-slate-200 items-start">
          <div className="sm:col-span-7 space-y-3">
            <p className="text-[11px] text-slate-600">
              <span className="font-semibold text-slate-800">
                {lbl('Amount in Words', 'शब्दों में राशि')}:{' '}
              </span>
              {amountToWordsINR(doc.grandTotal)}
            </p>
            {(hasUpiId || hasBankDetails || isAdminPreview) ? (
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                {renderQrBlock(false)}
                {renderBankBlock(true)}
              </div>
            ) : null}
            {doc.notes ? (
              <p className="text-[11px] text-slate-600">
                <span className="font-semibold text-slate-800">Notes: </span>
                {doc.notes}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-5 space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span>{lbl('Subtotal', 'उप-योग')}</span>
              <span>{formatINR(doc.subtotal)}</span>
            </div>
            {lineDiscountTotal > 0 ? (
              <div className="flex justify-between text-slate-600">
                <span>Item Discount</span>
                <span>-{formatINR(lineDiscountTotal)}</span>
              </div>
            ) : null}
            {invDiscountAmt > 0 ? (
              <div className="flex justify-between text-slate-600">
                <span>
                  Invoice Discount
                  {doc.invoiceDiscountType === 'percent' && doc.invoiceDiscountValue
                    ? ` (${doc.invoiceDiscountValue}%)`
                    : ''}
                </span>
                <span>-{formatINR(invDiscountAmt)}</span>
              </div>
            ) : null}
            {isGst ? (
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value</span>
                <span>{formatINR(doc.taxableValue)}</span>
              </div>
            ) : null}
            {isGst && doc.cgstTotal > 0 ? (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>CGST</span>
                  <span>{formatINR(doc.cgstTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST</span>
                  <span>{formatINR(doc.sgstTotal)}</span>
                </div>
              </>
            ) : null}
            {isGst && doc.igstTotal > 0 ? (
              <div className="flex justify-between text-slate-600">
                <span>IGST</span>
                <span>{formatINR(doc.igstTotal)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-slate-500">
              <span>{lbl('Round Off', 'राउंड ऑफ')}</span>
              <span>{roundOffFormatted}</span>
            </div>
            <div
              style={{ borderColor: primary, color: primary }}
              className="flex justify-between text-sm font-extrabold pt-2 border-t-2"
            >
              <span>{lbl('Grand Total', 'कुल योग')}</span>
              <span>{formatINR(doc.grandTotal)}</span>
            </div>
            {doc.kind === 'invoice' ? (
              <>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>{lbl('Paid', 'भुगतान')}</span>
                  <span>{formatINR(doc.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold">
                  <span>{lbl('Balance Due', 'शेष राशि')}</span>
                  <span>{formatINR(doc.balanceDue)}</span>
                </div>
              </>
            ) : null}
          </div>
        </div>

        {/* Footer & Signatory */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between gap-4 text-[10.5px] text-slate-500 items-end">
          <div className="max-w-md whitespace-pre-line">
            <p className="font-bold text-slate-700 mb-1">
              {lbl('Terms & Conditions', 'नियम व शर्तें')}
            </p>
            {doc.terms || business.termsAndConditions}
          </div>
          {renderSignatoryBlock(isA5)}
        </div>
      </div>
    );
  }

  // =========================================================================
  // TEMPLATE 1: PREMIUM GST INVOICE — A4 (SIGNATURE HK COMPUTERS DESIGN)
  // =========================================================================
  return (
    <div
      data-paper-size="A4"
      className="hk-print-sheet mx-auto max-w-[840px] bg-white text-slate-900 border border-slate-200 rounded-xl shadow-sm overflow-hidden print:shadow-none print:border-0 print:rounded-none text-xs"
    >
      {/* Crisp White Top Header matching Image 1 */}
      <div className="px-7 pt-6 pb-4 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={business.logoUrl || '/assets/hk-logo.png'}
              alt={business.businessName}
              referrerPolicy="no-referrer"
              className="h-12 sm:h-14 w-auto object-contain shrink-0"
            />
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-none text-[#0B1F4B]">
                {business.businessName}
                <sup className="text-[11px] font-bold ml-0.5">®</sup>
              </h2>
              <p className="text-[10px] font-extrabold tracking-[0.14em] uppercase text-[#0B1F4B]/75 mt-1">
                {business.tagline || 'WE DESIGN | WE DEVELOP | WE DELIVER'}
              </p>
              {(business.gstin || business.pan) ? (
                <p className="text-[10.5px] font-bold text-[#0B1F4B] mt-1">
                  {business.gstin
                    ? `GSTIN: ${business.gstin}${business.stateCode ? ` (State: ${business.stateCode})` : ''}`
                    : ''}
                  {business.gstin && business.pan ? '  |  ' : ''}
                  {business.pan ? `PAN: ${business.pan}` : ''}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1 text-[11px] text-[#0B1F4B] font-semibold shrink-0">
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
              <span>
                {business.address}
                {business.pincode ? ` — ${business.pincode}` : ''}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
              <span>{business.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
              <span>{business.email}</span>
            </p>
            {business.website ? (
              <p className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
                <span>{business.website}</span>
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Deep Navy Title Banner with Orange Accent Edges matching Image 1 */}
      <div className="px-7">
        <div
          style={{
            background: `linear-gradient(90deg, ${accent} 0%, ${primary} 14%, ${primary} 86%, ${accent} 100%)`,
          }}
          className="rounded-lg py-2.5 px-5 text-center text-white flex flex-col items-center justify-center shadow-xs"
        >
          <p className="text-base sm:text-lg font-extrabold tracking-wide leading-tight">
            {doc.taxMode !== 'non_gst' && doc.kind === 'invoice' && doc.badge === 'TAX INVOICE'
              ? 'Tax Invoice (GST)'
              : doc.badge}
          </p>
          {copyLabel ? (
            <p className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-amber-200 mt-0.5">
              {copyLabel}
            </p>
          ) : null}
        </div>
      </div>

      <div className="px-7 py-5 space-y-4">
        {/* Customer & Invoice Metadata Row matching Image 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
          <div className="sm:col-span-7 space-y-0.5">
            <p className="text-[11px] font-extrabold text-[#0B1F4B]">
              {lbl('Bill To:', 'ग्राहक विवरण:')}
            </p>
            <p className="text-sm font-extrabold text-[#0B1F4B]">{doc.customer.name}</p>
            {doc.customer.businessName ? (
              <p className="text-xs font-bold text-slate-700">{doc.customer.businessName}</p>
            ) : null}
            {doc.customer.address ? (
              <p className="text-xs text-slate-600">{doc.customer.address}</p>
            ) : null}
            <p className="text-xs text-slate-700">
              Mobile: <span className="font-semibold">{doc.customer.phone || '—'}</span>
              {doc.customer.email ? ` · ${doc.customer.email}` : ''}
            </p>
            <p className="text-[11px] text-slate-600">
              Place of Supply:{' '}
              <span className="font-semibold text-slate-800">{doc.customer.state || business.state}</span>
              {doc.customer.stateCode ? ` (${doc.customer.stateCode})` : ''}
            </p>
            {doc.customer.gstin ? (
              <p className="text-xs font-bold text-[#0B1F4B]">
                GSTIN: <span className="font-mono">{doc.customer.gstin}</span>
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-5 space-y-1 text-xs tabular-nums">
            <div className="flex justify-between gap-3">
              <span className="font-bold text-[#0B1F4B]">Invoice No.:</span>
              <span className="font-mono font-extrabold text-[#0B1F4B]">{doc.number}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="font-bold text-[#0B1F4B]">{lbl('Date:', 'दिनांक:')}</span>
              <span className="font-semibold text-slate-800">{doc.issueDate}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="font-bold text-[#0B1F4B]">{doc.dueDateLabel}:</span>
              <span className="font-semibold text-slate-800">{doc.dueDate}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="font-bold text-[#0B1F4B]">Payment Mode:</span>
              <span className="font-bold uppercase text-slate-800">
                {payments[0]?.method?.replace('_', ' ') || (doc.paymentStatus === 'paid' ? 'UPI / Paid' : doc.paymentStatus)}
              </span>
            </div>
            {doc.referenceInvoiceNumber ? (
              <div className="flex justify-between gap-3">
                <span className="font-bold text-[#0B1F4B]">Ref Invoice:</span>
                <span className="font-mono font-bold text-[#0B1F4B]">{doc.referenceInvoiceNumber}</span>
              </div>
            ) : null}
            {doc.deliveryStatus ? (
              <div className="flex justify-between gap-3">
                <span className="font-bold text-[#0B1F4B]">Delivery:</span>
                <span className="font-extrabold uppercase text-[#FF6A13]">
                  {DELIVERY_STATUS_LABELS[doc.deliveryStatus]?.en || doc.deliveryStatus}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Dynamic Custom Fields Strip */}
        {activeCustomEntries.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border border-slate-200 rounded-lg px-4 py-2 bg-[#F8FAFD]">
            {activeCustomEntries.map((cf) => (
              <div key={cf.label}>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {cf.label}
                </p>
                <p className="text-xs font-bold text-[#0B1F4B] mt-0.5 break-words">{cf.value}</p>
              </div>
            ))}
          </div>
        ) : null}

        {/* Line Items Table matching Image 1 */}
        <div className="border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr
                style={{ backgroundColor: primary }}
                className="text-white text-[11px] font-bold"
              >
                <th className="py-2.5 px-3 text-left w-9">#</th>
                <th className="py-2.5 px-3 text-left">
                  {lbl('Description', 'उत्पाद / सेवा विवरण')}
                </th>
                {isGst ? <th className="py-2.5 px-2 text-left">HSN/SAC</th> : null}
                <th className="py-2.5 px-2 text-center">{lbl('Qty', 'मात्रा')}</th>
                <th className="py-2.5 px-2 text-right">{lbl('Rate (₹)', 'दर')}</th>
                {hasLineDiscount ? <th className="py-2.5 px-2 text-right">Disc%</th> : null}
                {isGst ? <th className="py-2.5 px-2 text-center">Tax</th> : null}
                <th className="py-2.5 px-3 text-right">{lbl('Amount (₹)', 'राशि')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 tabular-nums">
              {doc.items.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 1 ? 'bg-[#F8FAFD]' : 'bg-white'}>
                  <td className="py-2.5 px-3 font-semibold text-slate-600">{idx + 1}</td>
                  <td className="py-2.5 px-3">
                    <p className="font-bold text-[#0B1F4B]">{item.name}</p>
                    {item.description ? (
                      <p className="text-[10.5px] text-slate-500 mt-0.5">{item.description}</p>
                    ) : null}
                    {item.serialOrImei || item.warranty ? (
                      <p className="text-[10px] font-semibold text-slate-600 mt-0.5">
                        {item.serialOrImei ? `Serial / IMEI: ${item.serialOrImei}` : ''}
                        {item.serialOrImei && item.warranty ? '  |  ' : ''}
                        {item.warranty ? `Warranty: ${item.warranty}` : ''}
                      </p>
                    ) : null}
                  </td>
                  {isGst ? (
                    <td className="py-2.5 px-2 font-mono text-[11px] text-slate-600">{item.hsnSac || '—'}</td>
                  ) : null}
                  <td className="py-2.5 px-2 text-center font-semibold">{item.quantity}</td>
                  <td className="py-2.5 px-2 text-right">{item.unitPrice.toLocaleString('en-IN')}</td>
                  {hasLineDiscount ? (
                    <td className="py-2.5 px-2 text-right text-slate-600">
                      {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                    </td>
                  ) : null}
                  {isGst ? (
                    <td className="py-2.5 px-2 text-center font-semibold text-slate-700">
                      {item.taxRate}%
                    </td>
                  ) : null}
                  <td className="py-2.5 px-3 text-right font-extrabold text-[#0B1F4B]">
                    {item.lineTotal.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* HSN-Wise Tax Summary Table on GST Invoices */}
        {renderHsnTable(false)}

        {/* Middle Split: UPI Scan & Pay (left) + Totals & Orange Grand Total (right) matching Image 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start pt-1">
          <div className="sm:col-span-7 space-y-3">
            {(hasUpiId || hasBankDetails || isAdminPreview) ? (
              <div className="flex flex-wrap items-center gap-4">
                {renderQrBlock(false)}
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold text-[#0B1F4B]">Scan &amp; Pay (UPI)</p>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-[#0B1F4B] border border-slate-200">
                      G Pay
                    </span>
                    <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                      PhonePe
                    </span>
                    <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                      Paytm
                    </span>
                  </div>
                  {renderBankBlock(true)}
                </div>
              </div>
            ) : null}

            <div className="bg-[#F8FAFD] border border-slate-200 rounded-lg px-3.5 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {lbl('Amount In Words', 'कुल राशि (शब्दों में)')}
              </p>
              <p className="text-[11px] font-bold text-[#0B1F4B] mt-0.5">
                {amountToWordsINR(doc.grandTotal)}
              </p>
            </div>

            {payments.length > 0 ? (
              <div className="border border-slate-200 rounded-lg p-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Recorded Payments
                </p>
                <div className="space-y-1 text-[11px] tabular-nums">
                  {payments.map((p) => (
                    <div key={p.id} className="flex justify-between text-slate-700">
                      <span>
                        {p.receiptNumber} · {p.paidAt} · {p.method.toUpperCase()}
                        {p.referenceNo ? ` (${p.referenceNo})` : ''}
                      </span>
                      <span className="font-bold text-emerald-700">{formatINR(p.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Totals Box with Vibrant Orange Grand Total Bar matching Image 1 */}
          <div className="sm:col-span-5 space-y-2 tabular-nums">
            <div className="space-y-1.5 text-xs px-1">
              <div className="flex justify-between text-slate-700">
                <span className="font-semibold">{lbl('Sub Total', 'उप-योग')}</span>
                <span className="font-extrabold text-[#0B1F4B]">{formatINR(doc.subtotal)}</span>
              </div>
              {lineDiscountTotal > 0 ? (
                <div className="flex justify-between text-slate-600">
                  <span>Item Discount</span>
                  <span className="font-semibold text-red-600">-{formatINR(lineDiscountTotal)}</span>
                </div>
              ) : null}
              {invDiscountAmt > 0 ? (
                <div className="flex justify-between text-slate-600">
                  <span>
                    Invoice Discount
                    {doc.invoiceDiscountType === 'percent' && doc.invoiceDiscountValue
                      ? ` (${doc.invoiceDiscountValue}%)`
                      : ''}
                  </span>
                  <span className="font-semibold text-red-600">-{formatINR(invDiscountAmt)}</span>
                </div>
              ) : null}
              {isGst && doc.taxMode === 'intra_state' ? (
                <>
                  <div className="flex justify-between text-slate-700">
                    <span>CGST</span>
                    <span className="font-bold text-[#0B1F4B]">{formatINR(doc.cgstTotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>SGST</span>
                    <span className="font-bold text-[#0B1F4B]">{formatINR(doc.sgstTotal)}</span>
                  </div>
                </>
              ) : isGst && doc.taxMode === 'inter_state' ? (
                <div className="flex justify-between text-slate-700">
                  <span>IGST</span>
                  <span className="font-bold text-[#0B1F4B]">{formatINR(doc.igstTotal)}</span>
                </div>
              ) : null}
              {Math.abs(doc.roundOff) > 0.001 ? (
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>{lbl('Round Off', 'राउंड ऑफ')}</span>
                  <span>{roundOffFormatted}</span>
                </div>
              ) : null}
            </div>

            <div
              style={{
                background: `linear-gradient(90deg, ${accent} 0%, #FF8A00 100%)`,
              }}
              className="rounded-lg px-4 py-2.5 text-white flex items-center justify-between shadow-xs"
            >
              <span className="text-xs sm:text-sm font-extrabold">
                {lbl('Grand Total', 'कुल योग')}
              </span>
              <span className="text-base sm:text-lg font-extrabold">{formatINR(doc.grandTotal)}</span>
            </div>

            {doc.kind === 'invoice' ? (
              <div className="px-2 pt-1 space-y-1 text-[11px]">
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>{lbl('Paid / Advance', 'भुगतान / एडवांस')}</span>
                  <span>{formatINR(doc.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-[#0B1F4B] font-extrabold">
                  <span>{lbl('Balance Due', 'शेष राशि')}</span>
                  <span>{formatINR(doc.balanceDue)}</span>
                </div>
              </div>
            ) : null}

            {/* Authorized Signature right under Grand Total matching Image 1 */}
            <div className="pt-3 flex justify-end">{renderSignatoryBlock(false)}</div>
          </div>
        </div>
      </div>

      {/* Bottom Terms + Navy Ribbon "Thank You for Choosing HK COMPUTERS" matching Image 1 */}
      <div className="mt-2 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="px-7 pb-5 space-y-1 text-[10.5px] text-slate-600 flex-1">
          {doc.notes ? (
            <p className="text-slate-700">
              <span className="font-extrabold text-[#0B1F4B]">Notes: </span>
              {doc.notes}
            </p>
          ) : null}
          <p className="font-extrabold text-[#0B1F4B]">
            {lbl('Terms & Conditions:', 'नियम व शर्तें:')}
          </p>
          <p className="whitespace-pre-line leading-relaxed">
            {doc.terms || business.termsAndConditions}
          </p>
        </div>

        <div
          style={{ backgroundColor: primary }}
          className="sm:rounded-tl-2xl border-t-4 border-[#FF6A13] px-6 py-3 text-center text-white shrink-0"
        >
          <p className="text-[11px] font-bold text-white/95 leading-tight">
            {business.thankYouMessage || 'Thank You for Choosing'}
          </p>
          <p className="text-xs font-black tracking-wide text-[#FF8A00] mt-0.5 uppercase">
            {business.businessName}
          </p>
        </div>
      </div>
    </div>
  );
}

interface InvoicePreviewModalProps {
  doc: InvoiceRenderDoc;
  business: BillingBusinessSettings;
  customFieldsDef: BillingCustomField[];
  payments?: BillingPayment[];
  initialTemplate?: InvoiceTemplateId;
  initialPaperSize?: InvoicePaperSize;
  isSamplePreview?: boolean;
  justSavedBanner?: boolean;
  onClose: () => void;
  onDuplicate?: () => void;
  onRotateToken?: () => Promise<string | null>;
}

export function InvoicePreviewModal({
  doc,
  business,
  customFieldsDef,
  payments = [],
  initialTemplate,
  initialPaperSize,
  isSamplePreview = false,
  justSavedBanner = false,
  onClose,
  onDuplicate,
  onRotateToken,
}: InvoicePreviewModalProps) {
  const [templateId, setTemplateId] = useState<InvoiceTemplateId>(
    initialTemplate || business.defaultTemplate || 'premium_gst_a4'
  );
  const [paperSize, setPaperSize] = useState<InvoicePaperSize>(
    initialPaperSize || business.defaultPaperSize || 'A4'
  );
  const [copyLabel, setCopyLabel] = useState<InvoiceCopyLabel>('ORIGINAL FOR RECIPIENT');
  const [printLang, setPrintLang] = useState<InvoicePrintLang>('en');
  const [shareToken, setShareToken] = useState(doc.shareToken);
  const [copied, setCopied] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [gstWarnAction, setGstWarnAction] = useState<'print' | 'pdf' | null>(null);

  const shareUrl = `${window.location.origin}/invoice/${shareToken}`;
  const isMissingGstinOnGstBill = doc.taxMode !== 'non_gst' && !business.gstin?.trim();

  const handleTemplateSelect = (nextTpl: InvoiceTemplateId) => {
    setTemplateId(nextTpl);
    if (nextTpl === 'premium_gst_a4' || nextTpl === 'repair_service_a4') setPaperSize('A4');
    if (nextTpl === 'minimal_a4_a5' && !['A4', 'A5'].includes(paperSize)) setPaperSize('A4');
    if (nextTpl === 'thermal_receipt' && !['80mm', '58mm'].includes(paperSize)) setPaperSize('80mm');
  };

  const executePrint = () => {
    setGstWarnAction(null);
    window.print();
  };

  const executePdfDownload = async () => {
    setGstWarnAction(null);
    setDownloadingPdf(true);
    try {
      await downloadInvoicePdf({
        doc: { ...doc, shareToken },
        business,
        customFieldsDef,
        payments,
        templateId,
        paperSize,
        copyLabel,
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrintClick = () => {
    if (isMissingGstinOnGstBill && gstWarnAction !== 'print') {
      setGstWarnAction('print');
      return;
    }
    executePrint();
  };

  const handleDownloadPdfClick = () => {
    if (isMissingGstinOnGstBill && gstWarnAction !== 'pdf') {
      setGstWarnAction('pdf');
      return;
    }
    void executePdfDownload();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard fallback
    }
  };

  const handleRotate = async () => {
    if (!onRotateToken) return;
    setRotating(true);
    try {
      const next = await onRotateToken();
      if (next) setShareToken(next);
    } finally {
      setRotating(false);
    }
  };

  // Build mobile-compatible WhatsApp share message with bill link + direct UPI payment link
  const upiPayAmount =
    doc.kind === 'invoice'
      ? doc.balanceDue > 0
        ? doc.balanceDue
        : doc.grandTotal
      : doc.grandTotal;
  const directUpiLink = business.upiId?.trim()
    ? buildUpiPaymentUri(
        business.upiId.trim(),
        business.upiPayeeName || business.businessName,
        upiPayAmount,
        `${doc.number} ${doc.customer.name}`
      )
    : '';

  const waPhoneRaw = (doc.customer.whatsapp || doc.customer.phone || '').replace(/\D/g, '');
  const waPhone = waPhoneRaw.length === 10 ? `91${waPhoneRaw}` : waPhoneRaw;
  const waMessageParts = [
    `Namaste ${doc.customer.name},`,
    '',
    `Here is your ${doc.badge} (${doc.number}) from ${business.businessName}.`,
    `Total Amount: ${formatINR(doc.grandTotal)}`,
  ];
  if (doc.kind === 'invoice') {
    waMessageParts.push(`Paid: ${formatINR(doc.paidAmount)}`);
    waMessageParts.push(`Balance Due: ${formatINR(doc.balanceDue)}`);
  }
  if (!isSamplePreview) {
    waMessageParts.push('', `View / Download Bill PDF:`, shareUrl);
  }
  if (directUpiLink && upiPayAmount > 0) {
    waMessageParts.push('', `Pay via UPI (${business.upiId.trim()}):`, directUpiLink);
  }
  waMessageParts.push('', `Thank you — ${business.businessName}`);

  const waText = encodeURIComponent(waMessageParts.join('\n'));
  const waHref = waPhone
    ? `https://api.whatsapp.com/send?phone=${waPhone}&text=${waText}`
    : `https://api.whatsapp.com/send?text=${waText}`;

  const emailSubject = encodeURIComponent(`${doc.badge} ${doc.number} — ${business.businessName}`);
  const emailBody = encodeURIComponent(
    `Hello ${doc.customer.name},\n\nPlease find your ${doc.badge} (${doc.number}) from ${business.businessName}.\n\nGrand Total: ${formatINR(doc.grandTotal)}\nBalance Due: ${formatINR(doc.balanceDue)}${
      !isSamplePreview ? `\n\nView & Download Invoice Online:\n${shareUrl}` : ''
    }${directUpiLink ? `\n\nUPI Payment Link:\n${directUpiLink}` : ''}\n\nRegards,\n${business.businessName}\n${business.phone}`
  );
  const mailHref = `mailto:${encodeURIComponent(doc.customer.email || '')}?subject=${emailSubject}&body=${emailBody}`;

  return (
    <div className="hk-print-modal-root fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto p-2.5 sm:p-6 print:static print:bg-white print:p-0">
      <div className="max-w-5xl mx-auto space-y-4 print:max-w-none print:space-y-0">
        {/* Top Action & Template Switcher Toolbar (Hidden on Print) */}
        <div className="no-print bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-xl p-3.5 sm:p-4 space-y-3 shadow-xl">
          {justSavedBanner ? (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Saved successfully! Print, Download PDF, share on WhatsApp, or duplicate below.</span>
              </div>
            </div>
          ) : null}

          {isSamplePreview ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-500/30 text-sky-900 dark:text-sky-200 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Sample Bill Preview — dummy data only, NOT saved to database.</span>
            </div>
          ) : null}

          {isMissingGstinOnGstBill ? (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-200 text-xs">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Supplier GSTIN is blank</strong> in Billing Setup. Set your GSTIN before
                  issuing an official GST Tax Invoice.
                </span>
              </div>
              {gstWarnAction ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={gstWarnAction === 'print' ? executePrint : () => void executePdfDownload()}
                    className="px-3 min-h-[36px] rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                  >
                    {gstWarnAction === 'print' ? 'Print Anyway' : 'Download PDF Anyway'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGstWarnAction(null)}
                    className="px-2.5 min-h-[36px] rounded-md bg-white dark:bg-white/10 text-amber-900 dark:text-amber-200 border border-amber-300 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                {isSamplePreview ? 'Sample Print Preview' : 'Print Preview & Share'}
              </p>
              <h3 className="text-sm sm:text-base font-extrabold text-[#0B1F4D] dark:text-white truncate">
                {doc.number} — {doc.customer.name}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrintClick}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg text-xs font-bold text-white bg-[#0B1F4D] hover:bg-[#132f72] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={handleDownloadPdfClick}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg text-xs font-bold text-white bg-[#FF7A00] hover:bg-[#e56d00] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {downloadingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{downloadingPdf ? 'Generating...' : 'Download PDF'}</span>
              </button>
              <a
                href={sanitizeHref(waHref)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg text-xs font-bold text-white bg-[#15803D] hover:bg-[#166534] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={mailHref}
                className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg text-xs font-bold text-[#0B1F4D] dark:text-white bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4" />
                <span className="hidden sm:inline">Email</span>
              </a>
              {onDuplicate ? (
                <button
                  type="button"
                  onClick={onDuplicate}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg text-xs font-bold text-[#0B1F4D] dark:text-white border border-slate-200 dark:border-white/15 bg-white dark:bg-[#071124] hover:border-[#FF7A00] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Files className="w-4 h-4 text-[#FF7A00]" />
                  <span>Duplicate</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Template, Paper Size, Copy Label & Print Language Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#071124] border border-slate-200 dark:border-white/10 overflow-x-auto max-w-full">
                {(
                  [
                    ['premium_gst_a4', 'Premium GST'],
                    ['repair_service_a4', 'Repair Invoice'],
                    ['minimal_a4_a5', 'Minimal'],
                    ['thermal_receipt', 'Thermal'],
                  ] as [InvoiceTemplateId, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleTemplateSelect(id)}
                    className={`px-2.5 min-h-[36px] rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      templateId === id
                        ? 'bg-[#0B1F4D] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F4D] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {templateId === 'minimal_a4_a5' ? (
                <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                  {(['A4', 'A5'] as InvoicePaperSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPaperSize(sz)}
                      className={`px-2.5 min-h-[36px] rounded text-xs font-bold cursor-pointer ${
                        paperSize === sz
                          ? 'bg-[#FF7A00] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              ) : null}

              {templateId === 'thermal_receipt' ? (
                <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                  {(['80mm', '58mm'] as InvoicePaperSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPaperSize(sz)}
                      className={`px-2.5 min-h-[36px] rounded text-xs font-bold cursor-pointer ${
                        paperSize === sz
                          ? 'bg-[#FF7A00] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              ) : null}

              <select
                aria-label="Invoice copy label"
                value={copyLabel}
                onChange={(e) => setCopyLabel(e.target.value as InvoiceCopyLabel)}
                className="px-2.5 min-h-[44px] rounded-lg text-xs font-semibold border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#071124] text-[#0B1F4D] dark:text-white"
              >
                <option value="ORIGINAL FOR RECIPIENT">Original Copy</option>
                <option value="DUPLICATE FOR TRANSPORTER">Duplicate Copy</option>
                <option value="TRIPLICATE FOR SUPPLIER">Triplicate Copy</option>
                <option value="">No Copy Label</option>
              </select>

              <select
                aria-label="Print language"
                value={printLang}
                onChange={(e) => setPrintLang(e.target.value as InvoicePrintLang)}
                className="px-2.5 min-h-[44px] rounded-lg text-xs font-semibold border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#071124] text-[#0B1F4D] dark:text-white"
              >
                <option value="en">Print: English</option>
                <option value="bilingual">Print: EN + हिंदी</option>
              </select>
            </div>

            {!isSamplePreview ? (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-[#071124] border border-slate-200 dark:border-white/10 text-[11px] font-mono text-slate-600 dark:text-slate-300 max-w-[200px] sm:max-w-xs truncate">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{shareUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 px-2.5 min-h-[40px] rounded-lg text-xs font-bold border border-slate-200 dark:border-white/15 bg-white dark:bg-[#071124] text-[#0B1F4D] dark:text-white hover:border-[#FF7A00] cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy Link'}</span>
                </button>
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 min-h-[40px] rounded-lg text-xs font-bold border border-slate-200 dark:border-white/15 bg-white dark:bg-[#071124] text-[#0B1F4D] dark:text-white hover:border-[#FF7A00] whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open</span>
                </a>
                {onRotateToken ? (
                  <button
                    type="button"
                    disabled={rotating}
                    onClick={handleRotate}
                    title="Generate new secure link and invalidate previous link"
                    className="inline-flex items-center gap-1 px-2.5 min-h-[40px] rounded-lg text-xs font-bold border border-slate-200 dark:border-white/15 bg-white dark:bg-[#071124] text-slate-600 dark:text-slate-300 hover:text-[#FF7A00] cursor-pointer whitespace-nowrap disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${rotating ? 'animate-spin' : ''}`} />
                    <span>Rotate</span>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <QrCode className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
            <span>
              Customer link is read-only and never marks an invoice as paid automatically. Record
              verified payments inside Payments.
            </span>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="pb-6 print:pb-0 overflow-x-auto">
          <InvoiceDocumentSheet
            doc={{ ...doc, shareToken }}
            business={business}
            customFieldsDef={customFieldsDef}
            payments={payments}
            templateId={templateId}
            paperSize={paperSize}
            copyLabel={copyLabel}
            isAdminPreview={true}
            printLang={printLang}
          />
        </div>
      </div>
    </div>
  );
}

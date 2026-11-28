import type {
  BillingBusinessSettings,
  BillingCustomField,
  BillingDatabase,
  BillingInvoice,
  BillingInvoiceItem,
  BillingInvoiceType,
  BillingPricingMode,
  BillingProduct,
  BillingRolePermissions,
  BillingServiceItem,
  BillingStaffRole,
  BillingTaxMode,
  BillingTemplateConfig,
  HsnSummaryRow,
  InvoiceDiscountType,
  RepairJobStatus,
} from '../types/billing.ts';

export function round2(val: number): number {
  const num = Number.isFinite(val) ? val : 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export interface LineItemInput {
  id?: string;
  itemType: 'product' | 'service' | 'custom';
  refId?: string;
  name: string;
  description?: string;
  hsnSac?: string;
  serialOrImei?: string;
  warranty?: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  discountPercent?: number;
  taxRate?: number;
}

export interface CalculatedDocumentTotals {
  items: BillingInvoiceItem[];
  subtotal: number;
  lineDiscountTotal: number;
  invoiceDiscountType: InvoiceDiscountType;
  invoiceDiscountValue: number;
  invoiceDiscountAmount: number;
  totalDiscount: number;
  taxableValue: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  taxTotal: number;
  roundOff: number;
  grandTotal: number;
}

/**
 * Authoritative deterministic GST / Non-GST invoice calculation engine.
 * Supports optional invoice-level discount (₹ or %) applied BEFORE GST proportionally
 * across line items so GST & HSN-wise tax summaries stay 100% mathematically consistent.
 */
export function calculateDocumentTotals(
  rawItems: LineItemInput[],
  taxMode: BillingTaxMode,
  invoiceDiscountType: InvoiceDiscountType = 'amount',
  invoiceDiscountValue = 0,
  pricingMode: BillingPricingMode = 'tax_exclusive'
): CalculatedDocumentTotals {
  const validRaw = rawItems.filter((item) => item && String(item.name || '').trim().length > 0);
  const invDiscType: InvoiceDiscountType = invoiceDiscountType === 'percent' ? 'percent' : 'amount';
  const invDiscVal = Math.max(
    0,
    invDiscType === 'percent' ? Math.min(100, Number(invoiceDiscountValue) || 0) : Number(invoiceDiscountValue) || 0
  );
  const isTaxInclusive = pricingMode === 'tax_inclusive' && taxMode !== 'non_gst';

  // Pass 1: Line subtotals and line-level discounts
  const preliminary = validRaw.map((item, idx) => {
    const qty = Math.max(0.01, Math.min(100000, Number(item.quantity) || 1));
    const price = Math.max(0, Number(item.unitPrice) || 0);
    const discPct = Math.max(0, Math.min(100, Number(item.discountPercent) || 0));
    const effectiveTaxRate =
      taxMode === 'non_gst' ? 0 : Math.max(0, Math.min(100, Number(item.taxRate) || 0));

    const lineSubtotal = round2(qty * price);
    const discountAmount = round2((lineSubtotal * discPct) / 100);
    const netAfterLineDisc = round2(Math.max(0, lineSubtotal - discountAmount));

    return {
      item,
      idx,
      qty: round2(qty),
      price: round2(price),
      discPct: round2(discPct),
      effectiveTaxRate: round2(effectiveTaxRate),
      lineSubtotal,
      discountAmount,
      netAfterLineDisc,
    };
  });

  const subtotal = round2(preliminary.reduce((acc, p) => acc + p.lineSubtotal, 0));
  const lineDiscountTotal = round2(preliminary.reduce((acc, p) => acc + p.discountAmount, 0));
  const netBeforeInvoiceDiscount = round2(preliminary.reduce((acc, p) => acc + p.netAfterLineDisc, 0));

  const invoiceDiscountAmount =
    netBeforeInvoiceDiscount <= 0 || invDiscVal <= 0
      ? 0
      : invDiscType === 'percent'
        ? round2((netBeforeInvoiceDiscount * invDiscVal) / 100)
        : round2(Math.min(netBeforeInvoiceDiscount, invDiscVal));

  // Pass 2: Proportionally allocate invoice-level discount and compute GST (exclusive or inclusive)
  let taxableValue = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;
  let remainingInvDisc = invoiceDiscountAmount;

  const items: BillingInvoiceItem[] = preliminary.map((p, idx) => {
    let allocatedInvDisc = 0;
    if (invoiceDiscountAmount > 0 && netBeforeInvoiceDiscount > 0) {
      if (idx === preliminary.length - 1) {
        allocatedInvDisc = round2(Math.min(p.netAfterLineDisc, remainingInvDisc));
      } else {
        allocatedInvDisc = round2((p.netAfterLineDisc / netBeforeInvoiceDiscount) * invoiceDiscountAmount);
        allocatedInvDisc = Math.min(p.netAfterLineDisc, allocatedInvDisc);
        remainingInvDisc = round2(Math.max(0, remainingInvDisc - allocatedInvDisc));
      }
    }

    const netLineAmount = round2(Math.max(0, p.netAfterLineDisc - allocatedInvDisc));
    let lineTaxable = netLineAmount;
    let cgstAmount = 0;
    let sgstAmount = 0;
    let igstAmount = 0;
    let lineTotal = netLineAmount;

    if (isTaxInclusive && p.effectiveTaxRate > 0) {
      lineTaxable = round2(netLineAmount / (1 + p.effectiveTaxRate / 100));
      const extractedTax = round2(Math.max(0, netLineAmount - lineTaxable));
      if (taxMode === 'intra_state') {
        cgstAmount = round2(extractedTax / 2);
        sgstAmount = round2(extractedTax - cgstAmount);
      } else if (taxMode === 'inter_state') {
        igstAmount = extractedTax;
      }
      lineTotal = round2(lineTaxable + cgstAmount + sgstAmount + igstAmount);
    } else {
      if (taxMode === 'intra_state' && p.effectiveTaxRate > 0) {
        const halfRate = p.effectiveTaxRate / 2;
        cgstAmount = round2((lineTaxable * halfRate) / 100);
        sgstAmount = round2((lineTaxable * halfRate) / 100);
      } else if (taxMode === 'inter_state' && p.effectiveTaxRate > 0) {
        igstAmount = round2((lineTaxable * p.effectiveTaxRate) / 100);
      }
      lineTotal = round2(lineTaxable + cgstAmount + sgstAmount + igstAmount);
    }

    taxableValue = round2(taxableValue + lineTaxable);
    cgstTotal = round2(cgstTotal + cgstAmount);
    sgstTotal = round2(sgstTotal + sgstAmount);
    igstTotal = round2(igstTotal + igstAmount);

    return {
      id: p.item.id || `li-${p.idx + 1}`,
      itemType:
        p.item.itemType === 'product' || p.item.itemType === 'service' ? p.item.itemType : 'custom',
      refId: String(p.item.refId || ''),
      name: String(p.item.name || '').trim().slice(0, 220),
      description: String(p.item.description || '').trim().slice(0, 400),
      hsnSac: String(p.item.hsnSac || '').trim().slice(0, 30),
      serialOrImei: String(p.item.serialOrImei || '').trim().slice(0, 100),
      warranty: String(p.item.warranty || '').trim().slice(0, 80),
      imageUrl: String(p.item.imageUrl || '').trim().slice(0, 300),
      quantity: p.qty,
      unitPrice: p.price,
      discountPercent: p.discPct,
      taxRate: p.effectiveTaxRate,
      lineSubtotal: p.lineSubtotal,
      discountAmount: p.discountAmount,
      taxableValue: lineTaxable,
      cgstAmount,
      sgstAmount,
      igstAmount,
      lineTotal,
    };
  });

  const totalDiscount = round2(lineDiscountTotal + invoiceDiscountAmount);
  const taxTotal = round2(cgstTotal + sgstTotal + igstTotal);
  const rawGrand = round2(taxableValue + taxTotal);
  const grandTotal = Math.round(rawGrand);
  const roundOff = round2(grandTotal - rawGrand);

  return {
    items,
    subtotal,
    lineDiscountTotal,
    invoiceDiscountType: invDiscType,
    invoiceDiscountValue: round2(invDiscVal),
    invoiceDiscountAmount,
    totalDiscount,
    taxableValue,
    cgstTotal,
    sgstTotal,
    igstTotal,
    taxTotal,
    roundOff,
    grandTotal,
  };
}

/**
 * Group line items by HSN/SAC code and GST rate for GST-compliant HSN Tax Summary tables.
 */
export function computeHsnSummary(
  items: BillingInvoiceItem[],
  taxMode: BillingTaxMode
): HsnSummaryRow[] {
  if (taxMode === 'non_gst') return [];
  const map = new Map<string, HsnSummaryRow>();
  for (const item of items) {
    const code = (item.hsnSac || 'N/A').trim() || 'N/A';
    const rate = round2(Number(item.taxRate) || 0);
    const key = `${code}|${rate}`;
    const existing = map.get(key) || {
      hsnSac: code,
      taxRate: rate,
      taxableValue: 0,
      cgstRate: taxMode === 'intra_state' ? round2(rate / 2) : 0,
      cgstAmount: 0,
      sgstRate: taxMode === 'intra_state' ? round2(rate / 2) : 0,
      sgstAmount: 0,
      igstRate: taxMode === 'inter_state' ? rate : 0,
      igstAmount: 0,
      totalTax: 0,
    };
    existing.taxableValue = round2(existing.taxableValue + (Number(item.taxableValue) || 0));
    existing.cgstAmount = round2(existing.cgstAmount + (Number(item.cgstAmount) || 0));
    existing.sgstAmount = round2(existing.sgstAmount + (Number(item.sgstAmount) || 0));
    existing.igstAmount = round2(existing.igstAmount + (Number(item.igstAmount) || 0));
    existing.totalTax = round2(existing.cgstAmount + existing.sgstAmount + existing.igstAmount);
    map.set(key, existing);
  }
  return Array.from(map.values());
}

/**
 * Generates an in-memory sample GST invoice for template previews and "Preview Sample Bill"
 * without writing anything to the database.
 */
export function createSamplePreviewInvoice(settings: BillingBusinessSettings): BillingInvoice {
  const today = new Date().toISOString().slice(0, 10);
  const sampleItems: LineItemInput[] = [
    {
      id: 'sample-1',
      itemType: 'product',
      name: 'Dell Latitude 7390 Business Laptop',
      description: 'Intel Core i5 · 8GB DDR4 · 256GB NVMe SSD · 13.3" FHD',
      hsnSac: '84713010',
      serialOrImei: 'DL7390-IND-88412',
      warranty: '6 Months Store Warranty',
      quantity: 1,
      unitPrice: 18500,
      discountPercent: 0,
      taxRate: 18,
    },
    {
      id: 'sample-2',
      itemType: 'service',
      name: 'OS Installation, Drivers & Complete Setup',
      description: 'Windows 11 Pro configuration, office suite & security tuning',
      hsnSac: '998716',
      serialOrImei: '',
      warranty: '15 Days Support',
      quantity: 1,
      unitPrice: 499.5,
      discountPercent: 0,
      taxRate: 18,
    },
  ];
  const calc = calculateDocumentTotals(sampleItems, 'intra_state', 'amount', 0);
  const paidAmount = 10000;
  const balanceDue = round2(Math.max(0, calc.grandTotal - paidAmount));

  return {
    id: 'sample-preview',
    invoiceNumber: `${settings.numbering.gstPrefix || 'HK-INV-'}${settings.numbering.nextInvoiceSeq || 1001}`,
    invoiceType: 'gst_invoice',
    taxMode: 'intra_state',
    customerId: '',
    customerSnapshot: {
      name: 'Rajesh Sharma',
      phone: '+91 98260 12345',
      whatsapp: '919826012345',
      email: 'rajesh.sharma@example.in',
      businessName: 'Sharma Enterprises',
      gstin: '23AABCS1429B1Z5',
      address: 'Main Road, Badnagar, Ujjain, Madhya Pradesh 456771',
      state: settings.state || 'Madhya Pradesh',
      stateCode: settings.stateCode || '23',
    },
    issueDate: today,
    dueDate: today,
    items: calc.items,
    subtotal: calc.subtotal,
    lineDiscountTotal: calc.lineDiscountTotal,
    invoiceDiscountType: calc.invoiceDiscountType,
    invoiceDiscountValue: calc.invoiceDiscountValue,
    invoiceDiscountAmount: calc.invoiceDiscountAmount,
    totalDiscount: calc.totalDiscount,
    taxableValue: calc.taxableValue,
    cgstTotal: calc.cgstTotal,
    sgstTotal: calc.sgstTotal,
    igstTotal: calc.igstTotal,
    taxTotal: calc.taxTotal,
    roundOff: calc.roundOff,
    grandTotal: calc.grandTotal,
    advancePaid: paidAmount,
    paidAmount,
    balanceDue,
    paymentStatus: 'partial',
    templateId: settings.defaultTemplate || 'premium_gst_a4',
    paperSize: settings.defaultPaperSize || 'A4',
    customFields: {
      laptop_model: 'Dell Latitude 7390',
      warranty_period: '6 Months',
      technician_name: 'Hariom Kushwah',
    },
    notes: 'Sample bill preview — not saved to database.',
    terms: settings.termsAndConditions,
    shareToken: 'sample-preview-token',
    stockDeducted: false,
    deductedQuantities: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Generates an in-memory sample Repair Invoice preview showcasing the dedicated Repair Invoice template.
 */
export function createSampleRepairPreviewInvoice(settings: BillingBusinessSettings): BillingInvoice {
  const today = new Date().toISOString().slice(0, 10);
  const sampleItems: LineItemInput[] = [
    {
      id: 'sample-rep-1',
      itemType: 'service',
      name: 'OS Installation, Drivers & Complete Setup',
      description: 'Fresh Windows/Linux OS installation with essential drivers, security updates and optimization.',
      hsnSac: '998716',
      serialOrImei: '',
      warranty: '15 Days Software Support',
      imageUrl: '/src/assets/images/service_hardware_repair_1795320752475.jpg',
      quantity: 1,
      unitPrice: 500,
      discountPercent: 0,
      taxRate: 0,
    },
  ];
  const calc = calculateDocumentTotals(sampleItems, 'non_gst', 'amount', 0, 'tax_exclusive');

  return {
    id: 'sample-repair-preview',
    invoiceNumber: `${settings.numbering.repairPrefix || 'HK-REP-'}${settings.numbering.nextInvoiceSeq || 1001}`,
    invoiceType: 'repair_invoice',
    taxMode: 'non_gst',
    pricingMode: 'tax_exclusive',
    repairStatus: 'ready_for_delivery',
    warrantySummary: '15 Days Software Support',
    paymentModeLabel: 'CASH',
    customerId: '',
    customerSnapshot: {
      name: 'Hariom Kushwah',
      phone: '7770870765',
      whatsapp: '917770870765',
      email: 'info@hkcomputers.in',
      businessName: 'HK Computers',
      gstin: '',
      address: '10 Balaji Gali, Runija',
      state: settings.state || 'Madhya Pradesh',
      stateCode: settings.stateCode || '23',
    },
    issueDate: today,
    dueDate: today,
    items: calc.items,
    subtotal: calc.subtotal,
    lineDiscountTotal: calc.lineDiscountTotal,
    invoiceDiscountType: calc.invoiceDiscountType,
    invoiceDiscountValue: calc.invoiceDiscountValue,
    invoiceDiscountAmount: calc.invoiceDiscountAmount,
    totalDiscount: calc.totalDiscount,
    taxableValue: calc.taxableValue,
    cgstTotal: calc.cgstTotal,
    sgstTotal: calc.sgstTotal,
    igstTotal: calc.igstTotal,
    taxTotal: calc.taxTotal,
    roundOff: calc.roundOff,
    grandTotal: calc.grandTotal,
    advancePaid: calc.grandTotal,
    paidAmount: calc.grandTotal,
    balanceDue: 0,
    paymentStatus: 'paid',
    templateId: 'repair_service_a4',
    paperSize: 'A4',
    customFields: {
      repair_status: 'Ready for Delivery',
      warranty_period: '15 Days Software Support',
      technician_name: 'Hariom Kushwah',
    },
    notes: '',
    terms:
      'This is a repair/service invoice.\nWarranty is valid for software support only.\nPhysical damage, virus or misuse is not covered under warranty.\nFor any support or issues, contact us at +91 7400740765.',
    shareToken: 'sample-repair-token',
    stockDeducted: false,
    deductedQuantities: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function formatINR(amount: number, showDecimals = true): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n === 0) return '';
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return `${TENS[t]}${o ? ' ' + ONES[o] : ''}`;
}

export function amountToWordsINR(amount: number): string {
  const num = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  if (num === 0) return 'Rupees Zero Only';

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const hundred = Math.floor((num % 1000) / 100);
  const rest = num % 100;

  const parts: string[] = [];
  if (crore > 0) parts.push(`${twoDigitsToWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  if (rest > 0) parts.push(twoDigitsToWords(rest));

  return `Rupees ${parts.join(' ')} Only`;
}

export function buildUpiPaymentUri(
  upiId: string,
  payeeName: string,
  amount: number,
  note: string
): string {
  if (!upiId.trim()) return '';
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: payeeName.trim() || 'HK COMPUTERS',
    cu: 'INR',
  });
  if (amount > 0) params.set('am', round2(amount).toFixed(2));
  if (note.trim()) params.set('tn', note.trim().slice(0, 60));
  return `upi://pay?${params.toString()}`;
}

export const INVOICE_TYPE_LABELS: Record<BillingInvoiceType, { en: string; hi: string; badge: string }> = {
  gst_invoice: { en: 'GST Tax Invoice', hi: 'जीएसटी टैक्स इनवॉइस', badge: 'TAX INVOICE' },
  non_gst_invoice: { en: 'Non-GST Invoice', hi: 'नॉन-जीएसटी इनवॉइस', badge: 'BILL OF SUPPLY' },
  cash_memo: { en: 'Cash Memo', hi: 'कैश मेमो', badge: 'CASH MEMO' },
  credit_note: { en: 'Sales Return / Credit Note', hi: 'सेल्स रिटर्न / क्रेडिट नोट', badge: 'CREDIT NOTE' },
  delivery_challan: { en: 'Delivery Challan', hi: 'डिलीवरी चालान', badge: 'DELIVERY CHALLAN' },
  service_invoice: { en: 'Service Invoice', hi: 'सर्विस इनवॉइस', badge: 'SERVICE INVOICE' },
  product_invoice: { en: 'Product Invoice', hi: 'प्रोडक्ट इनवॉइस', badge: 'PRODUCT INVOICE' },
  laptop_sales: { en: 'Laptop Sales Invoice', hi: 'लैपटॉप सेल्स इनवॉइस', badge: 'LAPTOP SALES' },
  computer_sales: { en: 'Computer Sales Invoice', hi: 'कंप्यूटर सेल्स इनवॉइस', badge: 'COMPUTER SALES' },
  repair_invoice: { en: 'Repair & Service Invoice', hi: 'रिपेयर इनवॉइस', badge: 'REPAIR INVOICE' },
  proforma_invoice: { en: 'Proforma Invoice', hi: 'प्रोफॉर्मा इनवॉइस', badge: 'PROFORMA INVOICE' },
  payment_receipt: { en: 'Payment Receipt', hi: 'पेमेंट रसीद', badge: 'PAYMENT RECEIPT' },
};

export const DELIVERY_STATUS_LABELS: Record<
  'pending' | 'dispatched' | 'in_transit' | 'delivered' | 'returned',
  { en: string; hi: string }
> = {
  pending: { en: 'Pending', hi: 'पेंडिंग' },
  dispatched: { en: 'Dispatched', hi: 'डिस्पैच किया गया' },
  in_transit: { en: 'In Transit', hi: 'रास्ते में' },
  delivered: { en: 'Delivered', hi: 'डिलीवर हो गया' },
  returned: { en: 'Returned', hi: 'वापस आया' },
};

export const REPAIR_STATUS_LABELS: Record<
  RepairJobStatus,
  { en: string; hi: string; tone: 'green' | 'amber' | 'blue' | 'slate' }
> = {
  received: { en: 'Received', hi: 'प्राप्त हुआ', tone: 'slate' },
  diagnosing: { en: 'Diagnosing', hi: 'जाँच जारी', tone: 'blue' },
  parts_ordered: { en: 'Parts Ordered', hi: 'पार्ट्स ऑर्डर किए', tone: 'amber' },
  in_repair: { en: 'In Repair', hi: 'रिपेयर जारी', tone: 'amber' },
  quality_tested: { en: 'Quality Tested', hi: 'टेस्टिंग पूर्ण', tone: 'blue' },
  ready_for_delivery: { en: 'Ready for Delivery', hi: 'डिलीवरी के लिए तैयार', tone: 'green' },
  delivered: { en: 'Delivered', hi: 'डिलीवर हो गया', tone: 'green' },
};

export const BILLING_ROLE_META: Record<
  BillingStaffRole,
  { label: string; description: string }
> = {
  super_admin: {
    label: 'Super Admin',
    description: 'Full access to CMS, Billing, Staff/RBAC, Settings, Audit Trail & Backups',
  },
  admin: {
    label: 'Admin',
    description: 'Full Billing operations, Invoices, Catalog, Stock, CRM, Purchases & Reports',
  },
  billing_operator: {
    label: 'Billing Operator',
    description: 'Create/edit Invoices, Repair Bills, Quotations, Customers & record Payments',
  },
  inventory_manager: {
    label: 'Inventory Manager',
    description: 'Manage Products, Services, Stock Movements, Serials, Suppliers & Purchases',
  },
  accountant: {
    label: 'Accountant',
    description: 'Manage Expenses, Payments, Supplier Settlements, Reports & Audit Trail',
  },
};

export function getRolePermissions(role: BillingStaffRole = 'super_admin'): BillingRolePermissions {
  switch (role) {
    case 'super_admin':
      return {
        canManageStaff: true,
        canManageSettings: true,
        canManageInvoices: true,
        canDeleteInvoices: true,
        canManualInvoiceNumber: true,
        canManageInventory: true,
        canManageCustomers: true,
        canManageFinance: true,
        canViewReports: true,
        canManageCms: true,
      };
    case 'admin':
      return {
        canManageStaff: false,
        canManageSettings: true,
        canManageInvoices: true,
        canDeleteInvoices: true,
        canManualInvoiceNumber: true,
        canManageInventory: true,
        canManageCustomers: true,
        canManageFinance: true,
        canViewReports: true,
        canManageCms: true,
      };
    case 'billing_operator':
      return {
        canManageStaff: false,
        canManageSettings: false,
        canManageInvoices: true,
        canDeleteInvoices: false,
        canManualInvoiceNumber: false,
        canManageInventory: false,
        canManageCustomers: true,
        canManageFinance: true,
        canViewReports: false,
        canManageCms: false,
      };
    case 'inventory_manager':
      return {
        canManageStaff: false,
        canManageSettings: false,
        canManageInvoices: false,
        canDeleteInvoices: false,
        canManualInvoiceNumber: false,
        canManageInventory: true,
        canManageCustomers: false,
        canManageFinance: false,
        canViewReports: true,
        canManageCms: false,
      };
    case 'accountant':
      return {
        canManageStaff: false,
        canManageSettings: false,
        canManageInvoices: false,
        canDeleteInvoices: false,
        canManualInvoiceNumber: false,
        canManageInventory: false,
        canManageCustomers: false,
        canManageFinance: true,
        canViewReports: true,
        canManageCms: false,
      };
    default:
      return {
        canManageStaff: false,
        canManageSettings: false,
        canManageInvoices: false,
        canDeleteInvoices: false,
        canManualInvoiceNumber: false,
        canManageInventory: false,
        canManageCustomers: false,
        canManageFinance: false,
        canViewReports: false,
        canManageCms: false,
      };
  }
}

export function getInvoicePrefix(
  invoiceType: BillingInvoiceType,
  numbering: BillingBusinessSettings['numbering']
): string {
  switch (invoiceType) {
    case 'gst_invoice':
      return numbering.gstPrefix || 'HK-INV-';
    case 'non_gst_invoice':
      return numbering.nonGstPrefix || 'HK-NG-';
    case 'cash_memo':
      return numbering.cashMemoPrefix || 'HK-CM-';
    case 'credit_note':
      return numbering.creditNotePrefix || 'HK-CN-';
    case 'delivery_challan':
      return numbering.deliveryChallanPrefix || 'HK-DC-';
    case 'service_invoice':
      return numbering.servicePrefix || 'HK-SRV-';
    case 'product_invoice':
      return numbering.productPrefix || 'HK-PRD-';
    case 'laptop_sales':
      return numbering.laptopPrefix || 'HK-LTP-';
    case 'computer_sales':
      return numbering.computerPrefix || 'HK-CMP-';
    case 'repair_invoice':
      return numbering.repairPrefix || 'HK-REP-';
    case 'proforma_invoice':
      return numbering.proformaPrefix || 'HK-PRO-';
    case 'payment_receipt':
      return numbering.receiptPrefix || 'HK-RCP-';
    default:
      return 'HK-INV-';
  }
}

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function createInitialBillingDatabase(): BillingDatabase {
  const now = new Date().toISOString();

  const settings: BillingBusinessSettings = {
    businessName: 'HK COMPUTERS',
    tagline: 'WE DESIGN | WE DEVELOP | WE DELIVER',
    logoUrl: '/favicon.svg',
    address: 'Runija, Badnagar, Ujjain, Madhya Pradesh, India',
    city: 'Ujjain',
    state: 'Madhya Pradesh',
    stateCode: '23',
    pincode: '456776',
    phone: '+91 7400740765',
    whatsapp: '917400740765',
    email: 'info@hkcomputers.in',
    website: 'https://www.hkcomputers.in',
    gstin: '',
    pan: '',
    gstEnabledByDefault: true,
    defaultTaxRate: 18,
    defaultTemplate: 'premium_gst_a4',
    defaultPaperSize: 'A4',
    primaryColor: '#0B1F4D',
    accentColor: '#FF7A00',
    upiId: '',
    upiPayeeName: 'HK COMPUTERS',
    upiQrUrl: '',
    upiInstructions: 'Scan QR or pay via any UPI app (Google Pay, PhonePe, Paytm, BHIM) and share screenshot on WhatsApp for payment confirmation.',
    bankName: '',
    bankAccountNumber: '',
    bankIfsc: '',
    bankBranch: 'Badnagar, Ujjain (M.P.)',
    signatureUrl: '',
    stampUrl: '',
    authorizedSignatory: 'Hariom Kushwah — Founder, HK COMPUTERS',
    footerText: 'HK COMPUTERS · Runija, Badnagar, Ujjain (M.P.) · www.hkcomputers.in',
    termsAndConditions:
      '1. Goods once sold will not be returned unless covered under manufacturer/shop warranty terms.\n2. Warranty is void in case of physical damage, liquid spill, burnt components, or broken warranty seal.\n3. Data backup before repair/OS installation is the responsibility of the customer.\n4. All disputes are subject to Ujjain (M.P.) jurisdiction only.',
    thankYouMessage: 'Thank you for choosing HK COMPUTERS!',
    numbering: {
      gstPrefix: 'HK-INV-',
      nonGstPrefix: 'HK-NG-',
      cashMemoPrefix: 'HK-CM-',
      creditNotePrefix: 'HK-CN-',
      deliveryChallanPrefix: 'HK-DC-',
      servicePrefix: 'HK-SRV-',
      productPrefix: 'HK-PRD-',
      laptopPrefix: 'HK-LTP-',
      computerPrefix: 'HK-CMP-',
      repairPrefix: 'HK-REP-',
      proformaPrefix: 'HK-PRO-',
      quotationPrefix: 'HK-QTN-',
      receiptPrefix: 'HK-RCP-',
      purchaseOrderPrefix: 'HK-PO-',
      purchaseBillPrefix: 'HK-PB-',
      debitNotePrefix: 'HK-DN-',
      nextInvoiceSeq: 1001,
      nextQuotationSeq: 101,
      nextReceiptSeq: 501,
      nextPurchaseOrderSeq: 201,
      nextPurchaseBillSeq: 301,
      nextDebitNoteSeq: 101,
    },
  };

  const templates: BillingTemplateConfig[] = [
    {
      id: 'premium_gst_a4',
      name: 'Premium GST Invoice',
      subtitle: 'Executive A4 Tax Invoice with HSN/SAC, CGST/SGST/IGST breakdown, UPI QR & Signatory block',
      supportedSizes: ['A4'],
      defaultSize: 'A4',
      showQr: true,
      showSignature: true,
      showBankDetails: true,
    },
    {
      id: 'minimal_a4_a5',
      name: 'Minimal Professional Invoice',
      subtitle: 'Clean editorial layout optimized for both A4 full-page and compact A5 half-page bills',
      supportedSizes: ['A4', 'A5'],
      defaultSize: 'A4',
      showQr: true,
      showSignature: true,
      showBankDetails: false,
    },
    {
      id: 'thermal_receipt',
      name: 'Thermal POS Receipt',
      subtitle: 'High-contrast 58mm & 80mm counter receipt for quick accessories, repairs & retail sales',
      supportedSizes: ['80mm', '58mm'],
      defaultSize: '80mm',
      showQr: true,
      showSignature: false,
      showBankDetails: false,
    },
    {
      id: 'repair_service_a4',
      name: 'Repair & Service Invoice',
      subtitle: 'Signature HK COMPUTERS Computer & Laptop Repair A4 invoice with Repair Status, Warranty strip, Service thumbnails, UPI QR & Our Services showcase',
      supportedSizes: ['A4'],
      defaultSize: 'A4',
      showQr: true,
      showSignature: true,
      showBankDetails: false,
    },
  ];

  const customFields: BillingCustomField[] = [
    {
      id: 'cf-serial',
      key: 'serial_number',
      label: 'Serial Number',
      fieldType: 'text',
      options: [],
      required: false,
      defaultValue: '',
      showOnInvoice: true,
      active: true,
      sortOrder: 1,
    },
    {
      id: 'cf-imei',
      key: 'imei_number',
      label: 'IMEI / Asset Tag',
      fieldType: 'text',
      options: [],
      required: false,
      defaultValue: '',
      showOnInvoice: true,
      active: true,
      sortOrder: 2,
    },
    {
      id: 'cf-laptop-model',
      key: 'laptop_model',
      label: 'Laptop / Device Model',
      fieldType: 'text',
      options: [],
      required: false,
      defaultValue: '',
      showOnInvoice: true,
      active: true,
      sortOrder: 3,
    },
    {
      id: 'cf-warranty',
      key: 'warranty_period',
      label: 'Warranty',
      fieldType: 'dropdown',
      options: ['No Warranty', '30 Days Testing', '3 Months', '6 Months', '1 Year', '2 Years', '3 Years Brand Warranty'],
      required: false,
      defaultValue: '',
      showOnInvoice: true,
      active: true,
      sortOrder: 4,
    },
    {
      id: 'cf-technician',
      key: 'technician_name',
      label: 'Technician',
      fieldType: 'text',
      options: [],
      required: false,
      defaultValue: '',
      showOnInvoice: true,
      active: true,
      sortOrder: 5,
    },
    {
      id: 'cf-repair-status',
      key: 'repair_status',
      label: 'Repair Status',
      fieldType: 'dropdown',
      options: ['Received', 'Diagnosing', 'Parts Ordered', 'In Repair', 'Quality Tested', 'Ready for Delivery', 'Delivered'],
      required: false,
      defaultValue: '',
      showOnInvoice: true,
      active: true,
      sortOrder: 6,
    },
    {
      id: 'cf-delivery-date',
      key: 'delivery_date',
      label: 'Delivery Date',
      fieldType: 'date',
      options: [],
      required: false,
      defaultValue: '',
      showOnInvoice: true,
      active: true,
      sortOrder: 7,
    },
  ];

  const products: BillingProduct[] = [
    {
      id: 'prd-dell-lat-7390',
      name: 'Dell Latitude 7390 Business Laptop',
      sku: 'HK-LTP-7390',
      barcode: '8901001073901',
      brand: 'Dell',
      category: 'Laptop',
      model: 'Latitude 7390',
      imageUrl: '',
      purchasePrice: 15500,
      sellingPrice: 18500,
      mrp: 22000,
      discountPercent: 0,
      taxRate: 18,
      hsnCode: '84713010',
      stockQty: 5,
      minStockQty: 2,
      warranty: '6 Months Store Warranty',
      serialNumber: '',
      supplierId: '',
      description: 'Compact 13.3" Full HD business ultrabook tested and ready for office & education use.',
      specs: {
        processor: 'Intel Core i5 8th Gen',
        ram: '8GB DDR4',
        storage: '256GB NVMe SSD',
        display: '13.3" FHD Anti-Glare',
        graphics: 'Intel UHD 620',
        os: 'Windows 11 Pro',
        condition: 'Refurbished',
      },
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prd-hp-desktop-i5',
      name: 'HP ProDesk Core i5 Complete Desktop Set',
      sku: 'HK-CMP-HP05',
      barcode: '8901001005012',
      brand: 'HP',
      category: 'Desktop Computer',
      model: 'ProDesk 600 G4 + 22" LED',
      imageUrl: '',
      purchasePrice: 23000,
      sellingPrice: 28000,
      mrp: 32500,
      discountPercent: 0,
      taxRate: 18,
      hsnCode: '84715000',
      stockQty: 3,
      minStockQty: 2,
      warranty: '1 Year Warranty',
      serialNumber: '',
      supplierId: '',
      description: 'Complete office & school desktop with CPU, 22-inch monitor, keyboard & mouse.',
      specs: {
        processor: 'Intel Core i5',
        ram: '8GB DDR4',
        storage: '512GB SSD',
        display: '22" Full HD IPS Monitor',
        graphics: 'Integrated Intel UHD',
        os: 'Windows 11 Pro',
        condition: 'New',
      },
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prd-ssd-256',
      name: '256GB NVMe / SATA High-Speed SSD',
      sku: 'HK-ACC-SSD256',
      barcode: '8901001002561',
      brand: 'Crucial / WD',
      category: 'Storage & RAM',
      model: '256GB SSD',
      imageUrl: '',
      purchasePrice: 1650,
      sellingPrice: 2200,
      mrp: 2850,
      discountPercent: 0,
      taxRate: 18,
      hsnCode: '84717020',
      stockQty: 12,
      minStockQty: 4,
      warranty: '3 Years Brand Warranty',
      serialNumber: '',
      supplierId: '',
      description: 'Instant laptop/desktop speed upgrade solid-state drive.',
      specs: {
        storage: '256GB SSD',
        condition: 'New',
      },
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prd-ram-8gb',
      name: '8GB DDR4 3200MHz Laptop / Desktop RAM',
      sku: 'HK-ACC-RAM8G',
      barcode: '8901001008004',
      brand: 'Crucial',
      category: 'Storage & RAM',
      model: 'DDR4 8GB',
      imageUrl: '',
      purchasePrice: 1450,
      sellingPrice: 1950,
      mrp: 2500,
      discountPercent: 0,
      taxRate: 18,
      hsnCode: '84733099',
      stockQty: 10,
      minStockQty: 3,
      warranty: '3 Years Brand Warranty',
      serialNumber: '',
      supplierId: '',
      description: 'High-stability DDR4 memory module for smooth multitasking.',
      specs: {
        ram: '8GB DDR4',
        condition: 'New',
      },
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const services: BillingServiceItem[] = [
    {
      id: 'bsrv-os-install',
      name: 'OS Installation, Drivers & Complete Setup',
      category: 'Computer & Laptop Repair',
      description: 'Fresh Windows/Linux OS installation with essential drivers, security updates and optimization.',
      price: 500,
      taxRate: 18,
      sacCode: '998716',
      warranty: '15 Days Software Support',
      customPricing: true,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'bsrv-laptop-repair',
      name: 'Laptop Chip-Level & Motherboard Repair',
      category: 'Computer & Laptop Repair',
      description: 'Hardware diagnostics, motherboard circuit repair, DC jack, hinge, screen or keyboard replacement.',
      price: 1200,
      taxRate: 18,
      sacCode: '998716',
      warranty: '30 Days Service Warranty',
      customPricing: true,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'bsrv-data-recovery',
      name: 'Hard Drive / SSD / Pen Drive Data Recovery',
      category: 'Data Recovery',
      description: 'Logical & formatted partition recovery with strict confidentiality.',
      price: 2500,
      taxRate: 18,
      sacCode: '998313',
      warranty: 'Verified File Handover',
      customPricing: true,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'bsrv-web-design',
      name: 'Business Website Design & Development',
      category: 'Web & Software',
      description: 'Responsive bilingual business website with SEO, WhatsApp integration and Admin CMS.',
      price: 15000,
      taxRate: 18,
      sacCode: '998314',
      warranty: '1 Year Technical Support',
      customPricing: true,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'bsrv-school-erp',
      name: 'School Management Software Setup & Training',
      category: 'Web & Software',
      description: 'Complete student admission, fees, attendance, report card & parent portal setup.',
      price: 25000,
      taxRate: 18,
      sacCode: '998314',
      warranty: '1 Year AMC Support',
      customPricing: true,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'bsrv-gbp-seo',
      name: 'Google Business Profile & Local SEO Setup',
      category: 'Digital Marketing',
      description: 'Google Maps ranking optimization, verification support and monthly local SEO.',
      price: 3500,
      taxRate: 18,
      sacCode: '998361',
      warranty: '30 Days Ranking Audit',
      customPricing: true,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    settings,
    templates,
    customFields,
    customers: [],
    suppliers: [],
    products,
    services,
    invoices: [],
    payments: [],
    quotations: [],
    stockMovements: [],
    purchases: [],
    purchaseOrders: [],
    purchaseReturns: [],
    supplierPayments: [],
    productSerials: [],
    expenses: [],
    staffUsers: [],
    auditLogs: [],
  };
}

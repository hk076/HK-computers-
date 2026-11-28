export type BillingInvoiceType =
  | 'gst_invoice'
  | 'non_gst_invoice'
  | 'cash_memo'
  | 'credit_note'
  | 'delivery_challan'
  | 'service_invoice'
  | 'product_invoice'
  | 'laptop_sales'
  | 'computer_sales'
  | 'repair_invoice'
  | 'proforma_invoice'
  | 'payment_receipt';

export type DeliveryChallanStatus =
  | 'pending'
  | 'dispatched'
  | 'in_transit'
  | 'delivered'
  | 'returned';

export type PurchaseOrderStatus = 'draft' | 'sent' | 'received' | 'cancelled';

export type ProductSerialStatus = 'in_stock' | 'sold' | 'returned';

export type BillingTaxMode = 'intra_state' | 'inter_state' | 'non_gst';

export type BillingPaymentStatus = 'unpaid' | 'partial' | 'paid' | 'overdue' | 'cancelled';

export type BillingPaymentMethod = 'cash' | 'upi' | 'bank_transfer' | 'card' | 'credit';

export type InvoiceTemplateId =
  | 'premium_gst_a4'
  | 'minimal_a4_a5'
  | 'thermal_receipt'
  | 'repair_service_a4';

export type BillingPricingMode = 'tax_exclusive' | 'tax_inclusive';

export type RepairJobStatus =
  | 'received'
  | 'diagnosing'
  | 'parts_ordered'
  | 'in_repair'
  | 'quality_tested'
  | 'ready_for_delivery'
  | 'delivered';

export type BillingStaffRole =
  | 'super_admin'
  | 'admin'
  | 'billing_operator'
  | 'inventory_manager'
  | 'accountant';

export interface BillingRolePermissions {
  canManageStaff: boolean;
  canManageSettings: boolean;
  canManageInvoices: boolean;
  canDeleteInvoices: boolean;
  canManualInvoiceNumber: boolean;
  canManageInventory: boolean;
  canManageCustomers: boolean;
  canManageFinance: boolean;
  canViewReports: boolean;
  canManageCms: boolean;
}

export interface BillingStaffUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  phone: string;
  role: BillingStaffRole;
  active: boolean;
  passwordHash?: string;
  passwordSalt?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingAuditLog {
  id: string;
  actorUsername: string;
  actorRole: BillingStaffRole;
  action: string;
  entityType: string;
  entityId: string;
  referenceNumber: string;
  summary: string;
  ipAddress: string;
  createdAt: string;
}

export type InvoicePaperSize = 'A4' | 'A5' | '80mm' | '58mm';

export type InvoiceDiscountType = 'amount' | 'percent';

export type InvoiceCopyLabel =
  | ''
  | 'ORIGINAL FOR RECIPIENT'
  | 'DUPLICATE FOR TRANSPORTER'
  | 'TRIPLICATE FOR SUPPLIER';

export type CustomFieldType = 'text' | 'number' | 'dropdown' | 'date' | 'checkbox';

export interface HsnSummaryRow {
  hsnSac: string;
  taxRate: number;
  taxableValue: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  totalTax: number;
}

export interface BillingCustomField {
  id: string;
  key: string;
  label: string;
  fieldType: CustomFieldType;
  options: string[];
  required: boolean;
  defaultValue: string;
  showOnInvoice: boolean;
  active: boolean;
  sortOrder: number;
}

export interface BillingTemplateConfig {
  id: InvoiceTemplateId;
  name: string;
  subtitle: string;
  supportedSizes: InvoicePaperSize[];
  defaultSize: InvoicePaperSize;
  showQr: boolean;
  showSignature: boolean;
  showBankDetails: boolean;
}

export interface BillingBusinessSettings {
  businessName: string;
  tagline: string;
  logoUrl: string;
  address: string;
  city: string;
  state: string;
  stateCode: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  gstin: string;
  pan: string;
  gstEnabledByDefault: boolean;
  defaultTaxRate: number;
  defaultTemplate: InvoiceTemplateId;
  defaultPaperSize: InvoicePaperSize;
  primaryColor: string;
  accentColor: string;
  upiId: string;
  upiPayeeName: string;
  upiQrUrl: string;
  upiInstructions: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankBranch: string;
  signatureUrl: string;
  stampUrl: string;
  authorizedSignatory: string;
  footerText: string;
  termsAndConditions: string;
  thankYouMessage: string;
  numbering: {
    gstPrefix: string;
    nonGstPrefix: string;
    cashMemoPrefix?: string;
    creditNotePrefix?: string;
    deliveryChallanPrefix?: string;
    servicePrefix: string;
    productPrefix: string;
    laptopPrefix: string;
    computerPrefix: string;
    repairPrefix: string;
    proformaPrefix: string;
    quotationPrefix: string;
    receiptPrefix: string;
    purchaseOrderPrefix?: string;
    purchaseBillPrefix?: string;
    debitNotePrefix?: string;
    nextInvoiceSeq: number;
    nextQuotationSeq: number;
    nextReceiptSeq: number;
    nextPurchaseOrderSeq?: number;
    nextPurchaseBillSeq?: number;
    nextDebitNoteSeq?: number;
  };
}

export interface CustomerDeviceRecord {
  id: string;
  deviceType: 'Laptop' | 'Desktop' | 'Printer' | 'Mobile' | 'Accessory' | 'Other';
  brand: string;
  model: string;
  serialNumber: string;
  purchaseDate: string;
  warrantyMonths: number;
  notes: string;
}

export interface BillingCustomer {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  businessName: string;
  gstin: string;
  address: string;
  city: string;
  state: string;
  stateCode: string;
  notes: string;
  devices: CustomerDeviceRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface BillingSupplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  gstin: string;
  address: string;
  paymentTerms: string;
  openingBalance?: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductTechSpecs {
  processor?: string;
  ram?: string;
  storage?: string;
  display?: string;
  graphics?: string;
  os?: string;
  condition?: 'New' | 'Refurbished' | 'Open Box';
}

export interface BillingProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  brand: string;
  category: string;
  model: string;
  imageUrl: string;
  purchasePrice: number;
  sellingPrice: number;
  mrp: number;
  discountPercent: number;
  taxRate: number;
  hsnCode: string;
  stockQty: number;
  minStockQty: number;
  warranty: string;
  serialNumber: string;
  supplierId: string;
  description: string;
  specs: ProductTechSpecs;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface BillingServiceItem {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  taxRate: number;
  sacCode: string;
  warranty: string;
  customPricing: boolean;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface BillingInvoiceItem {
  id: string;
  itemType: 'product' | 'service' | 'custom';
  refId: string;
  name: string;
  description: string;
  hsnSac: string;
  serialOrImei: string;
  warranty: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  taxRate: number;
  lineSubtotal: number;
  discountAmount: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  lineTotal: number;
}

export interface BillingInvoice {
  id: string;
  invoiceNumber: string;
  invoiceType: BillingInvoiceType;
  taxMode: BillingTaxMode;
  pricingMode?: BillingPricingMode;
  repairStatus?: RepairJobStatus;
  warrantySummary?: string;
  paymentModeLabel?: string;
  manualNumberOverride?: boolean;
  customerId: string;
  customerSnapshot: {
    name: string;
    phone: string;
    whatsapp: string;
    email: string;
    businessName: string;
    gstin: string;
    address: string;
    state: string;
    stateCode: string;
  };
  issueDate: string;
  dueDate: string;
  items: BillingInvoiceItem[];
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
  advancePaid: number;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: BillingPaymentStatus;
  templateId: InvoiceTemplateId;
  paperSize: InvoicePaperSize;
  customFields: Record<string, string | boolean>;
  notes: string;
  terms: string;
  shareToken: string;
  sourceQuotationId?: string;
  referenceInvoiceId?: string;
  referenceInvoiceNumber?: string;
  deliveryStatus?: DeliveryChallanStatus;
  stockDeducted: boolean;
  deductedQuantities: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export interface BillingPayment {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  method: BillingPaymentMethod;
  isAdvance: boolean;
  referenceNo: string;
  paidAt: string;
  notes: string;
  createdAt: string;
}

export interface BillingQuotation {
  id: string;
  quotationNumber: string;
  taxMode: BillingTaxMode;
  customerId: string;
  customerSnapshot: {
    name: string;
    phone: string;
    whatsapp: string;
    email: string;
    businessName: string;
    gstin: string;
    address: string;
    state: string;
    stateCode: string;
  };
  issueDate: string;
  validUntil: string;
  items: BillingInvoiceItem[];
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
  customFields: Record<string, string | boolean>;
  notes: string;
  terms: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected' | 'converted';
  convertedInvoiceId?: string;
  shareToken: string;
  createdAt: string;
  updatedAt: string;
}

export type StockMovementType =
  | 'stock_in'
  | 'stock_out'
  | 'invoice_sale'
  | 'invoice_edit_adjust'
  | 'invoice_cancel_return'
  | 'purchase'
  | 'purchase_return'
  | 'sales_return'
  | 'customer_return'
  | 'adjustment';

export interface BillingStockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  movementType: StockMovementType;
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  referenceType: string;
  referenceCode: string;
  notes: string;
  actor: string;
  createdAt: string;
}

export interface BillingPurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  taxRate: number;
  lineTotal: number;
  serialNumbers?: string[];
}

export interface BillingPurchase {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  supplierName: string;
  billNumber: string;
  purchaseDate: string;
  taxMode?: BillingTaxMode;
  items: BillingPurchaseItem[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  paidAmount?: number;
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  sourcePoId?: string;
  notes: string;
  createdAt: string;
}

export interface BillingPurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDate: string;
  items: BillingPurchaseItem[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  status: PurchaseOrderStatus;
  convertedPurchaseId?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingPurchaseReturn {
  id: string;
  debitNoteNumber: string;
  supplierId: string;
  supplierName: string;
  purchaseId?: string;
  purchaseNumber?: string;
  returnDate: string;
  items: BillingPurchaseItem[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  reason: string;
  notes: string;
  createdAt: string;
}

export interface BillingSupplierPayment {
  id: string;
  supplierId: string;
  supplierName: string;
  purchaseId?: string;
  purchaseNumber?: string;
  amount: number;
  method: BillingPaymentMethod;
  paymentDate: string;
  referenceNo: string;
  notes: string;
  createdAt: string;
}

export interface BillingProductSerial {
  id: string;
  serialNumber: string;
  productId: string;
  productName: string;
  sku: string;
  purchaseId?: string;
  purchaseNumber?: string;
  supplierId?: string;
  supplierName?: string;
  invoiceId?: string;
  invoiceNumber?: string;
  status: ProductSerialStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingExpense {
  id: string;
  title: string;
  category: string;
  gstApplicable?: boolean;
  baseAmount?: number;
  gstRate?: number;
  gstAmount?: number;
  amount: number;
  paymentMethod: BillingPaymentMethod;
  vendor: string;
  vendorGstin?: string;
  expenseDate: string;
  referenceNo: string;
  billPhotoUrl?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingDatabase {
  settings: BillingBusinessSettings;
  templates: BillingTemplateConfig[];
  customFields: BillingCustomField[];
  customers: BillingCustomer[];
  suppliers: BillingSupplier[];
  products: BillingProduct[];
  services: BillingServiceItem[];
  invoices: BillingInvoice[];
  payments: BillingPayment[];
  quotations: BillingQuotation[];
  stockMovements: BillingStockMovement[];
  purchases: BillingPurchase[];
  purchaseOrders?: BillingPurchaseOrder[];
  purchaseReturns?: BillingPurchaseReturn[];
  supplierPayments?: BillingSupplierPayment[];
  productSerials?: BillingProductSerial[];
  expenses: BillingExpense[];
  staffUsers?: BillingStaffUser[];
  auditLogs?: BillingAuditLog[];
}

export interface PublicInvoicePayload {
  kind: 'invoice' | 'quotation';
  invoice?: Omit<BillingInvoice, 'deductedQuantities' | 'stockDeducted'>;
  quotation?: BillingQuotation;
  payments: BillingPayment[];
  business: BillingBusinessSettings;
  customFields: BillingCustomField[];
}

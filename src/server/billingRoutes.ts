import type express from 'express';
import crypto from 'crypto';
import type { CmsDatabase } from '../types/cms.ts';
import type {
  BillingBusinessSettings,
  BillingCustomField,
  BillingCustomer,
  BillingDatabase,
  BillingExpense,
  BillingInvoice,
  BillingInvoiceType,
  BillingAuditLog,
  BillingPayment,
  BillingPaymentMethod,
  BillingPaymentStatus,
  BillingPricingMode,
  BillingProduct,
  BillingProductSerial,
  BillingPurchase,
  BillingPurchaseItem,
  BillingPurchaseOrder,
  BillingPurchaseReturn,
  BillingQuotation,
  BillingServiceItem,
  BillingStaffRole,
  BillingStaffUser,
  BillingStockMovement,
  BillingSupplier,
  BillingSupplierPayment,
  BillingTaxMode,
  CustomFieldType,
  CustomerDeviceRecord,
  DeliveryChallanStatus,
  InvoicePaperSize,
  InvoiceTemplateId,
  PublicInvoicePayload,
  PurchaseOrderStatus,
  RepairJobStatus,
  StockMovementType,
} from '../types/billing.ts';
import {
  calculateDocumentTotals,
  createInitialBillingDatabase,
  getInvoicePrefix,
  round2,
  type LineItemInput,
} from '../utils/billingCalc.ts';

export interface BillingAuthedRequest extends express.Request {
  adminUser?: string;
  adminRole?: BillingStaffRole;
  adminDisplayName?: string;
}

export interface BillingRouteDeps {
  getDb: () => CmsDatabase;
  saveDb: (db: CmsDatabase) => void;
  requireAdminAuth: express.RequestHandler;
  logActivity: (
    actor: string,
    action: string,
    entity: string,
    details: string,
    req: express.Request
  ) => void;
  addNotification: (
    type: 'enquiry' | 'quote' | 'testimonial' | 'security' | 'system',
    title: string,
    message: string
  ) => void;
  sanitizeString: (input: unknown, maxLen?: number) => string;
  hashPassword?: (password: string, salt?: string) => { hash: string; salt: string };
}

const VALID_INVOICE_TYPES: BillingInvoiceType[] = [
  'gst_invoice',
  'non_gst_invoice',
  'cash_memo',
  'credit_note',
  'delivery_challan',
  'service_invoice',
  'product_invoice',
  'laptop_sales',
  'computer_sales',
  'repair_invoice',
  'proforma_invoice',
  'payment_receipt',
];

const VALID_DELIVERY_STATUSES: DeliveryChallanStatus[] = [
  'pending',
  'dispatched',
  'in_transit',
  'delivered',
  'returned',
];

const VALID_REPAIR_STATUSES: RepairJobStatus[] = [
  'received',
  'diagnosing',
  'parts_ordered',
  'in_repair',
  'quality_tested',
  'ready_for_delivery',
  'delivered',
];

const VALID_STAFF_ROLES: BillingStaffRole[] = [
  'super_admin',
  'admin',
  'billing_operator',
  'inventory_manager',
  'accountant',
];

const VALID_PO_STATUSES: PurchaseOrderStatus[] = ['draft', 'sent', 'received', 'cancelled'];
const VALID_TAX_MODES: BillingTaxMode[] = ['intra_state', 'inter_state', 'non_gst'];
const VALID_PRICING_MODES: BillingPricingMode[] = ['tax_exclusive', 'tax_inclusive'];
const VALID_PAYMENT_METHODS: BillingPaymentMethod[] = ['cash', 'upi', 'bank_transfer', 'card', 'credit'];
const VALID_TEMPLATES: InvoiceTemplateId[] = [
  'premium_gst_a4',
  'minimal_a4_a5',
  'thermal_receipt',
  'repair_service_a4',
];
const VALID_PAPER_SIZES: InvoicePaperSize[] = ['A4', 'A5', '80mm', '58mm'];
const VALID_CUSTOM_FIELD_TYPES: CustomFieldType[] = ['text', 'number', 'dropdown', 'date', 'checkbox'];

export function sanitizeStaffForClient(users: BillingStaffUser[] = []): BillingStaffUser[] {
  return users.map(({ passwordHash: _h, passwordSalt: _s, ...safe }) => safe);
}

export function sanitizeBillingForClient(billing: BillingDatabase): BillingDatabase {
  return {
    ...billing,
    staffUsers: sanitizeStaffForClient(billing.staffUsers || []),
  };
}

function getClientIpFromReq(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function requireBillingRole(allowedRoles: BillingStaffRole[]): express.RequestHandler {
  return (req: BillingAuthedRequest, res, next) => {
    const role: BillingStaffRole = req.adminRole || 'super_admin';
    if (!allowedRoles.includes(role)) {
      res.status(403).json({
        error: `Access denied for role "${role}". Required role: ${allowedRoles.join(', ')}.`,
      });
      return;
    }
    next();
  };
}

function recordBillingAudit(
  billing: BillingDatabase,
  req: BillingAuthedRequest,
  action: string,
  entityType: string,
  entityId: string,
  referenceNumber: string,
  summary: string
): void {
  if (!Array.isArray(billing.auditLogs)) billing.auditLogs = [];
  const entry: BillingAuditLog = {
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actorUsername: req.adminUser || 'admin',
    actorRole: req.adminRole || 'super_admin',
    action,
    entityType,
    entityId,
    referenceNumber,
    summary: summary.slice(0, 500),
    ipAddress: getClientIpFromReq(req),
    createdAt: new Date().toISOString(),
  };
  billing.auditLogs.unshift(entry);
  if (billing.auditLogs.length > 500) {
    billing.auditLogs = billing.auditLogs.slice(0, 500);
  }
}

export function ensureBillingStore(db: CmsDatabase): BillingDatabase {
  const defaults = createInitialBillingDatabase();
  if (!db.billing) {
    db.billing = defaults;
    return db.billing;
  }
  const b = db.billing;
  b.settings = {
    ...defaults.settings,
    ...(b.settings || {}),
    numbering: {
      ...defaults.settings.numbering,
      ...(b.settings?.numbering || {}),
    },
  };
  if (!Array.isArray(b.templates) || b.templates.length === 0) {
    b.templates = defaults.templates;
  } else if (!b.templates.some((t) => t.id === 'repair_service_a4')) {
    const repTpl = defaults.templates.find((t) => t.id === 'repair_service_a4');
    if (repTpl) b.templates.push(repTpl);
  }
  if (!Array.isArray(b.customFields)) b.customFields = defaults.customFields;
  if (!Array.isArray(b.customers)) b.customers = [];
  if (!Array.isArray(b.suppliers)) b.suppliers = [];
  if (!Array.isArray(b.products)) b.products = defaults.products;
  if (!Array.isArray(b.services)) b.services = defaults.services;
  if (!Array.isArray(b.invoices)) b.invoices = [];
  if (!Array.isArray(b.payments)) b.payments = [];
  if (!Array.isArray(b.quotations)) b.quotations = [];
  if (!Array.isArray(b.staffUsers)) b.staffUsers = [];
  if (!Array.isArray(b.auditLogs)) b.auditLogs = [];
  if (!Array.isArray(b.stockMovements)) b.stockMovements = [];
  if (!Array.isArray(b.purchases)) b.purchases = [];
  if (!Array.isArray(b.purchaseOrders)) b.purchaseOrders = [];
  if (!Array.isArray(b.purchaseReturns)) b.purchaseReturns = [];
  if (!Array.isArray(b.supplierPayments)) b.supplierPayments = [];
  if (!Array.isArray(b.productSerials)) b.productSerials = [];
  if (!Array.isArray(b.expenses)) b.expenses = [];
  return b;
}

function parseSerialList(raw: unknown): string[] {
  const list: string[] = [];
  if (Array.isArray(raw)) {
    for (const v of raw) {
      const s = String(v || '').trim().slice(0, 100);
      if (s && !list.includes(s)) list.push(s);
    }
  } else if (typeof raw === 'string') {
    for (const part of raw.split(/[\n,;]+/)) {
      const s = part.trim().slice(0, 100);
      if (s && !list.includes(s)) list.push(s);
    }
  }
  return list.slice(0, 200);
}

function sanitizeSafeMediaUrl(raw: unknown): string {
  const str = String(raw || '').trim().slice(0, 350);
  if (!str) return '';
  if (str.startsWith('/') && !str.startsWith('//')) return str;
  if (/^https?:\/\//i.test(str)) return str;
  return '';
}

function generateSecureToken(): string {
  return crypto.randomBytes(20).toString('hex');
}

function computeInvoicePaymentStatus(
  grandTotal: number,
  paidAmount: number,
  dueDate: string,
  currentStatus?: BillingPaymentStatus
): BillingPaymentStatus {
  if (currentStatus === 'cancelled') return 'cancelled';
  if (grandTotal <= 0) return 'paid';
  if (paidAmount >= grandTotal - 0.01) return 'paid';
  if (paidAmount > 0) return 'partial';
  if (dueDate) {
    const dueMs = new Date(dueDate).getTime();
    if (!Number.isNaN(dueMs) && dueMs < Date.now() - 86400000) {
      return 'overdue';
    }
  }
  return 'unpaid';
}

function getStockDirectionForInvoiceType(invoiceType: BillingInvoiceType): -1 | 0 | 1 {
  if (invoiceType === 'proforma_invoice' || invoiceType === 'payment_receipt') return 0;
  if (invoiceType === 'credit_note') return 1; // Sales return restores inventory
  return -1; // Regular sale / cash memo / delivery challan deducts inventory
}

function shouldDeductStock(invoiceType: BillingInvoiceType): boolean {
  return getStockDirectionForInvoiceType(invoiceType) !== 0;
}

function aggregateProductQuantities(items: { itemType: string; refId: string; quantity: number }[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const it of items) {
    if (it.itemType === 'product' && it.refId) {
      map[it.refId] = round2((map[it.refId] || 0) + (Number(it.quantity) || 0));
    }
  }
  return map;
}

function applyStockDelta(
  billing: BillingDatabase,
  productId: string,
  delta: number,
  movementType: StockMovementType,
  referenceType: string,
  referenceCode: string,
  notes: string,
  actor: string,
  addNotification: BillingRouteDeps['addNotification']
): void {
  if (Math.abs(delta) < 0.0001) return;
  const prod = billing.products.find((p) => p.id === productId);
  if (!prod) return;

  const previousStock = Number(prod.stockQty) || 0;
  const newStock = Math.max(0, round2(previousStock + delta));
  prod.stockQty = newStock;
  prod.updatedAt = new Date().toISOString();

  const movement: BillingStockMovement = {
    id: `stk-${crypto.randomUUID().slice(0, 8)}`,
    productId: prod.id,
    productName: prod.name,
    sku: prod.sku,
    movementType,
    quantityDelta: round2(delta),
    previousStock,
    newStock,
    referenceType,
    referenceCode,
    notes,
    actor,
    createdAt: new Date().toISOString(),
  };
  billing.stockMovements.unshift(movement);
  if (billing.stockMovements.length > 1000) {
    billing.stockMovements = billing.stockMovements.slice(0, 1000);
  }

  if (delta < 0 && newStock <= prod.minStockQty) {
    addNotification(
      'system',
      `Low Stock Alert: ${prod.name}`,
      `${prod.name} (${prod.sku}) is now at ${newStock} unit(s) (minimum threshold: ${prod.minStockQty}).`
    );
  }
}

function recalcInvoicePayments(billing: BillingDatabase, invoice: BillingInvoice): void {
  const related = billing.payments.filter((p) => p.invoiceId === invoice.id);
  const totalPaid = round2(related.reduce((acc, p) => acc + (Number(p.amount) || 0), 0));
  const advancePaid = round2(
    related.filter((p) => p.isAdvance).reduce((acc, p) => acc + (Number(p.amount) || 0), 0)
  );
  invoice.paidAmount = totalPaid;
  invoice.advancePaid = advancePaid;
  invoice.balanceDue = round2(Math.max(0, invoice.grandTotal - totalPaid));
  invoice.paymentStatus = computeInvoicePaymentStatus(
    invoice.grandTotal,
    totalPaid,
    invoice.dueDate,
    invoice.paymentStatus
  );
  invoice.updatedAt = new Date().toISOString();
}

export function registerBillingRoutes(app: express.Express, deps: BillingRouteDeps): void {
  const { getDb, saveDb, requireAdminAuth, logActivity, addNotification, sanitizeString } = deps;

  const parseCustomFields = (raw: unknown): Record<string, string | boolean> => {
    const out: Record<string, string | boolean> = {};
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
        const cleanKey = sanitizeString(k, 80);
        if (!cleanKey) continue;
        if (typeof v === 'boolean') {
          out[cleanKey] = v;
        } else {
          out[cleanKey] = sanitizeString(String(v ?? ''), 300);
        }
      }
    }
    return out;
  };

  const parseCustomerSnapshot = (raw: unknown, fallbackCustomer?: BillingCustomer) => {
    const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    return {
      name: sanitizeString(obj.name, 160) || fallbackCustomer?.name || 'Walk-in Customer',
      phone: sanitizeString(obj.phone, 40) || fallbackCustomer?.phone || '',
      whatsapp: sanitizeString(obj.whatsapp, 40) || fallbackCustomer?.whatsapp || sanitizeString(obj.phone, 40) || '',
      email: sanitizeString(obj.email, 160) || fallbackCustomer?.email || '',
      businessName: sanitizeString(obj.businessName, 180) || fallbackCustomer?.businessName || '',
      gstin: sanitizeString(obj.gstin, 30).toUpperCase() || fallbackCustomer?.gstin || '',
      address: sanitizeString(obj.address, 400) || fallbackCustomer?.address || '',
      state: sanitizeString(obj.state, 80) || fallbackCustomer?.state || 'Madhya Pradesh',
      stateCode: sanitizeString(obj.stateCode, 10) || fallbackCustomer?.stateCode || '23',
    };
  };

  // =========================================================================
  // PUBLIC SECURE INVOICE / QUOTATION LINK (READ-ONLY — NEVER AUTO-MARKS PAID)
  // =========================================================================
  app.get('/api/public/invoice/:token', (req, res) => {
    const token = sanitizeString(req.params.token, 128);
    if (!token || token.length < 16) {
      res.status(404).json({ error: 'Invalid document link.' });
      return;
    }

    const db = getDb();
    const billing = ensureBillingStore(db);

    const inv = billing.invoices.find((i) => i.shareToken === token);
    if (inv) {
      const { deductedQuantities: _dq, stockDeducted: _sd, ...publicInvoice } = inv;
      const payments = billing.payments
        .filter((p) => p.invoiceId === inv.id)
        .sort((a, b) => b.paidAt.localeCompare(a.paidAt));

      const payload: PublicInvoicePayload = {
        kind: 'invoice',
        invoice: publicInvoice,
        payments,
        business: billing.settings,
        customFields: billing.customFields.filter((cf) => cf.active && cf.showOnInvoice),
      };
      res.setHeader('Cache-Control', 'no-store');
      res.json(payload);
      return;
    }

    const qtn = billing.quotations.find((q) => q.shareToken === token);
    if (qtn) {
      const payload: PublicInvoicePayload = {
        kind: 'quotation',
        quotation: qtn,
        payments: [],
        business: billing.settings,
        customFields: billing.customFields.filter((cf) => cf.active && cf.showOnInvoice),
      };
      res.setHeader('Cache-Control', 'no-store');
      res.json(payload);
      return;
    }

    res.status(404).json({ error: 'Invoice or quotation link not found or expired.' });
  });

  // =========================================================================
  // BILLING BOOTSTRAP
  // =========================================================================
  app.get('/api/admin/billing/bootstrap', requireAdminAuth, (_req, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    res.json(sanitizeBillingForClient(billing));
  });

  // =========================================================================
  // INVOICES CRUD + ATOMIC DELTA STOCK ENGINE + CANCEL + ROTATE SHARE TOKEN
  // =========================================================================
  app.post(
    '/api/admin/billing/invoices',
    requireAdminAuth,
    requireBillingRole(['super_admin', 'admin', 'billing_operator']),
    (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const body = req.body || {};

    const invoiceType: BillingInvoiceType = VALID_INVOICE_TYPES.includes(body.invoiceType)
      ? body.invoiceType
      : 'gst_invoice';
    const taxMode: BillingTaxMode =
      invoiceType === 'non_gst_invoice'
        ? 'non_gst'
        : VALID_TAX_MODES.includes(body.taxMode)
          ? body.taxMode
          : billing.settings.gstEnabledByDefault
            ? 'intra_state'
            : 'non_gst';
    const pricingMode: BillingPricingMode = VALID_PRICING_MODES.includes(body.pricingMode)
      ? body.pricingMode
      : 'tax_exclusive';

    const rawItems = Array.isArray(body.items) ? (body.items as LineItemInput[]) : [];
    const invDiscType = body.invoiceDiscountType === 'percent' ? 'percent' : 'amount';
    const invDiscVal = Math.max(0, Number(body.invoiceDiscountValue) || 0);
    const totals = calculateDocumentTotals(rawItems, taxMode, invDiscType, invDiscVal, pricingMode);
    if (totals.items.length === 0) {
      res.status(400).json({ error: 'Please add at least one valid product or service line item.' });
      return;
    }

    const customerId = sanitizeString(body.customerId, 80);
    const matchedCustomer = billing.customers.find((c) => c.id === customerId);
    const customerSnapshot = parseCustomerSnapshot(body.customerSnapshot, matchedCustomer);

    const prefix = getInvoicePrefix(invoiceType, billing.settings.numbering);
    const seqNum = Math.max(1, Number(billing.settings.numbering.nextInvoiceSeq) || 1001);
    const requestedNumber = sanitizeString(body.invoiceNumber, 50);
    const canManualNum = ['super_admin', 'admin'].includes(req.adminRole || 'super_admin');
    let manualNumberOverride = false;
    let invoiceNumber = `${prefix}${seqNum}`;

    if (requestedNumber) {
      if (!canManualNum) {
        res.status(403).json({ error: 'Only Admin or Super Admin can override manual invoice numbers.' });
        return;
      }
      if (billing.invoices.some((i) => i.invoiceNumber.toLowerCase() === requestedNumber.toLowerCase())) {
        res.status(409).json({ error: `Invoice number "${requestedNumber}" already exists.` });
        return;
      }
      invoiceNumber = requestedNumber;
      manualNumberOverride = true;
    } else {
      billing.settings.numbering.nextInvoiceSeq = seqNum + 1;
    }

    const now = new Date().toISOString();
    const issueDate = sanitizeString(body.issueDate, 25) || now.slice(0, 10);
    const dueDate = sanitizeString(body.dueDate, 25) || issueDate;

    const templateId: InvoiceTemplateId = VALID_TEMPLATES.includes(body.templateId)
      ? body.templateId
      : invoiceType === 'repair_invoice'
        ? 'repair_service_a4'
        : billing.settings.defaultTemplate;
    const paperSize: InvoicePaperSize = VALID_PAPER_SIZES.includes(body.paperSize)
      ? body.paperSize
      : templateId === 'repair_service_a4'
        ? 'A4'
        : billing.settings.defaultPaperSize;

    // Atomic Stock Deduction or Return (signed: positive = deducted on sale, negative = restored on credit note)
    const deductedQuantities: Record<string, number> = {};
    const actor = req.adminUser || 'admin';
    const stockDir = getStockDirectionForInvoiceType(invoiceType);
    if (stockDir !== 0) {
      const qtyMap = aggregateProductQuantities(totals.items);
      for (const [productId, qty] of Object.entries(qtyMap)) {
        if (qty > 0) {
          const signedDelta = stockDir === 1 ? qty : -qty;
          applyStockDelta(
            billing,
            productId,
            signedDelta,
            stockDir === 1 ? 'sales_return' : 'invoice_sale',
            stockDir === 1 ? 'Credit Note' : 'Invoice',
            invoiceNumber,
            stockDir === 1
              ? `Stock restored via Sales Return / Credit Note ${invoiceNumber}`
              : `Auto stock deduction for ${invoiceNumber}`,
            actor,
            addNotification
          );
          deductedQuantities[productId] = stockDir === 1 ? -qty : qty;
        }
      }
    }

    const invoiceId = `inv-${crypto.randomUUID().slice(0, 8)}`;

    // Sync matching serial numbers in productSerials
    if (Array.isArray(billing.productSerials)) {
      for (const it of totals.items) {
        const sn = (it.serialOrImei || '').trim();
        if (!sn) continue;
        const serialRec = billing.productSerials.find(
          (s) => s.serialNumber.toLowerCase() === sn.toLowerCase()
        );
        if (serialRec) {
          if (stockDir === -1 && serialRec.status === 'in_stock') {
            serialRec.status = 'sold';
            serialRec.invoiceId = invoiceId;
            serialRec.invoiceNumber = invoiceNumber;
            serialRec.updatedAt = now;
          } else if (stockDir === 1) {
            serialRec.status = 'in_stock';
            serialRec.invoiceId = undefined;
            serialRec.invoiceNumber = undefined;
            serialRec.updatedAt = now;
          }
        }
      }
    }

    const deliveryStatus: DeliveryChallanStatus | undefined =
      invoiceType === 'delivery_challan'
        ? VALID_DELIVERY_STATUSES.includes(body.deliveryStatus)
          ? body.deliveryStatus
          : 'pending'
        : undefined;

    const repairStatus: RepairJobStatus | undefined =
      invoiceType === 'repair_invoice' || body.repairStatus
        ? VALID_REPAIR_STATUSES.includes(body.repairStatus)
          ? body.repairStatus
          : 'ready_for_delivery'
        : undefined;
    const warrantySummary = sanitizeString(body.warrantySummary, 160) || undefined;
    const paymentModeLabel = sanitizeString(body.paymentModeLabel, 40) || undefined;

    const invoice: BillingInvoice = {
      id: invoiceId,
      invoiceNumber,
      invoiceType,
      taxMode,
      pricingMode,
      repairStatus,
      warrantySummary,
      paymentModeLabel,
      manualNumberOverride,
      customerId: matchedCustomer?.id || '',
      customerSnapshot,
      issueDate,
      dueDate,
      items: totals.items,
      subtotal: totals.subtotal,
      lineDiscountTotal: totals.lineDiscountTotal,
      invoiceDiscountType: totals.invoiceDiscountType,
      invoiceDiscountValue: totals.invoiceDiscountValue,
      invoiceDiscountAmount: totals.invoiceDiscountAmount,
      totalDiscount: totals.totalDiscount,
      taxableValue: totals.taxableValue,
      cgstTotal: totals.cgstTotal,
      sgstTotal: totals.sgstTotal,
      igstTotal: totals.igstTotal,
      taxTotal: totals.taxTotal,
      roundOff: totals.roundOff,
      grandTotal: totals.grandTotal,
      advancePaid: 0,
      paidAmount: 0,
      balanceDue: totals.grandTotal,
      paymentStatus:
        invoiceType === 'credit_note' || invoiceType === 'delivery_challan'
          ? 'paid'
          : computeInvoicePaymentStatus(totals.grandTotal, 0, dueDate),
      templateId,
      paperSize,
      customFields: parseCustomFields(body.customFields),
      notes: sanitizeString(body.notes, 2000),
      terms: sanitizeString(body.terms, 3000) || billing.settings.termsAndConditions,
      shareToken: generateSecureToken(),
      sourceQuotationId: sanitizeString(body.sourceQuotationId, 80) || undefined,
      referenceInvoiceId: sanitizeString(body.referenceInvoiceId, 80) || undefined,
      referenceInvoiceNumber: sanitizeString(body.referenceInvoiceNumber, 60) || undefined,
      deliveryStatus,
      stockDeducted: Object.keys(deductedQuantities).length > 0,
      deductedQuantities,
      createdAt: now,
      updatedAt: now,
    };

    billing.invoices.unshift(invoice);

    // Optional initial / advance payment recorded atomically
    const initialPaymentAmount = round2(Math.max(0, Number(body.initialPaymentAmount) || 0));
    if (initialPaymentAmount > 0) {
      const cappedAmount = Math.min(initialPaymentAmount, invoice.grandTotal);
      const method: BillingPaymentMethod = VALID_PAYMENT_METHODS.includes(body.initialPaymentMethod)
        ? body.initialPaymentMethod
        : 'cash';
      const recSeq = Math.max(1, Number(billing.settings.numbering.nextReceiptSeq) || 501);
      billing.settings.numbering.nextReceiptSeq = recSeq + 1;
      const payment: BillingPayment = {
        id: `pay-${crypto.randomUUID().slice(0, 8)}`,
        receiptNumber: `${billing.settings.numbering.receiptPrefix || 'HK-RCP-'}${recSeq}`,
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        customerId: invoice.customerId,
        customerName: invoice.customerSnapshot.name,
        amount: cappedAmount,
        method,
        isAdvance: Boolean(body.initialPaymentIsAdvance ?? cappedAmount < invoice.grandTotal),
        referenceNo: sanitizeString(body.initialPaymentRef, 120),
        paidAt: issueDate,
        notes: sanitizeString(body.initialPaymentNotes, 400) || 'Initial payment on invoice creation',
        createdAt: now,
      };
      billing.payments.unshift(payment);
      recalcInvoicePayments(billing, invoice);
    }

    recordBillingAudit(
      billing,
      req,
      'CREATE_INVOICE',
      'invoice',
      invoice.id,
      invoiceNumber,
      `Created ${invoiceNumber} (${invoiceType}) for ${customerSnapshot.name} — ₹${invoice.grandTotal.toFixed(2)}`
    );
    logActivity(
      actor,
      'CREATE_INVOICE',
      'Billing',
      `Created ${invoiceNumber} for ${customerSnapshot.name} (₹${invoice.grandTotal.toFixed(2)})`,
      req
    );
    saveDb(db);
    res.status(201).json(invoice);
  });

  app.put(
    '/api/admin/billing/invoices/:id',
    requireAdminAuth,
    requireBillingRole(['super_admin', 'admin', 'billing_operator']),
    (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const idx = billing.invoices.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }

    const existing = billing.invoices[idx];
    const body = req.body || {};
    const actor = req.adminUser || 'admin';

    const invoiceType: BillingInvoiceType = VALID_INVOICE_TYPES.includes(body.invoiceType)
      ? body.invoiceType
      : existing.invoiceType;
    const taxMode: BillingTaxMode =
      invoiceType === 'non_gst_invoice'
        ? 'non_gst'
        : VALID_TAX_MODES.includes(body.taxMode)
          ? body.taxMode
          : existing.taxMode;
    const pricingMode: BillingPricingMode = VALID_PRICING_MODES.includes(body.pricingMode)
      ? body.pricingMode
      : existing.pricingMode || 'tax_exclusive';

    const rawItems = Array.isArray(body.items) ? (body.items as LineItemInput[]) : existing.items;
    const invDiscType =
      body.invoiceDiscountType !== undefined
        ? body.invoiceDiscountType === 'percent'
          ? 'percent'
          : 'amount'
        : existing.invoiceDiscountType || 'amount';
    const invDiscVal =
      body.invoiceDiscountValue !== undefined
        ? Math.max(0, Number(body.invoiceDiscountValue) || 0)
        : Number(existing.invoiceDiscountValue) || 0;
    const totals = calculateDocumentTotals(rawItems, taxMode, invDiscType, invDiscVal, pricingMode);
    if (totals.items.length === 0) {
      res.status(400).json({ error: 'Invoice must have at least one valid line item.' });
      return;
    }

    const customerId =
      body.customerId !== undefined ? sanitizeString(body.customerId, 80) : existing.customerId;
    const matchedCustomer = billing.customers.find((c) => c.id === customerId);
    const customerSnapshot = body.customerSnapshot
      ? parseCustomerSnapshot(body.customerSnapshot, matchedCustomer)
      : existing.customerSnapshot;

    // Delta-safe stock adjustment — NEVER double-deducts when editing!
    const prevDeducted = existing.deductedQuantities || {};
    const editStockDir = getStockDirectionForInvoiceType(invoiceType);
    const nextTarget: Record<string, number> = {};
    if (existing.paymentStatus !== 'cancelled' && editStockDir !== 0) {
      const rawMap = aggregateProductQuantities(totals.items);
      for (const [pid, qty] of Object.entries(rawMap)) {
        nextTarget[pid] = editStockDir === 1 ? -qty : qty;
      }
    }

    const allProductIds = new Set([...Object.keys(prevDeducted), ...Object.keys(nextTarget)]);
    const updatedDeducted: Record<string, number> = {};
    for (const productId of allProductIds) {
      const oldQty = Number(prevDeducted[productId]) || 0;
      const newQty = Number(nextTarget[productId]) || 0;
      const diff = round2(newQty - oldQty); // positive = deduct more, negative = restore
      if (Math.abs(diff) > 0.0001) {
        applyStockDelta(
          billing,
          productId,
          -diff,
          'invoice_edit_adjust',
          'Invoice',
          existing.invoiceNumber,
          `Adjusted stock on document edit (${oldQty} -> ${newQty})`,
          actor,
          addNotification
        );
      }
      if (Math.abs(newQty) > 0.0001) updatedDeducted[productId] = newQty;
    }

    const updatedDeliveryStatus: DeliveryChallanStatus | undefined =
      invoiceType === 'delivery_challan'
        ? VALID_DELIVERY_STATUSES.includes(body.deliveryStatus)
          ? body.deliveryStatus
          : existing.deliveryStatus || 'pending'
        : undefined;

    const updatedRepairStatus: RepairJobStatus | undefined =
      body.repairStatus !== undefined
        ? VALID_REPAIR_STATUSES.includes(body.repairStatus)
          ? body.repairStatus
          : existing.repairStatus
        : existing.repairStatus;

    const updated: BillingInvoice = {
      ...existing,
      invoiceType,
      taxMode,
      pricingMode,
      repairStatus: updatedRepairStatus,
      warrantySummary:
        body.warrantySummary !== undefined
          ? sanitizeString(body.warrantySummary, 160) || undefined
          : existing.warrantySummary,
      paymentModeLabel:
        body.paymentModeLabel !== undefined
          ? sanitizeString(body.paymentModeLabel, 40) || undefined
          : existing.paymentModeLabel,
      customerId: matchedCustomer?.id || customerId,
      customerSnapshot,
      issueDate: sanitizeString(body.issueDate, 25) || existing.issueDate,
      dueDate: sanitizeString(body.dueDate, 25) || existing.dueDate,
      items: totals.items,
      subtotal: totals.subtotal,
      lineDiscountTotal: totals.lineDiscountTotal,
      invoiceDiscountType: totals.invoiceDiscountType,
      invoiceDiscountValue: totals.invoiceDiscountValue,
      invoiceDiscountAmount: totals.invoiceDiscountAmount,
      totalDiscount: totals.totalDiscount,
      taxableValue: totals.taxableValue,
      cgstTotal: totals.cgstTotal,
      sgstTotal: totals.sgstTotal,
      igstTotal: totals.igstTotal,
      taxTotal: totals.taxTotal,
      roundOff: totals.roundOff,
      grandTotal: totals.grandTotal,
      templateId: VALID_TEMPLATES.includes(body.templateId) ? body.templateId : existing.templateId,
      paperSize: VALID_PAPER_SIZES.includes(body.paperSize) ? body.paperSize : existing.paperSize,
      customFields: body.customFields !== undefined ? parseCustomFields(body.customFields) : existing.customFields,
      notes: body.notes !== undefined ? sanitizeString(body.notes, 2000) : existing.notes,
      terms: body.terms !== undefined ? sanitizeString(body.terms, 3000) : existing.terms,
      referenceInvoiceId:
        body.referenceInvoiceId !== undefined
          ? sanitizeString(body.referenceInvoiceId, 80) || undefined
          : existing.referenceInvoiceId,
      referenceInvoiceNumber:
        body.referenceInvoiceNumber !== undefined
          ? sanitizeString(body.referenceInvoiceNumber, 60) || undefined
          : existing.referenceInvoiceNumber,
      deliveryStatus: updatedDeliveryStatus,
      stockDeducted: Object.keys(updatedDeducted).length > 0,
      deductedQuantities: updatedDeducted,
      updatedAt: new Date().toISOString(),
    };

    billing.invoices[idx] = updated;
    if (updated.invoiceType === 'credit_note' || updated.invoiceType === 'delivery_challan') {
      updated.balanceDue = 0;
      if (updated.paymentStatus !== 'cancelled') updated.paymentStatus = 'paid';
    } else {
      recalcInvoicePayments(billing, updated);
    }

    recordBillingAudit(
      billing,
      req,
      'UPDATE_INVOICE',
      'invoice',
      updated.id,
      updated.invoiceNumber,
      `Edited ${updated.invoiceNumber}: ₹${existing.grandTotal.toFixed(2)} -> ₹${updated.grandTotal.toFixed(2)}`
    );
    logActivity(
      actor,
      'UPDATE_INVOICE',
      'Billing',
      `Edited ${updated.invoiceNumber} (${updated.customerSnapshot.name}): ₹${existing.grandTotal.toFixed(2)} -> ₹${updated.grandTotal.toFixed(2)}, ${updated.items.length} items`,
      req
    );
    saveDb(db);
    res.json(updated);
  });

  app.patch('/api/admin/billing/invoices/:id/delivery-status', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const inv = billing.invoices.find((i) => i.id === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Delivery Challan not found.' });
      return;
    }
    const nextStatus = req.body?.deliveryStatus as DeliveryChallanStatus;
    if (!VALID_DELIVERY_STATUSES.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid delivery status.' });
      return;
    }
    inv.deliveryStatus = nextStatus;
    inv.updatedAt = new Date().toISOString();
    logActivity(
      req.adminUser || 'admin',
      'UPDATE_DELIVERY_STATUS',
      'Billing',
      `Updated ${inv.invoiceNumber} delivery status -> ${nextStatus}`,
      req
    );
    saveDb(db);
    res.json(inv);
  });

  app.post('/api/admin/billing/invoices/:id/cancel', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const inv = billing.invoices.find((i) => i.id === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    if (inv.paymentStatus === 'cancelled') {
      res.json(inv);
      return;
    }

    const actor = req.adminUser || 'admin';
    // Reverse exact signed stock change once and clear deductedQuantities
    for (const [productId, qty] of Object.entries(inv.deductedQuantities || {})) {
      if (Math.abs(qty) > 0.0001) {
        applyStockDelta(
          billing,
          productId,
          qty,
          'invoice_cancel_return',
          'Invoice',
          inv.invoiceNumber,
          `Reversed stock upon cancellation of ${inv.invoiceNumber}`,
          actor,
          addNotification
        );
      }
    }

    // Release any serials linked to this invoice back to in_stock
    if (Array.isArray(billing.productSerials)) {
      for (const sn of billing.productSerials) {
        if (sn.invoiceId === inv.id && sn.status === 'sold') {
          sn.status = 'in_stock';
          sn.invoiceId = undefined;
          sn.invoiceNumber = undefined;
          sn.updatedAt = new Date().toISOString();
        }
      }
    }

    inv.deductedQuantities = {};
    inv.stockDeducted = false;
    inv.paymentStatus = 'cancelled';
    inv.balanceDue = 0;
    inv.updatedAt = new Date().toISOString();

    logActivity(actor, 'CANCEL_INVOICE', 'Billing', `Cancelled ${inv.invoiceNumber} and reconciled stock.`, req);
    saveDb(db);
    res.json(inv);
  });

  app.post('/api/admin/billing/invoices/:id/rotate-token', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const inv = billing.invoices.find((i) => i.id === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    inv.shareToken = generateSecureToken();
    inv.updatedAt = new Date().toISOString();
    logActivity(req.adminUser || 'admin', 'ROTATE_SHARE_TOKEN', 'Billing', `Rotated public share link for ${inv.invoiceNumber}`, req);
    saveDb(db);
    res.json({ shareToken: inv.shareToken });
  });

  app.delete(
    '/api/admin/billing/invoices/:id',
    requireAdminAuth,
    requireBillingRole(['super_admin', 'admin']),
    (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const inv = billing.invoices.find((i) => i.id === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    recordBillingAudit(
      billing,
      req,
      'DELETE_INVOICE',
      'invoice',
      inv.id,
      inv.invoiceNumber,
      `Deleted invoice ${inv.invoiceNumber} (${inv.customerSnapshot.name}) — ₹${inv.grandTotal.toFixed(2)}`
    );
    const actor = req.adminUser || 'admin';
    for (const [productId, qty] of Object.entries(inv.deductedQuantities || {})) {
      if (Math.abs(qty) > 0.0001) {
        applyStockDelta(
          billing,
          productId,
          qty,
          'invoice_cancel_return',
          'Invoice',
          inv.invoiceNumber,
          `Reversed stock on deletion of ${inv.invoiceNumber}`,
          actor,
          addNotification
        );
      }
    }
    if (Array.isArray(billing.productSerials)) {
      for (const sn of billing.productSerials) {
        if (sn.invoiceId === inv.id && sn.status === 'sold') {
          sn.status = 'in_stock';
          sn.invoiceId = undefined;
          sn.invoiceNumber = undefined;
          sn.updatedAt = new Date().toISOString();
        }
      }
    }
    billing.invoices = billing.invoices.filter((i) => i.id !== req.params.id);
    billing.payments = billing.payments.filter((p) => p.invoiceId !== req.params.id);
    logActivity(actor, 'DELETE_INVOICE', 'Billing', `Deleted invoice ${inv.invoiceNumber}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // PAYMENTS (MULTI-PAYMENT PER INVOICE, ADVANCE, PARTIAL, RECEIPT NUMBERS)
  // =========================================================================
  app.post('/api/admin/billing/invoices/:id/payments', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const inv = billing.invoices.find((i) => i.id === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    if (inv.paymentStatus === 'cancelled') {
      res.status(400).json({ error: 'Cannot record payment on a cancelled invoice.' });
      return;
    }

    const amount = round2(Number(req.body?.amount) || 0);
    if (amount <= 0) {
      res.status(400).json({ error: 'Payment amount must be greater than zero.' });
      return;
    }
    if (amount > inv.balanceDue + 0.01) {
      res.status(400).json({ error: `Payment exceeds remaining balance (₹${inv.balanceDue.toFixed(2)}).` });
      return;
    }

    const method: BillingPaymentMethod = VALID_PAYMENT_METHODS.includes(req.body?.method)
      ? req.body.method
      : 'cash';

    const recSeq = Math.max(1, Number(billing.settings.numbering.nextReceiptSeq) || 501);
    billing.settings.numbering.nextReceiptSeq = recSeq + 1;
    const now = new Date().toISOString();

    const payment: BillingPayment = {
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      receiptNumber: `${billing.settings.numbering.receiptPrefix || 'HK-RCP-'}${recSeq}`,
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      customerId: inv.customerId,
      customerName: inv.customerSnapshot.name,
      amount,
      method,
      isAdvance: Boolean(req.body?.isAdvance),
      referenceNo: sanitizeString(req.body?.referenceNo, 120),
      paidAt: sanitizeString(req.body?.paidAt, 25) || now.slice(0, 10),
      notes: sanitizeString(req.body?.notes, 400),
      createdAt: now,
    };

    billing.payments.unshift(payment);
    recalcInvoicePayments(billing, inv);

    logActivity(
      req.adminUser || 'admin',
      'RECORD_PAYMENT',
      'Payments',
      `Recorded ₹${amount.toFixed(2)} (${method.toUpperCase()}) against ${inv.invoiceNumber} [${payment.receiptNumber}]`,
      req
    );
    saveDb(db);
    res.status(201).json({ payment, invoice: inv });
  });

  app.delete('/api/admin/billing/payments/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const payment = billing.payments.find((p) => p.id === req.params.id);
    if (!payment) {
      res.status(404).json({ error: 'Payment record not found.' });
      return;
    }
    billing.payments = billing.payments.filter((p) => p.id !== req.params.id);
    const inv = billing.invoices.find((i) => i.id === payment.invoiceId);
    if (inv) {
      recalcInvoicePayments(billing, inv);
    }
    logActivity(
      req.adminUser || 'admin',
      'DELETE_PAYMENT',
      'Payments',
      `Deleted payment receipt ${payment.receiptNumber} (₹${payment.amount.toFixed(2)})`,
      req
    );
    saveDb(db);
    res.json({ ok: true, invoice: inv || null });
  });

  // =========================================================================
  // QUOTATIONS CRUD + APPROVE / REJECT + CONVERT TO INVOICE
  // =========================================================================
  app.post('/api/admin/billing/quotations', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const body = req.body || {};

    const taxMode: BillingTaxMode = VALID_TAX_MODES.includes(body.taxMode)
      ? body.taxMode
      : billing.settings.gstEnabledByDefault
        ? 'intra_state'
        : 'non_gst';

    const invDiscType = body.invoiceDiscountType === 'percent' ? 'percent' : 'amount';
    const invDiscVal = Math.max(0, Number(body.invoiceDiscountValue) || 0);
    const totals = calculateDocumentTotals(
      Array.isArray(body.items) ? body.items : [],
      taxMode,
      invDiscType,
      invDiscVal
    );
    if (totals.items.length === 0) {
      res.status(400).json({ error: 'Quotation must include at least one item.' });
      return;
    }

    const customerId = sanitizeString(body.customerId, 80);
    const matchedCustomer = billing.customers.find((c) => c.id === customerId);
    const customerSnapshot = parseCustomerSnapshot(body.customerSnapshot, matchedCustomer);

    const seq = Math.max(1, Number(billing.settings.numbering.nextQuotationSeq) || 101);
    billing.settings.numbering.nextQuotationSeq = seq + 1;
    const quotationNumber = `${billing.settings.numbering.quotationPrefix || 'HK-QTN-'}${seq}`;

    const now = new Date().toISOString();
    const issueDate = sanitizeString(body.issueDate, 25) || now.slice(0, 10);
    const defaultValid = new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);
    const validUntil = sanitizeString(body.validUntil, 25) || defaultValid;

    const qtn: BillingQuotation = {
      id: `qtn-${crypto.randomUUID().slice(0, 8)}`,
      quotationNumber,
      taxMode,
      customerId: matchedCustomer?.id || '',
      customerSnapshot,
      issueDate,
      validUntil,
      items: totals.items,
      subtotal: totals.subtotal,
      lineDiscountTotal: totals.lineDiscountTotal,
      invoiceDiscountType: totals.invoiceDiscountType,
      invoiceDiscountValue: totals.invoiceDiscountValue,
      invoiceDiscountAmount: totals.invoiceDiscountAmount,
      totalDiscount: totals.totalDiscount,
      taxableValue: totals.taxableValue,
      cgstTotal: totals.cgstTotal,
      sgstTotal: totals.sgstTotal,
      igstTotal: totals.igstTotal,
      taxTotal: totals.taxTotal,
      roundOff: totals.roundOff,
      grandTotal: totals.grandTotal,
      customFields: parseCustomFields(body.customFields),
      notes: sanitizeString(body.notes, 2000),
      terms: sanitizeString(body.terms, 3000) || billing.settings.termsAndConditions,
      status: 'draft',
      shareToken: generateSecureToken(),
      createdAt: now,
      updatedAt: now,
    };

    billing.quotations.unshift(qtn);
    logActivity(req.adminUser || 'admin', 'CREATE_QUOTATION', 'Quotations', `Created ${quotationNumber} for ${customerSnapshot.name}`, req);
    saveDb(db);
    res.status(201).json(qtn);
  });

  app.put('/api/admin/billing/quotations/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const idx = billing.quotations.findIndex((q) => q.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }

    const existing = billing.quotations[idx];
    const body = req.body || {};
    const taxMode: BillingTaxMode = VALID_TAX_MODES.includes(body.taxMode) ? body.taxMode : existing.taxMode;
    const invDiscType =
      body.invoiceDiscountType !== undefined
        ? body.invoiceDiscountType === 'percent'
          ? 'percent'
          : 'amount'
        : existing.invoiceDiscountType || 'amount';
    const invDiscVal =
      body.invoiceDiscountValue !== undefined
        ? Math.max(0, Number(body.invoiceDiscountValue) || 0)
        : Number(existing.invoiceDiscountValue) || 0;
    const totals = calculateDocumentTotals(
      Array.isArray(body.items) ? body.items : existing.items,
      taxMode,
      invDiscType,
      invDiscVal
    );
    if (totals.items.length === 0) {
      res.status(400).json({ error: 'Quotation must include at least one item.' });
      return;
    }

    const customerId = body.customerId !== undefined ? sanitizeString(body.customerId, 80) : existing.customerId;
    const matchedCustomer = billing.customers.find((c) => c.id === customerId);
    const customerSnapshot = body.customerSnapshot
      ? parseCustomerSnapshot(body.customerSnapshot, matchedCustomer)
      : existing.customerSnapshot;

    const validStatuses = ['draft', 'sent', 'approved', 'rejected', 'converted'] as const;
    const status = validStatuses.includes(body.status) ? body.status : existing.status;

    const updated: BillingQuotation = {
      ...existing,
      taxMode,
      customerId: matchedCustomer?.id || customerId,
      customerSnapshot,
      issueDate: sanitizeString(body.issueDate, 25) || existing.issueDate,
      validUntil: sanitizeString(body.validUntil, 25) || existing.validUntil,
      items: totals.items,
      subtotal: totals.subtotal,
      lineDiscountTotal: totals.lineDiscountTotal,
      invoiceDiscountType: totals.invoiceDiscountType,
      invoiceDiscountValue: totals.invoiceDiscountValue,
      invoiceDiscountAmount: totals.invoiceDiscountAmount,
      totalDiscount: totals.totalDiscount,
      taxableValue: totals.taxableValue,
      cgstTotal: totals.cgstTotal,
      sgstTotal: totals.sgstTotal,
      igstTotal: totals.igstTotal,
      taxTotal: totals.taxTotal,
      roundOff: totals.roundOff,
      grandTotal: totals.grandTotal,
      customFields: body.customFields !== undefined ? parseCustomFields(body.customFields) : existing.customFields,
      notes: body.notes !== undefined ? sanitizeString(body.notes, 2000) : existing.notes,
      terms: body.terms !== undefined ? sanitizeString(body.terms, 3000) : existing.terms,
      status,
      updatedAt: new Date().toISOString(),
    };

    billing.quotations[idx] = updated;
    logActivity(req.adminUser || 'admin', 'UPDATE_QUOTATION', 'Quotations', `Updated ${updated.quotationNumber} (${updated.status})`, req);
    saveDb(db);
    res.json(updated);
  });

  app.post('/api/admin/billing/quotations/:id/convert', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const qtn = billing.quotations.find((q) => q.id === req.params.id);
    if (!qtn) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }

    const invoiceType: BillingInvoiceType = VALID_INVOICE_TYPES.includes(req.body?.invoiceType)
      ? req.body.invoiceType
      : qtn.taxMode === 'non_gst'
        ? 'non_gst_invoice'
        : 'gst_invoice';

    const prefix = getInvoicePrefix(invoiceType, billing.settings.numbering);
    const seqNum = Math.max(1, Number(billing.settings.numbering.nextInvoiceSeq) || 1001);
    billing.settings.numbering.nextInvoiceSeq = seqNum + 1;
    const invoiceNumber = `${prefix}${seqNum}`;
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const actor = req.adminUser || 'admin';

    const deductedQuantities: Record<string, number> = {};
    if (shouldDeductStock(invoiceType)) {
      const qtyMap = aggregateProductQuantities(qtn.items);
      for (const [productId, qty] of Object.entries(qtyMap)) {
        if (qty > 0) {
          applyStockDelta(
            billing,
            productId,
            -qty,
            'invoice_sale',
            'Invoice',
            invoiceNumber,
            `Converted from quotation ${qtn.quotationNumber}`,
            actor,
            addNotification
          );
          deductedQuantities[productId] = qty;
        }
      }
    }

    const invoice: BillingInvoice = {
      id: `inv-${crypto.randomUUID().slice(0, 8)}`,
      invoiceNumber,
      invoiceType,
      taxMode: invoiceType === 'non_gst_invoice' ? 'non_gst' : qtn.taxMode,
      customerId: qtn.customerId,
      customerSnapshot: { ...qtn.customerSnapshot },
      issueDate: today,
      dueDate: today,
      items: qtn.items.map((it) => ({ ...it })),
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
      advancePaid: 0,
      paidAmount: 0,
      balanceDue: qtn.grandTotal,
      paymentStatus: 'unpaid',
      templateId: billing.settings.defaultTemplate,
      paperSize: billing.settings.defaultPaperSize,
      customFields: { ...qtn.customFields },
      notes: qtn.notes,
      terms: qtn.terms,
      shareToken: generateSecureToken(),
      sourceQuotationId: qtn.id,
      stockDeducted: Object.keys(deductedQuantities).length > 0,
      deductedQuantities,
      createdAt: now,
      updatedAt: now,
    };

    billing.invoices.unshift(invoice);
    qtn.status = 'converted';
    qtn.convertedInvoiceId = invoice.id;
    qtn.updatedAt = now;

    logActivity(actor, 'CONVERT_QUOTATION', 'Quotations', `Converted ${qtn.quotationNumber} into ${invoiceNumber}`, req);
    saveDb(db);
    res.status(201).json({ invoice, quotation: qtn });
  });

  app.delete('/api/admin/billing/quotations/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = billing.quotations.find((q) => q.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }
    billing.quotations = billing.quotations.filter((q) => q.id !== req.params.id);
    logActivity(req.adminUser || 'admin', 'DELETE_QUOTATION', 'Quotations', `Deleted quotation ${existing.quotationNumber}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // PRODUCT CATALOG CRUD + DUPLICATE
  // =========================================================================
  app.post('/api/admin/billing/products', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const name = sanitizeString(b.name, 200);
    if (!name) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    const now = new Date().toISOString();
    const prod: BillingProduct = {
      id: `prd-${crypto.randomUUID().slice(0, 8)}`,
      name,
      sku: sanitizeString(b.sku, 60) || `HK-SKU-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      barcode: sanitizeString(b.barcode, 60),
      brand: sanitizeString(b.brand, 80),
      category: sanitizeString(b.category, 80) || 'Accessories',
      model: sanitizeString(b.model, 120),
      imageUrl: sanitizeString(b.imageUrl, 300),
      purchasePrice: round2(Math.max(0, Number(b.purchasePrice) || 0)),
      sellingPrice: round2(Math.max(0, Number(b.sellingPrice) || 0)),
      mrp: round2(Math.max(0, Number(b.mrp) || Number(b.sellingPrice) || 0)),
      discountPercent: round2(Math.max(0, Math.min(100, Number(b.discountPercent) || 0))),
      taxRate: round2(Math.max(0, Math.min(100, Number(b.taxRate ?? 18)))),
      hsnCode: sanitizeString(b.hsnCode, 30),
      stockQty: round2(Math.max(0, Number(b.stockQty) || 0)),
      minStockQty: round2(Math.max(0, Number(b.minStockQty) || 2)),
      warranty: sanitizeString(b.warranty, 100),
      serialNumber: sanitizeString(b.serialNumber, 120),
      supplierId: sanitizeString(b.supplierId, 80),
      description: sanitizeString(b.description, 1000),
      specs: {
        processor: sanitizeString(b.specs?.processor, 100),
        ram: sanitizeString(b.specs?.ram, 60),
        storage: sanitizeString(b.specs?.storage, 80),
        display: sanitizeString(b.specs?.display, 80),
        graphics: sanitizeString(b.specs?.graphics, 80),
        os: sanitizeString(b.specs?.os, 80),
        condition:
          b.specs?.condition === 'Refurbished' || b.specs?.condition === 'Open Box'
            ? b.specs.condition
            : 'New',
      },
      status: b.status === 'inactive' ? 'inactive' : 'active',
      createdAt: now,
      updatedAt: now,
    };

    billing.products.unshift(prod);
    if (prod.stockQty > 0) {
      billing.stockMovements.unshift({
        id: `stk-${crypto.randomUUID().slice(0, 8)}`,
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        movementType: 'stock_in',
        quantityDelta: prod.stockQty,
        previousStock: 0,
        newStock: prod.stockQty,
        referenceType: 'Opening Stock',
        referenceCode: prod.sku,
        notes: 'Initial product catalog opening stock',
        actor: req.adminUser || 'admin',
        createdAt: now,
      });
    }

    logActivity(req.adminUser || 'admin', 'CREATE_PRODUCT', 'Product Catalog', `Added product ${prod.name} (${prod.sku})`, req);
    saveDb(db);
    res.status(201).json(prod);
  });

  app.put('/api/admin/billing/products/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const idx = billing.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = billing.products[idx];
    const b = req.body || {};
    const updated: BillingProduct = {
      ...existing,
      name: sanitizeString(b.name, 200) || existing.name,
      sku: sanitizeString(b.sku, 60) || existing.sku,
      barcode: b.barcode !== undefined ? sanitizeString(b.barcode, 60) : existing.barcode,
      brand: b.brand !== undefined ? sanitizeString(b.brand, 80) : existing.brand,
      category: sanitizeString(b.category, 80) || existing.category,
      model: b.model !== undefined ? sanitizeString(b.model, 120) : existing.model,
      imageUrl: b.imageUrl !== undefined ? sanitizeString(b.imageUrl, 300) : existing.imageUrl,
      purchasePrice: b.purchasePrice !== undefined ? round2(Math.max(0, Number(b.purchasePrice) || 0)) : existing.purchasePrice,
      sellingPrice: b.sellingPrice !== undefined ? round2(Math.max(0, Number(b.sellingPrice) || 0)) : existing.sellingPrice,
      mrp: b.mrp !== undefined ? round2(Math.max(0, Number(b.mrp) || 0)) : existing.mrp,
      discountPercent: b.discountPercent !== undefined ? round2(Math.max(0, Math.min(100, Number(b.discountPercent) || 0))) : existing.discountPercent,
      taxRate: b.taxRate !== undefined ? round2(Math.max(0, Math.min(100, Number(b.taxRate) || 0))) : existing.taxRate,
      hsnCode: b.hsnCode !== undefined ? sanitizeString(b.hsnCode, 30) : existing.hsnCode,
      minStockQty: b.minStockQty !== undefined ? round2(Math.max(0, Number(b.minStockQty) || 0)) : existing.minStockQty,
      warranty: b.warranty !== undefined ? sanitizeString(b.warranty, 100) : existing.warranty,
      serialNumber: b.serialNumber !== undefined ? sanitizeString(b.serialNumber, 120) : existing.serialNumber,
      supplierId: b.supplierId !== undefined ? sanitizeString(b.supplierId, 80) : existing.supplierId,
      description: b.description !== undefined ? sanitizeString(b.description, 1000) : existing.description,
      specs: b.specs ? { ...existing.specs, ...b.specs } : existing.specs,
      status: b.status === 'inactive' ? 'inactive' : 'active',
      updatedAt: new Date().toISOString(),
    };

    // If stockQty edited directly in product modal, log adjustment cleanly
    if (b.stockQty !== undefined) {
      const nextQty = round2(Math.max(0, Number(b.stockQty) || 0));
      const delta = round2(nextQty - existing.stockQty);
      updated.stockQty = nextQty;
      if (Math.abs(delta) > 0.0001) {
        billing.stockMovements.unshift({
          id: `stk-${crypto.randomUUID().slice(0, 8)}`,
          productId: updated.id,
          productName: updated.name,
          sku: updated.sku,
          movementType: 'adjustment',
          quantityDelta: delta,
          previousStock: existing.stockQty,
          newStock: nextQty,
          referenceType: 'Catalog Edit',
          referenceCode: updated.sku,
          notes: 'Direct stock update via Product Catalog',
          actor: req.adminUser || 'admin',
          createdAt: new Date().toISOString(),
        });
      }
    }

    billing.products[idx] = updated;
    logActivity(req.adminUser || 'admin', 'UPDATE_PRODUCT', 'Product Catalog', `Updated product ${updated.name}`, req);
    saveDb(db);
    res.json(updated);
  });

  app.post('/api/admin/billing/products/:id/duplicate', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const src = billing.products.find((p) => p.id === req.params.id);
    if (!src) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const now = new Date().toISOString();
    const copy: BillingProduct = {
      ...src,
      id: `prd-${crypto.randomUUID().slice(0, 8)}`,
      name: `${src.name} (Copy)`,
      sku: `${src.sku}-COPY-${crypto.randomBytes(1).toString('hex').toUpperCase()}`,
      barcode: '',
      serialNumber: '',
      stockQty: 0,
      specs: { ...src.specs },
      createdAt: now,
      updatedAt: now,
    };
    billing.products.unshift(copy);
    logActivity(req.adminUser || 'admin', 'DUPLICATE_PRODUCT', 'Product Catalog', `Duplicated ${src.name} -> ${copy.sku}`, req);
    saveDb(db);
    res.status(201).json(copy);
  });

  app.delete('/api/admin/billing/products/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = billing.products.find((p) => p.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    billing.products = billing.products.filter((p) => p.id !== req.params.id);
    logActivity(req.adminUser || 'admin', 'DELETE_PRODUCT', 'Product Catalog', `Deleted product ${existing.name}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // BILLING SERVICE CATALOG CRUD
  // =========================================================================
  app.post('/api/admin/billing/services', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const name = sanitizeString(b.name, 200);
    if (!name) {
      res.status(400).json({ error: 'Service name is required.' });
      return;
    }
    const now = new Date().toISOString();
    const srv: BillingServiceItem = {
      id: `bsrv-${crypto.randomUUID().slice(0, 8)}`,
      name,
      category: sanitizeString(b.category, 100) || 'IT Services',
      description: sanitizeString(b.description, 1000),
      price: round2(Math.max(0, Number(b.price) || 0)),
      taxRate: round2(Math.max(0, Math.min(100, Number(b.taxRate ?? 18)))),
      sacCode: sanitizeString(b.sacCode, 30) || '998314',
      warranty: sanitizeString(b.warranty, 100),
      customPricing: Boolean(b.customPricing ?? true),
      status: b.status === 'inactive' ? 'inactive' : 'active',
      createdAt: now,
      updatedAt: now,
    };
    billing.services.unshift(srv);
    logActivity(req.adminUser || 'admin', 'CREATE_BILLING_SERVICE', 'Service Catalog', `Added service ${srv.name}`, req);
    saveDb(db);
    res.status(201).json(srv);
  });

  app.put('/api/admin/billing/services/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const idx = billing.services.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service item not found.' });
      return;
    }
    const existing = billing.services[idx];
    const b = req.body || {};
    const updated: BillingServiceItem = {
      ...existing,
      name: sanitizeString(b.name, 200) || existing.name,
      category: sanitizeString(b.category, 100) || existing.category,
      description: b.description !== undefined ? sanitizeString(b.description, 1000) : existing.description,
      price: b.price !== undefined ? round2(Math.max(0, Number(b.price) || 0)) : existing.price,
      taxRate: b.taxRate !== undefined ? round2(Math.max(0, Math.min(100, Number(b.taxRate) || 0))) : existing.taxRate,
      sacCode: b.sacCode !== undefined ? sanitizeString(b.sacCode, 30) : existing.sacCode,
      warranty: b.warranty !== undefined ? sanitizeString(b.warranty, 100) : existing.warranty,
      customPricing: b.customPricing !== undefined ? Boolean(b.customPricing) : existing.customPricing,
      status: b.status === 'inactive' ? 'inactive' : 'active',
      updatedAt: new Date().toISOString(),
    };
    billing.services[idx] = updated;
    logActivity(req.adminUser || 'admin', 'UPDATE_BILLING_SERVICE', 'Service Catalog', `Updated service ${updated.name}`, req);
    saveDb(db);
    res.json(updated);
  });

  app.delete('/api/admin/billing/services/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = billing.services.find((s) => s.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Service item not found.' });
      return;
    }
    billing.services = billing.services.filter((s) => s.id !== req.params.id);
    logActivity(req.adminUser || 'admin', 'DELETE_BILLING_SERVICE', 'Service Catalog', `Deleted service ${existing.name}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // INVENTORY STOCK MOVEMENTS & SUPPLIER PURCHASES
  // =========================================================================
  app.post('/api/admin/billing/stock/adjust', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const productId = sanitizeString(req.body?.productId, 80);
    const prod = billing.products.find((p) => p.id === productId);
    if (!prod) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const rawType = req.body?.movementType as StockMovementType;
    const allowed: StockMovementType[] = ['stock_in', 'stock_out', 'customer_return', 'adjustment'];
    const movementType: StockMovementType = allowed.includes(rawType) ? rawType : 'adjustment';
    const qty = round2(Math.abs(Number(req.body?.quantity) || 0));
    if (qty <= 0) {
      res.status(400).json({ error: 'Quantity must be greater than zero.' });
      return;
    }

    const signedDelta =
      movementType === 'stock_out'
        ? -qty
        : movementType === 'adjustment' && Number(req.body?.direction) < 0
          ? -qty
          : qty;

    const notes = sanitizeString(req.body?.notes, 400) || `Manual ${movementType.replace('_', ' ')}`;
    const refCode = sanitizeString(req.body?.referenceCode, 80) || prod.sku;

    applyStockDelta(
      billing,
      prod.id,
      signedDelta,
      movementType,
      'Manual Inventory',
      refCode,
      notes,
      req.adminUser || 'admin',
      addNotification
    );

    logActivity(
      req.adminUser || 'admin',
      'STOCK_ADJUSTMENT',
      'Inventory',
      `${movementType.toUpperCase()} ${signedDelta > 0 ? '+' : ''}${signedDelta} for ${prod.name}`,
      req
    );
    saveDb(db);
    res.status(201).json({ product: prod, movement: billing.stockMovements[0] });
  });

  // =========================================================================
  // PURCHASE ORDERS, PURCHASE BILLS (AUTO STOCK + SERIALS) & DEBIT NOTES
  // =========================================================================
  app.post('/api/admin/billing/purchase-orders', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const supplierId = sanitizeString(b.supplierId, 80);
    const supplier = billing.suppliers.find((s) => s.id === supplierId);
    const supplierName = supplier?.name || sanitizeString(b.supplierName, 180) || 'Direct Supplier';
    const rawItems = Array.isArray(b.items) ? b.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Add at least one item to the Purchase Order.' });
      return;
    }

    let subtotal = 0;
    let taxTotal = 0;
    const items: BillingPurchaseItem[] = rawItems
      .map((it: Record<string, unknown>) => {
        const pid = sanitizeString(it.productId, 80);
        const prod = billing.products.find((p) => p.id === pid);
        const quantity = round2(Math.max(1, Number(it.quantity) || 1));
        const unitCost = round2(Math.max(0, Number(it.unitCost) || prod?.purchasePrice || 0));
        const taxRate = round2(Math.max(0, Math.min(100, Number(it.taxRate) || 0)));
        const base = round2(quantity * unitCost);
        const tax = round2((base * taxRate) / 100);
        subtotal = round2(subtotal + base);
        taxTotal = round2(taxTotal + tax);
        return {
          productId: pid,
          productName: prod?.name || sanitizeString(it.productName, 200) || 'Item',
          quantity,
          unitCost,
          taxRate,
          lineTotal: round2(base + tax),
        };
      })
      .filter((x: BillingPurchaseItem) => x.quantity > 0);

    const seq = Math.max(1, Number(billing.settings.numbering.nextPurchaseOrderSeq) || 201);
    billing.settings.numbering.nextPurchaseOrderSeq = seq + 1;
    const poNumber = `${billing.settings.numbering.purchaseOrderPrefix || 'HK-PO-'}${seq}`;
    const now = new Date().toISOString();

    const po: BillingPurchaseOrder = {
      id: `pord-${crypto.randomUUID().slice(0, 8)}`,
      poNumber,
      supplierId: supplier?.id || '',
      supplierName,
      orderDate: sanitizeString(b.orderDate, 25) || now.slice(0, 10),
      expectedDate: sanitizeString(b.expectedDate, 25) || now.slice(0, 10),
      items,
      subtotal,
      taxTotal,
      grandTotal: round2(subtotal + taxTotal),
      status: VALID_PO_STATUSES.includes(b.status) ? b.status : 'sent',
      notes: sanitizeString(b.notes, 800),
      createdAt: now,
      updatedAt: now,
    };

    billing.purchaseOrders = billing.purchaseOrders || [];
    billing.purchaseOrders.unshift(po);
    logActivity(
      req.adminUser || 'admin',
      'CREATE_PURCHASE_ORDER',
      'Purchases',
      `Created Purchase Order ${poNumber} for ${supplierName} (₹${po.grandTotal.toFixed(2)})`,
      req
    );
    saveDb(db);
    res.status(201).json(po);
  });

  app.patch('/api/admin/billing/purchase-orders/:id/status', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const po = (billing.purchaseOrders || []).find((p) => p.id === req.params.id);
    if (!po) {
      res.status(404).json({ error: 'Purchase Order not found.' });
      return;
    }
    const status = req.body?.status as PurchaseOrderStatus;
    if (!VALID_PO_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid purchase order status.' });
      return;
    }
    po.status = status;
    po.updatedAt = new Date().toISOString();
    logActivity(req.adminUser || 'admin', 'UPDATE_PO_STATUS', 'Purchases', `Updated ${po.poNumber} -> ${status}`, req);
    saveDb(db);
    res.json(po);
  });

  app.delete('/api/admin/billing/purchase-orders/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = (billing.purchaseOrders || []).find((p) => p.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Purchase Order not found.' });
      return;
    }
    billing.purchaseOrders = (billing.purchaseOrders || []).filter((p) => p.id !== req.params.id);
    logActivity(req.adminUser || 'admin', 'DELETE_PURCHASE_ORDER', 'Purchases', `Deleted PO ${existing.poNumber}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/billing/purchases', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const supplierId = sanitizeString(b.supplierId, 80);
    const supplier = billing.suppliers.find((s) => s.id === supplierId);
    const supplierName = supplier?.name || sanitizeString(b.supplierName, 160) || 'Direct Supplier';
    const rawItems = Array.isArray(b.items) ? b.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Add at least one purchased product item.' });
      return;
    }

    const now = new Date().toISOString();
    const seq = Math.max(1, Number(billing.settings.numbering.nextPurchaseBillSeq) || 301);
    billing.settings.numbering.nextPurchaseBillSeq = seq + 1;
    const purchaseNumber = `${billing.settings.numbering.purchaseBillPrefix || 'HK-PB-'}${seq}`;
    const purchaseId = `po-${crypto.randomUUID().slice(0, 8)}`;
    const taxMode: BillingTaxMode = VALID_TAX_MODES.includes(b.taxMode) ? b.taxMode : 'intra_state';
    const actor = req.adminUser || 'admin';

    let subtotal = 0;
    let taxTotal = 0;
    billing.productSerials = billing.productSerials || [];
    let savedSerialCount = 0;

    const items: BillingPurchaseItem[] = rawItems
      .map((it: Record<string, unknown>) => {
        const pid = sanitizeString(it.productId, 80);
        const prod = billing.products.find((p) => p.id === pid);
        const quantity = round2(Math.max(1, Number(it.quantity) || 1));
        const unitCost = round2(Math.max(0, Number(it.unitCost) || prod?.purchasePrice || 0));
        const taxRate =
          taxMode === 'non_gst' ? 0 : round2(Math.max(0, Math.min(100, Number(it.taxRate) || 0)));
        const base = round2(quantity * unitCost);
        const tax = round2((base * taxRate) / 100);
        const serialNumbers = parseSerialList(it.serialNumbers);
        subtotal = round2(subtotal + base);
        taxTotal = round2(taxTotal + tax);

        if (prod) {
          prod.purchasePrice = unitCost;
          if (serialNumbers.length > 0 && !prod.serialNumber) {
            prod.serialNumber = serialNumbers[0];
          }
          applyStockDelta(
            billing,
            prod.id,
            quantity,
            'purchase',
            'Purchase Bill',
            purchaseNumber,
            serialNumbers.length > 0
              ? `Stock received from ${supplierName} (${serialNumbers.length} serial(s) recorded)`
              : `Stock received from ${supplierName}`,
            actor,
            addNotification
          );

          // Automatically save laptop/computer/hardware serial numbers into productSerials registry
          for (const sn of serialNumbers) {
            const exists = billing.productSerials!.some(
              (rec) => rec.serialNumber.toLowerCase() === sn.toLowerCase() && rec.productId === prod.id
            );
            if (!exists) {
              const serialRecord: BillingProductSerial = {
                id: `sn-${crypto.randomUUID().slice(0, 8)}`,
                serialNumber: sn,
                productId: prod.id,
                productName: prod.name,
                sku: prod.sku,
                purchaseId,
                purchaseNumber,
                supplierId: supplier?.id || '',
                supplierName,
                status: 'in_stock',
                notes: `Auto-captured from ${purchaseNumber}${b.billNumber ? ` (Bill ${sanitizeString(b.billNumber, 60)})` : ''}`,
                createdAt: now,
                updatedAt: now,
              };
              billing.productSerials!.unshift(serialRecord);
              savedSerialCount++;
            }
          }
        }

        return {
          productId: pid,
          productName: prod?.name || sanitizeString(it.productName, 200) || 'Item',
          quantity,
          unitCost,
          taxRate,
          lineTotal: round2(base + tax),
          serialNumbers,
        };
      })
      .filter((x: BillingPurchaseItem) => x.quantity > 0);

    const grandTotal = round2(subtotal + taxTotal);
    const paymentStatus: 'paid' | 'partial' | 'unpaid' =
      b.paymentStatus === 'paid' || b.paymentStatus === 'partial' ? b.paymentStatus : 'unpaid';
    const rawPaid =
      paymentStatus === 'paid'
        ? grandTotal
        : paymentStatus === 'partial'
          ? round2(Math.min(grandTotal, Math.max(0, Number(b.paidAmount) || 0)))
          : 0;

    const sourcePoId = sanitizeString(b.sourcePoId, 80) || undefined;
    if (sourcePoId) {
      const poRef = (billing.purchaseOrders || []).find((p) => p.id === sourcePoId);
      if (poRef) {
        poRef.status = 'received';
        poRef.convertedPurchaseId = purchaseId;
        poRef.updatedAt = now;
      }
    }

    const purchase: BillingPurchase = {
      id: purchaseId,
      purchaseNumber,
      supplierId: supplier?.id || '',
      supplierName,
      billNumber: sanitizeString(b.billNumber, 80),
      purchaseDate: sanitizeString(b.purchaseDate, 25) || now.slice(0, 10),
      taxMode,
      items,
      subtotal,
      taxTotal,
      grandTotal,
      paidAmount: rawPaid,
      paymentStatus,
      sourcePoId,
      notes: sanitizeString(b.notes, 600),
      createdAt: now,
    };

    billing.purchases.unshift(purchase);

    // If paid immediately (full or partial), log a supplier payment entry for accurate party ledger
    if (rawPaid > 0 && supplier?.id) {
      billing.supplierPayments = billing.supplierPayments || [];
      const supPay: BillingSupplierPayment = {
        id: `spay-${crypto.randomUUID().slice(0, 8)}`,
        supplierId: supplier.id,
        supplierName,
        purchaseId,
        purchaseNumber,
        amount: rawPaid,
        method: VALID_PAYMENT_METHODS.includes(b.paymentMethod) ? b.paymentMethod : 'bank_transfer',
        paymentDate: purchase.purchaseDate,
        referenceNo: purchase.billNumber || purchaseNumber,
        notes: `Auto payment recorded with Purchase Bill ${purchaseNumber}`,
        createdAt: now,
      };
      billing.supplierPayments.unshift(supPay);
    }

    logActivity(
      actor,
      'CREATE_PURCHASE',
      'Purchases',
      `Logged Purchase Bill ${purchaseNumber} from ${supplierName} (₹${grandTotal.toFixed(2)}, ${savedSerialCount} serials saved)`,
      req
    );
    saveDb(db);
    res.status(201).json(purchase);
  });

  app.delete('/api/admin/billing/purchases/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = billing.purchases.find((p) => p.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Purchase record not found.' });
      return;
    }
    const actor = req.adminUser || 'admin';
    for (const it of existing.items || []) {
      if (it.productId && it.quantity > 0) {
        applyStockDelta(
          billing,
          it.productId,
          -it.quantity,
          'adjustment',
          'Purchase Reversal',
          existing.purchaseNumber,
          `Reversed stock upon deleting purchase bill ${existing.purchaseNumber}`,
          actor,
          addNotification
        );
      }
    }
    billing.productSerials = (billing.productSerials || []).filter(
      (s) => !(s.purchaseId === existing.id && s.status === 'in_stock')
    );
    billing.supplierPayments = (billing.supplierPayments || []).filter(
      (sp) => sp.purchaseId !== existing.id
    );
    billing.purchases = billing.purchases.filter((p) => p.id !== req.params.id);
    logActivity(actor, 'DELETE_PURCHASE', 'Purchases', `Deleted purchase bill ${existing.purchaseNumber}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // PURCHASE RETURNS / DEBIT NOTES (AUTO STOCK-OUT + SUPPLIER LEDGER CREDIT)
  // =========================================================================
  app.post('/api/admin/billing/purchase-returns', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const supplierId = sanitizeString(b.supplierId, 80);
    const supplier = billing.suppliers.find((s) => s.id === supplierId);
    const supplierName = supplier?.name || sanitizeString(b.supplierName, 180) || 'Direct Supplier';
    const rawItems = Array.isArray(b.items) ? b.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Add at least one returned product item for the Debit Note.' });
      return;
    }

    const seq = Math.max(1, Number(billing.settings.numbering.nextDebitNoteSeq) || 101);
    billing.settings.numbering.nextDebitNoteSeq = seq + 1;
    const debitNoteNumber = `${billing.settings.numbering.debitNotePrefix || 'HK-DN-'}${seq}`;
    const now = new Date().toISOString();
    const actor = req.adminUser || 'admin';

    let subtotal = 0;
    let taxTotal = 0;
    billing.productSerials = billing.productSerials || [];

    const items: BillingPurchaseItem[] = rawItems
      .map((it: Record<string, unknown>) => {
        const pid = sanitizeString(it.productId, 80);
        const prod = billing.products.find((p) => p.id === pid);
        const quantity = round2(Math.max(1, Number(it.quantity) || 1));
        const unitCost = round2(Math.max(0, Number(it.unitCost) || prod?.purchasePrice || 0));
        const taxRate = round2(Math.max(0, Math.min(100, Number(it.taxRate) || 0)));
        const base = round2(quantity * unitCost);
        const tax = round2((base * taxRate) / 100);
        const serialNumbers = parseSerialList(it.serialNumbers);
        subtotal = round2(subtotal + base);
        taxTotal = round2(taxTotal + tax);

        if (prod) {
          applyStockDelta(
            billing,
            prod.id,
            -quantity,
            'purchase_return',
            'Debit Note',
            debitNoteNumber,
            `Returned to ${supplierName} via ${debitNoteNumber}`,
            actor,
            addNotification
          );
          for (const sn of serialNumbers) {
            const match = billing.productSerials!.find(
              (r) => r.serialNumber.toLowerCase() === sn.toLowerCase() && r.productId === prod.id
            );
            if (match) {
              match.status = 'returned';
              match.notes = `Returned via Debit Note ${debitNoteNumber}`;
              match.updatedAt = now;
            }
          }
        }

        return {
          productId: pid,
          productName: prod?.name || sanitizeString(it.productName, 200) || 'Item',
          quantity,
          unitCost,
          taxRate,
          lineTotal: round2(base + tax),
          serialNumbers,
        };
      })
      .filter((x: BillingPurchaseItem) => x.quantity > 0);

    const linkedPurchase = billing.purchases.find((p) => p.id === sanitizeString(b.purchaseId, 80));
    const ret: BillingPurchaseReturn = {
      id: `dn-${crypto.randomUUID().slice(0, 8)}`,
      debitNoteNumber,
      supplierId: supplier?.id || linkedPurchase?.supplierId || '',
      supplierName,
      purchaseId: linkedPurchase?.id,
      purchaseNumber: linkedPurchase?.purchaseNumber || sanitizeString(b.purchaseNumber, 60) || undefined,
      returnDate: sanitizeString(b.returnDate, 25) || now.slice(0, 10),
      items,
      subtotal,
      taxTotal,
      grandTotal: round2(subtotal + taxTotal),
      reason: sanitizeString(b.reason, 240) || 'Defective / Returned Stock',
      notes: sanitizeString(b.notes, 600),
      createdAt: now,
    };

    billing.purchaseReturns = billing.purchaseReturns || [];
    billing.purchaseReturns.unshift(ret);
    logActivity(
      actor,
      'CREATE_PURCHASE_RETURN',
      'Purchases',
      `Created Debit Note ${debitNoteNumber} for ${supplierName} (₹${ret.grandTotal.toFixed(2)})`,
      req
    );
    saveDb(db);
    res.status(201).json(ret);
  });

  app.delete('/api/admin/billing/purchase-returns/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = (billing.purchaseReturns || []).find((r) => r.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Debit Note not found.' });
      return;
    }
    const actor = req.adminUser || 'admin';
    for (const it of existing.items || []) {
      if (it.productId && it.quantity > 0) {
        applyStockDelta(
          billing,
          it.productId,
          it.quantity,
          'adjustment',
          'Debit Note Reversal',
          existing.debitNoteNumber,
          `Restored stock after deleting debit note ${existing.debitNoteNumber}`,
          actor,
          addNotification
        );
      }
    }
    billing.purchaseReturns = (billing.purchaseReturns || []).filter((r) => r.id !== req.params.id);
    logActivity(actor, 'DELETE_PURCHASE_RETURN', 'Purchases', `Deleted Debit Note ${existing.debitNoteNumber}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // SUPPLIER LEDGER PAYMENTS CRUD
  // =========================================================================
  app.post('/api/admin/billing/supplier-payments', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const supplierId = sanitizeString(b.supplierId, 80);
    const supplier = billing.suppliers.find((s) => s.id === supplierId);
    if (!supplier) {
      res.status(404).json({ error: 'Supplier not found.' });
      return;
    }
    const amount = round2(Number(b.amount) || 0);
    if (amount <= 0) {
      res.status(400).json({ error: 'Payment amount must be greater than zero.' });
      return;
    }
    const linkedBill = billing.purchases.find((p) => p.id === sanitizeString(b.purchaseId, 80));
    const now = new Date().toISOString();
    const payment: BillingSupplierPayment = {
      id: `spay-${crypto.randomUUID().slice(0, 8)}`,
      supplierId: supplier.id,
      supplierName: supplier.name,
      purchaseId: linkedBill?.id,
      purchaseNumber: linkedBill?.purchaseNumber,
      amount,
      method: VALID_PAYMENT_METHODS.includes(b.method) ? b.method : 'bank_transfer',
      paymentDate: sanitizeString(b.paymentDate, 25) || now.slice(0, 10),
      referenceNo: sanitizeString(b.referenceNo, 120),
      notes: sanitizeString(b.notes, 400),
      createdAt: now,
    };

    billing.supplierPayments = billing.supplierPayments || [];
    billing.supplierPayments.unshift(payment);

    // Update linked purchase bill paid status cleanly
    if (linkedBill) {
      const totalBillPaid = round2(
        billing.supplierPayments
          .filter((sp) => sp.purchaseId === linkedBill.id)
          .reduce((acc, sp) => acc + sp.amount, 0)
      );
      linkedBill.paidAmount = totalBillPaid;
      linkedBill.paymentStatus =
        totalBillPaid >= linkedBill.grandTotal - 0.01 ? 'paid' : totalBillPaid > 0 ? 'partial' : 'unpaid';
    }

    logActivity(
      req.adminUser || 'admin',
      'RECORD_SUPPLIER_PAYMENT',
      'Suppliers',
      `Paid ₹${amount.toFixed(2)} to ${supplier.name} (${payment.method.toUpperCase()})`,
      req
    );
    saveDb(db);
    res.status(201).json(payment);
  });

  app.delete('/api/admin/billing/supplier-payments/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = (billing.supplierPayments || []).find((p) => p.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Supplier payment not found.' });
      return;
    }
    billing.supplierPayments = (billing.supplierPayments || []).filter((p) => p.id !== req.params.id);
    if (existing.purchaseId) {
      const linkedBill = billing.purchases.find((p) => p.id === existing.purchaseId);
      if (linkedBill) {
        const totalBillPaid = round2(
          billing.supplierPayments
            .filter((sp) => sp.purchaseId === linkedBill.id)
            .reduce((acc, sp) => acc + sp.amount, 0)
        );
        linkedBill.paidAmount = totalBillPaid;
        linkedBill.paymentStatus =
          totalBillPaid >= linkedBill.grandTotal - 0.01 ? 'paid' : totalBillPaid > 0 ? 'partial' : 'unpaid';
      }
    }
    logActivity(
      req.adminUser || 'admin',
      'DELETE_SUPPLIER_PAYMENT',
      'Suppliers',
      `Deleted supplier payment of ₹${existing.amount.toFixed(2)} to ${existing.supplierName}`,
      req
    );
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // CUSTOMERS CRM CRUD
  // =========================================================================
  const parseDevices = (raw: unknown): CustomerDeviceRecord[] => {
    if (!Array.isArray(raw)) return [];
    const allowedTypes = ['Laptop', 'Desktop', 'Printer', 'Mobile', 'Accessory', 'Other'] as const;
    return raw.slice(0, 50).map((d) => {
      const obj = d && typeof d === 'object' ? (d as Record<string, unknown>) : {};
      const dt = allowedTypes.includes(obj.deviceType as (typeof allowedTypes)[number])
        ? (obj.deviceType as CustomerDeviceRecord['deviceType'])
        : 'Laptop';
      return {
        id: sanitizeString(obj.id, 60) || `dev-${crypto.randomUUID().slice(0, 6)}`,
        deviceType: dt,
        brand: sanitizeString(obj.brand, 80),
        model: sanitizeString(obj.model, 120),
        serialNumber: sanitizeString(obj.serialNumber, 120),
        purchaseDate: sanitizeString(obj.purchaseDate, 25),
        warrantyMonths: Math.max(0, Math.min(120, Number(obj.warrantyMonths) || 0)),
        notes: sanitizeString(obj.notes, 400),
      };
    });
  };

  app.post('/api/admin/billing/customers', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const name = sanitizeString(b.name, 160);
    if (!name) {
      res.status(400).json({ error: 'Customer name is required.' });
      return;
    }
    const now = new Date().toISOString();
    const customer: BillingCustomer = {
      id: `cust-${crypto.randomUUID().slice(0, 8)}`,
      name,
      phone: sanitizeString(b.phone, 40),
      whatsapp: sanitizeString(b.whatsapp, 40) || sanitizeString(b.phone, 40),
      email: sanitizeString(b.email, 160),
      businessName: sanitizeString(b.businessName, 180),
      gstin: sanitizeString(b.gstin, 30).toUpperCase(),
      address: sanitizeString(b.address, 400),
      city: sanitizeString(b.city, 80) || 'Ujjain',
      state: sanitizeString(b.state, 80) || 'Madhya Pradesh',
      stateCode: sanitizeString(b.stateCode, 10) || '23',
      notes: sanitizeString(b.notes, 1500),
      devices: parseDevices(b.devices),
      createdAt: now,
      updatedAt: now,
    };
    billing.customers.unshift(customer);
    logActivity(req.adminUser || 'admin', 'CREATE_CUSTOMER', 'Customer CRM', `Added customer ${customer.name}`, req);
    saveDb(db);
    res.status(201).json(customer);
  });

  app.put('/api/admin/billing/customers/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const idx = billing.customers.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    const existing = billing.customers[idx];
    const b = req.body || {};
    const updated: BillingCustomer = {
      ...existing,
      name: sanitizeString(b.name, 160) || existing.name,
      phone: b.phone !== undefined ? sanitizeString(b.phone, 40) : existing.phone,
      whatsapp: b.whatsapp !== undefined ? sanitizeString(b.whatsapp, 40) : existing.whatsapp,
      email: b.email !== undefined ? sanitizeString(b.email, 160) : existing.email,
      businessName: b.businessName !== undefined ? sanitizeString(b.businessName, 180) : existing.businessName,
      gstin: b.gstin !== undefined ? sanitizeString(b.gstin, 30).toUpperCase() : existing.gstin,
      address: b.address !== undefined ? sanitizeString(b.address, 400) : existing.address,
      city: b.city !== undefined ? sanitizeString(b.city, 80) : existing.city,
      state: b.state !== undefined ? sanitizeString(b.state, 80) : existing.state,
      stateCode: b.stateCode !== undefined ? sanitizeString(b.stateCode, 10) : existing.stateCode,
      notes: b.notes !== undefined ? sanitizeString(b.notes, 1500) : existing.notes,
      devices: b.devices !== undefined ? parseDevices(b.devices) : existing.devices,
      updatedAt: new Date().toISOString(),
    };
    billing.customers[idx] = updated;
    logActivity(req.adminUser || 'admin', 'UPDATE_CUSTOMER', 'Customer CRM', `Updated customer ${updated.name}`, req);
    saveDb(db);
    res.json(updated);
  });

  app.delete('/api/admin/billing/customers/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = billing.customers.find((c) => c.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    billing.customers = billing.customers.filter((c) => c.id !== req.params.id);
    logActivity(req.adminUser || 'admin', 'DELETE_CUSTOMER', 'Customer CRM', `Deleted customer ${existing.name}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // SUPPLIERS CRUD
  // =========================================================================
  app.post('/api/admin/billing/suppliers', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const name = sanitizeString(b.name, 180);
    if (!name) {
      res.status(400).json({ error: 'Supplier name is required.' });
      return;
    }
    const now = new Date().toISOString();
    const supplier: BillingSupplier = {
      id: `sup-${crypto.randomUUID().slice(0, 8)}`,
      name,
      contactPerson: sanitizeString(b.contactPerson, 140),
      phone: sanitizeString(b.phone, 40),
      email: sanitizeString(b.email, 160),
      gstin: sanitizeString(b.gstin, 30).toUpperCase(),
      address: sanitizeString(b.address, 400),
      paymentTerms: sanitizeString(b.paymentTerms, 120) || 'Net 15 Days',
      openingBalance: round2(Number(b.openingBalance) || 0),
      notes: sanitizeString(b.notes, 1000),
      createdAt: now,
      updatedAt: now,
    };
    billing.suppliers.unshift(supplier);
    logActivity(req.adminUser || 'admin', 'CREATE_SUPPLIER', 'Suppliers', `Added supplier ${supplier.name}`, req);
    saveDb(db);
    res.status(201).json(supplier);
  });

  app.put('/api/admin/billing/suppliers/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const idx = billing.suppliers.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Supplier not found.' });
      return;
    }
    const existing = billing.suppliers[idx];
    const b = req.body || {};
    const updated: BillingSupplier = {
      ...existing,
      name: sanitizeString(b.name, 180) || existing.name,
      contactPerson: b.contactPerson !== undefined ? sanitizeString(b.contactPerson, 140) : existing.contactPerson,
      phone: b.phone !== undefined ? sanitizeString(b.phone, 40) : existing.phone,
      email: b.email !== undefined ? sanitizeString(b.email, 160) : existing.email,
      gstin: b.gstin !== undefined ? sanitizeString(b.gstin, 30).toUpperCase() : existing.gstin,
      address: b.address !== undefined ? sanitizeString(b.address, 400) : existing.address,
      paymentTerms: b.paymentTerms !== undefined ? sanitizeString(b.paymentTerms, 120) : existing.paymentTerms,
      openingBalance:
        b.openingBalance !== undefined ? round2(Number(b.openingBalance) || 0) : existing.openingBalance || 0,
      notes: b.notes !== undefined ? sanitizeString(b.notes, 1000) : existing.notes,
      updatedAt: new Date().toISOString(),
    };
    billing.suppliers[idx] = updated;
    logActivity(req.adminUser || 'admin', 'UPDATE_SUPPLIER', 'Suppliers', `Updated supplier ${updated.name}`, req);
    saveDb(db);
    res.json(updated);
  });

  app.delete('/api/admin/billing/suppliers/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = billing.suppliers.find((s) => s.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Supplier not found.' });
      return;
    }
    billing.suppliers = billing.suppliers.filter((s) => s.id !== req.params.id);
    logActivity(req.adminUser || 'admin', 'DELETE_SUPPLIER', 'Suppliers', `Deleted supplier ${existing.name}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // EXPENSES CRUD (WITH GST CALCULATION & BILL PHOTO ATTACHMENT)
  // =========================================================================
  app.post('/api/admin/billing/expenses', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const title = sanitizeString(b.title, 200);
    const gstApplicable = Boolean(b.gstApplicable);
    const gstRate = gstApplicable ? round2(Math.max(0, Math.min(28, Number(b.gstRate) || 0))) : 0;
    const rawBase = round2(Number(b.baseAmount ?? b.amount) || 0);
    const gstAmount = gstApplicable && gstRate > 0 ? round2((rawBase * gstRate) / 100) : 0;
    const amount = round2(rawBase + gstAmount);

    if (!title || amount <= 0) {
      res.status(400).json({ error: 'Expense title and amount (> 0) are required.' });
      return;
    }
    const now = new Date().toISOString();
    const expense: BillingExpense = {
      id: `exp-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category: sanitizeString(b.category, 80) || 'Rent',
      gstApplicable,
      baseAmount: rawBase,
      gstRate,
      gstAmount,
      amount,
      paymentMethod: VALID_PAYMENT_METHODS.includes(b.paymentMethod) ? b.paymentMethod : 'cash',
      vendor: sanitizeString(b.vendor, 160),
      vendorGstin: sanitizeString(b.vendorGstin, 30).toUpperCase(),
      expenseDate: sanitizeString(b.expenseDate, 25) || now.slice(0, 10),
      referenceNo: sanitizeString(b.referenceNo, 100),
      billPhotoUrl: sanitizeSafeMediaUrl(b.billPhotoUrl),
      notes: sanitizeString(b.notes, 600),
      createdAt: now,
      updatedAt: now,
    };
    billing.expenses.unshift(expense);
    logActivity(
      req.adminUser || 'admin',
      'CREATE_EXPENSE',
      'Expenses',
      `Recorded expense ${expense.title} (₹${amount.toFixed(2)}${gstAmount > 0 ? `, incl. GST ₹${gstAmount.toFixed(2)}` : ''})`,
      req
    );
    saveDb(db);
    res.status(201).json(expense);
  });

  app.put('/api/admin/billing/expenses/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const idx = billing.expenses.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Expense record not found.' });
      return;
    }
    const existing = billing.expenses[idx];
    const b = req.body || {};
    const gstApplicable = b.gstApplicable !== undefined ? Boolean(b.gstApplicable) : Boolean(existing.gstApplicable);
    const gstRate = gstApplicable
      ? round2(Math.max(0, Math.min(28, Number(b.gstRate ?? existing.gstRate) || 0)))
      : 0;
    const rawBase =
      b.baseAmount !== undefined
        ? round2(Math.max(0.01, Number(b.baseAmount) || existing.baseAmount || existing.amount))
        : b.amount !== undefined
          ? round2(Math.max(0.01, Number(b.amount) || existing.amount))
          : existing.baseAmount ?? existing.amount;
    const gstAmount = gstApplicable && gstRate > 0 ? round2((rawBase * gstRate) / 100) : 0;
    const amount = round2(rawBase + gstAmount);

    const updated: BillingExpense = {
      ...existing,
      title: sanitizeString(b.title, 200) || existing.title,
      category: sanitizeString(b.category, 80) || existing.category,
      gstApplicable,
      baseAmount: rawBase,
      gstRate,
      gstAmount,
      amount,
      paymentMethod: VALID_PAYMENT_METHODS.includes(b.paymentMethod) ? b.paymentMethod : existing.paymentMethod,
      vendor: b.vendor !== undefined ? sanitizeString(b.vendor, 160) : existing.vendor,
      vendorGstin:
        b.vendorGstin !== undefined ? sanitizeString(b.vendorGstin, 30).toUpperCase() : existing.vendorGstin || '',
      expenseDate: sanitizeString(b.expenseDate, 25) || existing.expenseDate,
      referenceNo: b.referenceNo !== undefined ? sanitizeString(b.referenceNo, 100) : existing.referenceNo,
      billPhotoUrl:
        b.billPhotoUrl !== undefined ? sanitizeSafeMediaUrl(b.billPhotoUrl) : existing.billPhotoUrl || '',
      notes: b.notes !== undefined ? sanitizeString(b.notes, 600) : existing.notes,
      updatedAt: new Date().toISOString(),
    };
    billing.expenses[idx] = updated;
    logActivity(req.adminUser || 'admin', 'UPDATE_EXPENSE', 'Expenses', `Updated expense ${updated.title}`, req);
    saveDb(db);
    res.json(updated);
  });

  app.delete('/api/admin/billing/expenses/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = billing.expenses.find((e) => e.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Expense not found.' });
      return;
    }
    billing.expenses = billing.expenses.filter((e) => e.id !== req.params.id);
    logActivity(req.adminUser || 'admin', 'DELETE_EXPENSE', 'Expenses', `Deleted expense ${existing.title}`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // DYNAMIC CUSTOM FIELDS CRUD
  // =========================================================================
  app.post('/api/admin/billing/custom-fields', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = req.body || {};
    const label = sanitizeString(b.label, 80);
    if (!label) {
      res.status(400).json({ error: 'Field label is required.' });
      return;
    }
    const key =
      sanitizeString(b.key, 60)
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '_') ||
      label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');

    if (billing.customFields.some((f) => f.key === key)) {
      res.status(400).json({ error: 'A custom field with this key already exists.' });
      return;
    }

    const fieldType: CustomFieldType = VALID_CUSTOM_FIELD_TYPES.includes(b.fieldType) ? b.fieldType : 'text';
    const options = Array.isArray(b.options)
      ? b.options.map((o: unknown) => sanitizeString(String(o), 80)).filter(Boolean)
      : typeof b.options === 'string'
        ? b.options
            .split(',')
            .map((o: string) => o.trim())
            .filter(Boolean)
        : [];

    const field: BillingCustomField = {
      id: `cf-${crypto.randomUUID().slice(0, 8)}`,
      key,
      label,
      fieldType,
      options,
      required: Boolean(b.required),
      defaultValue: sanitizeString(b.defaultValue, 160),
      showOnInvoice: b.showOnInvoice !== false,
      active: b.active !== false,
      sortOrder: billing.customFields.length + 1,
    };

    billing.customFields.push(field);
    logActivity(req.adminUser || 'admin', 'CREATE_CUSTOM_FIELD', 'Custom Fields', `Added custom field "${field.label}" (${field.fieldType})`, req);
    saveDb(db);
    res.status(201).json(field);
  });

  app.put('/api/admin/billing/custom-fields/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const idx = billing.customFields.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Custom field not found.' });
      return;
    }
    const existing = billing.customFields[idx];
    const b = req.body || {};
    const options = Array.isArray(b.options)
      ? b.options.map((o: unknown) => sanitizeString(String(o), 80)).filter(Boolean)
      : typeof b.options === 'string'
        ? b.options
            .split(',')
            .map((o: string) => o.trim())
            .filter(Boolean)
        : existing.options;

    const updated: BillingCustomField = {
      ...existing,
      label: sanitizeString(b.label, 80) || existing.label,
      fieldType: VALID_CUSTOM_FIELD_TYPES.includes(b.fieldType) ? b.fieldType : existing.fieldType,
      options,
      required: b.required !== undefined ? Boolean(b.required) : existing.required,
      defaultValue: b.defaultValue !== undefined ? sanitizeString(b.defaultValue, 160) : existing.defaultValue,
      showOnInvoice: b.showOnInvoice !== undefined ? Boolean(b.showOnInvoice) : existing.showOnInvoice,
      active: b.active !== undefined ? Boolean(b.active) : existing.active,
      sortOrder: b.sortOrder !== undefined ? Number(b.sortOrder) || existing.sortOrder : existing.sortOrder,
    };

    billing.customFields[idx] = updated;
    logActivity(req.adminUser || 'admin', 'UPDATE_CUSTOM_FIELD', 'Custom Fields', `Updated custom field "${updated.label}"`, req);
    saveDb(db);
    res.json(updated);
  });

  app.delete('/api/admin/billing/custom-fields/:id', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const existing = billing.customFields.find((f) => f.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Custom field not found.' });
      return;
    }
    billing.customFields = billing.customFields.filter((f) => f.id !== req.params.id);
    logActivity(req.adminUser || 'admin', 'DELETE_CUSTOM_FIELD', 'Custom Fields', `Deleted custom field "${existing.label}"`, req);
    saveDb(db);
    res.json({ ok: true });
  });

  // =========================================================================
  // BILLING SETTINGS, GST, BRANDING, UPI QR & TEMPLATES
  // =========================================================================
  app.put('/api/admin/billing/settings', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    const b = (req.body || {}) as Partial<BillingBusinessSettings>;

    billing.settings = {
      ...billing.settings,
      businessName: sanitizeString(b.businessName, 160) || billing.settings.businessName,
      tagline: b.tagline !== undefined ? sanitizeString(b.tagline, 200) : billing.settings.tagline,
      logoUrl: b.logoUrl !== undefined ? sanitizeString(b.logoUrl, 300) : billing.settings.logoUrl,
      address: b.address !== undefined ? sanitizeString(b.address, 400) : billing.settings.address,
      city: b.city !== undefined ? sanitizeString(b.city, 80) : billing.settings.city,
      state: b.state !== undefined ? sanitizeString(b.state, 80) : billing.settings.state,
      stateCode: b.stateCode !== undefined ? sanitizeString(b.stateCode, 10) : billing.settings.stateCode,
      pincode: b.pincode !== undefined ? sanitizeString(b.pincode, 20) : billing.settings.pincode,
      phone: b.phone !== undefined ? sanitizeString(b.phone, 40) : billing.settings.phone,
      whatsapp: b.whatsapp !== undefined ? sanitizeString(b.whatsapp, 40) : billing.settings.whatsapp,
      email: b.email !== undefined ? sanitizeString(b.email, 160) : billing.settings.email,
      website: b.website !== undefined ? sanitizeString(b.website, 200) : billing.settings.website,
      gstin: b.gstin !== undefined ? sanitizeString(b.gstin, 30).toUpperCase() : billing.settings.gstin,
      pan: b.pan !== undefined ? sanitizeString(b.pan, 20).toUpperCase() : billing.settings.pan,
      gstEnabledByDefault:
        b.gstEnabledByDefault !== undefined ? Boolean(b.gstEnabledByDefault) : billing.settings.gstEnabledByDefault,
      defaultTaxRate:
        b.defaultTaxRate !== undefined
          ? round2(Math.max(0, Math.min(100, Number(b.defaultTaxRate) || 0)))
          : billing.settings.defaultTaxRate,
      defaultTemplate: VALID_TEMPLATES.includes(b.defaultTemplate as InvoiceTemplateId)
        ? (b.defaultTemplate as InvoiceTemplateId)
        : billing.settings.defaultTemplate,
      defaultPaperSize: VALID_PAPER_SIZES.includes(b.defaultPaperSize as InvoicePaperSize)
        ? (b.defaultPaperSize as InvoicePaperSize)
        : billing.settings.defaultPaperSize,
      primaryColor: b.primaryColor ? sanitizeString(b.primaryColor, 20) : billing.settings.primaryColor,
      accentColor: b.accentColor ? sanitizeString(b.accentColor, 20) : billing.settings.accentColor,
      upiId: b.upiId !== undefined ? sanitizeString(b.upiId, 120) : billing.settings.upiId,
      upiPayeeName: b.upiPayeeName !== undefined ? sanitizeString(b.upiPayeeName, 120) : billing.settings.upiPayeeName,
      upiQrUrl: b.upiQrUrl !== undefined ? sanitizeString(b.upiQrUrl, 300) : billing.settings.upiQrUrl,
      upiInstructions: b.upiInstructions !== undefined ? sanitizeString(b.upiInstructions, 600) : billing.settings.upiInstructions,
      bankName: b.bankName !== undefined ? sanitizeString(b.bankName, 120) : billing.settings.bankName,
      bankAccountNumber: b.bankAccountNumber !== undefined ? sanitizeString(b.bankAccountNumber, 60) : billing.settings.bankAccountNumber,
      bankIfsc: b.bankIfsc !== undefined ? sanitizeString(b.bankIfsc, 20).toUpperCase() : billing.settings.bankIfsc,
      bankBranch: b.bankBranch !== undefined ? sanitizeString(b.bankBranch, 120) : billing.settings.bankBranch,
      signatureUrl: b.signatureUrl !== undefined ? sanitizeString(b.signatureUrl, 300) : billing.settings.signatureUrl,
      stampUrl: b.stampUrl !== undefined ? sanitizeString(b.stampUrl, 300) : billing.settings.stampUrl,
      authorizedSignatory:
        b.authorizedSignatory !== undefined ? sanitizeString(b.authorizedSignatory, 160) : billing.settings.authorizedSignatory,
      footerText: b.footerText !== undefined ? sanitizeString(b.footerText, 300) : billing.settings.footerText,
      termsAndConditions:
        b.termsAndConditions !== undefined ? sanitizeString(b.termsAndConditions, 3000) : billing.settings.termsAndConditions,
      thankYouMessage:
        b.thankYouMessage !== undefined ? sanitizeString(b.thankYouMessage, 300) : billing.settings.thankYouMessage,
      numbering: {
        ...billing.settings.numbering,
        ...(b.numbering
          ? {
              gstPrefix: sanitizeString(b.numbering.gstPrefix, 24) || billing.settings.numbering.gstPrefix,
              nonGstPrefix: sanitizeString(b.numbering.nonGstPrefix, 24) || billing.settings.numbering.nonGstPrefix,
              cashMemoPrefix: sanitizeString(b.numbering.cashMemoPrefix, 24) || billing.settings.numbering.cashMemoPrefix || 'HK-CM-',
              creditNotePrefix: sanitizeString(b.numbering.creditNotePrefix, 24) || billing.settings.numbering.creditNotePrefix || 'HK-CN-',
              deliveryChallanPrefix: sanitizeString(b.numbering.deliveryChallanPrefix, 24) || billing.settings.numbering.deliveryChallanPrefix || 'HK-DC-',
              servicePrefix: sanitizeString(b.numbering.servicePrefix, 24) || billing.settings.numbering.servicePrefix,
              productPrefix: sanitizeString(b.numbering.productPrefix, 24) || billing.settings.numbering.productPrefix,
              laptopPrefix: sanitizeString(b.numbering.laptopPrefix, 24) || billing.settings.numbering.laptopPrefix,
              computerPrefix: sanitizeString(b.numbering.computerPrefix, 24) || billing.settings.numbering.computerPrefix,
              repairPrefix: sanitizeString(b.numbering.repairPrefix, 24) || billing.settings.numbering.repairPrefix,
              proformaPrefix: sanitizeString(b.numbering.proformaPrefix, 24) || billing.settings.numbering.proformaPrefix,
              quotationPrefix: sanitizeString(b.numbering.quotationPrefix, 24) || billing.settings.numbering.quotationPrefix,
              receiptPrefix: sanitizeString(b.numbering.receiptPrefix, 24) || billing.settings.numbering.receiptPrefix,
              purchaseOrderPrefix: sanitizeString(b.numbering.purchaseOrderPrefix, 24) || billing.settings.numbering.purchaseOrderPrefix || 'HK-PO-',
              purchaseBillPrefix: sanitizeString(b.numbering.purchaseBillPrefix, 24) || billing.settings.numbering.purchaseBillPrefix || 'HK-PB-',
              debitNotePrefix: sanitizeString(b.numbering.debitNotePrefix, 24) || billing.settings.numbering.debitNotePrefix || 'HK-DN-',
              nextInvoiceSeq: Math.max(1, Number(b.numbering.nextInvoiceSeq) || billing.settings.numbering.nextInvoiceSeq),
              nextQuotationSeq: Math.max(1, Number(b.numbering.nextQuotationSeq) || billing.settings.numbering.nextQuotationSeq),
              nextReceiptSeq: Math.max(1, Number(b.numbering.nextReceiptSeq) || billing.settings.numbering.nextReceiptSeq),
              nextPurchaseOrderSeq: Math.max(1, Number(b.numbering.nextPurchaseOrderSeq) || billing.settings.numbering.nextPurchaseOrderSeq || 201),
              nextPurchaseBillSeq: Math.max(1, Number(b.numbering.nextPurchaseBillSeq) || billing.settings.numbering.nextPurchaseBillSeq || 301),
              nextDebitNoteSeq: Math.max(1, Number(b.numbering.nextDebitNoteSeq) || billing.settings.numbering.nextDebitNoteSeq || 101),
            }
          : {}),
      },
    };

    logActivity(req.adminUser || 'admin', 'UPDATE_BILLING_SETTINGS', 'Billing Settings', 'Updated GST, branding, UPI QR, or invoice numbering settings.', req);
    saveDb(db);
    res.json(billing.settings);
  });

  // =========================================================================
  // BACKUP & RESTORE (VALIDATED FULL BILLING JSON EXPORT & RESTORE)
  // =========================================================================
  app.get('/api/admin/billing/backup/export', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const billing = ensureBillingStore(db);
    logActivity(req.adminUser || 'admin', 'EXPORT_BILLING_BACKUP', 'Backup & Restore', 'Downloaded full Billing & ERP backup JSON.', req);
    saveDb(db);
    res.setHeader('Content-Disposition', `attachment; filename="hkcomputers-billing-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.json({
      schemaVersion: 'hk-billing-v1',
      exportedAt: new Date().toISOString(),
      billing,
    });
  });

  app.post('/api/admin/billing/backup/restore', requireAdminAuth, (req: BillingAuthedRequest, res) => {
    const db = getDb();
    const incoming = req.body?.billing;
    if (
      !incoming ||
      typeof incoming !== 'object' ||
      !incoming.settings ||
      !Array.isArray(incoming.invoices) ||
      !Array.isArray(incoming.products) ||
      !Array.isArray(incoming.customers)
    ) {
      res.status(400).json({ error: 'Invalid backup JSON file. Expected hk-billing-v1 export structure.' });
      return;
    }

    db.billing = incoming as BillingDatabase;
    ensureBillingStore(db);
    logActivity(
      req.adminUser || 'admin',
      'RESTORE_BILLING_BACKUP',
      'Backup & Restore',
      `Restored billing backup (${db.billing.invoices.length} invoices, ${db.billing.products.length} products, ${db.billing.customers.length} customers).`,
      req
    );
    addNotification('security', 'Billing Backup Restored', 'Billing & ERP data was restored from a JSON backup file.');
    saveDb(db);
    res.json({ ok: true, billing: sanitizeBillingForClient(db.billing) });
  });

  // =========================================================================
  // 5-ROLE STAFF RBAC MANAGEMENT (SUPER ADMIN ONLY) + BILLING AUDIT LOGS
  // =========================================================================
  const hashStaffPassword = (password: string): { hash: string; salt: string } => {
    if (deps.hashPassword) return deps.hashPassword(password);
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return { hash, salt };
  };

  app.get(
    '/api/admin/billing/staff',
    requireAdminAuth,
    requireBillingRole(['super_admin']),
    (_req: BillingAuthedRequest, res) => {
      const billing = ensureBillingStore(getDb());
      res.json(sanitizeStaffForClient(billing.staffUsers || []));
    }
  );

  app.post(
    '/api/admin/billing/staff',
    requireAdminAuth,
    requireBillingRole(['super_admin']),
    (req: BillingAuthedRequest, res) => {
      const db = getDb();
      const billing = ensureBillingStore(db);
      const b = req.body || {};
      const username = sanitizeString(b.username, 40).toLowerCase().replace(/[^a-z0-9._-]/g, '');
      const displayName = sanitizeString(b.displayName, 120);
      const email = sanitizeString(b.email, 160).toLowerCase();
      const phone = sanitizeString(b.phone, 30);
      const password = typeof b.password === 'string' ? b.password : '';
      const role: BillingStaffRole = VALID_STAFF_ROLES.includes(b.role) ? b.role : 'billing_operator';

      if (username.length < 3) {
        res.status(400).json({ error: 'Username must be at least 3 characters (letters, numbers, ., _, -).' });
        return;
      }
      if (!displayName) {
        res.status(400).json({ error: 'Full display name is required.' });
        return;
      }
      if (password.length < 8) {
        res.status(400).json({ error: 'Staff password must be at least 8 characters.' });
        return;
      }
      if (
        username === (db.admin.username || 'admin').toLowerCase() ||
        (billing.staffUsers || []).some((u) => u.username.toLowerCase() === username)
      ) {
        res.status(409).json({ error: `Username "${username}" is already in use.` });
        return;
      }

      const { hash, salt } = hashStaffPassword(password);
      const now = new Date().toISOString();
      const newStaff: BillingStaffUser = {
        id: `stf-${crypto.randomUUID().slice(0, 8)}`,
        username,
        displayName,
        email,
        phone,
        role,
        active: b.active !== undefined ? Boolean(b.active) : true,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: now,
        updatedAt: now,
      };
      billing.staffUsers = [newStaff, ...(billing.staffUsers || [])];

      recordBillingAudit(
        billing,
        req,
        'CREATE_STAFF',
        'staff',
        newStaff.id,
        newStaff.username,
        `Created staff account "${newStaff.displayName}" (@${newStaff.username}) with role ${role}`
      );
      logActivity(
        req.adminUser || 'admin',
        'CREATE_STAFF',
        'RBAC',
        `Created staff user @${newStaff.username} (${role})`,
        req
      );
      saveDb(db);
      res.status(201).json(sanitizeStaffForClient([newStaff])[0]);
    }
  );

  app.put(
    '/api/admin/billing/staff/:id',
    requireAdminAuth,
    requireBillingRole(['super_admin']),
    (req: BillingAuthedRequest, res) => {
      const db = getDb();
      const billing = ensureBillingStore(db);
      const list = billing.staffUsers || [];
      const idx = list.findIndex((u) => u.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Staff user not found.' });
        return;
      }

      const existing = list[idx];
      const b = req.body || {};
      const nextRole: BillingStaffRole = VALID_STAFF_ROLES.includes(b.role) ? b.role : existing.role;
      let nextHash = existing.passwordHash;
      let nextSalt = existing.passwordSalt;
      if (typeof b.password === 'string' && b.password.length > 0) {
        if (b.password.length < 8) {
          res.status(400).json({ error: 'New password must be at least 8 characters.' });
          return;
        }
        const hashed = hashStaffPassword(b.password);
        nextHash = hashed.hash;
        nextSalt = hashed.salt;
      }

      const updated: BillingStaffUser = {
        ...existing,
        displayName: b.displayName !== undefined ? sanitizeString(b.displayName, 120) || existing.displayName : existing.displayName,
        email: b.email !== undefined ? sanitizeString(b.email, 160).toLowerCase() : existing.email,
        phone: b.phone !== undefined ? sanitizeString(b.phone, 30) : existing.phone,
        role: nextRole,
        active: b.active !== undefined ? Boolean(b.active) : existing.active,
        passwordHash: nextHash,
        passwordSalt: nextSalt,
        updatedAt: new Date().toISOString(),
      };
      list[idx] = updated;
      billing.staffUsers = list;

      recordBillingAudit(
        billing,
        req,
        'UPDATE_STAFF',
        'staff',
        updated.id,
        updated.username,
        `Updated staff @${updated.username} (role: ${updated.role}, active: ${updated.active ? 'yes' : 'no'})`
      );
      logActivity(
        req.adminUser || 'admin',
        'UPDATE_STAFF',
        'RBAC',
        `Updated staff user @${updated.username} (${updated.role})`,
        req
      );
      saveDb(db);
      res.json(sanitizeStaffForClient([updated])[0]);
    }
  );

  app.delete(
    '/api/admin/billing/staff/:id',
    requireAdminAuth,
    requireBillingRole(['super_admin']),
    (req: BillingAuthedRequest, res) => {
      const db = getDb();
      const billing = ensureBillingStore(db);
      const existing = (billing.staffUsers || []).find((u) => u.id === req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Staff user not found.' });
        return;
      }
      billing.staffUsers = (billing.staffUsers || []).filter((u) => u.id !== req.params.id);
      recordBillingAudit(
        billing,
        req,
        'DELETE_STAFF',
        'staff',
        existing.id,
        existing.username,
        `Removed staff account @${existing.username} (${existing.role})`
      );
      logActivity(
        req.adminUser || 'admin',
        'DELETE_STAFF',
        'RBAC',
        `Deleted staff user @${existing.username}`,
        req
      );
      saveDb(db);
      res.json({ ok: true });
    }
  );

  app.get(
    '/api/admin/billing/audit-logs',
    requireAdminAuth,
    requireBillingRole(['super_admin', 'admin', 'accountant']),
    (_req: BillingAuthedRequest, res) => {
      const billing = ensureBillingStore(getDb());
      res.json(billing.auditLogs || []);
    }
  );
}

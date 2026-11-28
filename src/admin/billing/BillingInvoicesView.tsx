import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  CreditCard,
  Ban,
  CheckCircle2,
  XCircle,
  ArrowRightLeft,
  X,
  FileText,
  Copy,
  UserPlus,
  PackagePlus,
  ArrowLeft,
  ArrowRight,
  Printer,
  User,
  ReceiptText,
  ShoppingBag,
  Wrench,
  FileCheck2,
  MoreHorizontal,
  ScanBarcode,
  IndianRupee,
} from 'lucide-react';
import type {
  BillingDatabase,
  BillingInvoice,
  BillingInvoiceType,
  BillingPaymentMethod,
  BillingPricingMode,
  BillingQuotation,
  BillingRolePermissions,
  BillingStaffRole,
  BillingTaxMode,
  DeliveryChallanStatus,
  InvoiceDiscountType,
  InvoicePaperSize,
  InvoiceTemplateId,
  RepairJobStatus,
} from '../../types/billing.ts';
import {
  DELIVERY_STATUS_LABELS,
  INVOICE_TYPE_LABELS,
  REPAIR_STATUS_LABELS,
  amountToWordsINR,
  calculateDocumentTotals,
  createSamplePreviewInvoice,
  createSampleRepairPreviewInvoice,
  formatINR,
  getInvoicePrefix,
  type LineItemInput,
} from '../../utils/billingCalc.ts';
import { billingT } from '../../utils/billingI18n.ts';
import { useSite } from '../../context/SiteContext.tsx';
import { Button, Card, EmptyState, useToast } from '../../components/DesignSystem.tsx';
import {
  InvoicePreviewModal,
  normalizeInvoiceDoc,
  normalizeQuotationDoc,
  type InvoiceRenderDoc,
} from '../../components/InvoiceTemplates.tsx';

interface BillingInvoicesProps {
  mode: 'invoices' | 'quotations';
  billing: BillingDatabase;
  api: (url: string, options?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  currentRole?: BillingStaffRole;
  permissions?: BillingRolePermissions;
  autoCreateType?: BillingInvoiceType | null;
  onClearAutoCreate?: () => void;
}

const EMPTY_LINE: LineItemInput = {
  itemType: 'custom',
  refId: '',
  name: '',
  description: '',
  hsnSac: '',
  serialOrImei: '',
  warranty: '',
  quantity: 1,
  unitPrice: 0,
  discountPercent: 0,
  taxRate: 18,
};

export function BillingInvoicesView({
  mode,
  billing,
  api,
  onRefresh,
  permissions,
  autoCreateType,
  onClearAutoCreate,
}: BillingInvoicesProps) {
  const { lang } = useSite();
  const { pushToast } = useToast();
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const canManageInvoices = permissions ? permissions.canManageInvoices : true;
  const canDeleteInvoices = permissions ? permissions.canDeleteInvoices : true;
  const canManualInvoiceNumber = permissions ? permissions.canManualInvoiceNumber : true;
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const perPage = 10;

  // Inline confirmation states (no window.confirm)
  const [confirmAction, setConfirmAction] = useState<{ id: string; action: 'cancel' | 'delete' } | null>(null);

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingNumber, setEditingNumber] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const [invoiceType, setInvoiceType] = useState<BillingInvoiceType>('gst_invoice');
  const [taxMode, setTaxMode] = useState<BillingTaxMode>(
    billing.settings.gstEnabledByDefault ? 'intra_state' : 'non_gst'
  );
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerBusiness, setCustomerBusiness] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerState, setCustomerState] = useState(billing.settings.state || 'Madhya Pradesh');
  const [customerStateCode, setCustomerStateCode] = useState(billing.settings.stateCode || '23');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + (mode === 'quotations' ? 15 : 0) * 86400000).toISOString().slice(0, 10)
  );
  const [templateId, setTemplateId] = useState<InvoiceTemplateId>(billing.settings.defaultTemplate);
  const [paperSize, setPaperSize] = useState<InvoicePaperSize>(billing.settings.defaultPaperSize);
  const [items, setItems] = useState<LineItemInput[]>([{ ...EMPTY_LINE, taxRate: billing.settings.defaultTaxRate }]);
  const [invoiceDiscountType, setInvoiceDiscountType] = useState<InvoiceDiscountType>('amount');
  const [invoiceDiscountValue, setInvoiceDiscountValue] = useState<string>('0');
  const [customValues, setCustomValues] = useState<Record<string, string | boolean>>({});
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState(billing.settings.termsAndConditions);
  const [initialPayAmount, setInitialPayAmount] = useState('');
  const [initialPayMethod, setInitialPayMethod] = useState<BillingPaymentMethod>('upi');
  const [initialPayRef, setInitialPayRef] = useState('');
  const [referenceInvoiceId, setReferenceInvoiceId] = useState('');
  const [referenceInvoiceNumber, setReferenceInvoiceNumber] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryChallanStatus>('pending');
  const [pricingMode, setPricingMode] = useState<BillingPricingMode>('tax_exclusive');
  const [repairStatus, setRepairStatus] = useState<RepairJobStatus>('ready_for_delivery');
  const [warrantySummary, setWarrantySummary] = useState('');
  const [paymentModeLabel, setPaymentModeLabel] = useState('');
  const [useManualNumber, setUseManualNumber] = useState(false);
  const [manualNumberOverride, setManualNumberOverride] = useState('');

  // Inline Quick-Add Customer state
  const [quickCustOpen, setQuickCustOpen] = useState(false);
  const [quickCustSaving, setQuickCustSaving] = useState(false);
  const [quickCust, setQuickCust] = useState({
    name: '',
    phone: '',
    businessName: '',
    gstin: '',
    address: '',
  });

  // Inline Quick-Add Item state & catalog search
  const [itemCatalogSearch, setItemCatalogSearch] = useState('');
  const [saveAsDraftChecked, setSaveAsDraftChecked] = useState(false);
  const [quickItemOpen, setQuickItemOpen] = useState(false);
  const [quickItemSaving, setQuickItemSaving] = useState(false);
  const [quickItem, setQuickItem] = useState({
    kind: 'product' as 'product' | 'service',
    name: '',
    price: '',
    hsnSac: '84713010',
    taxRate: String(billing.settings.defaultTaxRate || 18),
    stockQty: '5',
    warranty: '',
  });

  // Preview modal state
  const [previewState, setPreviewState] = useState<{
    doc: InvoiceRenderDoc;
    invoiceId?: string;
    sourceInvoice?: BillingInvoice;
    templateId?: InvoiceTemplateId;
    paperSize?: InvoicePaperSize;
    isSamplePreview?: boolean;
    justSavedBanner?: boolean;
  } | null>(null);

  // Payment recording modal state
  const [payModalInvoice, setPayModalInvoice] = useState<BillingInvoice | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<BillingPaymentMethod>('upi');
  const [payRef, setPayRef] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payIsAdvance, setPayIsAdvance] = useState(false);
  const [payNotes, setPayNotes] = useState('');
  const [paySaving, setPaySaving] = useState(false);

  const nextDocNumberPreview = useMemo(() => {
    if (editingId && editingNumber) return editingNumber;
    if (mode === 'quotations') {
      return `${billing.settings.numbering.quotationPrefix || 'HK-QTN-'}${billing.settings.numbering.nextQuotationSeq || 501}`;
    }
    return `${getInvoicePrefix(invoiceType, billing.settings.numbering)}${billing.settings.numbering.nextInvoiceSeq || 1001}`;
  }, [editingId, editingNumber, mode, invoiceType, billing.settings.numbering]);

  const filteredCustomersForPicker = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    if (!q) return billing.customers;
    return billing.customers.filter((c) => {
      const cPhoneDigits = (c.phone || '').replace(/\D/g, '');
      const cWaDigits = (c.whatsapp || '').replace(/\D/g, '');
      return (
        c.name.toLowerCase().includes(q) ||
        c.businessName.toLowerCase().includes(q) ||
        (digits.length > 0 && (cPhoneDigits.includes(digits) || cWaDigits.includes(digits))) ||
        (c.phone || '').toLowerCase().includes(q)
      );
    });
  }, [billing.customers, customerSearch]);

  const openCreateModal = (presetType: BillingInvoiceType = 'gst_invoice') => {
    const isRepair = presetType === 'repair_invoice';
    setEditingId(null);
    setEditingNumber('');
    setInvoiceType(presetType);
    setTaxMode(
      presetType === 'non_gst_invoice' || isRepair
        ? 'non_gst'
        : billing.settings.gstEnabledByDefault
          ? 'intra_state'
          : 'non_gst'
    );
    setPricingMode('tax_exclusive');
    setUseManualNumber(false);
    setManualNumberOverride('');
    setCustomerSearch('');
    setQuickCustOpen(false);
    setQuickItemOpen(false);
    setCustomerId('');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerWhatsapp('');
    setCustomerEmail('');
    setCustomerBusiness('');
    setCustomerGstin('');
    setCustomerAddress('');
    setCustomerState(billing.settings.state || 'Madhya Pradesh');
    setCustomerStateCode(billing.settings.stateCode || '23');
    const today = new Date().toISOString().slice(0, 10);
    setIssueDate(today);
    setDueDate(
      mode === 'quotations' ? new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10) : today
    );
    setTemplateId(isRepair ? 'repair_service_a4' : billing.settings.defaultTemplate);
    setPaperSize(isRepair ? 'A4' : billing.settings.defaultPaperSize);
    setItems([
      {
        ...EMPTY_LINE,
        itemType: isRepair ? 'service' : 'custom',
        taxRate: isRepair ? 0 : billing.settings.defaultTaxRate,
      },
    ]);
    setInvoiceDiscountType('amount');
    setInvoiceDiscountValue('0');
    const initCf: Record<string, string | boolean> = {};
    billing.customFields.forEach((f) => {
      if (f.active) initCf[f.key] = f.fieldType === 'checkbox' ? f.defaultValue === 'true' : f.defaultValue || '';
    });
    setCustomValues(initCf);
    setNotes('');
    setRepairStatus('ready_for_delivery');
    setWarrantySummary(isRepair ? '15 Days Software Support' : '');
    setPaymentModeLabel(isRepair || presetType === 'cash_memo' ? 'CASH' : '');
    setTerms(
      isRepair
        ? `This is a repair/service invoice.\nWarranty is valid for software support only.\nPhysical damage, virus or misuse is not covered under warranty.\nFor any support or issues, contact us at ${billing.settings.phone || '+91 7400740765'}.`
        : billing.settings.termsAndConditions
    );
    setInitialPayAmount('');
    setInitialPayMethod(presetType === 'cash_memo' || isRepair ? 'cash' : 'upi');
    setInitialPayRef('');
    setReferenceInvoiceId('');
    setReferenceInvoiceNumber('');
    setDeliveryStatus('pending');
    setEditorOpen(true);
  };

  // Trigger quick-create from dashboard when requested
  React.useEffect(() => {
    if (mode === 'invoices' && autoCreateType) {
      openCreateModal(autoCreateType);
      onClearAutoCreate?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoCreateType, mode]);

  const openEditInvoice = (inv: BillingInvoice) => {
    setEditingId(inv.id);
    setEditingNumber(inv.invoiceNumber);
    setInvoiceType(inv.invoiceType);
    setTaxMode(inv.taxMode);
    setCustomerSearch('');
    setQuickCustOpen(false);
    setQuickItemOpen(false);
    setCustomerId(inv.customerId);
    setCustomerName(inv.customerSnapshot.name);
    setCustomerPhone(inv.customerSnapshot.phone);
    setCustomerWhatsapp(inv.customerSnapshot.whatsapp);
    setCustomerEmail(inv.customerSnapshot.email);
    setCustomerBusiness(inv.customerSnapshot.businessName);
    setCustomerGstin(inv.customerSnapshot.gstin);
    setCustomerAddress(inv.customerSnapshot.address);
    setCustomerState(inv.customerSnapshot.state);
    setCustomerStateCode(inv.customerSnapshot.stateCode);
    setIssueDate(inv.issueDate);
    setDueDate(inv.dueDate);
    setTemplateId(inv.templateId);
    setPaperSize(inv.paperSize);
    setPricingMode(inv.pricingMode || 'tax_exclusive');
    setRepairStatus(inv.repairStatus || 'ready_for_delivery');
    setWarrantySummary(inv.warrantySummary || '');
    setPaymentModeLabel(inv.paymentModeLabel || '');
    setUseManualNumber(false);
    setManualNumberOverride('');
    setItems(
      inv.items.map((it) => ({
        id: it.id,
        itemType: it.itemType,
        refId: it.refId,
        name: it.name,
        description: it.description,
        hsnSac: it.hsnSac,
        serialOrImei: it.serialOrImei,
        warranty: it.warranty,
        imageUrl: it.imageUrl,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        discountPercent: it.discountPercent,
        taxRate: it.taxRate,
      }))
    );
    setInvoiceDiscountType(inv.invoiceDiscountType || 'amount');
    setInvoiceDiscountValue(String(inv.invoiceDiscountValue ?? 0));
    setCustomValues({ ...inv.customFields });
    setNotes(inv.notes);
    setTerms(inv.terms);
    setInitialPayAmount('');
    setReferenceInvoiceId(inv.referenceInvoiceId || '');
    setReferenceInvoiceNumber(inv.referenceInvoiceNumber || '');
    setDeliveryStatus(inv.deliveryStatus || 'pending');
    setEditorOpen(true);
  };

  const duplicateInvoiceToForm = (inv: BillingInvoice) => {
    setPreviewState(null);
    setEditingId(null);
    setEditingNumber('');
    setInvoiceType(inv.invoiceType);
    setTaxMode(inv.taxMode);
    setCustomerSearch('');
    setQuickCustOpen(false);
    setQuickItemOpen(false);
    setCustomerId(inv.customerId);
    setCustomerName(inv.customerSnapshot.name);
    setCustomerPhone(inv.customerSnapshot.phone);
    setCustomerWhatsapp(inv.customerSnapshot.whatsapp);
    setCustomerEmail(inv.customerSnapshot.email);
    setCustomerBusiness(inv.customerSnapshot.businessName);
    setCustomerGstin(inv.customerSnapshot.gstin);
    setCustomerAddress(inv.customerSnapshot.address);
    setCustomerState(inv.customerSnapshot.state);
    setCustomerStateCode(inv.customerSnapshot.stateCode);
    const today = new Date().toISOString().slice(0, 10);
    setIssueDate(today);
    setDueDate(today);
    setTemplateId(inv.templateId);
    setPaperSize(inv.paperSize);
    setPricingMode(inv.pricingMode || 'tax_exclusive');
    setRepairStatus(inv.repairStatus || 'ready_for_delivery');
    setWarrantySummary(inv.warrantySummary || '');
    setPaymentModeLabel(inv.paymentModeLabel || '');
    setUseManualNumber(false);
    setManualNumberOverride('');
    setItems(
      inv.items.map((it) => ({
        itemType: it.itemType,
        refId: it.refId,
        name: it.name,
        description: it.description,
        hsnSac: it.hsnSac,
        serialOrImei: '',
        warranty: it.warranty,
        imageUrl: it.imageUrl,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        discountPercent: it.discountPercent,
        taxRate: it.taxRate,
      }))
    );
    setInvoiceDiscountType(inv.invoiceDiscountType || 'amount');
    setInvoiceDiscountValue(String(inv.invoiceDiscountValue ?? 0));
    setCustomValues({ ...inv.customFields });
    setNotes(inv.notes);
    setTerms(inv.terms);
    setInitialPayAmount('');
    setReferenceInvoiceId(inv.referenceInvoiceId || '');
    setReferenceInvoiceNumber(inv.referenceInvoiceNumber || '');
    setDeliveryStatus(inv.deliveryStatus || 'pending');
    setEditorOpen(true);
    pushToast(`Duplicated items from ${inv.invoiceNumber}. Review & save as a new invoice.`, 'info');
  };

  const openEditQuotation = (qtn: BillingQuotation) => {
    setEditingId(qtn.id);
    setEditingNumber(qtn.quotationNumber);
    setTaxMode(qtn.taxMode);
    setCustomerSearch('');
    setQuickCustOpen(false);
    setQuickItemOpen(false);
    setCustomerId(qtn.customerId);
    setCustomerName(qtn.customerSnapshot.name);
    setCustomerPhone(qtn.customerSnapshot.phone);
    setCustomerWhatsapp(qtn.customerSnapshot.whatsapp);
    setCustomerEmail(qtn.customerSnapshot.email);
    setCustomerBusiness(qtn.customerSnapshot.businessName);
    setCustomerGstin(qtn.customerSnapshot.gstin);
    setCustomerAddress(qtn.customerSnapshot.address);
    setCustomerState(qtn.customerSnapshot.state);
    setCustomerStateCode(qtn.customerSnapshot.stateCode);
    setIssueDate(qtn.issueDate);
    setDueDate(qtn.validUntil);
    setItems(
      qtn.items.map((it) => ({
        id: it.id,
        itemType: it.itemType,
        refId: it.refId,
        name: it.name,
        description: it.description,
        hsnSac: it.hsnSac,
        serialOrImei: it.serialOrImei,
        warranty: it.warranty,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        discountPercent: it.discountPercent,
        taxRate: it.taxRate,
      }))
    );
    setInvoiceDiscountType(qtn.invoiceDiscountType || 'amount');
    setInvoiceDiscountValue(String(qtn.invoiceDiscountValue ?? 0));
    setCustomValues({ ...qtn.customFields });
    setNotes(qtn.notes);
    setTerms(qtn.terms);
    setEditorOpen(true);
  };

  const handleSelectCustomer = (id: string) => {
    setCustomerId(id);
    const cust = billing.customers.find((c) => c.id === id);
    if (!cust) return;
    setCustomerName(cust.name);
    setCustomerPhone(cust.phone);
    setCustomerWhatsapp(cust.whatsapp || cust.phone);
    setCustomerEmail(cust.email);
    setCustomerBusiness(cust.businessName);
    setCustomerGstin(cust.gstin);
    setCustomerAddress(cust.address);
    setCustomerState(cust.state);
    setCustomerStateCode(cust.stateCode);
    if (taxMode !== 'non_gst') {
      if (cust.stateCode && billing.settings.stateCode && cust.stateCode !== billing.settings.stateCode) {
        setTaxMode('inter_state');
      } else {
        setTaxMode('intra_state');
      }
    }
  };

  const addProductLine = (productId: string) => {
    const prod = billing.products.find((p) => p.id === productId);
    if (!prod) return;
    const newLine: LineItemInput = {
      itemType: 'product',
      refId: prod.id,
      name: prod.name,
      description: [prod.brand, prod.model, prod.specs?.processor, prod.specs?.ram, prod.specs?.storage]
        .filter(Boolean)
        .join(' · '),
      hsnSac: prod.hsnCode,
      serialOrImei: prod.serialNumber,
      warranty: prod.warranty,
      imageUrl: prod.imageUrl || '',
      quantity: 1,
      unitPrice: prod.sellingPrice,
      discountPercent: prod.discountPercent,
      taxRate: taxMode === 'non_gst' ? 0 : prod.taxRate,
    };
    setItems((prev) =>
      prev.length === 1 && !prev[0].name.trim() ? [newLine] : [...prev, newLine]
    );
  };

  const addServiceLine = (serviceId: string) => {
    const srv = billing.services.find((s) => s.id === serviceId);
    if (!srv) return;
    const newLine: LineItemInput = {
      itemType: 'service',
      refId: srv.id,
      name: srv.name,
      description: srv.description,
      hsnSac: srv.sacCode,
      serialOrImei: '',
      warranty: srv.warranty,
      quantity: 1,
      unitPrice: srv.price,
      discountPercent: 0,
      taxRate: taxMode === 'non_gst' ? 0 : srv.taxRate,
    };
    setItems((prev) =>
      prev.length === 1 && !prev[0].name.trim() ? [newLine] : [...prev, newLine]
    );
  };

  const handleQuickCreateCustomer = async () => {
    if (!quickCust.name.trim()) {
      pushToast('Enter customer name.', 'error');
      return;
    }
    setQuickCustSaving(true);
    try {
      const res = await api('/api/admin/billing/customers', {
        method: 'POST',
        body: JSON.stringify({
          name: quickCust.name.trim(),
          phone: quickCust.phone.trim(),
          whatsapp: quickCust.phone.trim(),
          businessName: quickCust.businessName.trim(),
          gstin: quickCust.gstin.trim().toUpperCase(),
          address: quickCust.address.trim(),
          city: 'Ujjain',
          state: billing.settings.state || 'Madhya Pradesh',
          stateCode: billing.settings.stateCode || '23',
        }),
      });
      const created = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(created.error || 'Could not add customer.', 'error');
        return;
      }
      setCustomerId(created.id || '');
      setCustomerName(created.name || quickCust.name.trim());
      setCustomerPhone(created.phone || quickCust.phone.trim());
      setCustomerWhatsapp(created.whatsapp || quickCust.phone.trim());
      setCustomerBusiness(created.businessName || quickCust.businessName.trim());
      setCustomerGstin(created.gstin || quickCust.gstin.trim().toUpperCase());
      setCustomerAddress(created.address || quickCust.address.trim());
      setQuickCust({ name: '', phone: '', businessName: '', gstin: '', address: '' });
      setQuickCustOpen(false);
      pushToast(`Saved & selected "${created.name || quickCust.name}".`, 'success');
      await onRefresh();
    } finally {
      setQuickCustSaving(false);
    }
  };

  const handleQuickCreateItem = async () => {
    if (!quickItem.name.trim()) {
      pushToast('Enter item name.', 'error');
      return;
    }
    const priceNum = Number(quickItem.price) || 0;
    const taxNum = Number(quickItem.taxRate) || 0;
    setQuickItemSaving(true);
    try {
      if (quickItem.kind === 'product') {
        const res = await api('/api/admin/billing/products', {
          method: 'POST',
          body: JSON.stringify({
            name: quickItem.name.trim(),
            category: 'Accessories',
            sellingPrice: priceNum,
            purchasePrice: 0,
            mrp: priceNum,
            taxRate: taxNum,
            hsnCode: quickItem.hsnSac.trim() || '84713010',
            stockQty: Number(quickItem.stockQty) || 5,
            minStockQty: 1,
            warranty: quickItem.warranty.trim(),
            status: 'active',
          }),
        });
        const created = await res.json().catch(() => ({}));
        if (!res.ok) {
          pushToast(created.error || 'Could not create product.', 'error');
          return;
        }
        const newLine: LineItemInput = {
          itemType: 'product',
          refId: created.id || '',
          name: created.name || quickItem.name.trim(),
          description: '',
          hsnSac: created.hsnCode || quickItem.hsnSac.trim(),
          serialOrImei: '',
          warranty: created.warranty || quickItem.warranty.trim(),
          quantity: 1,
          unitPrice: priceNum,
          discountPercent: 0,
          taxRate: taxMode === 'non_gst' ? 0 : taxNum,
        };
        setItems((prev) => (prev.length === 1 && !prev[0].name.trim() ? [newLine] : [...prev, newLine]));
      } else {
        const res = await api('/api/admin/billing/services', {
          method: 'POST',
          body: JSON.stringify({
            name: quickItem.name.trim(),
            category: 'Computer & Laptop Repair',
            price: priceNum,
            taxRate: taxNum,
            sacCode: quickItem.hsnSac.trim() || '998716',
            warranty: quickItem.warranty.trim(),
            customPricing: true,
            status: 'active',
          }),
        });
        const created = await res.json().catch(() => ({}));
        if (!res.ok) {
          pushToast(created.error || 'Could not create service.', 'error');
          return;
        }
        const newLine: LineItemInput = {
          itemType: 'service',
          refId: created.id || '',
          name: created.name || quickItem.name.trim(),
          description: '',
          hsnSac: created.sacCode || quickItem.hsnSac.trim(),
          serialOrImei: '',
          warranty: created.warranty || quickItem.warranty.trim(),
          quantity: 1,
          unitPrice: priceNum,
          discountPercent: 0,
          taxRate: taxMode === 'non_gst' ? 0 : taxNum,
        };
        setItems((prev) => (prev.length === 1 && !prev[0].name.trim() ? [newLine] : [...prev, newLine]));
      }
      setQuickItem({
        kind: 'product',
        name: '',
        price: '',
        hsnSac: '84713010',
        taxRate: String(billing.settings.defaultTaxRate || 18),
        stockQty: '5',
        warranty: '',
      });
      setQuickItemOpen(false);
      pushToast('Item saved to catalog & added to bill.', 'success');
      await onRefresh();
    } finally {
      setQuickItemSaving(false);
    }
  };

  const liveTotals = useMemo(
    () =>
      calculateDocumentTotals(
        items,
        taxMode,
        invoiceDiscountType,
        Number(invoiceDiscountValue) || 0,
        pricingMode
      ),
    [items, taxMode, invoiceDiscountType, invoiceDiscountValue, pricingMode]
  );

  // Keyboard navigation on desktop: Ctrl+S = Save, Enter = Next Field
  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (!saving) formRef.current?.requestSubmit();
      return;
    }
    if (e.key === 'Enter') {
      const target = e.target as HTMLElement;
      const tag = target.tagName.toLowerCase();
      if (tag === 'textarea' || tag === 'button') return;
      if (tag === 'input') {
        const type = (target as HTMLInputElement).type;
        if (type === 'submit' || type === 'button' || type === 'checkbox') return;
      }
      if (target.dataset.quickAdd === 'true') return;
      if (tag === 'input' || tag === 'select') {
        e.preventDefault();
        const form = formRef.current;
        if (!form) return;
        const focusables = Array.from(
          form.querySelectorAll<HTMLElement>(
            'input:not([disabled]):not([type="hidden"]):not([data-quick-add="true"]), select:not([disabled]):not([data-quick-add="true"]), textarea:not([disabled])'
          )
        ).filter((el) => el.offsetParent !== null);
        const idx = focusables.indexOf(target);
        if (idx >= 0 && idx + 1 < focusables.length) {
          focusables[idx + 1].focus();
        }
      }
    }
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (liveTotals.items.length === 0) {
      pushToast('Add at least one valid product or service item.', 'error');
      return;
    }
    setSaving(true);
    try {
      const customerSnapshot = {
        name: customerName.trim() || 'Walk-in Customer',
        phone: customerPhone.trim(),
        whatsapp: customerWhatsapp.trim() || customerPhone.trim(),
        email: customerEmail.trim(),
        businessName: customerBusiness.trim(),
        gstin: customerGstin.trim().toUpperCase(),
        address: customerAddress.trim(),
        state: customerState.trim(),
        stateCode: customerStateCode.trim(),
      };

      const endpoint =
        mode === 'invoices'
          ? editingId
            ? `/api/admin/billing/invoices/${editingId}`
            : '/api/admin/billing/invoices'
          : editingId
            ? `/api/admin/billing/quotations/${editingId}`
            : '/api/admin/billing/quotations';

      const payload =
        mode === 'invoices'
          ? {
              invoiceType,
              taxMode,
              pricingMode,
              customerId,
              customerSnapshot,
              issueDate,
              dueDate,
              templateId,
              paperSize,
              items,
              invoiceDiscountType,
              invoiceDiscountValue: Number(invoiceDiscountValue) || 0,
              customFields: customValues,
              notes,
              terms,
              initialPaymentAmount: !editingId && Number(initialPayAmount) > 0 ? Number(initialPayAmount) : 0,
              initialPaymentMethod: initialPayMethod,
              initialPaymentRef: initialPayRef,
              referenceInvoiceId: invoiceType === 'credit_note' ? referenceInvoiceId : '',
              referenceInvoiceNumber: invoiceType === 'credit_note' ? referenceInvoiceNumber : '',
              deliveryStatus: invoiceType === 'delivery_challan' ? deliveryStatus : undefined,
              repairStatus:
                invoiceType === 'repair_invoice' || templateId === 'repair_service_a4'
                  ? repairStatus
                  : undefined,
              warrantySummary: warrantySummary.trim() || undefined,
              paymentModeLabel:
                paymentModeLabel.trim() ||
                (initialPayMethod === 'bank_transfer' ? 'BANK' : initialPayMethod.toUpperCase()),
              manualInvoiceNumber:
                !editingId && canManualInvoiceNumber && useManualNumber && manualNumberOverride.trim()
                  ? manualNumberOverride.trim()
                  : undefined,
            }
          : {
              taxMode,
              customerId,
              customerSnapshot,
              issueDate,
              validUntil: dueDate,
              items,
              invoiceDiscountType,
              invoiceDiscountValue: Number(invoiceDiscountValue) || 0,
              customFields: customValues,
              notes,
              terms,
            };

      const res = await api(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Could not save document.', 'error');
        return;
      }
      pushToast(
        mode === 'invoices'
          ? editingId
            ? `Updated invoice ${json.invoiceNumber}`
            : `Created invoice ${json.invoiceNumber}`
          : editingId
            ? `Updated quotation ${json.quotationNumber}`
            : `Created quotation ${json.quotationNumber}`,
        'success'
      );
      setEditorOpen(false);
      await onRefresh();
      // Open one-tap Print / Download PDF / WhatsApp Share / Duplicate view immediately after saving an invoice
      if (mode === 'invoices' && json && json.id) {
        const savedInv = json as BillingInvoice;
        setPreviewState({
          doc: normalizeInvoiceDoc(savedInv),
          invoiceId: savedInv.id,
          sourceInvoice: savedInv,
          templateId: savedInv.templateId || templateId,
          paperSize: savedInv.paperSize || paperSize,
          justSavedBanner: true,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModalInvoice) return;
    const amt = Number(payAmount);
    if (!amt || amt <= 0) {
      pushToast('Enter a valid payment amount.', 'error');
      return;
    }
    setPaySaving(true);
    try {
      const res = await api(`/api/admin/billing/invoices/${payModalInvoice.id}/payments`, {
        method: 'POST',
        body: JSON.stringify({
          amount: amt,
          method: payMethod,
          referenceNo: payRef,
          paidAt: payDate,
          isAdvance: payIsAdvance,
          notes: payNotes,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Could not record payment.', 'error');
        return;
      }
      pushToast(`Recorded payment ${json.payment?.receiptNumber || ''}`, 'success');
      setPayModalInvoice(null);
      await onRefresh();
    } finally {
      setPaySaving(false);
    }
  };

  const handleCancelInvoice = async (inv: BillingInvoice) => {
    setConfirmAction(null);
    const res = await api(`/api/admin/billing/invoices/${inv.id}/cancel`, { method: 'POST' });
    if (res.ok) {
      pushToast(`Cancelled ${inv.invoiceNumber} and restored stock.`, 'success');
      await onRefresh();
    } else {
      pushToast('Unable to cancel invoice.', 'error');
    }
  };

  const handleDeleteInvoice = async (inv: BillingInvoice) => {
    setConfirmAction(null);
    const res = await api(`/api/admin/billing/invoices/${inv.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast(`Deleted ${inv.invoiceNumber}`, 'success');
      await onRefresh();
    }
  };

  const handleDeliveryStatusChange = async (inv: BillingInvoice, nextStatus: DeliveryChallanStatus) => {
    const res = await api(`/api/admin/billing/invoices/${inv.id}/delivery-status`, {
      method: 'PATCH',
      body: JSON.stringify({ deliveryStatus: nextStatus }),
    });
    if (res.ok) {
      pushToast(
        `${inv.invoiceNumber} marked ${DELIVERY_STATUS_LABELS[nextStatus]?.[lang] || nextStatus}.`,
        'success'
      );
      await onRefresh();
    } else {
      pushToast('Could not update delivery status.', 'error');
    }
  };

  const handleSelectReferenceInvoice = (refId: string) => {
    setReferenceInvoiceId(refId);
    const src = billing.invoices.find((i) => i.id === refId);
    if (!src) {
      setReferenceInvoiceNumber('');
      return;
    }
    setReferenceInvoiceNumber(src.invoiceNumber);
    setTaxMode(src.taxMode);
    setCustomerId(src.customerId);
    setCustomerName(src.customerSnapshot.name);
    setCustomerPhone(src.customerSnapshot.phone);
    setCustomerWhatsapp(src.customerSnapshot.whatsapp);
    setCustomerEmail(src.customerSnapshot.email);
    setCustomerBusiness(src.customerSnapshot.businessName);
    setCustomerGstin(src.customerSnapshot.gstin);
    setCustomerAddress(src.customerSnapshot.address);
    setCustomerState(src.customerSnapshot.state);
    setCustomerStateCode(src.customerSnapshot.stateCode);
    setItems(
      src.items.map((it) => ({
        itemType: it.itemType,
        refId: it.refId,
        name: it.name,
        description: it.description,
        hsnSac: it.hsnSac,
        serialOrImei: it.serialOrImei,
        warranty: it.warranty,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        discountPercent: it.discountPercent,
        taxRate: it.taxRate,
      }))
    );
    pushToast(`Loaded customer & items from ${src.invoiceNumber} for sales return.`, 'info');
  };

  const handleQuotationStatus = async (qtn: BillingQuotation, status: BillingQuotation['status']) => {
    const res = await api(`/api/admin/billing/quotations/${qtn.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      pushToast(`Quotation ${qtn.quotationNumber} marked ${status}.`, 'success');
      await onRefresh();
    }
  };

  const handleConvertQuotation = async (qtn: BillingQuotation) => {
    const res = await api(`/api/admin/billing/quotations/${qtn.id}/convert`, {
      method: 'POST',
      body: JSON.stringify({
        invoiceType: qtn.taxMode === 'non_gst' ? 'non_gst_invoice' : 'gst_invoice',
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      pushToast(`Converted ${qtn.quotationNumber} into Invoice ${json.invoice?.invoiceNumber}!`, 'success');
      await onRefresh();
    } else {
      pushToast(json.error || 'Conversion failed.', 'error');
    }
  };

  const handleDeleteQuotation = async (qtn: BillingQuotation) => {
    const res = await api(`/api/admin/billing/quotations/${qtn.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast(`Deleted quotation ${qtn.quotationNumber}`, 'success');
      await onRefresh();
    }
  };

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return billing.invoices.filter((inv) => {
      if (typeFilter !== 'all' && inv.invoiceType !== typeFilter) return false;
      if (statusFilter !== 'all' && inv.paymentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerSnapshot.name.toLowerCase().includes(q) ||
        inv.customerSnapshot.phone.toLowerCase().includes(q) ||
        inv.customerSnapshot.businessName.toLowerCase().includes(q)
      );
    });
  }, [billing.invoices, search, typeFilter, statusFilter]);

  const filteredQuotations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return billing.quotations.filter((qtn) => {
      if (statusFilter !== 'all' && qtn.status !== statusFilter) return false;
      if (!q) return true;
      return (
        qtn.quotationNumber.toLowerCase().includes(q) ||
        qtn.customerSnapshot.name.toLowerCase().includes(q) ||
        qtn.customerSnapshot.phone.toLowerCase().includes(q)
      );
    });
  }, [billing.quotations, search, statusFilter]);

  const list = mode === 'invoices' ? filteredInvoices : filteredQuotations;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const safePage = Math.min(page, totalPages);
  const pageItems = list.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.1em] uppercase text-[#FF7A00]">
            {mode === 'invoices' ? billingT(lang, 'invEyebrow') : billingT(lang, 'qtnEyebrow')}
          </p>
          <h2 className="text-xl font-extrabold text-[#0B1F4D] dark:text-white">
            {mode === 'invoices' ? billingT(lang, 'invTitle') : billingT(lang, 'qtnTitle')}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'invoices' ? (
            <>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px]"
                onClick={() => {
                  const sample = createSampleRepairPreviewInvoice(billing.settings);
                  setPreviewState({
                    doc: normalizeInvoiceDoc(sample),
                    templateId: 'repair_service_a4',
                    paperSize: 'A4',
                    isSamplePreview: true,
                  });
                }}
              >
                <Wrench className="w-4 h-4 text-[#FF7A00]" />
                <span>Sample Repair Bill</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px]"
                onClick={() => {
                  const sample = createSamplePreviewInvoice(billing.settings);
                  setPreviewState({
                    doc: normalizeInvoiceDoc(sample),
                    templateId: billing.settings.defaultTemplate,
                    paperSize: billing.settings.defaultPaperSize,
                    isSamplePreview: true,
                  });
                }}
              >
                <Eye className="w-4 h-4 text-[#FF7A00]" />
                <span>{billingT(lang, 'previewSampleBill')}</span>
              </Button>
              {canManageInvoices ? (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="min-h-[44px]"
                    onClick={() => openCreateModal('cash_memo')}
                  >
                    <span>{billingT(lang, 'cashMemoBtn')}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="min-h-[44px]"
                    onClick={() => openCreateModal('credit_note')}
                  >
                    <span>{billingT(lang, 'creditNoteBtn')}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="min-h-[44px]"
                    onClick={() => openCreateModal('delivery_challan')}
                  >
                    <span>{billingT(lang, 'deliveryChallanBtn')}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="min-h-[44px] border-[#0B1F4D]/30 text-[#0B1F4D]"
                    onClick={() => openCreateModal('repair_invoice')}
                  >
                    <Wrench className="w-3.5 h-3.5 text-[#FF7A00]" />
                    <span>{billingT(lang, 'repairBillBtn')}</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="min-h-[44px]"
                    onClick={() => openCreateModal('gst_invoice')}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{billingT(lang, 'createInvoice')}</span>
                  </Button>
                </>
              ) : null}
            </>
          ) : canManageInvoices ? (
            <Button
              variant="primary"
              size="sm"
              className="min-h-[44px]"
              onClick={() => openCreateModal('gst_invoice')}
            >
              <Plus className="w-4 h-4" />
              <span>{billingT(lang, 'createQuotation')}</span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Filters Toolbar */}
      <Card variant="white" className="p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={
              mode === 'invoices' ? billingT(lang, 'searchInvoicesPh') : billingT(lang, 'searchQuotationsPh')
            }
            className="hk-input pl-9 pr-3 py-2 text-xs min-h-[42px]"
          />
        </div>

        {mode === 'invoices' ? (
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="hk-input w-full sm:w-auto px-3 py-2 text-xs font-semibold min-h-[42px]"
          >
            <option value="all">{billingT(lang, 'allDocTypes')}</option>
            {(Object.keys(INVOICE_TYPE_LABELS) as BillingInvoiceType[]).map((k) => (
              <option key={k} value={k}>
                {INVOICE_TYPE_LABELS[k][lang] || INVOICE_TYPE_LABELS[k].en}
              </option>
            ))}
          </select>
        ) : null}

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="hk-input w-full sm:w-auto px-3 py-2 text-xs font-semibold min-h-[42px]"
        >
          <option value="all">{billingT(lang, 'allStatuses')}</option>
          {mode === 'invoices' ? (
            <>
              <option value="unpaid">Unpaid</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </>
          ) : (
            <>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="converted">Converted</option>
            </>
          )}
        </select>
      </Card>

      {/* Data Table / Mobile Cards */}
      <Card variant="white" className="overflow-hidden">
        {pageItems.length === 0 ? (
          <div className="p-10">
            <EmptyState
              icon={<FileText className="w-6 h-6" />}
              title={mode === 'invoices' ? 'No matching invoices' : 'No quotations yet'}
              description={
                mode === 'invoices'
                  ? 'Create a GST Tax Invoice, Non-GST Bill, Laptop/Desktop Sale, Repair Bill, or Proforma Invoice.'
                  : 'Create professional quotations with validity dates and convert approved quotes into invoices in one click.'
              }
              action={
                <Button variant="primary" size="sm" onClick={() => openCreateModal('gst_invoice')} className="min-h-[44px]">
                  <Plus className="w-4 h-4" />
                  <span>{mode === 'invoices' ? billingT(lang, 'createInvoice') : billingT(lang, 'createQuotation')}</span>
                </Button>
              }
            />
          </div>
        ) : (
          <>
            {/* Mobile Cards View (< md) */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
              {mode === 'invoices'
                ? (pageItems as BillingInvoice[]).map((inv) => (
                    <div key={inv.id} className="p-4 space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono font-extrabold text-[#0B1F4D] dark:text-white truncate">
                            {inv.invoiceNumber}
                          </p>
                          <p className="font-bold text-slate-900 dark:text-white truncate">
                            {inv.customerSnapshot.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {INVOICE_TYPE_LABELS[inv.invoiceType]?.[lang] || inv.invoiceType} · {inv.issueDate}
                          </p>
                          {inv.referenceInvoiceNumber ? (
                            <p className="text-[10.5px] font-mono font-semibold text-[#FF7A00]">
                              Ref: {inv.referenceInvoiceNumber}
                            </p>
                          ) : null}
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <p className="font-extrabold text-[#0B1F4D] dark:text-white">
                            {formatINR(inv.grandTotal)}
                          </p>
                          <span
                            className={`text-[10.5px] font-extrabold uppercase ${
                              inv.paymentStatus === 'paid'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : inv.paymentStatus === 'partial'
                                  ? 'text-blue-600 dark:text-blue-400'
                                  : inv.paymentStatus === 'cancelled'
                                    ? 'text-slate-400 line-through'
                                    : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {inv.paymentStatus}
                          </span>
                        </div>
                      </div>
                      {inv.invoiceType === 'delivery_challan' && inv.paymentStatus !== 'cancelled' ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            {billingT(lang, 'deliveryStatusLabel')}:
                          </span>
                          <select
                            value={inv.deliveryStatus || 'pending'}
                            onChange={(e) =>
                              handleDeliveryStatusChange(inv, e.target.value as DeliveryChallanStatus)
                            }
                            className="hk-input w-auto px-2.5 py-1 text-[11px] font-bold min-h-[38px]"
                          >
                            {(Object.keys(DELIVERY_STATUS_LABELS) as DeliveryChallanStatus[]).map((st) => (
                              <option key={st} value={st}>
                                {DELIVERY_STATUS_LABELS[st][lang] || DELIVERY_STATUS_LABELS[st].en}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : null}
                      <div className="flex items-center justify-between text-[11px] tabular-nums text-slate-500">
                        <span>Paid: <strong className="text-emerald-700 dark:text-emerald-400">{formatINR(inv.paidAmount)}</strong></span>
                        <span>Due: <strong className="text-amber-600">{formatINR(inv.balanceDue)}</strong></span>
                      </div>
                      {confirmAction?.id === inv.id ? (
                        <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-500/40">
                          <span className="font-bold text-amber-800 dark:text-amber-200">
                            {confirmAction.action === 'cancel' ? 'Cancel & restore stock?' : 'Delete permanently?'}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConfirmAction(null)}
                              className="min-h-[36px] px-2.5 rounded bg-white dark:bg-slate-800 border border-slate-300 font-bold cursor-pointer"
                            >
                              No
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                confirmAction.action === 'cancel'
                                  ? handleCancelInvoice(inv)
                                  : handleDeleteInvoice(inv)
                              }
                              className="min-h-[36px] px-2.5 rounded bg-red-600 text-white font-bold cursor-pointer"
                            >
                              Yes
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewState({
                                doc: normalizeInvoiceDoc(inv),
                                invoiceId: inv.id,
                                sourceInvoice: inv,
                                templateId: inv.templateId,
                                paperSize: inv.paperSize,
                              })
                            }
                            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#0B1F4D] text-white font-bold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#FF7A00]" />
                            <span>{billingT(lang, 'viewPrint')}</span>
                          </button>
                          {inv.paymentStatus !== 'cancelled' && inv.balanceDue > 0 ? (
                            <button
                              type="button"
                              title="Record Payment"
                              onClick={() => {
                                setPayModalInvoice(inv);
                                setPayAmount(String(inv.balanceDue));
                                setPayMethod('upi');
                                setPayRef('');
                                setPayDate(new Date().toISOString().slice(0, 10));
                                setPayIsAdvance(false);
                                setPayNotes('');
                              }}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-emerald-300 text-emerald-700 dark:text-emerald-400 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            title="Duplicate Invoice"
                            onClick={() => duplicateInvoiceToForm(inv)}
                            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          {inv.paymentStatus !== 'cancelled' ? (
                            <>
                              <button
                                type="button"
                                title="Edit Invoice"
                                onClick={() => openEditInvoice(inv)}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                title="Cancel Invoice"
                                onClick={() => setConfirmAction({ id: inv.id, action: 'cancel' })}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-amber-600 cursor-pointer"
                              >
                                <Ban className="w-4 h-4" />
                              </button>
                            </>
                          ) : null}
                          {canDeleteInvoices ? (
                            <button
                              type="button"
                              title="Delete Invoice"
                              onClick={() => setConfirmAction({ id: inv.id, action: 'delete' })}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ) : null}
                        </div>
                      )}
                    </div>
                  ))
                : (pageItems as BillingQuotation[]).map((qtn) => (
                    <div key={qtn.id} className="p-4 space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono font-extrabold text-[#0B1F4D] dark:text-white truncate">
                            {qtn.quotationNumber}
                          </p>
                          <p className="font-bold text-slate-900 dark:text-white truncate">
                            {qtn.customerSnapshot.name}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono">Valid till {qtn.validUntil}</p>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <p className="font-extrabold text-[#0B1F4D] dark:text-white">{formatINR(qtn.grandTotal)}</p>
                          <span className="text-[10.5px] font-extrabold uppercase text-amber-600">{qtn.status}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewState({
                              doc: normalizeQuotationDoc(qtn),
                              templateId: billing.settings.defaultTemplate,
                              paperSize: billing.settings.defaultPaperSize,
                            })
                          }
                          className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 font-bold cursor-pointer"
                        >
                          <Eye className="w-4 h-4" /> View
                        </button>
                        {qtn.status !== 'converted' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleConvertQuotation(qtn)}
                              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1 px-3 rounded-lg bg-[#0B1F4D] text-white font-bold cursor-pointer"
                            >
                              <ArrowRightLeft className="w-3.5 h-3.5 text-[#FF7A00]" />
                              <span>Convert</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditQuotation(qtn)}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => handleDeleteQuotation(qtn)}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">{mode === 'invoices' ? 'Invoice #' : 'Quotation #'}</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">{mode === 'invoices' ? 'Type / Tax' : 'Validity'}</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  {mode === 'invoices' ? <th className="py-3 px-4 text-right">Paid / Due</th> : null}
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                {mode === 'invoices'
                  ? (pageItems as BillingInvoice[]).map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                        <td className="py-3 px-4">
                          <p className="font-mono font-bold text-[#0B1F4D] dark:text-white">{inv.invoiceNumber}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{inv.issueDate}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900 dark:text-white">{inv.customerSnapshot.name}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {inv.customerSnapshot.phone || inv.customerSnapshot.businessName || '—'}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          <p className="font-semibold">
                            {INVOICE_TYPE_LABELS[inv.invoiceType]?.[lang] || inv.invoiceType}
                          </p>
                          <p className="text-[10.5px] text-slate-400">
                            {inv.taxMode === 'non_gst' ? 'Non-GST' : inv.taxMode === 'inter_state' ? 'IGST' : 'CGST + SGST'}
                            {inv.referenceInvoiceNumber ? ` · Ref: ${inv.referenceInvoiceNumber}` : ''}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-[#0B1F4D] dark:text-white">
                          {formatINR(inv.grandTotal)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
                            {formatINR(inv.paidAmount)}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Due: {formatINR(inv.balanceDue)}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="space-y-1">
                            <span
                              className={`text-[11px] font-extrabold uppercase block ${
                                inv.paymentStatus === 'paid'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : inv.paymentStatus === 'partial'
                                    ? 'text-blue-600 dark:text-blue-400'
                                    : inv.paymentStatus === 'cancelled'
                                      ? 'text-slate-400 line-through'
                                      : 'text-amber-600 dark:text-amber-400'
                              }`}
                            >
                              {inv.paymentStatus}
                            </span>
                            {inv.invoiceType === 'delivery_challan' && inv.paymentStatus !== 'cancelled' ? (
                              <select
                                value={inv.deliveryStatus || 'pending'}
                                onChange={(e) =>
                                  handleDeliveryStatusChange(inv, e.target.value as DeliveryChallanStatus)
                                }
                                className="hk-input px-2 py-1 text-[10.5px] font-bold"
                                aria-label="Delivery Status"
                              >
                                {(Object.keys(DELIVERY_STATUS_LABELS) as DeliveryChallanStatus[]).map((st) => (
                                  <option key={st} value={st}>
                                    {DELIVERY_STATUS_LABELS[st][lang] || DELIVERY_STATUS_LABELS[st].en}
                                  </option>
                                ))}
                              </select>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {confirmAction?.id === inv.id ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                                {confirmAction.action === 'cancel' ? 'Cancel & restore stock?' : 'Delete?'}
                              </span>
                              <button
                                type="button"
                                onClick={() => setConfirmAction(null)}
                                className="px-2 py-1 rounded border border-slate-300 dark:border-white/20 text-[11px] font-bold cursor-pointer"
                              >
                                No
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  confirmAction.action === 'cancel'
                                    ? handleCancelInvoice(inv)
                                    : handleDeleteInvoice(inv)
                                }
                                className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                              >
                                Yes
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                title="Preview / Print / Share"
                                onClick={() =>
                                  setPreviewState({
                                    doc: normalizeInvoiceDoc(inv),
                                    invoiceId: inv.id,
                                    sourceInvoice: inv,
                                    templateId: inv.templateId,
                                    paperSize: inv.paperSize,
                                  })
                                }
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 hover:border-[#FF7A00] text-[#0B1F4D] dark:text-white cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {inv.paymentStatus !== 'cancelled' && inv.balanceDue > 0 ? (
                                <button
                                  type="button"
                                  title="Record Payment"
                                  onClick={() => {
                                    setPayModalInvoice(inv);
                                    setPayAmount(String(inv.balanceDue));
                                    setPayMethod('upi');
                                    setPayRef('');
                                    setPayDate(new Date().toISOString().slice(0, 10));
                                    setPayIsAdvance(false);
                                    setPayNotes('');
                                  }}
                                  className="p-1.5 rounded-lg border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                </button>
                              ) : null}
                              <button
                                type="button"
                                title="Duplicate Invoice"
                                onClick={() => duplicateInvoiceToForm(inv)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 hover:border-[#FF7A00] text-slate-600 dark:text-slate-300 cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              {inv.paymentStatus !== 'cancelled' ? (
                                <button
                                  type="button"
                                  title="Edit Invoice"
                                  onClick={() => openEditInvoice(inv)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 hover:border-[#0B1F4D] text-slate-600 dark:text-slate-300 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              ) : null}
                              {inv.paymentStatus !== 'cancelled' ? (
                                <button
                                  type="button"
                                  title="Cancel Invoice & Restore Stock"
                                  onClick={() => setConfirmAction({ id: inv.id, action: 'cancel' })}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 hover:border-amber-500 text-amber-600 cursor-pointer"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                </button>
                              ) : null}
                              {canDeleteInvoices ? (
                                <button
                                  type="button"
                                  title="Delete Invoice"
                                  onClick={() => setConfirmAction({ id: inv.id, action: 'delete' })}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 hover:border-red-500 text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              ) : null}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  : (pageItems as BillingQuotation[]).map((qtn) => (
                      <tr key={qtn.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                        <td className="py-3 px-4">
                          <p className="font-mono font-bold text-[#0B1F4D] dark:text-white">{qtn.quotationNumber}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{qtn.issueDate}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900 dark:text-white">{qtn.customerSnapshot.name}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {qtn.customerSnapshot.phone || '—'}
                          </p>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                          Valid till {qtn.validUntil}
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-[#0B1F4D] dark:text-white">
                          {formatINR(qtn.grandTotal)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[11px] font-extrabold uppercase ${
                              qtn.status === 'approved' || qtn.status === 'converted'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : qtn.status === 'rejected'
                                  ? 'text-red-600'
                                  : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {qtn.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              title="Preview / Share / PDF"
                              onClick={() =>
                                setPreviewState({
                                  doc: normalizeQuotationDoc(qtn),
                                  templateId: billing.settings.defaultTemplate,
                                  paperSize: billing.settings.defaultPaperSize,
                                })
                              }
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 hover:border-[#FF7A00] text-[#0B1F4D] dark:text-white cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {qtn.status !== 'converted' ? (
                              <>
                                <button
                                  type="button"
                                  title="Approve Quotation"
                                  onClick={() => handleQuotationStatus(qtn, 'approved')}
                                  className="p-1.5 rounded-lg border border-emerald-200 dark:border-emerald-500/30 text-emerald-600 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="Reject Quotation"
                                  onClick={() => handleQuotationStatus(qtn, 'rejected')}
                                  className="p-1.5 rounded-lg border border-red-200 dark:border-red-500/30 text-red-600 cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="Convert to Invoice"
                                  onClick={() => handleConvertQuotation(qtn)}
                                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[#0B1F4D] text-white hover:bg-[#15357b] cursor-pointer whitespace-nowrap"
                                >
                                  <ArrowRightLeft className="w-3 h-3 text-[#FF7A00]" />
                                  <span>Convert</span>
                                </button>
                                <button
                                  type="button"
                                  title="Edit Quotation"
                                  onClick={() => openEditQuotation(qtn)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : null}
                            <button
                              type="button"
                              title="Delete Quotation"
                              onClick={() => handleDeleteQuotation(qtn)}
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
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 ? (
          <div className="px-5 py-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Page {safePage} of {totalPages} ({list.length} records)
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" size="xs" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Previous
              </Button>
              <Button variant="secondary" size="xs" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                Next
              </Button>
            </div>
          </div>
        ) : null}
      </Card>

      {/* ===================================================================== */}
      {/* INVOICE / QUOTATION CREATOR & EDITOR MODAL — MATCHING IMAGE 1         */}
      {/* ===================================================================== */}
      {editorOpen ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            ref={formRef}
            onSubmit={handleSaveDocument}
            onKeyDown={handleFormKeyDown}
            className="w-full max-w-5xl max-h-[100dvh] sm:max-h-[94vh] flex flex-col bg-[#F4F7FC] dark:bg-[#0B162C] border-t sm:border border-slate-200 dark:border-white/12 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Top Navy Brand Header matching Image 1 */}
            <div className="px-4 sm:px-6 py-3 bg-[#0B1F4B] text-white flex items-center justify-between gap-3 shrink-0 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/assets/hk-logo.png"
                  alt="HK Computers"
                  className="h-8 w-auto object-contain shrink-0"
                />
                <div className="min-w-0 leading-tight">
                  <p className="text-sm font-black tracking-tight text-white truncate">
                    HK COMPUTERS<sup className="text-[9px] font-bold ml-0.5">®</sup>
                  </p>
                  <p className="text-[10px] font-medium text-blue-200/75 truncate">
                    Business Management System
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden md:inline text-[10.5px] text-white/60 font-mono">
                  Enter = Next · Ctrl+S = Save
                </span>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
                  aria-label="Close editor"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto">
              {/* Sub-Header Row: <- New Invoice | Invoice No. + Date */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="w-8 h-8 rounded-lg bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/15 flex items-center justify-center text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] transition-colors cursor-pointer"
                    aria-label="Back"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0B1F4B] dark:text-white tracking-tight">
                    {editingId
                      ? mode === 'invoices'
                        ? 'Edit Invoice'
                        : 'Edit Quotation'
                      : mode === 'invoices'
                        ? 'New Invoice'
                        : billingT(lang, 'createQuotation')}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {mode === 'invoices' ? 'Invoice No.:' : 'Quotation No.:'}
                    </span>
                    {!editingId && mode === 'invoices' && canManualInvoiceNumber && useManualNumber ? (
                      <input
                        type="text"
                        value={manualNumberOverride}
                        onChange={(e) => setManualNumberOverride(e.target.value.toUpperCase())}
                        placeholder={nextDocNumberPreview}
                        className="w-36 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0E1E3C] border border-[#FF6A13] text-xs font-mono font-extrabold text-[#0B1F4B] dark:text-white focus:outline-none"
                      />
                    ) : (
                      <span className="font-mono font-extrabold text-[#0B1F4B] dark:text-white">
                        {nextDocNumberPreview}
                      </span>
                    )}
                    {!editingId && mode === 'invoices' && canManualInvoiceNumber ? (
                      <button
                        type="button"
                        onClick={() => {
                          setUseManualNumber((v) => !v);
                          if (!manualNumberOverride) setManualNumberOverride(nextDocNumberPreview);
                        }}
                        className="text-[10.5px] font-bold text-[#FF6A13] hover:underline ml-1 cursor-pointer"
                        title="Override auto-increment number (Admin/Super Admin only)"
                      >
                        {useManualNumber ? 'Auto' : 'Manual #'}
                      </button>
                    ) : null}
                  </div>
                  <label className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">Date:</span>
                    <input
                      type="date"
                      value={issueDate}
                      onChange={(e) => setIssueDate(e.target.value)}
                      required
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0E1E3C] border border-[#D8E2F0] dark:border-white/15 text-xs font-bold text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                    />
                  </label>
                </div>
              </div>

              {/* Centered GST Invoice / Non-GST Invoice Pill Toggle matching Image 1 */}
              <div className="flex flex-col items-center gap-2">
                <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0E1E3C] border border-[#DCE5F2] dark:border-white/15 shadow-[0_3px_12px_rgba(11,31,75,0.06)]">
                  <button
                    type="button"
                    onClick={() => {
                      if (taxMode === 'non_gst') setTaxMode('intra_state');
                      if (invoiceType === 'non_gst_invoice') setInvoiceType('gst_invoice');
                    }}
                    className={`px-6 sm:px-8 py-2 rounded-lg text-xs sm:text-[13px] font-extrabold transition-all cursor-pointer ${
                      taxMode !== 'non_gst'
                        ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm shadow-orange-500/25'
                        : 'text-[#0B1F4B] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    GST Invoice
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTaxMode('non_gst');
                      if (invoiceType === 'gst_invoice') setInvoiceType('non_gst_invoice');
                    }}
                    className={`px-6 sm:px-8 py-2 rounded-lg text-xs sm:text-[13px] font-extrabold transition-all cursor-pointer ${
                      taxMode === 'non_gst'
                        ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm shadow-orange-500/25'
                        : 'text-[#0B1F4B] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    Non-GST Invoice
                  </button>
                </div>
                {taxMode !== 'non_gst' ? (
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px]">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-slate-600 dark:text-slate-300">
                      <input
                        type="radio"
                        name="gst_regime"
                        checked={taxMode === 'intra_state'}
                        onChange={() => setTaxMode('intra_state')}
                        className="accent-[#FF6A13]"
                      />
                      <span>Intra-State (CGST + SGST)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-slate-600 dark:text-slate-300">
                      <input
                        type="radio"
                        name="gst_regime"
                        checked={taxMode === 'inter_state'}
                        onChange={() => setTaxMode('inter_state')}
                        className="accent-[#FF6A13]"
                      />
                      <span>Inter-State (IGST)</span>
                    </label>
                    <span className="text-slate-300 dark:text-white/20 hidden sm:inline">|</span>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-slate-600 dark:text-slate-300">
                      <input
                        type="radio"
                        name="pricing_mode"
                        checked={pricingMode === 'tax_exclusive'}
                        onChange={() => setPricingMode('tax_exclusive')}
                        className="accent-[#0B1F4B]"
                      />
                      <span>Tax Exclusive</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-slate-600 dark:text-slate-300">
                      <input
                        type="radio"
                        name="pricing_mode"
                        checked={pricingMode === 'tax_inclusive'}
                        onChange={() => setPricingMode('tax_inclusive')}
                        className="accent-[#0B1F4B]"
                      />
                      <span>Tax Inclusive</span>
                    </label>
                  </div>
                ) : null}
              </div>

              {/* Repair Invoice Status & Warranty Bar */}
              {mode === 'invoices' && (invoiceType === 'repair_invoice' || templateId === 'repair_service_a4') ? (
                <div className="p-3.5 rounded-2xl bg-[#FFF8F2] dark:bg-[#112447] border border-[#FF6A13]/35 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#0B1F4B] dark:text-white mb-1">
                      Repair Status
                    </label>
                    <select
                      value={repairStatus}
                      onChange={(e) => setRepairStatus(e.target.value as RepairJobStatus)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-bold text-[#0B1F4B] dark:text-white"
                    >
                      {(Object.keys(REPAIR_STATUS_LABELS) as RepairJobStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {REPAIR_STATUS_LABELS[st].en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#0B1F4B] dark:text-white mb-1">
                      Warranty Summary
                    </label>
                    <input
                      type="text"
                      value={warrantySummary}
                      onChange={(e) => setWarrantySummary(e.target.value)}
                      placeholder="e.g. 15 Days Software Support"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-semibold text-[#0B1F4B] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#0B1F4B] dark:text-white mb-1">
                      Invoice Payment Mode Badge
                    </label>
                    <select
                      value={paymentModeLabel || 'CASH'}
                      onChange={(e) => setPaymentModeLabel(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-bold text-[#0B1F4B] dark:text-white"
                    >
                      <option value="CASH">CASH</option>
                      <option value="UPI">UPI</option>
                      <option value="CARD">CARD</option>
                      <option value="BANK">BANK</option>
                      <option value="CREDIT">CREDIT</option>
                    </select>
                  </div>
                </div>
              ) : null}

              {/* Credit Note (Sales Return) Original Invoice Picker */}
              {mode === 'invoices' && invoiceType === 'credit_note' ? (
                <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-500/40 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-extrabold text-[#0B1F4B] dark:text-white">
                      {billingT(lang, 'referenceInvoiceLabel')}
                    </label>
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      Returned product stock is restored automatically
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={referenceInvoiceId}
                      onChange={(e) => handleSelectReferenceInvoice(e.target.value)}
                      className="hk-input px-3 py-2 text-xs font-semibold min-h-[40px]"
                    >
                      <option value="">-- Link Original Sale Invoice (auto-fills items) --</option>
                      {billing.invoices
                        .filter(
                          (i) =>
                            i.paymentStatus !== 'cancelled' &&
                            i.invoiceType !== 'credit_note' &&
                            i.invoiceType !== 'proforma_invoice' &&
                            i.id !== editingId
                        )
                        .map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.invoiceNumber} · {i.customerSnapshot.name} ({formatINR(i.grandTotal, false)})
                          </option>
                        ))}
                    </select>
                    <input
                      type="text"
                      value={referenceInvoiceNumber}
                      onChange={(e) => setReferenceInvoiceNumber(e.target.value)}
                      placeholder="Or enter Original Invoice # manually"
                      className="hk-input px-3 py-2 text-xs font-mono min-h-[40px]"
                    />
                  </div>
                </div>
              ) : null}

              {/* Delivery Challan Delivery Status Picker */}
              {mode === 'invoices' && invoiceType === 'delivery_challan' ? (
                <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/25 border border-blue-200 dark:border-blue-500/30 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center text-xs">
                  <div>
                    <p className="font-extrabold text-[#0B1F4B] dark:text-white">
                      {billingT(lang, 'deliveryStatusLabel')}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Track dispatch &amp; customer delivery progress directly on the challan.
                    </p>
                  </div>
                  <select
                    value={deliveryStatus}
                    onChange={(e) => setDeliveryStatus(e.target.value as DeliveryChallanStatus)}
                    className="hk-input px-3 py-2 text-xs font-bold min-h-[40px]"
                  >
                    {(Object.keys(DELIVERY_STATUS_LABELS) as DeliveryChallanStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {DELIVERY_STATUS_LABELS[st][lang] || DELIVERY_STATUS_LABELS[st].en}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {/* Row 1: 2-Column Customer Details (left) + Invoice Type (right) matching Image 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Customer Details Card */}
                <div className="lg:col-span-7 bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_3px_14px_rgba(11,31,75,0.04)] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#FF6A13]" />
                      <h4 className="text-sm font-extrabold text-[#0B1F4B] dark:text-white">
                        Customer Details
                      </h4>
                    </div>
                    <span className="text-[10.5px] font-semibold text-slate-400">
                      {billing.customers.length} saved in CRM
                    </span>
                  </div>

                  {/* Select Customer + Blue '+' Quick-Add Button */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Select Customer <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        value={customerId}
                        onChange={(e) => handleSelectCustomer(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-semibold text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                      >
                        <option value="">
                          -- Select Saved Customer ({filteredCustomersForPicker.length}) --
                        </option>
                        {filteredCustomersForPicker.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} {c.phone ? `(${c.phone})` : ''} {c.businessName ? `· ${c.businessName}` : ''}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setQuickCustOpen((v) => !v)}
                        title={billingT(lang, 'quickAddCustomer')}
                        className="w-9 h-9 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white flex items-center justify-center shrink-0 shadow-xs transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Quick-Add New Customer Panel */}
                  {quickCustOpen ? (
                    <div className="p-3 rounded-xl bg-[#FFF9F4] dark:bg-[#071124] border border-[#FF6A13]/40 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#0B1F4B] dark:text-white flex items-center gap-1.5">
                          <UserPlus className="w-3.5 h-3.5 text-[#FF6A13]" /> Quick Save New Customer
                        </span>
                        <button type="button" onClick={() => setQuickCustOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          data-quick-add="true"
                          placeholder="Customer Name *"
                          value={quickCust.name}
                          onChange={(e) => setQuickCust({ ...quickCust, name: e.target.value })}
                          className="hk-input px-2.5 py-1.5 text-xs"
                        />
                        <input
                          data-quick-add="true"
                          placeholder="Phone / WhatsApp"
                          value={quickCust.phone}
                          onChange={(e) => setQuickCust({ ...quickCust, phone: e.target.value })}
                          className="hk-input px-2.5 py-1.5 text-xs"
                        />
                        <input
                          data-quick-add="true"
                          placeholder="Business / Firm"
                          value={quickCust.businessName}
                          onChange={(e) => setQuickCust({ ...quickCust, businessName: e.target.value })}
                          className="hk-input px-2.5 py-1.5 text-xs"
                        />
                        <input
                          data-quick-add="true"
                          placeholder="GSTIN (optional)"
                          value={quickCust.gstin}
                          onChange={(e) => setQuickCust({ ...quickCust, gstin: e.target.value.toUpperCase() })}
                          className="hk-input px-2.5 py-1.5 text-xs font-mono"
                        />
                        <input
                          data-quick-add="true"
                          placeholder="Billing Address"
                          value={quickCust.address}
                          onChange={(e) => setQuickCust({ ...quickCust, address: e.target.value })}
                          className="hk-input sm:col-span-2 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="secondary" size="xs" onClick={() => setQuickCustOpen(false)}>
                          {billingT(lang, 'cancel')}
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="xs"
                          disabled={quickCustSaving}
                          onClick={handleQuickCreateCustomer}
                        >
                          {quickCustSaving ? billingT(lang, 'saving') : 'Save & Select'}
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {/* Direct Customer Editable Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        Customer Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Customer Full Name *"
                        className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-semibold text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98260XXXXX"
                        className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-medium text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        Billing Address
                      </label>
                      <input
                        type="text"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="Runija, Badnagar, Ujjain (M.P.)"
                        className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-medium text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        value={customerGstin}
                        onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
                        placeholder="Enter GSTIN"
                        className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-mono text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        Business / Email (Optional)
                      </label>
                      <input
                        type="text"
                        value={customerBusiness}
                        onChange={(e) => setCustomerBusiness(e.target.value)}
                        placeholder="Firm / School / Shop Name"
                        className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                      />
                    </div>
                  </div>
                </div>

                {/* Invoice Type Card matching Image 1 */}
                <div className="lg:col-span-5 bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_3px_14px_rgba(11,31,75,0.04)] p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <ReceiptText className="w-4 h-4 text-[#FF6A13]" />
                      <h4 className="text-sm font-extrabold text-[#0B1F4B] dark:text-white">
                        {mode === 'invoices' ? 'Invoice Type' : 'Quotation Details'}
                      </h4>
                    </div>

                    {mode === 'invoices' ? (
                      <div className="space-y-2">
                        {[
                          {
                            key: 'product',
                            label: 'Product Sale',
                            icon: ShoppingBag,
                            active:
                              invoiceType === 'gst_invoice' ||
                              invoiceType === 'non_gst_invoice' ||
                              invoiceType === 'product_invoice',
                            onSelect: () => {
                              setInvoiceType(taxMode === 'non_gst' ? 'non_gst_invoice' : 'gst_invoice');
                            },
                          },
                          {
                            key: 'service',
                            label: 'Service / Repair',
                            icon: Wrench,
                            active: invoiceType === 'repair_invoice' || invoiceType === 'service_invoice',
                            onSelect: () => {
                              setInvoiceType('repair_invoice');
                              setTemplateId('repair_service_a4');
                              setPaperSize('A4');
                              if (!warrantySummary) setWarrantySummary('15 Days Software Support');
                              if (!paymentModeLabel) setPaymentModeLabel('CASH');
                            },
                          },
                          {
                            key: 'quotation',
                            label: 'Quotation / Proforma',
                            icon: FileCheck2,
                            active: invoiceType === 'proforma_invoice',
                            onSelect: () => setInvoiceType('proforma_invoice'),
                          },
                          {
                            key: 'other',
                            label: 'Other (Cash Memo / Return / Challan)',
                            icon: MoreHorizontal,
                            active:
                              invoiceType === 'cash_memo' ||
                              invoiceType === 'credit_note' ||
                              invoiceType === 'delivery_challan' ||
                              invoiceType === 'payment_receipt',
                            onSelect: () => {
                              if (
                                invoiceType !== 'cash_memo' &&
                                invoiceType !== 'credit_note' &&
                                invoiceType !== 'delivery_challan'
                              ) {
                                setInvoiceType('cash_memo');
                              }
                            },
                          },
                        ].map((opt) => {
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={opt.onSelect}
                              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                                opt.active
                                  ? 'bg-[#FFF7F1] dark:bg-[#FF6A13]/15 border-[#FF6A13]/50 text-[#0B1F4B] dark:text-white'
                                  : 'bg-[#FAFCFF] dark:bg-[#071124]/60 border-transparent hover:border-slate-200 dark:hover:border-white/15 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  opt.active ? 'border-[#FF6A13]' : 'border-slate-300 dark:border-slate-500'
                                }`}
                              >
                                {opt.active ? (
                                  <span className="w-2 h-2 rounded-full bg-[#FF6A13]" />
                                ) : null}
                              </span>
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  opt.active ? 'text-[#FF6A13]' : 'text-slate-400'
                                }`}
                              />
                              <span className="text-xs font-bold truncate">{opt.label}</span>
                            </button>
                          );
                        })}

                        {/* Exact Document Type Dropdown when Other is active */}
                        {invoiceType === 'cash_memo' ||
                        invoiceType === 'credit_note' ||
                        invoiceType === 'delivery_challan' ||
                        invoiceType === 'payment_receipt' ||
                        invoiceType === 'service_invoice' ? (
                          <select
                            value={invoiceType}
                            onChange={(e) => {
                              const next = e.target.value as BillingInvoiceType;
                              setInvoiceType(next);
                              if (next === 'non_gst_invoice') setTaxMode('non_gst');
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-bold text-[#0B1F4B] dark:text-white"
                          >
                            {(Object.keys(INVOICE_TYPE_LABELS) as BillingInvoiceType[]).map((k) => (
                              <option key={k} value={k}>
                                {INVOICE_TYPE_LABELS[k][lang] || INVOICE_TYPE_LABELS[k].en}
                              </option>
                            ))}
                          </select>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  {/* Compact Due Date + Template / Paper Picker */}
                  <div className="pt-2.5 border-t border-slate-100 dark:border-white/10 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-400 mb-1">
                        {mode === 'invoices' ? 'Due Date' : 'Valid Until'}
                      </label>
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        required
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-[11px] font-bold text-[#0B1F4B] dark:text-white"
                      />
                    </div>
                    {mode === 'invoices' ? (
                      <div>
                        <label className="block text-[10.5px] font-bold text-slate-400 mb-1">
                          Print Format
                        </label>
                        <select
                          value={templateId}
                          onChange={(e) => {
                            const nextTpl = e.target.value as InvoiceTemplateId;
                            setTemplateId(nextTpl);
                            if (nextTpl === 'thermal_receipt' && paperSize !== '80mm' && paperSize !== '58mm') {
                              setPaperSize('80mm');
                            } else if (nextTpl === 'premium_gst_a4' || nextTpl === 'repair_service_a4') {
                              setPaperSize('A4');
                            } else if (nextTpl === 'minimal_a4_a5' && paperSize !== 'A4' && paperSize !== 'A5') {
                              setPaperSize('A4');
                            }
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-[11px] font-bold text-[#0B1F4B] dark:text-white"
                        >
                          <option value="premium_gst_a4">GST A4 (Signature)</option>
                          <option value="repair_service_a4">Repair Invoice (A4)</option>
                          <option value="minimal_a4_a5">Minimal A4/A5</option>
                          <option value="thermal_receipt">Thermal 80mm</option>
                        </select>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Row 2: Add Items Card matching Image 1 */}
              <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_3px_14px_rgba(11,31,75,0.04)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <PackagePlus className="w-4 h-4 text-[#FF6A13]" />
                    <h4 className="text-sm font-extrabold text-[#0B1F4B] dark:text-white">
                      Add Items
                    </h4>
                  </div>

                  {/* Search Product / Service + Orange + Add Item + Quick Catalog/Barcode */}
                  <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
                    <div className="relative flex-1 sm:w-64 min-w-[180px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={itemCatalogSearch}
                        onChange={(e) => setItemCatalogSearch(e.target.value)}
                        placeholder="Search Product / Service..."
                        className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-medium text-[#0B1F4B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#FF6A13]"
                      />
                      {itemCatalogSearch.trim().length > 0 ? (
                        <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/15 rounded-xl shadow-xl max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-white/10">
                          {billing.products
                            .filter(
                              (p) =>
                                p.status === 'active' &&
                                (p.name.toLowerCase().includes(itemCatalogSearch.toLowerCase()) ||
                                  p.sku.toLowerCase().includes(itemCatalogSearch.toLowerCase()) ||
                                  p.barcode.toLowerCase().includes(itemCatalogSearch.toLowerCase()))
                            )
                            .slice(0, 6)
                            .map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  addProductLine(p.id);
                                  setItemCatalogSearch('');
                                }}
                                className="w-full px-3 py-2 text-left text-xs hover:bg-orange-50 dark:hover:bg-white/10 flex items-center justify-between gap-2 cursor-pointer"
                              >
                                <span className="font-bold text-[#0B1F4B] dark:text-white truncate">
                                  {p.name}
                                </span>
                                <span className="font-bold text-[#FF6A13] shrink-0">
                                  {formatINR(p.sellingPrice, false)} · Qty {p.stockQty}
                                </span>
                              </button>
                            ))}
                          {billing.services
                            .filter(
                              (s) =>
                                s.status === 'active' &&
                                s.name.toLowerCase().includes(itemCatalogSearch.toLowerCase())
                            )
                            .slice(0, 5)
                            .map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => {
                                  addServiceLine(s.id);
                                  setItemCatalogSearch('');
                                }}
                                className="w-full px-3 py-2 text-left text-xs hover:bg-orange-50 dark:hover:bg-white/10 flex items-center justify-between gap-2 cursor-pointer"
                              >
                                <span className="font-bold text-[#0B1F4B] dark:text-white truncate">
                                  [Service] {s.name}
                                </span>
                                <span className="font-bold text-blue-600 shrink-0">
                                  {formatINR(s.price, false)}
                                </span>
                              </button>
                            ))}
                        </div>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => [
                          ...prev,
                          { ...EMPTY_LINE, taxRate: taxMode === 'non_gst' ? 0 : billing.settings.defaultTaxRate },
                        ])
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Item</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuickItemOpen((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FF8A00]/12 hover:bg-[#FF8A00]/20 text-[#EA580C] border border-[#FF6A13]/30 text-xs font-bold cursor-pointer"
                    >
                      <ScanBarcode className="w-3.5 h-3.5" />
                      <span>New Catalog Item</span>
                    </button>
                  </div>
                </div>

                {/* Quick Pick Dropdowns for Products & Services */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        addProductLine(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#E2E8F0] dark:border-white/12 text-[11.5px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    <option value="">+ Quick Pick from Products ({billing.products.filter((p) => p.status === 'active').length})</option>
                    {billing.products
                      .filter((p) => p.status === 'active')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({formatINR(p.sellingPrice, false)} · Stock: {p.stockQty})
                        </option>
                      ))}
                  </select>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        addServiceLine(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#E2E8F0] dark:border-white/12 text-[11.5px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    <option value="">+ Quick Pick from Services ({billing.services.filter((s) => s.status === 'active').length})</option>
                    {billing.services
                      .filter((s) => s.status === 'active')
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({formatINR(s.price, false)})
                        </option>
                      ))}
                  </select>
                </div>

                {/* Inline Quick-Add New Product / Service Panel */}
                {quickItemOpen ? (
                  <div className="p-3.5 rounded-xl bg-[#FFF9F4] dark:bg-[#071124] border border-[#FF6A13]/40 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/15">
                        <button
                          type="button"
                          onClick={() => setQuickItem({ ...quickItem, kind: 'product', hsnSac: '84713010' })}
                          className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                            quickItem.kind === 'product' ? 'bg-[#0B1F4B] text-white' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          Product
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuickItem({ ...quickItem, kind: 'service', hsnSac: '998716' })}
                          className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                            quickItem.kind === 'service' ? 'bg-[#0B1F4B] text-white' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          Service
                        </button>
                      </div>
                      <button type="button" onClick={() => setQuickItemOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                      <input
                        data-quick-add="true"
                        placeholder="Item / Service Name *"
                        value={quickItem.name}
                        onChange={(e) => setQuickItem({ ...quickItem, name: e.target.value })}
                        className="hk-input col-span-2 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        data-quick-add="true"
                        type="number"
                        step="any"
                        placeholder="Price ₹ *"
                        value={quickItem.price}
                        onChange={(e) => setQuickItem({ ...quickItem, price: e.target.value })}
                        className="hk-input px-2.5 py-1.5 text-xs tabular-nums"
                      />
                      <input
                        data-quick-add="true"
                        placeholder="HSN / SAC"
                        value={quickItem.hsnSac}
                        onChange={(e) => setQuickItem({ ...quickItem, hsnSac: e.target.value })}
                        className="hk-input px-2.5 py-1.5 text-xs font-mono"
                      />
                      <input
                        data-quick-add="true"
                        type="number"
                        step="any"
                        placeholder="GST %"
                        value={quickItem.taxRate}
                        onChange={(e) => setQuickItem({ ...quickItem, taxRate: e.target.value })}
                        className="hk-input px-2.5 py-1.5 text-xs tabular-nums"
                      />
                      {quickItem.kind === 'product' ? (
                        <input
                          data-quick-add="true"
                          type="number"
                          placeholder="Stock Qty"
                          value={quickItem.stockQty}
                          onChange={(e) => setQuickItem({ ...quickItem, stockQty: e.target.value })}
                          className="hk-input px-2.5 py-1.5 text-xs tabular-nums"
                        />
                      ) : (
                        <input
                          data-quick-add="true"
                          placeholder="Warranty"
                          value={quickItem.warranty}
                          onChange={(e) => setQuickItem({ ...quickItem, warranty: e.target.value })}
                          className="hk-input px-2.5 py-1.5 text-xs"
                        />
                      )}
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="secondary" size="xs" onClick={() => setQuickItemOpen(false)}>
                        {billingT(lang, 'cancel')}
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="xs"
                        disabled={quickItemSaving}
                        onClick={handleQuickCreateItem}
                      >
                        {quickItemSaving ? billingT(lang, 'saving') : 'Save & Add to Bill'}
                      </Button>
                    </div>
                  </div>
                ) : null}

                {/* Items Table matching Image 1 */}
                <div className="rounded-xl border border-[#E5EBF5] dark:border-white/10 overflow-x-auto">
                  <table className="w-full text-xs text-left min-w-[680px]">
                    <thead>
                      <tr className="bg-[#EEF3FA] dark:bg-[#071124] border-b border-[#DCE5F2] dark:border-white/10 text-[11px] font-bold text-[#0B1F4B] dark:text-slate-200">
                        <th className="py-2.5 px-3 w-9">#</th>
                        <th className="py-2.5 px-2">Item / Product / Service</th>
                        <th className="py-2.5 px-2 w-18 text-center">Qty</th>
                        <th className="py-2.5 px-2 w-26 text-right">Rate (₹)</th>
                        <th className="py-2.5 px-2 w-20 text-center">Disc. (%)</th>
                        <th className="py-2.5 px-2 w-22 text-center">Tax (GST)</th>
                        <th className="py-2.5 px-3 w-26 text-right">Amount (₹)</th>
                        <th className="py-2.5 px-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8">
                      {items.map((item, idx) => {
                        const qty = Math.max(0, Number(item.quantity) || 0);
                        const rate = Math.max(0, Number(item.unitPrice) || 0);
                        const disc = Math.max(0, Math.min(100, Number(item.discountPercent) || 0));
                        const netBeforeTax = qty * rate * (1 - disc / 100);
                        const lineAmt =
                          taxMode === 'non_gst' || pricingMode === 'tax_inclusive'
                            ? netBeforeTax
                            : netBeforeTax * (1 + (Number(item.taxRate) || 0) / 100);

                        return (
                          <tr key={idx} className="bg-white dark:bg-[#0E1E3C] align-top">
                            <td className="py-2.5 px-3 font-bold text-slate-400 pt-3.5">{idx + 1}</td>
                            <td className="py-2.5 px-2 space-y-1.5">
                              <input
                                type="text"
                                required
                                value={item.name}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, name: val } : it)));
                                }}
                                placeholder="Item / Product / Service Name *"
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/12 text-xs font-bold text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                              />
                              <input
                                type="text"
                                value={item.description || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, description: val } : it)));
                                }}
                                placeholder="Service details / specs (shown on Repair & GST invoice)"
                                className="w-full px-2 py-1 rounded bg-slate-50 dark:bg-[#071124] border border-slate-200/80 dark:border-white/10 text-[10.5px] text-slate-600 dark:text-slate-300"
                              />
                              <div className="grid grid-cols-3 gap-1.5">
                                <input
                                  type="text"
                                  value={item.hsnSac || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, hsnSac: val } : it)));
                                  }}
                                  placeholder="HSN/SAC"
                                  className="px-2 py-1 rounded bg-slate-50 dark:bg-[#071124] border border-slate-200/80 dark:border-white/10 text-[10.5px] font-mono text-slate-600 dark:text-slate-300"
                                />
                                <input
                                  type="text"
                                  value={item.serialOrImei || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setItems((prev) =>
                                      prev.map((it, i) => (i === idx ? { ...it, serialOrImei: val } : it))
                                    );
                                  }}
                                  placeholder="Serial / IMEI"
                                  className="px-2 py-1 rounded bg-slate-50 dark:bg-[#071124] border border-slate-200/80 dark:border-white/10 text-[10.5px] text-slate-600 dark:text-slate-300"
                                />
                                <input
                                  type="text"
                                  value={item.warranty || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, warranty: val } : it)));
                                  }}
                                  placeholder="Warranty"
                                  className="px-2 py-1 rounded bg-slate-50 dark:bg-[#071124] border border-slate-200/80 dark:border-white/10 text-[10.5px] text-slate-600 dark:text-slate-300"
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-1.5">
                              <input
                                type="number"
                                min="0.01"
                                step="any"
                                value={item.quantity}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: val } : it)));
                                }}
                                className="w-full px-2 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/12 text-xs font-bold text-center tabular-nums text-[#0B1F4B] dark:text-white"
                              />
                            </td>
                            <td className="py-2.5 px-1.5">
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={item.unitPrice}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, unitPrice: val } : it)));
                                }}
                                className="w-full px-2 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/12 text-xs font-bold text-right tabular-nums text-[#0B1F4B] dark:text-white"
                              />
                            </td>
                            <td className="py-2.5 px-1.5">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="any"
                                value={item.discountPercent ?? 0}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setItems((prev) =>
                                    prev.map((it, i) => (i === idx ? { ...it, discountPercent: val } : it))
                                  );
                                }}
                                className="w-full px-2 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/12 text-xs font-semibold text-center tabular-nums text-[#0B1F4B] dark:text-white"
                              />
                            </td>
                            <td className="py-2.5 px-1.5">
                              <select
                                disabled={taxMode === 'non_gst'}
                                value={taxMode === 'non_gst' ? 0 : item.taxRate ?? 18}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, taxRate: val } : it)));
                                }}
                                className="w-full px-2 py-1.5 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/12 text-xs font-bold text-center tabular-nums text-[#0B1F4B] dark:text-white disabled:opacity-50"
                              >
                                {[0, 5, 12, 18, 28].map((r) => (
                                  <option key={r} value={r}>
                                    {r}%
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2.5 px-3 text-right font-extrabold text-[#0B1F4B] dark:text-white tabular-nums pt-3.5">
                              {Math.round(lineAmt).toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-2 text-center pt-2.5">
                              <button
                                type="button"
                                disabled={items.length <= 1}
                                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-30 cursor-pointer"
                                aria-label="Remove line item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dynamic Custom Fields */}
              {billing.customFields.filter((f) => f.active).length > 0 ? (
                <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 p-4 space-y-3">
                  <p className="text-xs font-extrabold text-[#0B1F4B] dark:text-white">
                    Custom Invoice Fields (Device, Repair &amp; Delivery)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {billing.customFields
                      .filter((f) => f.active)
                      .map((f) => (
                        <div key={f.id}>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            {f.label} {f.required ? '*' : ''}
                          </label>
                          {f.fieldType === 'dropdown' ? (
                            <select
                              required={f.required}
                              value={String(customValues[f.key] ?? '')}
                              onChange={(e) => setCustomValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                              className="hk-input px-3 py-1.5 text-xs"
                            >
                              <option value="">-- Select --</option>
                              {f.options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : f.fieldType === 'checkbox' ? (
                            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 pt-1">
                              <input
                                type="checkbox"
                                checked={Boolean(customValues[f.key])}
                                onChange={(e) =>
                                  setCustomValues((prev) => ({ ...prev, [f.key]: e.target.checked }))
                                }
                              />
                              <span>Enabled</span>
                            </label>
                          ) : (
                            <input
                              type={f.fieldType === 'date' ? 'date' : f.fieldType === 'number' ? 'number' : 'text'}
                              required={f.required}
                              value={String(customValues[f.key] ?? '')}
                              onChange={(e) => setCustomValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                              className="hk-input px-3 py-1.5 text-xs"
                            />
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              ) : null}

              {/* Row 3: 2-Column Payment Details (left) + Invoice Summary (right) matching Image 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Payment Details Card */}
                <div className="lg:col-span-7 bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_3px_14px_rgba(11,31,75,0.04)] p-4 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-orange-100 text-[#FF6A13] flex items-center justify-center">
                      <IndianRupee className="w-3 h-3" />
                    </span>
                    <h4 className="text-sm font-extrabold text-[#0B1F4B] dark:text-white">
                      Payment Details
                    </h4>
                  </div>

                  {mode === 'invoices' && !editingId ? (
                    <>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                          Payment Mode <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-5 gap-2">
                          {(
                            [
                              { id: 'cash', label: 'Cash' },
                              { id: 'upi', label: 'UPI' },
                              { id: 'card', label: 'Card' },
                              { id: 'bank_transfer', label: 'Bank' },
                              { id: 'credit', label: 'Credit' },
                            ] as { id: BillingPaymentMethod; label: string }[]
                          ).map((pm) => {
                            const active = initialPayMethod === pm.id;
                            return (
                              <button
                                key={pm.id}
                                type="button"
                                onClick={() => setInitialPayMethod(pm.id)}
                                className={`py-2 px-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                                  active
                                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-sm shadow-orange-500/20'
                                    : 'bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-[#0B1F4B] dark:text-slate-200 hover:border-[#FF6A13]/40'
                                }`}
                              >
                                {pm.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            Received Amount (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={initialPayAmount}
                            onChange={(e) => setInitialPayAmount(e.target.value)}
                            placeholder={`0 (Total: ${Math.round(liveTotals.grandTotal)})`}
                            className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs font-bold tabular-nums text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            UTR / Transaction Ref
                          </label>
                          <input
                            type="text"
                            value={initialPayRef}
                            onChange={(e) => setInitialPayRef(e.target.value)}
                            placeholder="UPI ref or bank transaction ID"
                            className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                          />
                        </div>
                      </div>
                    </>
                  ) : null}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Remarks
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Laptop Sale & Hinge Repair / Delivery note"
                        className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Terms &amp; Conditions
                      </label>
                      <input
                        type="text"
                        value={terms}
                        onChange={(e) => setTerms(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 text-xs text-[#0B1F4B] dark:text-white focus:outline-none focus:border-[#FF6A13]"
                      />
                    </div>
                  </div>
                </div>

                {/* Invoice Summary Card with Full-Width Orange Grand Total Bar matching Image 1 */}
                <div className="lg:col-span-5 bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_3px_14px_rgba(11,31,75,0.04)] p-4 flex flex-col justify-between gap-3 text-xs tabular-nums">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 pb-1 border-b border-slate-100 dark:border-white/10">
                      <ReceiptText className="w-4 h-4 text-[#FF6A13]" />
                      <h4 className="text-sm font-extrabold text-[#0B1F4B] dark:text-white">
                        Invoice Summary
                      </h4>
                    </div>

                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Sub Total</span>
                      <span className="font-bold text-[#0B1F4B] dark:text-white">
                        {formatINR(liveTotals.subtotal)}
                      </span>
                    </div>

                    {/* Discount row with compact ₹ / % selector */}
                    <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <span>Discount</span>
                        <div className="inline-flex rounded border border-slate-200 dark:border-white/15 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setInvoiceDiscountType('amount')}
                            className={`px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                              invoiceDiscountType === 'amount'
                                ? 'bg-[#FF6A13] text-white'
                                : 'text-slate-500'
                            }`}
                          >
                            ₹
                          </button>
                          <button
                            type="button"
                            onClick={() => setInvoiceDiscountType('percent')}
                            className={`px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                              invoiceDiscountType === 'percent'
                                ? 'bg-[#FF6A13] text-white'
                                : 'text-slate-500'
                            }`}
                          >
                            %
                          </button>
                        </div>
                        <input
                          type="number"
                          min="0"
                          max={invoiceDiscountType === 'percent' ? 100 : undefined}
                          step="any"
                          value={invoiceDiscountValue}
                          onChange={(e) => setInvoiceDiscountValue(e.target.value)}
                          className="w-16 px-1.5 py-0.5 rounded bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/15 text-[11px] font-bold text-right text-[#0B1F4B] dark:text-white"
                        />
                      </div>
                      <span className="font-bold text-[#0B1F4B] dark:text-white">
                        {formatINR(liveTotals.lineDiscountTotal + liveTotals.invoiceDiscountAmount)}
                      </span>
                    </div>

                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Taxable Amount</span>
                      <span className="font-bold text-[#0B1F4B] dark:text-white">
                        {formatINR(liveTotals.taxableValue)}
                      </span>
                    </div>

                    {taxMode === 'intra_state' ? (
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>GST (CGST + SGST)</span>
                        <span className="font-bold text-[#0B1F4B] dark:text-white">
                          {formatINR(liveTotals.cgstTotal + liveTotals.sgstTotal)}
                        </span>
                      </div>
                    ) : taxMode === 'inter_state' ? (
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>IGST</span>
                        <span className="font-bold text-[#0B1F4B] dark:text-white">
                          {formatINR(liveTotals.igstTotal)}
                        </span>
                      </div>
                    ) : null}

                    {Math.abs(liveTotals.roundOff) > 0.001 ? (
                      <div className="flex justify-between text-slate-400 text-[11px]">
                        <span>Round Off</span>
                        <span>
                          {liveTotals.roundOff > 0
                            ? `+${liveTotals.roundOff.toFixed(2)}`
                            : liveTotals.roundOff.toFixed(2)}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  {/* Vibrant Orange Grand Total Bar matching Image 1 */}
                  <div className="space-y-1.5">
                    <div className="px-4 py-3 rounded-xl bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-between shadow-sm shadow-orange-500/20">
                      <span className="text-sm font-extrabold">Grand Total</span>
                      <span className="text-lg font-extrabold">{formatINR(liveTotals.grandTotal)}</span>
                    </div>
                    <p className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400 leading-snug px-1">
                      {amountToWordsINR(liveTotals.grandTotal)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Action Bar matching Image 1: Save as Draft | Preview | Print | Generate Invoice -> */}
            <div className="px-4 sm:px-6 py-3 bg-white dark:bg-[#0E1E3C] border-t border-[#E5EBF5] dark:border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1F4B] dark:text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={saveAsDraftChecked}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSaveAsDraftChecked(checked);
                    if (checked) setInitialPayAmount('');
                  }}
                  className="w-4 h-4 rounded accent-[#FF6A13]"
                />
                <span>Save as Draft</span>
              </label>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    const draftInv: BillingInvoice = {
                      id: editingId || 'draft-preview',
                      invoiceNumber:
                        !editingId && canManualInvoiceNumber && useManualNumber && manualNumberOverride.trim()
                          ? manualNumberOverride.trim()
                          : nextDocNumberPreview,
                      invoiceType,
                      taxMode,
                      pricingMode,
                      customerId: customerId || '',
                      customerSnapshot: {
                        name: customerName || 'Customer Name',
                        phone: customerPhone,
                        whatsapp: customerWhatsapp || customerPhone,
                        email: customerEmail,
                        businessName: customerBusiness,
                        gstin: customerGstin,
                        address: customerAddress,
                        state: customerState,
                        stateCode: customerStateCode,
                      },
                      issueDate,
                      dueDate,
                      templateId,
                      paperSize,
                      items: liveTotals.items,
                      subtotal: liveTotals.subtotal,
                      lineDiscountTotal: liveTotals.lineDiscountTotal,
                      invoiceDiscountType,
                      invoiceDiscountValue: Number(invoiceDiscountValue) || 0,
                      invoiceDiscountAmount: liveTotals.invoiceDiscountAmount,
                      totalDiscount: liveTotals.lineDiscountTotal + liveTotals.invoiceDiscountAmount,
                      taxableValue: liveTotals.taxableValue,
                      cgstTotal: liveTotals.cgstTotal,
                      sgstTotal: liveTotals.sgstTotal,
                      igstTotal: liveTotals.igstTotal,
                      taxTotal: liveTotals.taxTotal,
                      roundOff: liveTotals.roundOff,
                      grandTotal: liveTotals.grandTotal,
                      paidAmount: Math.max(0, Number(initialPayAmount) || 0),
                      advancePaid: Math.max(0, Number(initialPayAmount) || 0),
                      balanceDue: Math.max(0, liveTotals.grandTotal - (Number(initialPayAmount) || 0)),
                      paymentStatus:
                        Number(initialPayAmount) >= liveTotals.grandTotal && liveTotals.grandTotal > 0
                          ? 'paid'
                          : Number(initialPayAmount) > 0
                            ? 'partial'
                            : 'unpaid',
                      stockDeducted: false,
                      deductedQuantities: {},
                      customFields: customValues,
                      notes,
                      terms,
                      shareToken: '',
                      referenceInvoiceId,
                      referenceInvoiceNumber,
                      deliveryStatus: invoiceType === 'delivery_challan' ? deliveryStatus : undefined,
                      repairStatus:
                        invoiceType === 'repair_invoice' || templateId === 'repair_service_a4'
                          ? repairStatus
                          : undefined,
                      warrantySummary: warrantySummary.trim() || undefined,
                      paymentModeLabel:
                        paymentModeLabel.trim() ||
                        (initialPayMethod === 'bank_transfer' ? 'BANK' : initialPayMethod.toUpperCase()),
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    };
                    setPreviewState({
                      doc: normalizeInvoiceDoc(draftInv),
                      templateId,
                      paperSize,
                      isSamplePreview: true,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 hover:border-[#0B1F4B]/40 text-[#0B1F4B] dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-[#DCE5F2] dark:border-white/15 hover:border-[#0B1F4B]/40 text-[#0B1F4B] dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-xs sm:text-[13px] font-extrabold shadow-md shadow-orange-500/25 transition-all disabled:opacity-60 cursor-pointer"
                >
                  <span>
                    {saving
                      ? billingT(lang, 'saving')
                      : editingId
                        ? billingT(lang, 'saveChangesBtn')
                        : mode === 'invoices'
                          ? 'Generate Invoice'
                          : billingT(lang, 'saveQuotationBtn')}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {/* ===================================================================== */}
      {/* RECORD PAYMENT MODAL (MULTI-PAYMENT / PARTIAL / ADVANCE)              */}
      {/* ===================================================================== */}
      {payModalInvoice ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleRecordPayment}
            className="max-w-md w-full bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase text-[#FF7A00]">Record Payment</p>
                <h3 className="text-sm font-extrabold">
                  {payModalInvoice.invoiceNumber} · Due {formatINR(payModalInvoice.balanceDue)}
                </h3>
              </div>
              <button type="button" onClick={() => setPayModalInvoice(null)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-200">
                  Amount Received (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="0.01"
                  max={payModalInvoice.balanceDue}
                  step="any"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="hk-input px-3 py-2 text-sm font-bold tabular-nums"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-200">Mode</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as BillingPaymentMethod)}
                    className="hk-input px-3 py-2 text-xs"
                  >
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="card">Card</option>
                    <option value="credit">Credit</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-200">Date</label>
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="hk-input px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-200">
                  UTR / Transaction Ref
                </label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="UPI transaction ID, bank ref, or cheque no."
                  className="hk-input px-3 py-2 text-xs"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={payIsAdvance}
                  onChange={(e) => setPayIsAdvance(e.target.checked)}
                />
                <span>Mark as Advance Payment</span>
              </label>
              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-200">Notes</label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="Optional receipt remarks"
                  className="hk-input px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="xs" onClick={() => setPayModalInvoice(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="xs" disabled={paySaving}>
                {paySaving ? 'Saving...' : 'Save Payment & Receipt'}
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      {/* ===================================================================== */}
      {/* INVOICE / QUOTATION PRINT PREVIEW & SHARE MODAL                       */}
      {/* ===================================================================== */}
      {previewState ? (
        <InvoicePreviewModal
          doc={previewState.doc}
          business={billing.settings}
          customFieldsDef={billing.customFields}
          payments={
            previewState.invoiceId
              ? billing.payments.filter((p) => p.invoiceId === previewState.invoiceId)
              : []
          }
          initialTemplate={previewState.templateId}
          initialPaperSize={previewState.paperSize}
          isSamplePreview={previewState.isSamplePreview}
          justSavedBanner={previewState.justSavedBanner}
          onDuplicate={
            previewState.sourceInvoice
              ? () => duplicateInvoiceToForm(previewState.sourceInvoice!)
              : undefined
          }
          onClose={() => setPreviewState(null)}
          onRotateToken={
            previewState.invoiceId && !previewState.isSamplePreview
              ? async () => {
                  const res = await api(
                    `/api/admin/billing/invoices/${previewState.invoiceId}/rotate-token`,
                    { method: 'POST' }
                  );
                  if (!res.ok) return null;
                  const json = await res.json();
                  await onRefresh();
                  pushToast('Rotated secure invoice share link.', 'success');
                  return json.shareToken || null;
                }
              : undefined
          }
        />
      ) : null}
    </div>
  );
}

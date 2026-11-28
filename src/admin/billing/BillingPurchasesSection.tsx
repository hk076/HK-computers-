import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Truck,
  X,
  ArrowRightLeft,
  BookOpen,
  ClipboardList,
  RotateCcw,
  Barcode,
  Wallet,
} from 'lucide-react';
import type {
  BillingDatabase,
  BillingPaymentMethod,
  BillingPurchaseOrder,
  BillingSupplier,
  BillingTaxMode,
  ProductSerialStatus,
  PurchaseOrderStatus,
} from '../../types/billing.ts';
import { formatINR } from '../../utils/billingCalc.ts';
import { billingT } from '../../utils/billingI18n.ts';
import { useSite } from '../../context/SiteContext.tsx';
import { Button, Card, EmptyState, useToast } from '../../components/DesignSystem.tsx';

export type PurchaseSubTab = 'purchase_orders' | 'purchases' | 'debit_notes' | 'serials' | 'suppliers';

interface PurchaseItemRow {
  productId: string;
  productName: string;
  quantity: string;
  unitCost: string;
  taxRate: string;
  serialsText: string;
}

interface BillingPurchasesSectionProps {
  subTab: PurchaseSubTab;
  billing: BillingDatabase;
  api: (url: string, options?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  onSwitchSubTab: (tab: PurchaseSubTab) => void;
  openBillModalSignal?: number;
}

function splitSerials(text: string): string[] {
  return Array.from(
    new Set(
      text
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

function calcRowsTotal(rows: PurchaseItemRow[], taxMode: BillingTaxMode) {
  let subtotal = 0;
  let taxTotal = 0;
  for (const r of rows) {
    const qty = Math.max(0, Number(r.quantity) || 0);
    const cost = Math.max(0, Number(r.unitCost) || 0);
    const rate = taxMode === 'non_gst' ? 0 : Math.max(0, Number(r.taxRate) || 0);
    const lineBase = qty * cost;
    const lineTax = (lineBase * rate) / 100;
    subtotal += lineBase;
    taxTotal += lineTax;
  }
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxTotal: Math.round(taxTotal * 100) / 100,
    grandTotal: Math.round((subtotal + taxTotal) * 100) / 100,
  };
}

export function BillingPurchasesSection({
  subTab,
  billing,
  api,
  onRefresh,
  onSwitchSubTab,
  openBillModalSignal,
}: BillingPurchasesSectionProps) {
  const { lang } = useSite();
  const { pushToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ kind: string; id: string } | null>(null);

  // Search / filter for Serials & Suppliers
  const [serialSearch, setSerialSearch] = useState('');
  const [serialStatusFilter, setSerialStatusFilter] = useState<'all' | ProductSerialStatus>('all');
  const [supplierSearch, setSupplierSearch] = useState('');

  const purchaseOrders = billing.purchaseOrders || [];
  const purchaseReturns = billing.purchaseReturns || [];
  const supplierPayments = billing.supplierPayments || [];
  const productSerials = billing.productSerials || [];

  const defaultRow = (): PurchaseItemRow => {
    const first = billing.products[0];
    return {
      productId: first?.id || '',
      productName: first?.name || '',
      quantity: '1',
      unitCost: String(first?.purchasePrice || 0),
      taxRate: String(first?.taxRate ?? 18),
      serialsText: '',
    };
  };

  // ---- Purchase Order Modal State ----
  const [poModal, setPoModal] = useState(false);
  const [poForm, setPoForm] = useState({
    supplierId: '',
    supplierName: '',
    orderDate: new Date().toISOString().slice(0, 10),
    expectedDate: '',
    status: 'draft' as PurchaseOrderStatus,
    taxMode: 'intra_state' as BillingTaxMode,
    notes: '',
    items: [defaultRow()] as PurchaseItemRow[],
  });

  // ---- Purchase Bill Modal State ----
  const [billModal, setBillModal] = useState(false);
  const [billForm, setBillForm] = useState({
    supplierId: '',
    supplierName: '',
    billNumber: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    taxMode: 'intra_state' as BillingTaxMode,
    paymentStatus: 'paid' as 'paid' | 'partial' | 'unpaid',
    paidAmount: '',
    sourcePoId: '',
    notes: '',
    items: [defaultRow()] as PurchaseItemRow[],
  });

  React.useEffect(() => {
    if (openBillModalSignal && openBillModalSignal > 0) {
      openCreateBill();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openBillModalSignal]);

  // ---- Purchase Return / Debit Note Modal State ----
  const [dnModal, setDnModal] = useState(false);
  const [dnForm, setDnForm] = useState({
    supplierId: '',
    supplierName: '',
    purchaseId: '',
    purchaseNumber: '',
    returnDate: new Date().toISOString().slice(0, 10),
    taxMode: 'intra_state' as BillingTaxMode,
    reason: '',
    notes: '',
    items: [defaultRow()] as PurchaseItemRow[],
  });

  // ---- Supplier CRUD Modal State ----
  const [supModal, setSupModal] = useState(false);
  const [editSupId, setEditSupId] = useState<string | null>(null);
  const [supForm, setSupForm] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    gstin: '',
    address: '',
    paymentTerms: 'Net 15 Days',
    openingBalance: '0',
    notes: '',
  });

  // ---- Supplier Party Ledger Modal State ----
  const [ledgerSupplierId, setLedgerSupplierId] = useState<string | null>(null);
  const [payForm, setPayForm] = useState({
    amount: '',
    method: 'bank_transfer' as BillingPaymentMethod,
    referenceNo: '',
    paidAt: new Date().toISOString().slice(0, 10),
    purchaseId: '',
    notes: '',
  });

  // Compute supplier rollups (Opening + Purchases - Returns - Paid = Net Payable)
  const supplierStats = useMemo(() => {
    const map = new Map<
      string,
      { opening: number; purchased: number; returned: number; paid: number; netPayable: number }
    >();
    for (const s of billing.suppliers) {
      const opening = Number(s.openingBalance) || 0;
      const purchased = billing.purchases
        .filter((p) => p.supplierId === s.id)
        .reduce((acc, p) => acc + (p.grandTotal || 0), 0);
      const returned = purchaseReturns
        .filter((r) => r.supplierId === s.id)
        .reduce((acc, r) => acc + (r.grandTotal || 0), 0);
      const paid = supplierPayments
        .filter((p) => p.supplierId === s.id)
        .reduce((acc, p) => acc + (p.amount || 0), 0);
      map.set(s.id, {
        opening,
        purchased: Math.round(purchased * 100) / 100,
        returned: Math.round(returned * 100) / 100,
        paid: Math.round(paid * 100) / 100,
        netPayable: Math.round((opening + purchased - returned - paid) * 100) / 100,
      });
    }
    return map;
  }, [billing.suppliers, billing.purchases, purchaseReturns, supplierPayments]);

  const activeLedgerSupplier = useMemo(
    () => billing.suppliers.find((s) => s.id === ledgerSupplierId) || null,
    [billing.suppliers, ledgerSupplierId]
  );

  const ledgerEntries = useMemo(() => {
    if (!activeLedgerSupplier) return [];
    const s = activeLedgerSupplier;
    type Row = {
      id: string;
      date: string;
      kind: 'opening' | 'purchase' | 'return' | 'payment';
      ref: string;
      desc: string;
      credit: number; // increases payable
      debit: number; // reduces payable
      balance: number;
      deletablePaymentId?: string;
    };
    const raw: Omit<Row, 'balance'>[] = [];
    if ((Number(s.openingBalance) || 0) !== 0) {
      raw.push({
        id: 'opening',
        date: (s.createdAt || '').slice(0, 10) || '0000-00-00',
        kind: 'opening',
        ref: 'OPENING',
        desc: 'Opening Balance',
        credit: Number(s.openingBalance) > 0 ? Number(s.openingBalance) : 0,
        debit: Number(s.openingBalance) < 0 ? Math.abs(Number(s.openingBalance)) : 0,
      });
    }
    for (const p of billing.purchases.filter((x) => x.supplierId === s.id)) {
      raw.push({
        id: `pur-${p.id}`,
        date: p.purchaseDate,
        kind: 'purchase',
        ref: p.purchaseNumber,
        desc: `Purchase Bill${p.billNumber ? ` (#${p.billNumber})` : ''} · ${p.items.length} item(s)`,
        credit: p.grandTotal,
        debit: 0,
      });
    }
    for (const r of purchaseReturns.filter((x) => x.supplierId === s.id)) {
      raw.push({
        id: `dn-${r.id}`,
        date: r.returnDate,
        kind: 'return',
        ref: r.debitNoteNumber,
        desc: `Debit Note / Return${r.reason ? ` · ${r.reason}` : ''}`,
        credit: 0,
        debit: r.grandTotal,
      });
    }
    for (const pay of supplierPayments.filter((x) => x.supplierId === s.id)) {
      raw.push({
        id: `pay-${pay.id}`,
        date: pay.paymentDate,
        kind: 'payment',
        ref: pay.referenceNo || pay.purchaseNumber || pay.id.slice(0, 10).toUpperCase(),
        desc: `Payment (${pay.method.replace('_', ' ').toUpperCase()})${pay.purchaseNumber ? ` · Bill ${pay.purchaseNumber}` : ''}${pay.notes ? ` · ${pay.notes}` : ''}`,
        credit: 0,
        debit: pay.amount,
        deletablePaymentId: pay.id,
      });
    }
    raw.sort((a, b) => a.date.localeCompare(b.date));
    let running = 0;
    return raw.map((r) => {
      running = Math.round((running + r.credit - r.debit) * 100) / 100;
      return { ...r, balance: running };
    });
  }, [activeLedgerSupplier, billing.purchases, purchaseReturns, supplierPayments]);

  // ---- Open Modal Helpers ----
  const openCreatePo = () => {
    setPoForm({
      supplierId: billing.suppliers[0]?.id || '',
      supplierName: billing.suppliers[0]?.name || '',
      orderDate: new Date().toISOString().slice(0, 10),
      expectedDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      status: 'draft',
      taxMode: 'intra_state',
      notes: '',
      items: [defaultRow()],
    });
    setPoModal(true);
  };

  const openCreateBill = (fromPo?: BillingPurchaseOrder) => {
    if (fromPo) {
      setBillForm({
        supplierId: fromPo.supplierId,
        supplierName: fromPo.supplierName,
        billNumber: '',
        purchaseDate: new Date().toISOString().slice(0, 10),
        taxMode: 'intra_state',
        paymentStatus: 'unpaid',
        paidAmount: '0',
        sourcePoId: fromPo.id,
        notes: `Converted from ${fromPo.poNumber}${fromPo.notes ? ` · ${fromPo.notes}` : ''}`,
        items:
          fromPo.items.length > 0
            ? fromPo.items.map((it) => ({
                productId: it.productId,
                productName: it.productName,
                quantity: String(it.quantity),
                unitCost: String(it.unitCost),
                taxRate: String(it.taxRate),
                serialsText: '',
              }))
            : [defaultRow()],
      });
    } else {
      setBillForm({
        supplierId: billing.suppliers[0]?.id || '',
        supplierName: billing.suppliers[0]?.name || '',
        billNumber: '',
        purchaseDate: new Date().toISOString().slice(0, 10),
        taxMode: 'intra_state',
        paymentStatus: 'paid',
        paidAmount: '',
        sourcePoId: '',
        notes: '',
        items: [defaultRow()],
      });
    }
    setBillModal(true);
  };

  const openCreateDebitNote = () => {
    setDnForm({
      supplierId: billing.suppliers[0]?.id || '',
      supplierName: billing.suppliers[0]?.name || '',
      purchaseId: '',
      purchaseNumber: '',
      returnDate: new Date().toISOString().slice(0, 10),
      taxMode: 'intra_state',
      reason: '',
      notes: '',
      items: [defaultRow()],
    });
    setDnModal(true);
  };

  const openCreateSupplier = () => {
    setEditSupId(null);
    setSupForm({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      gstin: '',
      address: '',
      paymentTerms: 'Net 15 Days',
      openingBalance: '0',
      notes: '',
    });
    setSupModal(true);
  };

  const openEditSupplier = (s: BillingSupplier) => {
    setEditSupId(s.id);
    setSupForm({
      name: s.name,
      contactPerson: s.contactPerson,
      phone: s.phone,
      email: s.email,
      gstin: s.gstin,
      address: s.address,
      paymentTerms: s.paymentTerms,
      openingBalance: String(s.openingBalance ?? 0),
      notes: s.notes,
    });
    setSupModal(true);
  };

  // ---- Save Handlers ----
  const savePurchaseOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api('/api/admin/billing/purchase-orders', {
        method: 'POST',
        body: JSON.stringify({
          supplierId: poForm.supplierId,
          supplierName: poForm.supplierName,
          orderDate: poForm.orderDate,
          expectedDate: poForm.expectedDate,
          status: poForm.status,
          taxMode: poForm.taxMode,
          notes: poForm.notes,
          items: poForm.items.map((it) => ({
            productId: it.productId,
            productName: it.productName,
            quantity: Number(it.quantity) || 1,
            unitCost: Number(it.unitCost) || 0,
            taxRate: Number(it.taxRate) || 0,
          })),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(j.error || 'Could not save Purchase Order.', 'error');
        return;
      }
      pushToast(`Created Purchase Order ${j.poNumber || ''}`, 'success');
      setPoModal(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const updatePoStatus = async (poId: string, status: PurchaseOrderStatus) => {
    const res = await api(`/api/admin/billing/purchase-orders/${poId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      pushToast(`Purchase Order marked ${status}.`, 'success');
      await onRefresh();
    }
  };

  const deletePurchaseOrder = async (poId: string) => {
    setConfirmDelete(null);
    const res = await api(`/api/admin/billing/purchase-orders/${poId}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast('Purchase Order deleted.', 'success');
      await onRefresh();
    }
  };

  const savePurchaseBill = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const calc = calcRowsTotal(billForm.items, billForm.taxMode);
      const paidVal =
        billForm.paymentStatus === 'paid'
          ? calc.grandTotal
          : billForm.paymentStatus === 'partial'
            ? Number(billForm.paidAmount) || 0
            : 0;
      const res = await api('/api/admin/billing/purchases', {
        method: 'POST',
        body: JSON.stringify({
          supplierId: billForm.supplierId,
          supplierName: billForm.supplierName,
          billNumber: billForm.billNumber,
          purchaseDate: billForm.purchaseDate,
          taxMode: billForm.taxMode,
          paymentStatus: billForm.paymentStatus,
          paidAmount: paidVal,
          sourcePoId: billForm.sourcePoId,
          notes: billForm.notes,
          items: billForm.items.map((it) => ({
            productId: it.productId,
            productName: it.productName,
            quantity: Number(it.quantity) || 1,
            unitCost: Number(it.unitCost) || 0,
            taxRate: Number(it.taxRate) || 0,
            serialNumbers: splitSerials(it.serialsText),
          })),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(j.error || 'Failed to save purchase bill.', 'error');
        return;
      }
      const serialCount = billForm.items.reduce((acc, it) => acc + splitSerials(it.serialsText).length, 0);
      pushToast(
        `Saved ${j.purchaseNumber || 'Purchase Bill'}, updated stock${serialCount > 0 ? ` & saved ${serialCount} serial(s)` : ''}.`,
        'success'
      );
      setBillModal(false);
      await onRefresh();
      onSwitchSubTab('purchases');
    } finally {
      setSaving(false);
    }
  };

  const deletePurchaseBill = async (id: string) => {
    setConfirmDelete(null);
    const res = await api(`/api/admin/billing/purchases/${id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast('Purchase bill deleted and stock reversed.', 'success');
      await onRefresh();
    }
  };

  const saveDebitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api('/api/admin/billing/purchase-returns', {
        method: 'POST',
        body: JSON.stringify({
          supplierId: dnForm.supplierId,
          supplierName: dnForm.supplierName,
          purchaseId: dnForm.purchaseId,
          purchaseNumber: dnForm.purchaseNumber,
          returnDate: dnForm.returnDate,
          taxMode: dnForm.taxMode,
          reason: dnForm.reason,
          notes: dnForm.notes,
          items: dnForm.items.map((it) => ({
            productId: it.productId,
            productName: it.productName,
            quantity: Number(it.quantity) || 1,
            unitCost: Number(it.unitCost) || 0,
            taxRate: Number(it.taxRate) || 0,
            serialNumbers: splitSerials(it.serialsText),
          })),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(j.error || 'Could not create debit note.', 'error');
        return;
      }
      pushToast(`Created Debit Note ${j.debitNoteNumber || ''} & reduced stock.`, 'success');
      setDnModal(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const deleteDebitNote = async (id: string) => {
    setConfirmDelete(null);
    const res = await api(`/api/admin/billing/purchase-returns/${id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast('Debit Note deleted and stock restored.', 'success');
      await onRefresh();
    }
  };

  const saveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api(
        editSupId ? `/api/admin/billing/suppliers/${editSupId}` : '/api/admin/billing/suppliers',
        {
          method: editSupId ? 'PUT' : 'POST',
          body: JSON.stringify({
            ...supForm,
            openingBalance: Number(supForm.openingBalance) || 0,
          }),
        }
      );
      if (!res.ok) {
        pushToast('Could not save supplier.', 'error');
        return;
      }
      pushToast(editSupId ? 'Supplier updated.' : 'Supplier added.', 'success');
      setSupModal(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const deleteSupplier = async (s: BillingSupplier) => {
    setConfirmDelete(null);
    const res = await api(`/api/admin/billing/suppliers/${s.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast(`Deleted supplier "${s.name}".`, 'success');
      if (ledgerSupplierId === s.id) setLedgerSupplierId(null);
      await onRefresh();
    }
  };

  const saveSupplierPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLedgerSupplier) return;
    const amt = Number(payForm.amount) || 0;
    if (amt <= 0) {
      pushToast('Enter a valid payment amount.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/api/admin/billing/supplier-payments', {
        method: 'POST',
        body: JSON.stringify({
          supplierId: activeLedgerSupplier.id,
          supplierName: activeLedgerSupplier.name,
          purchaseId: payForm.purchaseId,
          amount: amt,
          method: payForm.method,
          referenceNo: payForm.referenceNo,
          paymentDate: payForm.paidAt,
          notes: payForm.notes,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(j.error || 'Could not record payment.', 'error');
        return;
      }
      pushToast(`Recorded supplier payment ${j.paymentNumber || ''}.`, 'success');
      setPayForm({
        amount: '',
        method: 'bank_transfer',
        referenceNo: '',
        paidAt: new Date().toISOString().slice(0, 10),
        purchaseId: '',
        notes: '',
      });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const deleteSupplierPayment = async (paymentId: string) => {
    const res = await api(`/api/admin/billing/supplier-payments/${paymentId}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast('Supplier payment deleted.', 'success');
      await onRefresh();
    }
  };

  // Helper to render multi-item rows inside PO / Bill / Debit Note modals
  const renderItemRowsEditor = (
    rows: PurchaseItemRow[],
    setRows: (next: PurchaseItemRow[]) => void,
    showSerials: boolean,
    serialsPlaceholder: string
  ) => (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-extrabold text-[#0B1F4D] dark:text-white">Items ({rows.length})</span>
        <Button
          type="button"
          variant="secondary"
          size="xs"
          className="min-h-[36px]"
          onClick={() => setRows([...rows, defaultRow()])}
        >
          + Add Row
        </Button>
      </div>
      {rows.map((row, idx) => (
        <div
          key={idx}
          className="p-3 rounded-xl border border-slate-200 dark:border-white/12 bg-[#F7F9FC] dark:bg-[#071124] space-y-2"
        >
          <div className="grid grid-cols-12 gap-2 items-center">
            <select
              value={row.productId}
              onChange={(e) => {
                const pid = e.target.value;
                const prod = billing.products.find((p) => p.id === pid);
                setRows(
                  rows.map((r, i) =>
                    i === idx
                      ? {
                          ...r,
                          productId: pid,
                          productName: prod?.name || r.productName,
                          unitCost: prod ? String(prod.purchasePrice || 0) : r.unitCost,
                          taxRate: prod ? String(prod.taxRate ?? 18) : r.taxRate,
                        }
                      : r
                  )
                );
              }}
              className="hk-input col-span-12 sm:col-span-5 px-2.5 py-2 text-xs min-h-[38px]"
            >
              <option value="">-- Select Product or Custom --</option>
              {billing.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) · Stock {p.stockQty}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              required
              value={row.quantity}
              onChange={(e) =>
                setRows(rows.map((r, i) => (i === idx ? { ...r, quantity: e.target.value } : r)))
              }
              placeholder="Qty"
              className="hk-input col-span-4 sm:col-span-2 px-2 py-2 text-xs text-right tabular-nums min-h-[38px]"
            />
            <input
              type="number"
              min="0"
              step="any"
              required
              value={row.unitCost}
              onChange={(e) =>
                setRows(rows.map((r, i) => (i === idx ? { ...r, unitCost: e.target.value } : r)))
              }
              placeholder="Rate ₹"
              className="hk-input col-span-4 sm:col-span-2 px-2 py-2 text-xs text-right tabular-nums min-h-[38px]"
            />
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={row.taxRate}
              onChange={(e) =>
                setRows(rows.map((r, i) => (i === idx ? { ...r, taxRate: e.target.value } : r)))
              }
              placeholder="GST%"
              className="hk-input col-span-3 sm:col-span-2 px-2 py-2 text-xs text-right tabular-nums min-h-[38px]"
            />
            <div className="col-span-1 text-right">
              <button
                type="button"
                disabled={rows.length <= 1}
                onClick={() => setRows(rows.filter((_, i) => i !== idx))}
                className="p-1.5 text-red-600 disabled:opacity-30 cursor-pointer"
                aria-label="Remove item row"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          {!row.productId ? (
            <input
              required
              placeholder="Custom Item Name *"
              value={row.productName}
              onChange={(e) =>
                setRows(rows.map((r, i) => (i === idx ? { ...r, productName: e.target.value } : r)))
              }
              className="hk-input px-2.5 py-1.5 text-xs"
            />
          ) : null}
          {showSerials ? (
            <div>
              <textarea
                rows={2}
                value={row.serialsText}
                onChange={(e) =>
                  setRows(rows.map((r, i) => (i === idx ? { ...r, serialsText: e.target.value } : r)))
                }
                placeholder={serialsPlaceholder}
                className="hk-input px-2.5 py-1.5 text-[11px] font-mono"
              />
              {splitSerials(row.serialsText).length > 0 ? (
                <p className="text-[10.5px] text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
                  {splitSerials(row.serialsText).length} serial number(s) detected
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );

  const filteredSerials = useMemo(() => {
    const q = serialSearch.trim().toLowerCase();
    return productSerials.filter((sn) => {
      if (serialStatusFilter !== 'all' && sn.status !== serialStatusFilter) return false;
      if (!q) return true;
      return (
        sn.serialNumber.toLowerCase().includes(q) ||
        sn.productName.toLowerCase().includes(q) ||
        sn.sku.toLowerCase().includes(q) ||
        (sn.supplierName || '').toLowerCase().includes(q) ||
        (sn.purchaseNumber || '').toLowerCase().includes(q) ||
        (sn.invoiceNumber || '').toLowerCase().includes(q)
      );
    });
  }, [productSerials, serialSearch, serialStatusFilter]);

  const filteredSuppliers = useMemo(() => {
    const q = supplierSearch.trim().toLowerCase();
    if (!q) return billing.suppliers;
    return billing.suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.gstin.toLowerCase().includes(q)
    );
  }, [billing.suppliers, supplierSearch]);

  const billCalc = useMemo(() => calcRowsTotal(billForm.items, billForm.taxMode), [billForm.items, billForm.taxMode]);
  const poCalc = useMemo(() => calcRowsTotal(poForm.items, poForm.taxMode), [poForm.items, poForm.taxMode]);
  const dnCalc = useMemo(() => calcRowsTotal(dnForm.items, dnForm.taxMode), [dnForm.items, dnForm.taxMode]);

  return (
    <>
      {/* ============================ PURCHASE ORDERS TAB ============================ */}
      {subTab === 'purchase_orders' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={openCreatePo} className="min-h-[44px]">
              <Plus className="w-4 h-4" />
              <span>{billingT(lang, 'createPurchaseOrder')}</span>
            </Button>
          </div>
          <Card variant="white" className="overflow-hidden">
            {purchaseOrders.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<ClipboardList className="w-6 h-6" />}
                  title="No purchase orders yet"
                  description="Create Purchase Orders for distributors and convert them to Purchase Bills in one click when stock arrives."
                  action={
                    <Button variant="primary" size="sm" onClick={openCreatePo} className="min-h-[44px]">
                      <Plus className="w-4 h-4" />
                      <span>{billingT(lang, 'createPurchaseOrder')}</span>
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
                  {purchaseOrders.map((po) => (
                    <div key={po.id} className="p-4 space-y-2.5 text-xs tabular-nums">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono font-extrabold text-[#0B1F4D] dark:text-white">{po.poNumber}</p>
                          <p className="font-bold text-slate-800 dark:text-slate-100 truncate">{po.supplierName}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {po.orderDate} {po.expectedDate ? `· Exp ${po.expectedDate}` : ''}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-extrabold text-[#0B1F4D] dark:text-white">{formatINR(po.grandTotal)}</p>
                          <span className="text-[10.5px] font-bold uppercase text-[#FF7A00]">{po.status}</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {po.items.map((it) => `${it.productName} ×${it.quantity}`).join(', ')}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {po.status !== 'received' && po.status !== 'cancelled' ? (
                          <button
                            type="button"
                            onClick={() => openCreateBill(po)}
                            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#0B1F4D] text-white font-bold cursor-pointer"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5 text-[#FF7A00]" />
                            <span>{billingT(lang, 'convertToBill')}</span>
                          </button>
                        ) : null}
                        <select
                          value={po.status}
                          onChange={(e) => updatePoStatus(po.id, e.target.value as PurchaseOrderStatus)}
                          className="hk-input w-auto px-2.5 py-1.5 text-xs font-bold min-h-[44px]"
                        >
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="received">Received</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            confirmDelete?.id === po.id
                              ? deletePurchaseOrder(po.id)
                              : setConfirmDelete({ kind: 'po', id: po.id })
                          }
                          className={`min-h-[44px] px-3 rounded-lg border font-bold cursor-pointer ${
                            confirmDelete?.id === po.id
                              ? 'bg-red-600 text-white border-red-600'
                              : 'border-slate-200 dark:border-white/15 text-red-600'
                          }`}
                        >
                          {confirmDelete?.id === po.id ? 'Confirm?' : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">PO #</th>
                        <th className="py-3 px-4">Supplier</th>
                        <th className="py-3 px-4">Date / Expected</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4 text-right">Total</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                      {purchaseOrders.map((po) => (
                        <tr key={po.id}>
                          <td className="py-3 px-4 font-mono font-bold text-[#0B1F4D] dark:text-white">{po.poNumber}</td>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{po.supplierName}</td>
                          <td className="py-3 px-4 font-mono text-slate-500">
                            {po.orderDate} {po.expectedDate ? `→ ${po.expectedDate}` : ''}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {po.items.map((it) => `${it.productName} ×${it.quantity}`).join(', ')}
                          </td>
                          <td className="py-3 px-4 text-right font-extrabold text-[#0B1F4D] dark:text-white">
                            {formatINR(po.grandTotal)}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={po.status}
                              onChange={(e) => updatePoStatus(po.id, e.target.value as PurchaseOrderStatus)}
                              className="hk-input w-auto px-2 py-1 text-[11px] font-bold uppercase"
                            >
                              <option value="draft">Draft</option>
                              <option value="sent">Sent</option>
                              <option value="received">Received</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              {po.status !== 'received' && po.status !== 'cancelled' ? (
                                <button
                                  type="button"
                                  onClick={() => openCreateBill(po)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1F4D] text-white text-[11px] font-bold hover:bg-[#14337a] cursor-pointer whitespace-nowrap"
                                >
                                  <ArrowRightLeft className="w-3 h-3 text-[#FF7A00]" />
                                  <span>{billingT(lang, 'convertToBill')}</span>
                                </button>
                              ) : null}
                              <button
                                type="button"
                                onClick={() =>
                                  confirmDelete?.id === po.id
                                    ? deletePurchaseOrder(po.id)
                                    : setConfirmDelete({ kind: 'po', id: po.id })
                                }
                                className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                  confirmDelete?.id === po.id
                                    ? 'bg-red-600 text-white border-red-600'
                                    : 'border-slate-200 dark:border-white/15 text-red-600'
                                }`}
                              >
                                {confirmDelete?.id === po.id ? 'Confirm?' : <Trash2 className="w-3.5 h-3.5" />}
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
          </Card>
        </div>
      ) : null}

      {/* ============================ PURCHASE BILLS TAB ============================ */}
      {subTab === 'purchases' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={() => openCreateBill()} className="min-h-[44px]">
              <Plus className="w-4 h-4" />
              <span>{billingT(lang, 'createPurchaseBill')}</span>
            </Button>
          </div>
          <Card variant="white" className="overflow-hidden">
            {billing.purchases.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<Truck className="w-6 h-6" />}
                  title="No purchase bills logged yet"
                  description="Record supplier purchase bills to automatically increment stock and save laptop/computer serial numbers."
                  action={
                    <Button variant="primary" size="sm" onClick={() => openCreateBill()} className="min-h-[44px]">
                      <Plus className="w-4 h-4" />
                      <span>{billingT(lang, 'createPurchaseBill')}</span>
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
                  {billing.purchases.map((po) => {
                    const serialCnt = po.items.reduce((acc, it) => acc + (it.serialNumbers?.length || 0), 0);
                    return (
                      <div key={po.id} className="p-4 space-y-2 text-xs tabular-nums">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono font-bold text-[#0B1F4D] dark:text-white">{po.purchaseNumber}</p>
                            <p className="font-bold text-slate-800 dark:text-slate-100 truncate">{po.supplierName}</p>
                            <p className="text-[11px] text-slate-500 font-mono">
                              {po.purchaseDate} {po.billNumber ? `· Bill #${po.billNumber}` : ''}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-extrabold text-[#0B1F4D] dark:text-white">{formatINR(po.grandTotal)}</p>
                            <p className="text-[10.5px] uppercase font-bold text-emerald-600">{po.paymentStatus}</p>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          {po.items.map((it) => `${it.productName} ×${it.quantity}`).join(', ')}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                          {serialCnt > 0 ? (
                            <span className="text-[11px] font-mono font-bold text-[#FF7A00]">
                              {serialCnt} Serial(s) Logged
                            </span>
                          ) : (
                            <span />
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              confirmDelete?.id === po.id
                                ? deletePurchaseBill(po.id)
                                : setConfirmDelete({ kind: 'purchase', id: po.id })
                            }
                            className={`min-h-[40px] px-3 rounded-lg border font-bold cursor-pointer ${
                              confirmDelete?.id === po.id
                                ? 'bg-red-600 text-white border-red-600'
                                : 'border-slate-200 dark:border-white/15 text-red-600'
                            }`}
                          >
                            {confirmDelete?.id === po.id ? 'Confirm Delete?' : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Bill Ref</th>
                        <th className="py-3 px-4">Supplier</th>
                        <th className="py-3 px-4">Date / Supplier Bill #</th>
                        <th className="py-3 px-4">Items &amp; Serials</th>
                        <th className="py-3 px-4 text-right">Total</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                      {billing.purchases.map((po) => {
                        const serialCnt = po.items.reduce((acc, it) => acc + (it.serialNumbers?.length || 0), 0);
                        return (
                          <tr key={po.id}>
                            <td className="py-3 px-4 font-mono font-bold text-[#0B1F4D] dark:text-white">
                              {po.purchaseNumber}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{po.supplierName}</td>
                            <td className="py-3 px-4 font-mono text-slate-500">
                              {po.purchaseDate} {po.billNumber ? `· #${po.billNumber}` : ''}
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                              <p>{po.items.map((it) => `${it.productName} ×${it.quantity}`).join(', ')}</p>
                              {serialCnt > 0 ? (
                                <p className="text-[10.5px] font-mono font-bold text-[#FF7A00]">
                                  {serialCnt} Serial(s) Saved
                                </p>
                              ) : null}
                            </td>
                            <td className="py-3 px-4 text-right font-extrabold text-[#0B1F4D] dark:text-white">
                              {formatINR(po.grandTotal)}
                            </td>
                            <td className="py-3 px-4 uppercase text-[11px] font-bold text-emerald-600">
                              {po.paymentStatus}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  confirmDelete?.id === po.id
                                    ? deletePurchaseBill(po.id)
                                    : setConfirmDelete({ kind: 'purchase', id: po.id })
                                }
                                className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                  confirmDelete?.id === po.id
                                    ? 'bg-red-600 text-white border-red-600'
                                    : 'border-slate-200 dark:border-white/15 text-red-600'
                                }`}
                              >
                                {confirmDelete?.id === po.id ? 'Confirm?' : <Trash2 className="w-3.5 h-3.5" />}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Card>
        </div>
      ) : null}

      {/* ============================ PURCHASE RETURNS / DEBIT NOTES TAB ============================ */}
      {subTab === 'debit_notes' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={openCreateDebitNote} className="min-h-[44px]">
              <Plus className="w-4 h-4" />
              <span>{billingT(lang, 'createDebitNote')}</span>
            </Button>
          </div>
          <Card variant="white" className="overflow-hidden">
            {purchaseReturns.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<RotateCcw className="w-6 h-6" />}
                  title="No purchase returns / debit notes yet"
                  description="Record defective or returned supplier stock via Debit Notes to automatically deduct inventory and reduce supplier payable."
                  action={
                    <Button variant="primary" size="sm" onClick={openCreateDebitNote} className="min-h-[44px]">
                      <Plus className="w-4 h-4" />
                      <span>{billingT(lang, 'createDebitNote')}</span>
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
                  {purchaseReturns.map((dn) => (
                    <div key={dn.id} className="p-4 space-y-2 text-xs tabular-nums">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono font-bold text-[#0B1F4D] dark:text-white">{dn.debitNoteNumber}</p>
                          <p className="font-bold text-slate-900 dark:text-white">{dn.supplierName}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {dn.returnDate} {dn.purchaseNumber ? `· Ref ${dn.purchaseNumber}` : ''}
                          </p>
                        </div>
                        <span className="font-extrabold text-amber-600">{formatINR(dn.grandTotal)}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {dn.items.map((it) => `${it.productName} ×${it.quantity}`).join(', ')}
                      </p>
                      {dn.reason ? <p className="text-[11px] text-slate-500">Reason: {dn.reason}</p> : null}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            confirmDelete?.id === dn.id
                              ? deleteDebitNote(dn.id)
                              : setConfirmDelete({ kind: 'dn', id: dn.id })
                          }
                          className={`min-h-[40px] px-3 rounded-lg border font-bold cursor-pointer ${
                            confirmDelete?.id === dn.id
                              ? 'bg-red-600 text-white border-red-600'
                              : 'border-slate-200 dark:border-white/15 text-red-600'
                          }`}
                        >
                          {confirmDelete?.id === dn.id ? 'Confirm Delete?' : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Debit Note #</th>
                        <th className="py-3 px-4">Supplier</th>
                        <th className="py-3 px-4">Date / Ref Bill</th>
                        <th className="py-3 px-4">Returned Items &amp; Reason</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                      {purchaseReturns.map((dn) => (
                        <tr key={dn.id}>
                          <td className="py-3 px-4 font-mono font-bold text-[#0B1F4D] dark:text-white">
                            {dn.debitNoteNumber}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{dn.supplierName}</td>
                          <td className="py-3 px-4 font-mono text-slate-500">
                            {dn.returnDate} {dn.purchaseNumber ? `· ${dn.purchaseNumber}` : ''}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            <p>{dn.items.map((it) => `${it.productName} ×${it.quantity}`).join(', ')}</p>
                            {dn.reason ? <p className="text-[11px] text-slate-500">{dn.reason}</p> : null}
                          </td>
                          <td className="py-3 px-4 text-right font-extrabold text-amber-600">
                            {formatINR(dn.grandTotal)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                confirmDelete?.id === dn.id
                                  ? deleteDebitNote(dn.id)
                                  : setConfirmDelete({ kind: 'dn', id: dn.id })
                              }
                              className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                confirmDelete?.id === dn.id
                                  ? 'bg-red-600 text-white border-red-600'
                                  : 'border-slate-200 dark:border-white/15 text-red-600'
                              }`}
                            >
                              {confirmDelete?.id === dn.id ? 'Confirm?' : <Trash2 className="w-3.5 h-3.5" />}
                            </button>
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

      {/* ============================ SERIAL NUMBERS REGISTRY TAB ============================ */}
      {subTab === 'serials' ? (
        <div className="space-y-4">
          <Card variant="white" className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={serialSearch}
                onChange={(e) => setSerialSearch(e.target.value)}
                placeholder="Search serial / IMEI, laptop model, purchase bill, supplier..."
                className="hk-input pl-9 pr-3 py-2 text-xs min-h-[42px]"
              />
            </div>
            <select
              value={serialStatusFilter}
              onChange={(e) => setSerialStatusFilter(e.target.value as 'all' | ProductSerialStatus)}
              className="hk-input w-full sm:w-auto px-3 py-2 text-xs font-semibold min-h-[42px]"
            >
              <option value="all">All Serial Statuses ({productSerials.length})</option>
              <option value="in_stock">In Stock</option>
              <option value="sold">Sold</option>
              <option value="returned">Returned to Supplier</option>
            </select>
          </Card>

          <Card variant="white" className="overflow-hidden">
            {filteredSerials.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<Barcode className="w-6 h-6" />}
                  title="No device serial numbers captured yet"
                  description="Enter laptop or desktop serial numbers when saving a Purchase Bill and they will be tracked automatically here."
                  action={
                    <Button variant="primary" size="sm" onClick={() => openCreateBill()} className="min-h-[44px]">
                      <Plus className="w-4 h-4" />
                      <span>{billingT(lang, 'createPurchaseBill')}</span>
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
                  {filteredSerials.map((sn) => (
                    <div key={sn.id} className="p-4 space-y-1.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-mono font-extrabold text-[#0B1F4D] dark:text-white break-all">
                          {sn.serialNumber}
                        </p>
                        <span
                          className={`text-[10.5px] font-extrabold uppercase shrink-0 ${
                            sn.status === 'in_stock'
                              ? 'text-emerald-600'
                              : sn.status === 'sold'
                                ? 'text-blue-600'
                                : 'text-amber-600'
                          }`}
                        >
                          {sn.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="font-bold text-slate-800 dark:text-slate-100">{sn.productName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {sn.purchaseNumber || '—'} · {sn.supplierName || '—'} · {(sn.createdAt || '').slice(0, 10)}
                      </p>
                      {sn.invoiceNumber ? (
                        <p className="text-[11px] font-mono text-blue-600">Sold on: {sn.invoiceNumber}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Serial / IMEI</th>
                        <th className="py-3 px-4">Product / SKU</th>
                        <th className="py-3 px-4">Purchase Bill</th>
                        <th className="py-3 px-4">Supplier</th>
                        <th className="py-3 px-4">Status / Sale Ref</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8">
                      {filteredSerials.map((sn) => (
                        <tr key={sn.id}>
                          <td className="py-3 px-4 font-mono font-extrabold text-[#0B1F4D] dark:text-white">
                            {sn.serialNumber}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-900 dark:text-white">{sn.productName}</p>
                            <p className="text-[10.5px] font-mono text-slate-400">{sn.sku}</p>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                            {sn.purchaseNumber || '—'}
                            <span className="block text-[10.5px] text-slate-400">{(sn.createdAt || '').slice(0, 10)}</span>
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{sn.supplierName || '—'}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-[11px] font-extrabold uppercase ${
                                sn.status === 'in_stock'
                                  ? 'text-emerald-600'
                                  : sn.status === 'sold'
                                    ? 'text-blue-600'
                                    : 'text-amber-600'
                              }`}
                            >
                              {sn.status.replace('_', ' ')}
                            </span>
                            {sn.invoiceNumber ? (
                              <span className="block text-[10.5px] font-mono text-slate-500">
                                {sn.invoiceNumber}
                              </span>
                            ) : null}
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

      {/* ============================ SUPPLIERS (PARTIES) WITH LEDGER TAB ============================ */}
      {subTab === 'suppliers' ? (
        <div className="space-y-4">
          <Card variant="white" className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[180px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={supplierSearch}
                onChange={(e) => setSupplierSearch(e.target.value)}
                placeholder="Search supplier name, phone, GSTIN..."
                className="hk-input pl-9 pr-3 py-2 text-xs min-h-[42px]"
              />
            </div>
            <Button variant="primary" size="sm" onClick={openCreateSupplier} className="min-h-[44px]">
              <Plus className="w-4 h-4" />
              <span>{billingT(lang, 'addSupplier')}</span>
            </Button>
          </Card>

          <Card variant="white" className="overflow-hidden">
            {filteredSuppliers.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<Truck className="w-6 h-6" />}
                  title="No suppliers added yet"
                  description="Save your hardware distributors, spare-parts suppliers, and wholesale partners to track bills, debit notes, and party ledger."
                  action={
                    <Button variant="primary" size="sm" onClick={openCreateSupplier} className="min-h-[44px]">
                      <Plus className="w-4 h-4" />
                      <span>{billingT(lang, 'addSupplier')}</span>
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
                  {filteredSuppliers.map((s) => {
                    const st = supplierStats.get(s.id);
                    return (
                      <div key={s.id} className="p-4 space-y-2.5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-[#0B1F4D] dark:text-white truncate">{s.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {s.contactPerson || '—'} · {s.phone || '—'}
                            </p>
                            {s.gstin ? <p className="text-[11px] font-mono text-slate-500">GSTIN: {s.gstin}</p> : null}
                          </div>
                          <div className="text-right tabular-nums shrink-0">
                            <p className="text-[10px] uppercase text-slate-400 font-bold">
                              {billingT(lang, 'netPayable')}
                            </p>
                            <p
                              className={`font-extrabold ${
                                (st?.netPayable || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'
                              }`}
                            >
                              {formatINR(st?.netPayable || 0)}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setLedgerSupplierId(s.id)}
                            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-[#0B1F4D] text-white font-bold cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#FF7A00]" />
                            <span>{billingT(lang, 'supplierLedger')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditSupplier(s)}
                            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 cursor-pointer"
                            aria-label="Edit supplier"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              confirmDelete?.id === s.id
                                ? deleteSupplier(s)
                                : setConfirmDelete({ kind: 'supplier', id: s.id })
                            }
                            className={`min-h-[44px] px-3 rounded-lg border font-bold cursor-pointer ${
                              confirmDelete?.id === s.id
                                ? 'bg-red-600 text-white border-red-600'
                                : 'border-slate-200 dark:border-white/15 text-red-600'
                            }`}
                          >
                            {confirmDelete?.id === s.id ? 'Confirm?' : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Supplier Name</th>
                        <th className="py-3 px-4">Contact &amp; GSTIN</th>
                        <th className="py-3 px-4 text-right">{billingT(lang, 'totalPurchased')}</th>
                        <th className="py-3 px-4 text-right">{billingT(lang, 'totalSupplierPaid')}</th>
                        <th className="py-3 px-4 text-right">{billingT(lang, 'netPayable')}</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                      {filteredSuppliers.map((s) => {
                        const st = supplierStats.get(s.id);
                        return (
                          <tr key={s.id}>
                            <td className="py-3 px-4">
                              <p className="font-bold text-[#0B1F4D] dark:text-white">{s.name}</p>
                              <p className="text-[11px] text-slate-500">{s.paymentTerms || '—'}</p>
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                              <p>
                                {s.contactPerson || '—'} {s.phone ? `· ${s.phone}` : ''}
                              </p>
                              <p className="text-[11px] font-mono text-slate-400">{s.gstin || '—'}</p>
                            </td>
                            <td className="py-3 px-4 text-right font-semibold text-[#0B1F4D] dark:text-white">
                              {formatINR(st?.purchased || 0)}
                            </td>
                            <td className="py-3 px-4 text-right font-semibold text-emerald-600">
                              {formatINR(st?.paid || 0)}
                            </td>
                            <td
                              className={`py-3 px-4 text-right font-extrabold ${
                                (st?.netPayable || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'
                              }`}
                            >
                              {formatINR(st?.netPayable || 0)}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setLedgerSupplierId(s.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1F4D] text-white text-[11px] font-bold hover:bg-[#14337a] cursor-pointer whitespace-nowrap"
                                >
                                  <BookOpen className="w-3 h-3 text-[#FF7A00]" />
                                  <span>{billingT(lang, 'supplierLedger')}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditSupplier(s)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    confirmDelete?.id === s.id
                                      ? deleteSupplier(s)
                                      : setConfirmDelete({ kind: 'supplier', id: s.id })
                                  }
                                  className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                    confirmDelete?.id === s.id
                                      ? 'bg-red-600 text-white border-red-600'
                                      : 'border-slate-200 dark:border-white/15 text-red-600'
                                  }`}
                                >
                                  {confirmDelete?.id === s.id ? 'Confirm?' : <Trash2 className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Card>
        </div>
      ) : null}

      {/* ============================ MODAL: CREATE PURCHASE ORDER ============================ */}
      {poModal ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={savePurchaseOrder}
            className="max-w-3xl w-full max-h-[96dvh] flex flex-col bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between shrink-0">
              <h3 className="text-sm font-extrabold">{billingT(lang, 'createPurchaseOrder')}</h3>
              <button type="button" onClick={() => setPoModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={poForm.supplierId}
                  onChange={(e) => {
                    const sup = billing.suppliers.find((s) => s.id === e.target.value);
                    setPoForm({ ...poForm, supplierId: e.target.value, supplierName: sup?.name || poForm.supplierName });
                  }}
                  className="hk-input px-3 py-2 min-h-[40px]"
                >
                  <option value="">-- Select Supplier --</option>
                  {billing.suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Or Supplier Name"
                  value={poForm.supplierName}
                  onChange={(e) => setPoForm({ ...poForm, supplierName: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <input
                  type="date"
                  value={poForm.orderDate}
                  onChange={(e) => setPoForm({ ...poForm, orderDate: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <input
                  type="date"
                  value={poForm.expectedDate}
                  onChange={(e) => setPoForm({ ...poForm, expectedDate: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <select
                  value={poForm.taxMode}
                  onChange={(e) => setPoForm({ ...poForm, taxMode: e.target.value as BillingTaxMode })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                >
                  <option value="intra_state">GST (CGST + SGST)</option>
                  <option value="inter_state">GST (IGST)</option>
                  <option value="non_gst">Non-GST</option>
                </select>
                <select
                  value={poForm.status}
                  onChange={(e) => setPoForm({ ...poForm, status: e.target.value as PurchaseOrderStatus })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent to Supplier</option>
                </select>
              </div>

              {renderItemRowsEditor(
                poForm.items,
                (items) => setPoForm({ ...poForm, items }),
                false,
                ''
              )}

              <input
                placeholder="Notes / Delivery Instructions"
                value={poForm.notes}
                onChange={(e) => setPoForm({ ...poForm, notes: e.target.value })}
                className="hk-input px-3 py-2 min-h-[40px]"
              />
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="text-xs font-extrabold text-[#0B1F4D] dark:text-white tabular-nums">
                Est. Total: {formatINR(poCalc.grandTotal)} (Tax {formatINR(poCalc.taxTotal)})
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" size="xs" onClick={() => setPoModal(false)} className="min-h-[40px]">
                  {billingT(lang, 'cancel')}
                </Button>
                <Button type="submit" variant="primary" size="xs" disabled={saving} className="min-h-[40px]">
                  {saving ? billingT(lang, 'saving') : billingT(lang, 'createPurchaseOrder')}
                </Button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {/* ============================ MODAL: CREATE PURCHASE BILL (WITH SERIAL NUMBERS) ============================ */}
      {billModal ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={savePurchaseBill}
            className="max-w-3xl w-full max-h-[96dvh] flex flex-col bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-extrabold">{billingT(lang, 'createPurchaseBill')}</h3>
                <p className="text-[11px] text-white/75">
                  Auto-updates product stock &amp; saves laptop/computer serial numbers
                </p>
              </div>
              <button type="button" onClick={() => setBillModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={billForm.supplierId}
                  onChange={(e) => {
                    const sup = billing.suppliers.find((s) => s.id === e.target.value);
                    setBillForm({
                      ...billForm,
                      supplierId: e.target.value,
                      supplierName: sup?.name || billForm.supplierName,
                    });
                  }}
                  className="hk-input px-3 py-2 min-h-[40px]"
                >
                  <option value="">-- Select Supplier --</option>
                  {billing.suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Or Supplier Name"
                  value={billForm.supplierName}
                  onChange={(e) => setBillForm({ ...billForm, supplierName: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <input
                  placeholder="Supplier Bill / Invoice #"
                  value={billForm.billNumber}
                  onChange={(e) => setBillForm({ ...billForm, billNumber: e.target.value })}
                  className="hk-input px-3 py-2 font-mono min-h-[40px]"
                />
                <input
                  type="date"
                  value={billForm.purchaseDate}
                  onChange={(e) => setBillForm({ ...billForm, purchaseDate: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <select
                  value={billForm.taxMode}
                  onChange={(e) => setBillForm({ ...billForm, taxMode: e.target.value as BillingTaxMode })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                >
                  <option value="intra_state">GST (CGST + SGST)</option>
                  <option value="inter_state">GST (IGST)</option>
                  <option value="non_gst">Non-GST</option>
                </select>
                <select
                  value={billForm.paymentStatus}
                  onChange={(e) =>
                    setBillForm({
                      ...billForm,
                      paymentStatus: e.target.value as 'paid' | 'partial' | 'unpaid',
                    })
                  }
                  className="hk-input px-3 py-2 min-h-[40px] font-semibold"
                >
                  <option value="paid">Paid in Full</option>
                  <option value="partial">Partial Paid</option>
                  <option value="unpaid">Unpaid (Credit)</option>
                </select>
              </div>

              {billForm.paymentStatus === 'partial' ? (
                <div className="max-w-xs">
                  <label className="block font-bold mb-1">Amount Paid Now ₹</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={billForm.paidAmount}
                    onChange={(e) => setBillForm({ ...billForm, paidAmount: e.target.value })}
                    placeholder="0"
                    className="hk-input px-3 py-2 tabular-nums min-h-[40px]"
                  />
                </div>
              ) : null}

              {renderItemRowsEditor(
                billForm.items,
                (items) => setBillForm({ ...billForm, items }),
                true,
                billingT(lang, 'serialNumbersHint')
              )}

              <input
                placeholder="Notes"
                value={billForm.notes}
                onChange={(e) => setBillForm({ ...billForm, notes: e.target.value })}
                className="hk-input px-3 py-2 min-h-[40px]"
              />
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="text-xs font-extrabold text-[#0B1F4D] dark:text-white tabular-nums">
                Bill Total: {formatINR(billCalc.grandTotal)} (GST {formatINR(billCalc.taxTotal)})
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" size="xs" onClick={() => setBillModal(false)} className="min-h-[40px]">
                  {billingT(lang, 'cancel')}
                </Button>
                <Button type="submit" variant="primary" size="xs" disabled={saving} className="min-h-[40px]">
                  {saving ? billingT(lang, 'saving') : 'Save Bill, Stock & Serials'}
                </Button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {/* ============================ MODAL: CREATE DEBIT NOTE / PURCHASE RETURN ============================ */}
      {dnModal ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={saveDebitNote}
            className="max-w-3xl w-full max-h-[96dvh] flex flex-col bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-extrabold">{billingT(lang, 'createDebitNote')}</h3>
                <p className="text-[11px] text-white/75">
                  Deducts returned stock &amp; reduces supplier balance automatically
                </p>
              </div>
              <button type="button" onClick={() => setDnModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={dnForm.supplierId}
                  onChange={(e) => {
                    const sup = billing.suppliers.find((s) => s.id === e.target.value);
                    setDnForm({ ...dnForm, supplierId: e.target.value, supplierName: sup?.name || dnForm.supplierName });
                  }}
                  className="hk-input px-3 py-2 min-h-[40px]"
                >
                  <option value="">-- Select Supplier --</option>
                  {billing.suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={dnForm.purchaseId}
                  onChange={(e) => {
                    const pur = billing.purchases.find((p) => p.id === e.target.value);
                    setDnForm({
                      ...dnForm,
                      purchaseId: e.target.value,
                      purchaseNumber: pur?.purchaseNumber || '',
                      supplierId: pur?.supplierId || dnForm.supplierId,
                      supplierName: pur?.supplierName || dnForm.supplierName,
                      taxMode: pur?.taxMode || dnForm.taxMode,
                      items:
                        pur && pur.items.length > 0
                          ? pur.items.map((it) => ({
                              productId: it.productId,
                              productName: it.productName,
                              quantity: String(it.quantity),
                              unitCost: String(it.unitCost),
                              taxRate: String(it.taxRate),
                              serialsText: (it.serialNumbers || []).join(', '),
                            }))
                          : dnForm.items,
                    });
                  }}
                  className="hk-input px-3 py-2 min-h-[40px]"
                >
                  <option value="">-- Link Purchase Bill (optional) --</option>
                  {billing.purchases.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.purchaseNumber} · {p.supplierName} ({formatINR(p.grandTotal, false)})
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={dnForm.returnDate}
                  onChange={(e) => setDnForm({ ...dnForm, returnDate: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <input
                  placeholder="Return Reason (e.g. DOA / Damaged Screen)"
                  value={dnForm.reason}
                  onChange={(e) => setDnForm({ ...dnForm, reason: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
              </div>

              {renderItemRowsEditor(
                dnForm.items,
                (items) => setDnForm({ ...dnForm, items }),
                true,
                'Returned Serial / IMEI numbers (comma or newline separated, optional)'
              )}

              <input
                placeholder="Notes"
                value={dnForm.notes}
                onChange={(e) => setDnForm({ ...dnForm, notes: e.target.value })}
                className="hk-input px-3 py-2 min-h-[40px]"
              />
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="text-xs font-extrabold text-amber-600 tabular-nums">
                Debit Note Value: {formatINR(dnCalc.grandTotal)}
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" size="xs" onClick={() => setDnModal(false)} className="min-h-[40px]">
                  {billingT(lang, 'cancel')}
                </Button>
                <Button type="submit" variant="primary" size="xs" disabled={saving} className="min-h-[40px]">
                  {saving ? billingT(lang, 'saving') : 'Save Debit Note'}
                </Button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {/* ============================ MODAL: SUPPLIER CREATE / EDIT ============================ */}
      {supModal ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={saveSupplier}
            className="max-w-lg w-full max-h-[95dvh] flex flex-col bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between shrink-0">
              <h3 className="text-sm font-extrabold">{editSupId ? 'Edit Supplier' : billingT(lang, 'addSupplier')}</h3>
              <button type="button" onClick={() => setSupModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs flex-1 overflow-y-auto">
              <input
                required
                placeholder="Supplier / Distributor Name *"
                value={supForm.name}
                onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
                className="hk-input px-3 py-2 min-h-[40px]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="Contact Person"
                  value={supForm.contactPerson}
                  onChange={(e) => setSupForm({ ...supForm, contactPerson: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <input
                  placeholder="Phone"
                  value={supForm.phone}
                  onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <input
                  placeholder="Email"
                  value={supForm.email}
                  onChange={(e) => setSupForm({ ...supForm, email: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <input
                  placeholder="GSTIN"
                  value={supForm.gstin}
                  onChange={(e) => setSupForm({ ...supForm, gstin: e.target.value.toUpperCase() })}
                  className="hk-input px-3 py-2 font-mono min-h-[40px]"
                />
              </div>
              <input
                placeholder="Address"
                value={supForm.address}
                onChange={(e) => setSupForm({ ...supForm, address: e.target.value })}
                className="hk-input px-3 py-2 min-h-[40px]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="Payment Terms (e.g. Net 15 Days)"
                  value={supForm.paymentTerms}
                  onChange={(e) => setSupForm({ ...supForm, paymentTerms: e.target.value })}
                  className="hk-input px-3 py-2 min-h-[40px]"
                />
                <div>
                  <label className="block font-bold mb-1">{billingT(lang, 'openingBalance')} ₹</label>
                  <input
                    type="number"
                    step="any"
                    value={supForm.openingBalance}
                    onChange={(e) => setSupForm({ ...supForm, openingBalance: e.target.value })}
                    className="hk-input px-3 py-2 tabular-nums min-h-[40px]"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Notes"
                value={supForm.notes}
                onChange={(e) => setSupForm({ ...supForm, notes: e.target.value })}
                className="hk-input px-3 py-2"
              />
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex justify-end gap-2 shrink-0">
              <Button type="button" variant="secondary" size="xs" onClick={() => setSupModal(false)} className="min-h-[40px]">
                {billingT(lang, 'cancel')}
              </Button>
              <Button type="submit" variant="primary" size="xs" disabled={saving} className="min-h-[40px]">
                {saving ? billingT(lang, 'saving') : 'Save Supplier'}
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      {/* ============================ MODAL: SUPPLIER PARTY LEDGER ============================ */}
      {activeLedgerSupplier ? (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="max-w-4xl w-full max-h-[96dvh] flex flex-col bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A00]">
                  {billingT(lang, 'supplierLedger')}
                </p>
                <h3 className="text-base font-extrabold truncate">{activeLedgerSupplier.name}</h3>
                <p className="text-[11px] text-white/75 truncate">
                  {activeLedgerSupplier.phone || '—'} {activeLedgerSupplier.gstin ? `· GSTIN: ${activeLedgerSupplier.gstin}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLedgerSupplierId(null)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 flex-1 overflow-y-auto text-xs">
              {/* Summary KPIs */}
              {(() => {
                const st = supplierStats.get(activeLedgerSupplier.id);
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 tabular-nums">
                    <div className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                      <p className="text-[10.5px] text-slate-500">{billingT(lang, 'openingBalance')}</p>
                      <p className="font-extrabold text-[#0B1F4D] dark:text-white mt-0.5">
                        {formatINR(st?.opening || 0)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                      <p className="text-[10.5px] text-slate-500">{billingT(lang, 'totalPurchased')}</p>
                      <p className="font-extrabold text-[#0B1F4D] dark:text-white mt-0.5">
                        {formatINR(st?.purchased || 0)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                      <p className="text-[10.5px] text-slate-500">{billingT(lang, 'totalReturned')}</p>
                      <p className="font-extrabold text-amber-600 mt-0.5">{formatINR(st?.returned || 0)}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                      <p className="text-[10.5px] text-slate-500">{billingT(lang, 'totalSupplierPaid')}</p>
                      <p className="font-extrabold text-emerald-600 mt-0.5">{formatINR(st?.paid || 0)}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0B1F4D] text-white col-span-2 sm:col-span-1">
                      <p className="text-[10.5px] text-white/75">{billingT(lang, 'netPayable')}</p>
                      <p className="font-extrabold text-[#FF7A00] mt-0.5">{formatINR(st?.netPayable || 0)}</p>
                    </div>
                  </div>
                );
              })()}

              {/* Inline Pay Supplier Form */}
              <form
                onSubmit={saveSupplierPayment}
                className="p-4 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10 space-y-3"
              >
                <div className="flex items-center gap-2 font-extrabold text-[#0B1F4D] dark:text-white">
                  <Wallet className="w-4 h-4 text-[#FF7A00]" />
                  <span>{billingT(lang, 'recordSupplierPayment')}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="any"
                    placeholder="Amount ₹ *"
                    value={payForm.amount}
                    onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                    className="hk-input px-2.5 py-2 tabular-nums min-h-[40px]"
                  />
                  <select
                    value={payForm.method}
                    onChange={(e) => setPayForm({ ...payForm, method: e.target.value as BillingPaymentMethod })}
                    className="hk-input px-2.5 py-2 min-h-[40px]"
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                  </select>
                  <input
                    type="date"
                    value={payForm.paidAt}
                    onChange={(e) => setPayForm({ ...payForm, paidAt: e.target.value })}
                    className="hk-input px-2.5 py-2 min-h-[40px]"
                  />
                  <input
                    placeholder="UTR / Cheque Ref"
                    value={payForm.referenceNo}
                    onChange={(e) => setPayForm({ ...payForm, referenceNo: e.target.value })}
                    className="hk-input px-2.5 py-2 min-h-[40px]"
                  />
                  <Button type="submit" variant="primary" size="xs" disabled={saving} className="min-h-[40px]">
                    {saving ? billingT(lang, 'saving') : 'Record Payment'}
                  </Button>
                </div>
              </form>

              {/* Chronological Running-Balance Ledger */}
              <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
                {ledgerEntries.length === 0 ? (
                  <p className="p-6 text-center text-slate-500">No ledger transactions for this supplier yet.</p>
                ) : (
                  <>
                    <div className="md:hidden divide-y divide-slate-100 dark:divide-white/8">
                      {ledgerEntries.map((row) => (
                        <div key={row.id} className="p-3.5 space-y-1 tabular-nums">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono font-bold text-[#0B1F4D] dark:text-white">
                                {row.ref} · {row.date}
                              </p>
                              <p className="text-[11px] text-slate-600 dark:text-slate-300">{row.desc}</p>
                            </div>
                            <span className="font-extrabold text-[#0B1F4D] dark:text-white">
                              Bal {formatINR(row.balance)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span>
                              {row.credit > 0 ? (
                                <span className="text-amber-600 font-bold">Bill +{formatINR(row.credit)}</span>
                              ) : (
                                <span className="text-emerald-600 font-bold">Paid/Ret -{formatINR(row.debit)}</span>
                              )}
                            </span>
                            {row.deletablePaymentId ? (
                              <button
                                type="button"
                                onClick={() => deleteSupplierPayment(row.deletablePaymentId!)}
                                className="text-red-600 font-bold cursor-pointer"
                              >
                                Delete
                              </button>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                            <th className="py-2.5 px-3">Date</th>
                            <th className="py-2.5 px-3">Ref #</th>
                            <th className="py-2.5 px-3">Particulars</th>
                            <th className="py-2.5 px-3 text-right">Bill (+)</th>
                            <th className="py-2.5 px-3 text-right">Paid / Return (-)</th>
                            <th className="py-2.5 px-3 text-right">Balance</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                          {ledgerEntries.map((row) => (
                            <tr key={row.id}>
                              <td className="py-2.5 px-3 font-mono text-slate-500">{row.date}</td>
                              <td className="py-2.5 px-3 font-mono font-bold text-[#0B1F4D] dark:text-white">
                                {row.ref}
                              </td>
                              <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.desc}</td>
                              <td className="py-2.5 px-3 text-right font-semibold text-amber-600">
                                {row.credit > 0 ? formatINR(row.credit) : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-right font-semibold text-emerald-600">
                                {row.debit > 0 ? formatINR(row.debit) : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-right font-extrabold text-[#0B1F4D] dark:text-white">
                                {formatINR(row.balance)}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                {row.deletablePaymentId ? (
                                  <button
                                    type="button"
                                    onClick={() => deleteSupplierPayment(row.deletablePaymentId!)}
                                    className="p-1 text-red-600 cursor-pointer"
                                    title="Delete Payment"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

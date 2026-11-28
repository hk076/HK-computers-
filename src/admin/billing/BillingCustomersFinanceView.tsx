import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Users,
  MessageCircle,
  Eye,
  CreditCard,
  Receipt,
  Laptop,
  X,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import type {
  BillingCustomer,
  BillingDatabase,
  BillingExpense,
  BillingPaymentMethod,
  CustomerDeviceRecord,
} from '../../types/billing.ts';
import { INVOICE_TYPE_LABELS, formatINR } from '../../utils/billingCalc.ts';
import { billingT } from '../../utils/billingI18n.ts';
import { sanitizeHref } from '../../utils/safeUrl.ts';
import { useSite } from '../../context/SiteContext.tsx';
import { Button, Card, EmptyState, useToast } from '../../components/DesignSystem.tsx';

interface BillingCustomersFinanceProps {
  mode: 'customers' | 'finance';
  initialFinTab?: 'payments' | 'expenses';
  billing: BillingDatabase;
  api: (url: string, options?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
}

const AVATAR_TONES = [
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-emerald-100 text-emerald-800 border-emerald-200',
  'bg-orange-100 text-orange-800 border-orange-200',
  'bg-sky-100 text-sky-800 border-sky-200',
  'bg-violet-100 text-violet-800 border-violet-200',
];

const EXPENSE_CATEGORIES = [
  'Rent',
  'Electricity',
  'Salary',
  'Travel',
  'Internet',
  'Hardware Spare Parts',
  'Marketing & Ads',
  'Office Supplies',
  'Software & Hosting',
  'Miscellaneous',
];

export function BillingCustomersFinanceView({
  mode,
  initialFinTab,
  billing,
  api,
  onRefresh,
}: BillingCustomersFinanceProps) {
  const { lang } = useSite();
  const { pushToast } = useToast();
  const [finTab, setFinTab] = useState<'payments' | 'expenses'>(initialFinTab || 'payments');
  React.useEffect(() => {
    if (initialFinTab) setFinTab(initialFinTab);
  }, [initialFinTab]);
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');
  const [expCatFilter, setExpCatFilter] = useState('all');
  const [billLightboxUrl, setBillLightboxUrl] = useState<string | null>(null);
  const [uploadingBillPhoto, setUploadingBillPhoto] = useState(false);

  // Customer CRUD modal
  const [custModal, setCustModal] = useState(false);
  const [editCustId, setEditCustId] = useState<string | null>(null);
  const [custForm, setCustForm] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    businessName: '',
    gstin: '',
    address: '',
    city: 'Ujjain',
    state: 'Madhya Pradesh',
    stateCode: '23',
    notes: '',
    devices: [] as CustomerDeviceRecord[],
  });

  // Customer 360 Drawer
  const [selectedCustomer, setSelectedCustomer] = useState<BillingCustomer | null>(null);

  // Expense CRUD modal
  const [expModal, setExpModal] = useState(false);
  const [editExpId, setEditExpId] = useState<string | null>(null);
  const [expForm, setExpForm] = useState({
    title: '',
    category: 'Rent',
    amount: '',
    gstApplicable: false,
    baseAmount: '',
    gstRate: '18',
    vendorGstin: '',
    billPhotoUrl: '',
    paymentMethod: 'upi' as BillingPaymentMethod,
    vendor: '',
    expenseDate: new Date().toISOString().slice(0, 10),
    referenceNo: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  // Compute Customer financial rollups
  const customerRollups = useMemo(() => {
    const map = new Map<
      string,
      { totalBilled: number; totalPaid: number; totalDue: number; invoiceCount: number; repairCount: number }
    >();
    for (const c of billing.customers) {
      const invs = billing.invoices.filter(
        (i) =>
          i.paymentStatus !== 'cancelled' &&
          (i.customerId === c.id ||
            (c.phone && i.customerSnapshot.phone.replace(/\D/g, '') === c.phone.replace(/\D/g, '')))
      );
      map.set(c.id, {
        totalBilled: invs.reduce((acc, i) => acc + i.grandTotal, 0),
        totalPaid: invs.reduce((acc, i) => acc + i.paidAmount, 0),
        totalDue: invs.reduce((acc, i) => acc + i.balanceDue, 0),
        invoiceCount: invs.length,
        repairCount: invs.filter((i) => i.invoiceType === 'repair_invoice').length,
      });
    }
    return map;
  }, [billing.customers, billing.invoices]);

  const openCreateCustomer = () => {
    setEditCustId(null);
    setCustForm({
      name: '',
      phone: '',
      whatsapp: '',
      email: '',
      businessName: '',
      gstin: '',
      address: '',
      city: 'Ujjain',
      state: 'Madhya Pradesh',
      stateCode: '23',
      notes: '',
      devices: [],
    });
    setCustModal(true);
  };

  const openEditCustomer = (c: BillingCustomer) => {
    setEditCustId(c.id);
    setCustForm({
      name: c.name,
      phone: c.phone,
      whatsapp: c.whatsapp,
      email: c.email,
      businessName: c.businessName,
      gstin: c.gstin,
      address: c.address,
      city: c.city,
      state: c.state,
      stateCode: c.stateCode,
      notes: c.notes,
      devices: c.devices || [],
    });
    setCustModal(true);
  };

  const saveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api(
        editCustId ? `/api/admin/billing/customers/${editCustId}` : '/api/admin/billing/customers',
        { method: editCustId ? 'PUT' : 'POST', body: JSON.stringify(custForm) }
      );
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        pushToast(j.error || 'Could not save customer.', 'error');
        return;
      }
      pushToast(editCustId ? 'Customer updated.' : 'Customer added to CRM.', 'success');
      setCustModal(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const deleteCustomer = async (c: BillingCustomer) => {
    const res = await api(`/api/admin/billing/customers/${c.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast(`Deleted customer "${c.name}".`, 'success');
      if (selectedCustomer?.id === c.id) setSelectedCustomer(null);
      await onRefresh();
    }
  };

  // Expense CRUD
  const openCreateExpense = () => {
    setEditExpId(null);
    setExpForm({
      title: '',
      category: 'Rent',
      amount: '',
      gstApplicable: false,
      baseAmount: '',
      gstRate: '18',
      vendorGstin: '',
      billPhotoUrl: '',
      paymentMethod: 'upi',
      vendor: '',
      expenseDate: new Date().toISOString().slice(0, 10),
      referenceNo: '',
      notes: '',
    });
    setExpModal(true);
  };

  const openEditExpense = (ex: BillingExpense) => {
    setEditExpId(ex.id);
    const isGst = Boolean(ex.gstApplicable);
    setExpForm({
      title: ex.title,
      category: ex.category,
      amount: String(ex.amount),
      gstApplicable: isGst,
      baseAmount: String(isGst ? ex.baseAmount ?? ex.amount : ex.amount),
      gstRate: String(ex.gstRate ?? 18),
      vendorGstin: ex.vendorGstin || '',
      billPhotoUrl: ex.billPhotoUrl || '',
      paymentMethod: ex.paymentMethod,
      vendor: ex.vendor,
      expenseDate: ex.expenseDate,
      referenceNo: ex.referenceNo,
      notes: ex.notes,
    });
    setExpModal(true);
  };

  const handleBillPhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      pushToast('Bill photo must be under 4 MB.', 'error');
      return;
    }
    setUploadingBillPhoto(true);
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
          category: 'Expenses',
          altText: expForm.title || file.name,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) {
        pushToast(json.error || 'Could not upload bill photo.', 'error');
        return;
      }
      setExpForm((prev) => ({ ...prev, billPhotoUrl: json.url }));
      pushToast('Bill photo attached.', 'success');
    } catch {
      pushToast('Could not read selected image file.', 'error');
    } finally {
      setUploadingBillPhoto(false);
    }
  };

  const liveExpenseCalc = useMemo(() => {
    if (!expForm.gstApplicable) {
      const amt = Math.max(0, Number(expForm.amount) || 0);
      return { base: amt, gstAmt: 0, total: amt };
    }
    const base = Math.max(0, Number(expForm.baseAmount) || 0);
    const rate = Math.max(0, Math.min(100, Number(expForm.gstRate) || 0));
    const gstAmt = Math.round(((base * rate) / 100) * 100) / 100;
    return { base, gstAmt, total: Math.round((base + gstAmt) * 100) / 100 };
  }, [expForm.gstApplicable, expForm.amount, expForm.baseAmount, expForm.gstRate]);

  const saveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: expForm.title,
        category: expForm.category,
        gstApplicable: expForm.gstApplicable,
        baseAmount: expForm.gstApplicable ? Number(expForm.baseAmount) || 0 : Number(expForm.amount) || 0,
        gstRate: expForm.gstApplicable ? Number(expForm.gstRate) || 0 : 0,
        amount: liveExpenseCalc.total,
        vendorGstin: expForm.vendorGstin.trim().toUpperCase(),
        billPhotoUrl: expForm.billPhotoUrl,
        paymentMethod: expForm.paymentMethod,
        vendor: expForm.vendor,
        expenseDate: expForm.expenseDate,
        referenceNo: expForm.referenceNo,
        notes: expForm.notes,
      };
      const res = await api(
        editExpId ? `/api/admin/billing/expenses/${editExpId}` : '/api/admin/billing/expenses',
        {
          method: editExpId ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        pushToast(j.error || 'Could not save expense.', 'error');
        return;
      }
      pushToast(editExpId ? 'Expense updated.' : 'Expense recorded.', 'success');
      setExpModal(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const deleteExpense = async (ex: BillingExpense) => {
    const res = await api(`/api/admin/billing/expenses/${ex.id}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast('Expense deleted.', 'success');
      await onRefresh();
    }
  };

  const deletePayment = async (paymentId: string) => {
    const res = await api(`/api/admin/billing/payments/${paymentId}`, { method: 'DELETE' });
    if (res.ok) {
      pushToast('Payment entry reversed and invoice balance updated.', 'success');
      await onRefresh();
    }
  };

  // =========================================================================
  // CUSTOMER CRM VIEW
  // =========================================================================
  if (mode === 'customers') {
    const q = search.trim().toLowerCase();
    const filtered = billing.customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.businessName.toLowerCase().includes(q) ||
        c.gstin.toLowerCase().includes(q)
    );

    const activeDetail = selectedCustomer
      ? billing.customers.find((c) => c.id === selectedCustomer.id) || selectedCustomer
      : null;

    const activeDetailInvoices = activeDetail
      ? billing.invoices.filter(
          (i) =>
            i.customerId === activeDetail.id ||
            (activeDetail.phone &&
              i.customerSnapshot.phone.replace(/\D/g, '') === activeDetail.phone.replace(/\D/g, ''))
        )
      : [];

    const activeDetailPayments = activeDetail
      ? billing.payments.filter(
          (p) =>
            p.customerId === activeDetail.id ||
            activeDetailInvoices.some((inv) => inv.id === p.invoiceId)
        )
      : [];

    return (
      <div className="space-y-5">
        {/* Header matching Image 1 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shadow-sm shadow-orange-500/20 shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-[22px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-tight">
                Customers (CRM)
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {billingT(lang, 'crmEyebrow')} · {billing.customers.length} total
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={openCreateCustomer}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-xs font-bold shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{billingT(lang, 'addCustomer')}</span>
          </button>
        </div>

        {/* CRM Card matching Image 1 */}
        <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EBF5] dark:border-white/10 shadow-[0_4px_18px_rgba(11,31,75,0.05)] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-white/10">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer by name, phone or email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-[#E2E8F0] dark:border-white/12 text-xs font-medium text-[#0B1F4B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#FF6A13]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={<Users className="w-6 h-6" />}
                title="No customers in CRM yet"
                description="Add customers to track their invoices, payment history, pending dues, laptop/PC devices, warranties, and repair logs."
                action={
                  <Button variant="primary" size="sm" onClick={openCreateCustomer}>
                    <Plus className="w-4 h-4" />
                    <span>Add First Customer</span>
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="p-3 sm:p-4 space-y-2.5">
              {filtered.map((c, idx) => {
                const stats = customerRollups.get(c.id);
                const totalBilled = stats?.totalBilled || 0;
                const totalDue = stats?.totalDue || 0;
                const initials = (c.name || 'C')
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((s) => s[0]?.toUpperCase() || '')
                  .join('');
                const tone = AVATAR_TONES[idx % AVATAR_TONES.length];
                const waDigits = (c.whatsapp || c.phone || '').replace(/\D/g, '');
                const waUrl = waDigits
                  ? `https://api.whatsapp.com/send?phone=${waDigits.length === 10 ? `91${waDigits}` : waDigits}`
                  : '';

                return (
                  <div
                    key={c.id}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:px-4 rounded-xl bg-[#FAFCFF] dark:bg-[#071124]/60 border border-[#EAEFF8] dark:border-white/10 hover:border-[#FF6A13]/40 hover:bg-white dark:hover:bg-[#071124] transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-full border flex items-center justify-center font-extrabold text-sm shrink-0 ${tone}`}
                      >
                        {initials || 'C'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomer(c)}
                            className="text-sm font-extrabold text-[#0B1F4B] dark:text-white hover:text-[#FF6A13] transition-colors text-left truncate cursor-pointer"
                          >
                            {c.name}
                          </button>
                          {c.businessName ? (
                            <span className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-md truncate max-w-[180px]">
                              {c.businessName}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {c.phone || '—'}
                          {c.gstin ? ` · GSTIN: ${c.gstin}` : c.email ? ` · ${c.email}` : ''}
                          {` · ${stats?.invoiceCount || 0} bills`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-14 sm:pl-0">
                      <div className="text-left sm:text-right tabular-nums">
                        <p className="text-xs font-extrabold text-[#0B1F4B] dark:text-white">
                          Total: {formatINR(totalBilled, false)}
                        </p>
                        <p
                          className={`text-xs font-extrabold mt-0.5 ${
                            totalDue > 0 ? 'text-[#EA580C]' : 'text-[#15803D] dark:text-emerald-400'
                          }`}
                        >
                          Due: {formatINR(totalDue, false)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Customer 360° History"
                          onClick={() => setSelectedCustomer(c)}
                          className="p-2 rounded-lg bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/15 text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] hover:text-[#FF6A13] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {waUrl ? (
                          <a
                            href={sanitizeHref(waUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="WhatsApp Contact"
                            className="p-2 rounded-lg bg-white dark:bg-[#0E1E3C] border border-emerald-200 dark:border-emerald-500/30 text-emerald-600 hover:bg-emerald-50 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                        ) : null}
                        <button
                          type="button"
                          title="Edit Customer"
                          onClick={() => openEditCustomer(c)}
                          className="p-2 rounded-lg bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:border-[#0B1F4B] transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete Customer"
                          onClick={() => deleteCustomer(c)}
                          className="p-2 rounded-lg bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/15 text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Customer 360 History Drawer Modal */}
        {activeDetail ? (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs overflow-y-auto p-4">
            <div className="max-w-3xl mx-auto bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-2xl shadow-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#0B1F4D] text-white flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#FF7A00]">Customer 360° Record</p>
                  <h3 className="text-base font-extrabold">{activeDetail.name}</h3>
                </div>
                <button type="button" onClick={() => setSelectedCustomer(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                  <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                    <p className="text-slate-500">Total Billed</p>
                    <p className="text-lg font-extrabold text-[#0B1F4D] dark:text-white">
                      {formatINR(customerRollups.get(activeDetail.id)?.totalBilled || 0)}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                    <p className="text-slate-500">Total Paid</p>
                    <p className="text-lg font-extrabold text-emerald-600">
                      {formatINR(customerRollups.get(activeDetail.id)?.totalPaid || 0)}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                    <p className="text-slate-500">Outstanding Due</p>
                    <p className="text-lg font-extrabold text-amber-600">
                      {formatINR(customerRollups.get(activeDetail.id)?.totalDue || 0)}
                    </p>
                  </div>
                </div>

                {/* Devices & Warranties */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-1.5">
                    <Laptop className="w-4 h-4 text-[#FF7A00]" />
                    <span>Registered Devices &amp; Warranty History ({(activeDetail.devices || []).length})</span>
                  </h4>
                  {(activeDetail.devices || []).length === 0 ? (
                    <p className="text-slate-500">No devices logged yet. Edit this customer to register laptops, PCs, serial numbers, and warranties.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeDetail.devices.map((dev) => (
                        <div key={dev.id} className="p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-[#071124]">
                          <p className="font-bold text-[#0B1F4D] dark:text-white">
                            {dev.deviceType} · {dev.brand} {dev.model}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500 mt-0.5">
                            SN: {dev.serialNumber || '—'} · Warranty: {dev.warrantyMonths} mo
                          </p>
                          {dev.notes ? <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">{dev.notes}</p> : null}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Invoice & Repair History */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-[#0B1F4D] dark:text-white">
                    Invoice &amp; Repair History ({activeDetailInvoices.length})
                  </h4>
                  {activeDetailInvoices.length === 0 ? (
                    <p className="text-slate-500">No invoices linked to this customer yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-white/10 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
                      {activeDetailInvoices.map((inv) => (
                        <div key={inv.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2 tabular-nums">
                          <div>
                            <p className="font-mono font-bold text-[#0B1F4D] dark:text-white">
                              {inv.invoiceNumber} · {INVOICE_TYPE_LABELS[inv.invoiceType]?.en}
                            </p>
                            <p className="text-[11px] text-slate-500">{inv.issueDate} · {inv.items.length} item(s)</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-[#0B1F4D] dark:text-white">{formatINR(inv.grandTotal)}</p>
                            <p className="text-[11px] uppercase font-bold text-slate-500">{inv.paymentStatus}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Payment History */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-[#0B1F4D] dark:text-white">
                    Payment History ({activeDetailPayments.length})
                  </h4>
                  {activeDetailPayments.length === 0 ? (
                    <p className="text-slate-500">No payments recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-white/10 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
                      {activeDetailPayments.map((p) => (
                        <div key={p.id} className="px-3.5 py-2 flex items-center justify-between tabular-nums">
                          <span>
                            <span className="font-mono font-bold">{p.receiptNumber}</span> · {p.paidAt} · {p.method.toUpperCase()}
                          </span>
                          <span className="font-bold text-emerald-600">{formatINR(p.amount)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {activeDetail.notes ? (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#071124] border border-slate-200 dark:border-white/10">
                    <p className="font-bold text-[#0B1F4D] dark:text-white mb-0.5">Customer Notes</p>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{activeDetail.notes}</p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {/* Customer Create / Edit Modal */}
        {custModal ? (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs overflow-y-auto p-4">
            <form onSubmit={saveCustomer} className="max-w-2xl mx-auto bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-2xl shadow-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#0B1F4D] text-white flex items-center justify-between">
                <h3 className="text-sm font-extrabold">{editCustId ? 'Edit Customer' : 'Add Customer'}</h3>
                <button type="button" onClick={() => setCustModal(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required placeholder="Customer Name *" value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} className="hk-input px-3 py-2" />
                  <input placeholder="Business / School / Firm" value={custForm.businessName} onChange={(e) => setCustForm({ ...custForm, businessName: e.target.value })} className="hk-input px-3 py-2" />
                  <input placeholder="Phone" value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} className="hk-input px-3 py-2" />
                  <input placeholder="WhatsApp Number" value={custForm.whatsapp} onChange={(e) => setCustForm({ ...custForm, whatsapp: e.target.value })} className="hk-input px-3 py-2" />
                  <input type="email" placeholder="Email" value={custForm.email} onChange={(e) => setCustForm({ ...custForm, email: e.target.value })} className="hk-input px-3 py-2" />
                  <input placeholder="GSTIN (optional)" value={custForm.gstin} onChange={(e) => setCustForm({ ...custForm, gstin: e.target.value.toUpperCase() })} className="hk-input px-3 py-2 font-mono" />
                </div>
                <input placeholder="Full Address" value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })} className="hk-input px-3 py-2" />
                <div className="grid grid-cols-3 gap-3">
                  <input placeholder="City" value={custForm.city} onChange={(e) => setCustForm({ ...custForm, city: e.target.value })} className="hk-input px-3 py-2" />
                  <input placeholder="State" value={custForm.state} onChange={(e) => setCustForm({ ...custForm, state: e.target.value })} className="hk-input px-3 py-2" />
                  <input placeholder="State Code (23)" value={custForm.stateCode} onChange={(e) => setCustForm({ ...custForm, stateCode: e.target.value })} className="hk-input px-3 py-2 font-mono" />
                </div>
                <textarea rows={2} placeholder="Internal customer notes" value={custForm.notes} onChange={(e) => setCustForm({ ...custForm, notes: e.target.value })} className="hk-input px-3 py-2" />

                {/* Customer Devices & Warranty */}
                <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[#0B1F4D] dark:text-white">Customer Devices &amp; Warranty</span>
                    <Button
                      type="button"
                      variant="secondary"
                      size="xs"
                      onClick={() =>
                        setCustForm((prev) => ({
                          ...prev,
                          devices: [
                            ...prev.devices,
                            {
                              id: `dev-${Date.now()}`,
                              deviceType: 'Laptop',
                              brand: '',
                              model: '',
                              serialNumber: '',
                              purchaseDate: new Date().toISOString().slice(0, 10),
                              warrantyMonths: 12,
                              notes: '',
                            },
                          ],
                        }))
                      }
                    >
                      + Add Device
                    </Button>
                  </div>
                  {custForm.devices.map((dev, idx) => (
                    <div key={dev.id} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                      <select
                        value={dev.deviceType}
                        onChange={(e) => {
                          const val = e.target.value as CustomerDeviceRecord['deviceType'];
                          setCustForm((p) => ({
                            ...p,
                            devices: p.devices.map((d, i) => (i === idx ? { ...d, deviceType: val } : d)),
                          }));
                        }}
                        className="hk-input px-2 py-1.5"
                      >
                        <option value="Laptop">Laptop</option>
                        <option value="Desktop">Desktop</option>
                        <option value="Printer">Printer</option>
                        <option value="Mobile">Mobile</option>
                        <option value="Accessory">Accessory</option>
                      </select>
                      <input placeholder="Brand" value={dev.brand} onChange={(e) => setCustForm((p) => ({ ...p, devices: p.devices.map((d, i) => (i === idx ? { ...d, brand: e.target.value } : d)) }))} className="hk-input px-2 py-1.5" />
                      <input placeholder="Model" value={dev.model} onChange={(e) => setCustForm((p) => ({ ...p, devices: p.devices.map((d, i) => (i === idx ? { ...d, model: e.target.value } : d)) }))} className="hk-input px-2 py-1.5" />
                      <input placeholder="Serial / IMEI" value={dev.serialNumber} onChange={(e) => setCustForm((p) => ({ ...p, devices: p.devices.map((d, i) => (i === idx ? { ...d, serialNumber: e.target.value } : d)) }))} className="hk-input px-2 py-1.5 font-mono" />
                      <input type="number" placeholder="War. Mo" value={dev.warrantyMonths} onChange={(e) => setCustForm((p) => ({ ...p, devices: p.devices.map((d, i) => (i === idx ? { ...d, warrantyMonths: Number(e.target.value) } : d)) }))} className="hk-input px-2 py-1.5" />
                      <button
                        type="button"
                        onClick={() => setCustForm((p) => ({ ...p, devices: p.devices.filter((_, i) => i !== idx) }))}
                        className="p-1.5 text-red-600 justify-self-end cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="px-6 py-4 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex justify-end gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => setCustModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary" size="sm" disabled={saving}>{saving ? 'Saving...' : 'Save Customer'}</Button>
              </div>
            </form>
          </div>
        ) : null}
      </div>
    );
  }

  // =========================================================================
  // PAYMENTS & EXPENSES VIEW
  // =========================================================================
  const filteredPayments = billing.payments.filter((p) => {
    if (methodFilter !== 'all' && p.method !== methodFilter) return false;
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.receiptNumber.toLowerCase().includes(q) ||
      p.invoiceNumber.toLowerCase().includes(q) ||
      p.customerName.toLowerCase().includes(q) ||
      p.referenceNo.toLowerCase().includes(q)
    );
  });

  const filteredExpenses = billing.expenses.filter((ex) => {
    if (expCatFilter !== 'all' && ex.category !== expCatFilter) return false;
    const q = search.trim().toLowerCase();
    return (
      !q ||
      ex.title.toLowerCase().includes(q) ||
      ex.category.toLowerCase().includes(q) ||
      ex.vendor.toLowerCase().includes(q) ||
      (ex.vendorGstin || '').toLowerCase().includes(q)
    );
  });

  const totalPaymentsAmount = filteredPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpensesAmount = filteredExpenses.reduce((acc, ex) => acc + ex.amount, 0);
  const totalExpensesGst = filteredExpenses.reduce((acc, ex) => acc + (ex.gstAmount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.1em] uppercase text-[#FF7A00]">
            {billingT(lang, 'finEyebrow')}
          </p>
          <h2 className="text-xl font-extrabold text-[#0B1F4D] dark:text-white">
            {billingT(lang, 'finTitle')}
          </h2>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12">
          <button
            type="button"
            onClick={() => setFinTab('payments')}
            className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
              finTab === 'payments' ? 'bg-[#0B1F4D] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {billingT(lang, 'tabPayments')} ({billing.payments.length})
          </button>
          <button
            type="button"
            onClick={() => setFinTab('expenses')}
            className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
              finTab === 'expenses' ? 'bg-[#0B1F4D] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {billingT(lang, 'tabExpenses')} ({billing.expenses.length})
          </button>
        </div>
      </div>

      {finTab === 'payments' ? (
        <div className="space-y-4">
          <Card variant="white" className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search receipt #, invoice #, customer, UTR..."
                  className="hk-input pl-9 pr-3 py-2 text-xs"
                />
              </div>
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="hk-input w-auto px-3 py-2 text-xs font-semibold"
              >
                <option value="all">All Payment Modes</option>
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card</option>
                <option value="credit">Credit</option>
              </select>
            </div>
            <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
              Total Collected: {formatINR(totalPaymentsAmount)}
            </div>
          </Card>

          <Card variant="white" className="overflow-hidden">
            {filteredPayments.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<CreditCard className="w-6 h-6" />}
                  title="No payment receipts yet"
                  description="Record full, partial, or advance payments from any invoice in the Invoices tab."
                />
              </div>
            ) : (
              <>
                {/* Mobile Payments Cards */}
                <div className="md:hidden divide-y divide-slate-100 dark:divide-white/10">
                  {filteredPayments.map((p) => (
                    <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-mono text-xs font-extrabold text-[#0B1F4D] dark:text-white">
                          {p.receiptNumber} · <span className="font-normal text-slate-500">{p.invoiceNumber}</span>
                        </p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{p.customerName}</p>
                        <p className="text-[11px] text-slate-500 uppercase">
                          {p.method.replace('_', ' ')} {p.referenceNo ? `· ${p.referenceNo}` : ''} · {p.paidAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {formatINR(p.amount)}
                        </span>
                        <button
                          type="button"
                          title="Reverse / Delete Payment"
                          onClick={() => deletePayment(p.id)}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Payments Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Receipt #</th>
                        <th className="py-3 px-4">Invoice #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Mode / Ref</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                      {filteredPayments.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 px-4 font-mono font-bold text-[#0B1F4D] dark:text-white">
                            {p.receiptNumber}
                            {p.isAdvance ? <span className="block text-[10px] text-[#FF7A00]">Advance</span> : null}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">{p.invoiceNumber}</td>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{p.customerName}</td>
                          <td className="py-3 px-4 uppercase text-[11px] text-slate-600 dark:text-slate-300">
                            {p.method.replace('_', ' ')} {p.referenceNo ? `· ${p.referenceNo}` : ''}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-500">{p.paidAt}</td>
                          <td className="py-3 px-4 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                            {formatINR(p.amount)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              title="Reverse / Delete Payment"
                              onClick={() => deletePayment(p.id)}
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
              </>
            )}
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          <Card variant="white" className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search expense title, category, vendor, GSTIN..."
                  className="hk-input pl-9 pr-3 py-2 text-xs min-h-[42px]"
                />
              </div>
              <select
                value={expCatFilter}
                onChange={(e) => setExpCatFilter(e.target.value)}
                className="hk-input w-full sm:w-auto px-3 py-2 text-xs font-semibold min-h-[42px]"
              >
                <option value="all">All Categories</option>
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-right tabular-nums">
                <span className="text-xs font-extrabold text-red-600 block">
                  Total: {formatINR(totalExpensesAmount)}
                </span>
                {totalExpensesGst > 0 ? (
                  <span className="text-[10.5px] font-bold text-slate-500">
                    Input GST: {formatINR(totalExpensesGst)}
                  </span>
                ) : null}
              </div>
              <Button variant="primary" size="sm" onClick={openCreateExpense} className="min-h-[44px]">
                <Plus className="w-4 h-4" />
                <span>Add Expense</span>
              </Button>
            </div>
          </Card>

          <Card variant="white" className="overflow-hidden">
            {filteredExpenses.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<Receipt className="w-6 h-6" />}
                  title="No expenses recorded yet"
                  description="Track shop rent, electricity, salary, travel, internet, GST bills, and bill photos for accurate Profit & Loss."
                  action={
                    <Button variant="primary" size="sm" onClick={openCreateExpense} className="min-h-[44px]">
                      <Plus className="w-4 h-4" />
                      <span>Record First Expense</span>
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                {/* Mobile Expense Cards */}
                <div className="md:hidden divide-y divide-slate-100 dark:divide-white/10">
                  {filteredExpenses.map((ex) => (
                    <div key={ex.id} className="p-4 space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0B1F4D] dark:text-white truncate">{ex.title}</p>
                          <p className="text-xs text-slate-500">
                            {ex.category} · {ex.expenseDate}
                          </p>
                          <p className="text-[11px] text-slate-400 uppercase">
                            {ex.vendor || '—'} · {ex.paymentMethod}
                            {ex.vendorGstin ? ` · ${ex.vendorGstin}` : ''}
                          </p>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <span className="text-sm font-extrabold text-red-600 block">
                            {formatINR(ex.amount)}
                          </span>
                          {ex.gstApplicable && (ex.gstAmount || 0) > 0 ? (
                            <span className="text-[10px] font-semibold text-slate-500">
                              Base {formatINR(ex.baseAmount || 0, false)} + GST {ex.gstRate}% ({formatINR(ex.gstAmount || 0, false)})
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {ex.billPhotoUrl ? (
                          <button
                            type="button"
                            onClick={() => setBillLightboxUrl(ex.billPhotoUrl || null)}
                            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#0B1F4D]/25 text-[#0B1F4D] dark:text-white font-bold cursor-pointer"
                          >
                            <ImageIcon className="w-4 h-4 text-[#FF7A00]" />
                            <span>{billingT(lang, 'viewBillPhoto')}</span>
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => openEditExpense(ex)}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 cursor-pointer"
                          aria-label="Edit Expense"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteExpense(ex)}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-red-600 cursor-pointer"
                          aria-label="Delete Expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Expense Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-[#F7F9FC] dark:bg-[#071124] border-b border-slate-200 dark:border-white/10 text-[10.5px] uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Expense</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Vendor / Mode</th>
                        <th className="py-3 px-4 text-right">Amount / GST</th>
                        <th className="py-3 px-4 text-center">Bill</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8 tabular-nums">
                      {filteredExpenses.map((ex) => (
                        <tr key={ex.id}>
                          <td className="py-3 px-4 font-mono text-slate-500">{ex.expenseDate}</td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-[#0B1F4D] dark:text-white">{ex.title}</p>
                            {ex.referenceNo ? (
                              <p className="text-[10.5px] font-mono text-slate-400">Ref: {ex.referenceNo}</p>
                            ) : null}
                            {ex.notes ? <p className="text-[11px] text-slate-500">{ex.notes}</p> : null}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-semibold">{ex.category}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            <p>
                              {ex.vendor || '—'} · <span className="uppercase">{ex.paymentMethod}</span>
                            </p>
                            {ex.vendorGstin ? (
                              <p className="text-[10.5px] font-mono text-slate-400">GSTIN: {ex.vendorGstin}</p>
                            ) : null}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <p className="font-extrabold text-red-600">{formatINR(ex.amount)}</p>
                            {ex.gstApplicable && (ex.gstAmount || 0) > 0 ? (
                              <p className="text-[10.5px] text-slate-500">
                                {formatINR(ex.baseAmount || 0, false)} + {ex.gstRate}% ({formatINR(ex.gstAmount || 0, false)})
                              </p>
                            ) : null}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {ex.billPhotoUrl ? (
                              <button
                                type="button"
                                onClick={() => setBillLightboxUrl(ex.billPhotoUrl || null)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/15 text-[#0B1F4D] dark:text-white hover:border-[#FF7A00] font-bold cursor-pointer"
                              >
                                <ImageIcon className="w-3.5 h-3.5 text-[#FF7A00]" />
                                <span>{billingT(lang, 'viewBillPhoto')}</span>
                              </button>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditExpense(ex)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteExpense(ex)}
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
          </Card>

          {/* Bill Photo Lightbox Modal */}
          {billLightboxUrl ? (
            <div
              onClick={() => setBillLightboxUrl(null)}
              className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="max-w-2xl w-full bg-white dark:bg-[#0E1E3C] rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-white/12"
              >
                <div className="px-5 py-3.5 bg-[#0B1F4D] text-white flex items-center justify-between">
                  <h3 className="text-sm font-extrabold">{billingT(lang, 'viewBillPhoto')}</h3>
                  <button
                    type="button"
                    onClick={() => setBillLightboxUrl(null)}
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 bg-slate-100 dark:bg-[#071124] flex items-center justify-center max-h-[78vh] overflow-auto">
                  <img
                    src={billLightboxUrl}
                    alt="Attached Expense Bill"
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-[70vh] object-contain rounded-lg"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Expense Create / Edit Modal */}
          {expModal ? (
            <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
              <form
                onSubmit={saveExpense}
                className="max-w-lg w-full max-h-[96dvh] flex flex-col bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/12 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
              >
                <div className="px-5 py-4 bg-[#0B1F4D] text-white flex items-center justify-between shrink-0">
                  <h3 className="text-sm font-extrabold">{editExpId ? 'Edit Expense' : 'Record Expense'}</h3>
                  <button type="button" onClick={() => setExpModal(false)} className="cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-5 space-y-3 text-xs flex-1 overflow-y-auto">
                  <input
                    required
                    placeholder="Expense Title (e.g. Shop Electricity Bill) *"
                    value={expForm.title}
                    onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                    className="hk-input px-3 py-2 min-h-[40px]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={expForm.category}
                      onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
                      className="hk-input px-3 py-2 min-h-[40px] font-semibold"
                    >
                      {EXPENSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={expForm.expenseDate}
                      onChange={(e) => setExpForm({ ...expForm, expenseDate: e.target.value })}
                      className="hk-input px-3 py-2 min-h-[40px]"
                    />
                  </div>

                  {/* GST on Expenses Toggle */}
                  <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[#071124] border border-slate-200 dark:border-white/10 space-y-3">
                    <label className="inline-flex items-center gap-2 font-bold text-[#0B1F4D] dark:text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={expForm.gstApplicable}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setExpForm((prev) => ({
                            ...prev,
                            gstApplicable: checked,
                            baseAmount: checked ? prev.baseAmount || prev.amount : prev.baseAmount,
                          }));
                        }}
                      />
                      <span>{billingT(lang, 'expenseGstToggle')}</span>
                    </label>

                    {expForm.gstApplicable ? (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block font-bold mb-1">{billingT(lang, 'expenseBaseAmount')} *</label>
                            <input
                              type="number"
                              required
                              min="0.01"
                              step="any"
                              placeholder="1000"
                              value={expForm.baseAmount}
                              onChange={(e) => setExpForm({ ...expForm, baseAmount: e.target.value })}
                              className="hk-input px-3 py-2 tabular-nums min-h-[40px]"
                            />
                          </div>
                          <div>
                            <label className="block font-bold mb-1">{billingT(lang, 'expenseGstRate')}</label>
                            <select
                              value={expForm.gstRate}
                              onChange={(e) => setExpForm({ ...expForm, gstRate: e.target.value })}
                              className="hk-input px-3 py-2 tabular-nums min-h-[40px]"
                            >
                              <option value="0">0%</option>
                              <option value="5">5%</option>
                              <option value="12">12%</option>
                              <option value="18">18%</option>
                              <option value="28">28%</option>
                            </select>
                          </div>
                        </div>
                        <input
                          placeholder="Vendor GSTIN (optional)"
                          value={expForm.vendorGstin}
                          onChange={(e) => setExpForm({ ...expForm, vendorGstin: e.target.value.toUpperCase() })}
                          className="hk-input px-3 py-2 font-mono min-h-[40px]"
                        />
                        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#0E1E3C] border border-slate-200 dark:border-white/10 tabular-nums">
                          <span className="text-slate-600 dark:text-slate-300">
                            {billingT(lang, 'expenseGstAmount')}: <strong>{formatINR(liveExpenseCalc.gstAmt)}</strong>
                          </span>
                          <span className="font-extrabold text-[#0B1F4D] dark:text-white">
                            {billingT(lang, 'expenseTotalAmount')}: {formatINR(liveExpenseCalc.total)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="block font-bold mb-1">Amount ₹ *</label>
                        <input
                          type="number"
                          required
                          min="0.01"
                          step="any"
                          placeholder="Amount ₹ *"
                          value={expForm.amount}
                          onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                          className="hk-input px-3 py-2 tabular-nums min-h-[40px]"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={expForm.paymentMethod}
                      onChange={(e) => setExpForm({ ...expForm, paymentMethod: e.target.value as BillingPaymentMethod })}
                      className="hk-input px-3 py-2 min-h-[40px]"
                    >
                      <option value="upi">UPI</option>
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="card">Card</option>
                    </select>
                    <input
                      placeholder="Vendor / Payee"
                      value={expForm.vendor}
                      onChange={(e) => setExpForm({ ...expForm, vendor: e.target.value })}
                      className="hk-input px-3 py-2 min-h-[40px]"
                    />
                  </div>
                  <input
                    placeholder="Ref / Bill #"
                    value={expForm.referenceNo}
                    onChange={(e) => setExpForm({ ...expForm, referenceNo: e.target.value })}
                    className="hk-input px-3 py-2 min-h-[40px]"
                  />

                  {/* Attach Bill Photo */}
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-white/12 bg-slate-50/70 dark:bg-[#071124] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#0B1F4D] dark:text-white">
                        {billingT(lang, 'attachBillPhoto')}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1F4D] text-white font-bold cursor-pointer hover:bg-[#14337a]">
                          <Upload className="w-3.5 h-3.5 text-[#FF7A00]" />
                          <span>{uploadingBillPhoto ? 'Uploading...' : billingT(lang, 'attachBillPhoto')}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => handleBillPhotoUpload(e.target.files?.[0])}
                          />
                        </label>
                        {expForm.billPhotoUrl ? (
                          <button
                            type="button"
                            onClick={() => setExpForm({ ...expForm, billPhotoUrl: '' })}
                            className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-red-600 font-bold cursor-pointer"
                          >
                            Remove
                          </button>
                        ) : null}
                      </div>
                    </div>
                    {expForm.billPhotoUrl ? (
                      <div className="flex items-center gap-3">
                        <img
                          src={expForm.billPhotoUrl}
                          alt="Bill Preview"
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-white/15 bg-white"
                        />
                        <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          Bill photo attached &amp; ready to save
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Notes"
                    value={expForm.notes}
                    onChange={(e) => setExpForm({ ...expForm, notes: e.target.value })}
                    className="hk-input px-3 py-2"
                  />
                </div>
                <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#071124] border-t border-slate-200 dark:border-white/10 flex justify-end gap-2 shrink-0">
                  <Button type="button" variant="secondary" size="xs" onClick={() => setExpModal(false)} className="min-h-[40px]">
                    {billingT(lang, 'cancel')}
                  </Button>
                  <Button type="submit" variant="primary" size="xs" disabled={saving || uploadingBillPhoto} className="min-h-[40px]">
                    {saving ? billingT(lang, 'saving') : 'Save Expense'}
                  </Button>
                </div>
              </form>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

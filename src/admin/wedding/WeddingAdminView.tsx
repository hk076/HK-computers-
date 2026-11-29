import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Edit3,
  ExternalLink,
  Eye,
  Heart,
  Layers,
  MessageSquareHeart,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
  Clock,
  Globe,
  AlertCircle,
  HelpCircle,
  Tag,
  Ticket,
  Quote,
  Bell,
  Crown,
  Code2,
} from 'lucide-react';
import { Button, Card, Loader, useToast } from '../../components/DesignSystem.tsx';
import { WeddingInvitationRenderer } from '../../components/wedding/WeddingInvitationRenderer.tsx';
import { WeddingTemplateCodeStudio } from './WeddingTemplateCodeStudio.tsx';
import {
  createSampleInvitationForTemplate,
  INITIAL_WEDDING_GUEST_CONFIG,
  INITIAL_WEDDING_LANDING_SETTINGS,
  WEDDING_OPENING_EXPERIENCES,
} from '../../data/weddingSeed.ts';
import type {
  WeddingAddon,
  WeddingCategory,
  WeddingCategorySlug,
  WeddingCoupon,
  WeddingDatabase,
  WeddingFaq,
  WeddingInvitation,
  WeddingInvitationStatus,
  WeddingLanguage,
  WeddingOpeningStyle,
  WeddingOrderStatus,
  WeddingPackage,
  WeddingPackageTier,
  WeddingPaymentStatus,
  WeddingSettings,
  WeddingTemplate,
  WeddingTemplateBadge,
  WeddingTestimonial,
} from '../../types/wedding.ts';

interface WeddingAdminViewProps {
  api: (url: string, options?: RequestInit) => Promise<Response>;
  onNavigate?: (path: string) => void;
}

type WeddingSubTab =
  | 'overview'
  | 'orders'
  | 'invitations'
  | 'templates'
  | 'code_studio'
  | 'payments'
  | 'marketing'
  | 'settings';

interface OverviewStats {
  totalOrders: number;
  paidOrders?: number;
  totalCustomers: number;
  totalInvitations: number;
  publishedInvitations: number;
  pendingOrders: number;
  totalPayments: number;
  totalRevenue: number;
  totalRsvps: number;
  totalPersonalizedGuests?: number;
  totalActiveReminders?: number;
}

const ORDER_STATUS_OPTIONS: { value: WeddingOrderStatus; label: string; badge: string }[] = [
  { value: 'pending', label: 'Pending', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300' },
  { value: 'awaiting_payment', label: 'Awaiting Payment', badge: 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300' },
  { value: 'paid', label: 'Paid', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' },
  { value: 'processing', label: 'Processing', badge: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300' },
  { value: 'revision_requested', label: 'Revision Requested', badge: 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300' },
  { value: 'approved', label: 'Approved', badge: 'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300' },
  { value: 'published', label: 'Published', badge: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' },
  { value: 'expired', label: 'Expired', badge: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300' },
  { value: 'cancelled', label: 'Cancelled', badge: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300' },
];

const PAYMENT_STATUS_OPTIONS: { value: WeddingPaymentStatus; label: string }[] = [
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'awaiting_verification', label: 'Awaiting Verification' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
];

const EMPTY_NEW_TEMPLATE = {
  name: '',
  slug: '',
  category: 'hindu' as WeddingCategorySlug,
  tier: 'premium' as WeddingPackageTier,
  badge: '' as WeddingTemplateBadge,
  defaultOpening: 'envelope' as WeddingOpeningStyle,
  tagline: '',
  description: '',
  layoutStyle: 'Royal Arch Editorial',
  primaryColor: '#7F1D1D',
  secondaryColor: '#D4AF37',
  canvasColor: '#FFF9F2',
  textColor: '#2B0D0D',
  blessingText: 'With the Blessings of Elders',
  thumbnailUrl: '',
  featured: false,
  active: true,
};

function fmtDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getOrderStatusBadge(status: WeddingOrderStatus): string {
  return (
    ORDER_STATUS_OPTIONS.find((s) => s.value === status)?.badge ||
    'bg-slate-100 text-slate-700'
  );
}

export function WeddingAdminView({ api, onNavigate }: WeddingAdminViewProps) {
  const { pushToast } = useToast();
  const [subTab, setSubTab] = useState<WeddingSubTab>('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [wedding, setWedding] = useState<WeddingDatabase | null>(null);

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [templateCatFilter, setTemplateCatFilter] = useState<string>('all');
  const [inviteFilter, setInviteFilter] = useState<'customer' | 'demo' | 'all'>('all');

  // Inline note drafts for orders
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Modals
  const [previewPayload, setPreviewPayload] = useState<{
    invitation: WeddingInvitation;
    template: WeddingTemplate;
  } | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<WeddingTemplate | null>(null);
  const [codeStudioTemplateId, setCodeStudioTemplateId] = useState<string | null>(null);
  const [addingTemplate, setAddingTemplate] = useState(false);
  const [newTpl, setNewTpl] = useState(EMPTY_NEW_TEMPLATE);

  // Editable Pricing & Settings state
  const [pkgDrafts, setPkgDrafts] = useState<WeddingPackage[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<WeddingSettings | null>(null);

  // New Package, Add-on, Coupon, Testimonial & FAQ Drafts
  const [newPkg, setNewPkg] = useState({
    name: '',
    subtitle: '',
    priceInr: 799,
    durationDays: 60,
    featuresText: 'Custom Digital Wedding Card\nWhatsApp Share & QR Code\nGoogle Maps Directions',
    popular: false,
  });
  const [addonPriceDrafts, setAddonPriceDrafts] = useState<Record<string, number>>({});
  const [newAddon, setNewAddon] = useState({
    name: '',
    description: '',
    priceInr: 299,
    category: 'design' as WeddingAddon['category'],
  });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percent' as 'percent' | 'flat',
    discountValue: 10,
    minOrderInr: 499,
    maxDiscountInr: 500,
    expiresAt: '',
  });
  const [newTestimonial, setNewTestimonial] = useState({
    coupleName: '',
    city: '',
    templateName: '',
    quote: '',
    rating: 5,
  });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api('/api/admin/wedding/overview');
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not load Wedding Admin data.', 'error');
        return;
      }
      const json = (await res.json()) as { stats: OverviewStats; wedding: WeddingDatabase };
      setStats(json.stats);
      setWedding(json.wedding);
      setPkgDrafts(json.wedding.packages || []);
      setSettingsDraft(
        json.wedding.settings
          ? {
              ...json.wedding.settings,
              landing: {
                ...INITIAL_WEDDING_LANDING_SETTINGS,
                ...(json.wedding.settings.landing || {}),
              },
              guestManagement: {
                ...INITIAL_WEDDING_GUEST_CONFIG,
                ...(json.wedding.settings.guestManagement || {}),
              },
            }
          : null
      );
      const addonPrices: Record<string, number> = {};
      (json.wedding.addons || []).forEach((a) => {
        addonPrices[a.id] = a.priceInr;
      });
      setAddonPriceDrafts(addonPrices);
      const notes: Record<string, string> = {};
      (json.wedding.orders || []).forEach((o) => {
        notes[o.id] = o.adminNotes || '';
      });
      setNoteDrafts(notes);
    } catch {
      pushToast('Network error loading Wedding Invitations module.', 'error');
    } finally {
      setLoading(false);
    }
  }, [api, pushToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const templateMap = useMemo(() => {
    const map = new Map<string, WeddingTemplate>();
    (wedding?.templates || []).forEach((t) => map.set(t.id, t));
    return map;
  }, [wedding?.templates]);

  const invitationMap = useMemo(() => {
    const map = new Map<string, WeddingInvitation>();
    (wedding?.invitations || []).forEach((i) => map.set(i.id, i));
    return map;
  }, [wedding?.invitations]);

  const userMap = useMemo(() => {
    const map = new Map<string, { fullName: string; email: string; phone: string }>();
    (wedding?.users || []).forEach((u) =>
      map.set(u.id, { fullName: u.fullName, email: u.email, phone: u.phone })
    );
    return map;
  }, [wedding?.users]);

  const filteredOrders = useMemo(() => {
    const list = wedding?.orders || [];
    const q = orderSearch.trim().toLowerCase();
    return list.filter((o) => {
      if (orderStatusFilter !== 'all' && o.orderStatus !== orderStatusFilter) return false;
      if (!q) return true;
      const user = userMap.get(o.userId);
      const inv = invitationMap.get(o.invitationId);
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.packageName.toLowerCase().includes(q) ||
        (user?.fullName || '').toLowerCase().includes(q) ||
        (user?.phone || '').toLowerCase().includes(q) ||
        (inv?.groomName || '').toLowerCase().includes(q) ||
        (inv?.brideName || '').toLowerCase().includes(q) ||
        (inv?.slug || '').toLowerCase().includes(q)
      );
    });
  }, [wedding?.orders, orderSearch, orderStatusFilter, userMap, invitationMap]);

  const filteredInvitations = useMemo(() => {
    const list = wedding?.invitations || [];
    if (inviteFilter === 'customer') return list.filter((i) => !i.isDemo);
    if (inviteFilter === 'demo') return list.filter((i) => i.isDemo);
    return list;
  }, [wedding?.invitations, inviteFilter]);

  const filteredTemplates = useMemo(() => {
    const list = wedding?.templates || [];
    if (templateCatFilter === 'all') return list;
    return list.filter((t) => t.category === templateCatFilter);
  }, [wedding?.templates, templateCatFilter]);

  // Actions
  const updateOrder = async (
    orderId: string,
    patch: Partial<{
      orderStatus: WeddingOrderStatus;
      paymentStatus: WeddingPaymentStatus;
      adminNotes: string;
    }>
  ) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/orders/${encodeURIComponent(orderId)}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Failed to update order.', 'error');
        return;
      }
      pushToast('Wedding order updated successfully.', 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const updateInvitationStatus = async (
    invId: string,
    status: WeddingInvitationStatus,
    durationDays?: number
  ) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/invitations/${encodeURIComponent(invId)}/status`, {
        method: 'POST',
        body: JSON.stringify({ status, durationDays }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not update invitation status.', 'error');
        return;
      }
      pushToast(`Invitation marked as ${status.replace('_', ' ')}.`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const toggleTemplateFlag = async (
    tpl: WeddingTemplate,
    patch: Partial<Pick<WeddingTemplate, 'active' | 'featured'>>
  ) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/templates/${encodeURIComponent(tpl.id)}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        pushToast('Could not update template.', 'error');
        return;
      }
      pushToast(`Template "${tpl.name}" updated.`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const saveEditedTemplate = async () => {
    if (!editingTemplate) return;
    setSaving(true);
    try {
      const res = await api(
        `/api/admin/wedding/templates/${encodeURIComponent(editingTemplate.id)}`,
        {
          method: 'PUT',
          body: JSON.stringify(editingTemplate),
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not save template.', 'error');
        return;
      }
      pushToast('Template saved.', 'success');
      setEditingTemplate(null);
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const createTemplate = async () => {
    if (!newTpl.name.trim()) {
      pushToast('Please enter a template name.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/api/admin/wedding/templates', {
        method: 'POST',
        body: JSON.stringify(newTpl),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not create template.', 'error');
        return;
      }
      pushToast('New wedding template created.', 'success');
      setNewTpl(EMPTY_NEW_TEMPLATE);
      setAddingTemplate(false);
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteTemplate = async (tpl: WeddingTemplate) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/templates/${encodeURIComponent(tpl.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        pushToast('Failed to delete template.', 'error');
        return;
      }
      pushToast(`Deleted template "${tpl.name}".`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const toggleCategory = async (cat: WeddingCategory) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/categories/${encodeURIComponent(cat.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !cat.active }),
      });
      if (!res.ok) {
        pushToast('Failed to update category.', 'error');
        return;
      }
      pushToast(`Category "${cat.name}" ${!cat.active ? 'activated' : 'paused'}.`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteWish = async (wishId: string) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/wishes/${encodeURIComponent(wishId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        pushToast('Could not remove guest wish.', 'error');
        return;
      }
      pushToast('Guest wish removed.', 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteRsvp = async (rsvpId: string) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/rsvps/${encodeURIComponent(rsvpId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        pushToast('Could not delete RSVP entry.', 'error');
        return;
      }
      pushToast('RSVP entry deleted.', 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const savePackage = async (pkg: WeddingPackage) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/packages/${encodeURIComponent(pkg.id)}`, {
        method: 'PUT',
        body: JSON.stringify(pkg),
      });
      if (!res.ok) {
        pushToast('Failed to update package pricing.', 'error');
        return;
      }
      pushToast(`${pkg.name} package updated (₹${pkg.priceInr} / ${pkg.durationDays} days).`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const createPackage = async () => {
    if (!newPkg.name.trim()) {
      pushToast('Please enter a package name.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/api/admin/wedding/packages', {
        method: 'POST',
        body: JSON.stringify({
          name: newPkg.name.trim(),
          subtitle: newPkg.subtitle.trim(),
          priceInr: Number(newPkg.priceInr) || 499,
          durationDays: Number(newPkg.durationDays) || 30,
          popular: newPkg.popular,
          features: newPkg.featuresText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not create package.', 'error');
        return;
      }
      pushToast(`Created "${newPkg.name.trim()}" package.`, 'success');
      setNewPkg({
        name: '',
        subtitle: '',
        priceInr: 799,
        durationDays: 60,
        featuresText: 'Custom Digital Wedding Card\nWhatsApp Share & QR Code\nGoogle Maps Directions',
        popular: false,
      });
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const deletePackage = async (pkg: WeddingPackage) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/packages/${encodeURIComponent(pkg.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not delete package.', 'error');
        return;
      }
      pushToast(`Deleted "${pkg.name}" package.`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const createAddon = async () => {
    if (!newAddon.name.trim()) {
      pushToast('Enter an add-on name.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/api/admin/wedding/addons', {
        method: 'POST',
        body: JSON.stringify(newAddon),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Failed to create add-on.', 'error');
        return;
      }
      pushToast(`Add-on "${newAddon.name.trim()}" added.`, 'success');
      setNewAddon({ name: '', description: '', priceInr: 299, category: 'design' });
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const updateAddon = async (addon: WeddingAddon, patch: Partial<WeddingAddon>) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/addons/${encodeURIComponent(addon.id)}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        pushToast('Failed to update add-on.', 'error');
        return;
      }
      pushToast(`Updated add-on "${addon.name}".`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteAddon = async (addon: WeddingAddon) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/addons/${encodeURIComponent(addon.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        pushToast('Failed to delete add-on.', 'error');
        return;
      }
      pushToast(`Removed add-on "${addon.name}".`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const createCoupon = async () => {
    if (newCoupon.code.trim().length < 3) {
      pushToast('Coupon code must be at least 3 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/api/admin/wedding/coupons', {
        method: 'POST',
        body: JSON.stringify({
          ...newCoupon,
          maxDiscountInr:
            newCoupon.discountType === 'percent' && newCoupon.maxDiscountInr > 0
              ? newCoupon.maxDiscountInr
              : undefined,
          expiresAt: newCoupon.expiresAt || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not create coupon.', 'error');
        return;
      }
      pushToast(`Coupon ${newCoupon.code.toUpperCase()} created.`, 'success');
      setNewCoupon({
        code: '',
        description: '',
        discountType: 'percent',
        discountValue: 10,
        minOrderInr: 499,
        maxDiscountInr: 500,
        expiresAt: '',
      });
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const toggleCoupon = async (coupon: WeddingCoupon) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/coupons/${encodeURIComponent(coupon.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !coupon.active }),
      });
      if (!res.ok) {
        pushToast('Failed to update coupon.', 'error');
        return;
      }
      pushToast(`Coupon ${coupon.code} ${!coupon.active ? 'activated' : 'paused'}.`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteCoupon = async (coupon: WeddingCoupon) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/coupons/${encodeURIComponent(coupon.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        pushToast('Failed to delete coupon.', 'error');
        return;
      }
      pushToast(`Deleted coupon ${coupon.code}.`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const createTestimonial = async () => {
    if (!newTestimonial.coupleName.trim() || !newTestimonial.quote.trim()) {
      pushToast('Enter the couple name and verified customer quote.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/api/admin/wedding/testimonials', {
        method: 'POST',
        body: JSON.stringify(newTestimonial),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not add testimonial.', 'error');
        return;
      }
      pushToast('Verified couple testimonial added.', 'success');
      setNewTestimonial({ coupleName: '', city: '', templateName: '', quote: '', rating: 5 });
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const toggleTestimonial = async (item: WeddingTestimonial) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/testimonials/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !item.active }),
      });
      if (!res.ok) {
        pushToast('Could not update testimonial.', 'error');
        return;
      }
      pushToast(`Testimonial ${!item.active ? 'published' : 'hidden'}.`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteTestimonial = async (item: WeddingTestimonial) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/testimonials/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        pushToast('Could not delete testimonial.', 'error');
        return;
      }
      pushToast('Testimonial removed.', 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const createFaq = async () => {
    if (!newFaq.question.trim() || !newFaq.answer.trim()) {
      pushToast('Enter both FAQ question and answer.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/api/admin/wedding/faqs', {
        method: 'POST',
        body: JSON.stringify(newFaq),
      });
      if (!res.ok) {
        pushToast('Could not add FAQ.', 'error');
        return;
      }
      pushToast('FAQ added to wedding landing page.', 'success');
      setNewFaq({ question: '', answer: '' });
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const toggleFaq = async (faq: WeddingFaq) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/faqs/${encodeURIComponent(faq.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !faq.active }),
      });
      if (!res.ok) {
        pushToast('Could not update FAQ.', 'error');
        return;
      }
      pushToast(`FAQ ${!faq.active ? 'shown' : 'hidden'}.`, 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteFaq = async (faq: WeddingFaq) => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/wedding/faqs/${encodeURIComponent(faq.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        pushToast('Could not delete FAQ.', 'error');
        return;
      }
      pushToast('FAQ removed.', 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const saveSettings = async () => {
    if (!settingsDraft) return;
    setSaving(true);
    try {
      const res = await api('/api/admin/wedding/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsDraft),
      });
      if (!res.ok) {
        pushToast('Failed to save wedding settings.', 'error');
        return;
      }
      pushToast('Digital Wedding Invitations settings saved.', 'success');
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const openInvitationPreview = (inv: WeddingInvitation) => {
    const tpl = templateMap.get(inv.templateId) || wedding?.templates?.[0];
    if (!tpl) return;
    setPreviewPayload({ invitation: inv, template: tpl });
  };

  const openTemplatePreview = (tpl: WeddingTemplate) => {
    const sample = createSampleInvitationForTemplate(tpl);
    setPreviewPayload({ invitation: sample, template: tpl });
  };

  if (loading && !wedding) {
    return (
      <div className="py-16 flex justify-center">
        <Loader label="Loading Digital Wedding Invitations console..." />
      </div>
    );
  }

  const tabs: { id: WeddingSubTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: stats?.pendingOrders },
    { id: 'invitations', label: 'Invitations', icon: Heart, count: stats?.publishedInvitations },
    { id: 'templates', label: 'Templates', icon: Layers, count: wedding?.templates?.length },
    { id: 'code_studio', label: 'Template Code Studio', icon: Code2 },
    { id: 'payments', label: 'Payments & RSVPs', icon: CreditCard },
    { id: 'marketing', label: 'Add-ons, Coupons & Content', icon: Tag },
    { id: 'settings', label: 'Pricing & Settings', icon: Settings },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#102B66] to-[#1A3573] text-white rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[#FF9E44] text-xs font-bold uppercase tracking-widest">
            <Heart className="w-3.5 h-3.5" />
            <span>HK COMPUTERS · Digital Wedding Invitations</span>
          </div>
          <h1 className="font-heading text-xl sm:text-2xl font-extrabold mt-1">
            Wedding Invitation Admin Console
          </h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            Manage 15+ invitation templates, customer orders, UPI/Razorpay verification, live publishing & dynamic package pricing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (onNavigate ? onNavigate('/wedding-invitations') : window.location.assign('/wedding-invitations'))}
            className="!bg-white/12 !text-white hover:!bg-white/20 !border !border-white/20"
          >
            <Globe className="w-4 h-4" />
            <span>View Landing Page</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={loadOverview}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#E5EAF2] dark:border-white/12">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
                active
                  ? 'border-[#FF7A00] text-[#0B1F4D] dark:text-white bg-white dark:bg-[#0E1E3C]'
                  : 'border-transparent text-[#5B6B82] dark:text-[#94A3B8] hover:text-[#0B1F4D] dark:hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#FF7A00]' : ''}`} />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#FFF1E6] text-[#FF6A13] dark:bg-[#FF7A00]/20 dark:text-[#FF9E44] tabular-nums">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          1. OVERVIEW TAB
         ==================================================================== */}
      {subTab === 'overview' && stats && wedding && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {[
              { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, tone: 'text-[#0B1F4D] dark:text-white' },
              {
                label: 'Paid Orders',
                value:
                  stats.paidOrders ??
                  wedding.orders.filter((o) => o.paymentStatus === 'paid').length,
                icon: CheckCircle2,
                tone: 'text-emerald-600 dark:text-emerald-400',
              },
              { label: 'Pending Action', value: stats.pendingOrders, icon: Clock, tone: 'text-[#FF6A13]' },
              { label: 'Published Live', value: stats.publishedInvitations, icon: Globe, tone: 'text-teal-600 dark:text-teal-400' },
              { label: 'Paid Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: CreditCard, tone: 'text-[#0B1F4D] dark:text-white' },
              { label: 'Customers', value: stats.totalCustomers, icon: Users, tone: 'text-sky-600 dark:text-sky-400' },
              { label: 'Guest RSVPs', value: stats.totalRsvps, icon: MessageSquareHeart, tone: 'text-rose-600 dark:text-rose-400' },
              { label: 'Personalized Guests (Private)', value: stats.totalPersonalizedGuests ?? 0, icon: Crown, tone: 'text-amber-600 dark:text-amber-400' },
              { label: 'Active Reminders (Private)', value: stats.totalActiveReminders ?? 0, icon: Bell, tone: 'text-indigo-600 dark:text-indigo-400' },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Card key={kpi.label} variant="white" className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      {kpi.label}
                    </span>
                    <Icon className="w-4 h-4 text-[#FF7A00]" />
                  </div>
                  <p className={`mt-2 text-2xl font-extrabold font-heading tabular-nums ${kpi.tone}`}>
                    {kpi.value}
                  </p>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Recent Orders Queue */}
            <Card variant="white" className="lg:col-span-7 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                  Recent Wedding Orders
                </h2>
                <Button variant="ghost" size="xs" onClick={() => setSubTab('orders')}>
                  Manage All Orders
                </Button>
              </div>
              {wedding.orders.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  No customer wedding orders yet. Orders placed via <span className="font-mono">/wedding-invitations/builder</span> will appear here immediately.
                </div>
              ) : (
                <div className="divide-y divide-[#E5EAF2] dark:divide-white/10">
                  {wedding.orders.slice(0, 6).map((ord) => {
                    const inv = invitationMap.get(ord.invitationId);
                    const cust = userMap.get(ord.userId);
                    return (
                      <div key={ord.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0B1F4D] dark:text-white truncate">
                            {ord.orderNumber} · {inv ? `${inv.groomName} & ${inv.brideName}` : ord.packageName}
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            {cust?.fullName || 'Customer'} ({cust?.phone || '—'}) · ₹{ord.amountInr.toLocaleString('en-IN')} ({ord.packageName})
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${getOrderStatusBadge(ord.orderStatus)}`}>
                            {ord.orderStatus.replace('_', ' ')}
                          </span>
                          {ord.orderStatus !== 'published' && (
                            <Button
                              variant="primary"
                              size="xs"
                              disabled={saving}
                              onClick={() =>
                                updateOrder(ord.id, {
                                  orderStatus: 'published',
                                  paymentStatus: 'paid',
                                })
                              }
                            >
                              Approve & Publish
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Quick Template & Package Health */}
            <Card variant="white" className="lg:col-span-5 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                  Active Catalog & Pricing Summary
                </h2>
                <Button variant="ghost" size="xs" onClick={() => setSubTab('settings')}>
                  Edit Pricing
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {wedding.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="rounded-xl border border-[#E5EAF2] dark:border-white/12 p-3 bg-[#F8FAFD] dark:bg-[#0B1730]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0B1F4D] dark:text-white">
                        {pkg.name}
                      </span>
                      {pkg.popular && (
                        <span className="text-[10px] font-bold text-[#FF6A13]">Popular</span>
                      )}
                    </div>
                    <p className="text-lg font-extrabold text-[#FF6A13] mt-1 tabular-nums">
                      ₹{pkg.priceInr.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      {pkg.durationDays} days hosting
                    </p>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[#E5EAF2] dark:border-white/10 text-xs text-[#64748B] dark:text-[#94A3B8] space-y-1">
                <p>
                  <strong className="text-[#0B1F4D] dark:text-white">Templates Active:</strong>{' '}
                  {wedding.templates.filter((t) => t.active).length} / {wedding.templates.length}
                </p>
                <p>
                  <strong className="text-[#0B1F4D] dark:text-white">Payment Mode:</strong>{' '}
                  {wedding.settings.razorpayEnabled ? 'Razorpay + ' : ''}
                  {wedding.settings.manualUpiEnabled ? `Manual UPI (${wedding.settings.upiId})` : 'Manual UPI Off'}
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ====================================================================
          2. ORDERS MANAGEMENT TAB
         ==================================================================== */}
      {subTab === 'orders' && wedding && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by order #, couple name, customer phone, slug..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0E1E3C] text-sm"
              />
            </div>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0E1E3C] text-sm font-semibold"
            >
              <option value="all">All Order Statuses ({wedding.orders.length})</option>
              {ORDER_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <Card variant="white" className="p-10 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
              No orders match your current filter.
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((ord) => {
                const inv = invitationMap.get(ord.invitationId);
                const cust = userMap.get(ord.userId);
                const latestPay = wedding.payments.find((p) => p.orderId === ord.id);

                return (
                  <Card key={ord.id} variant="white" className="p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#F1F5F9] dark:bg-white/10 text-[#0B1F4D] dark:text-white">
                            {ord.orderNumber}
                          </span>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getOrderStatusBadge(ord.orderStatus)}`}>
                            {ord.orderStatus.replace('_', ' ')}
                          </span>
                          <span className="text-xs font-bold text-[#FF6A13]">
                            {ord.packageName} · ₹{ord.amountInr.toLocaleString('en-IN')} · {ord.durationDays}d
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">
                          {inv ? `${inv.groomName} & ${inv.brideName}` : 'Invitation Draft'}
                        </h3>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                          Customer: <strong>{cust?.fullName || 'Guest'}</strong> · {cust?.phone || '—'} · {cust?.email || '—'} · Ordered {fmtDate(ord.createdAt)}
                        </p>
                        {latestPay && (
                          <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                            Payment ({latestPay.gateway}): <span className="font-mono">{latestPay.upiUtrNumber || latestPay.transactionId || 'Pending'}</span> · Status: <strong>{latestPay.status}</strong>
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {inv && (
                          <Button variant="outline" size="xs" onClick={() => openInvitationPreview(inv)}>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview Card</span>
                          </Button>
                        )}
                        {inv?.status === 'published' && (
                          <a
                            href={`/invite/${encodeURIComponent(inv.slug)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#0B1F4D] dark:text-white hover:bg-[#F1F5F9] dark:hover:bg-white/10 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Live URL</span>
                          </a>
                        )}
                        <Button
                          variant="primary"
                          size="xs"
                          disabled={saving}
                          onClick={() =>
                            updateOrder(ord.id, {
                              orderStatus: 'published',
                              paymentStatus: 'paid',
                              adminNotes: noteDrafts[ord.id] ?? ord.adminNotes,
                            })
                          }
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Publish</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={saving}
                          onClick={() =>
                            updateOrder(ord.id, {
                              orderStatus: 'expired',
                            })
                          }
                        >
                          <span>Expire</span>
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-[#E5EAF2] dark:border-white/10">
                      <div className="md:col-span-3">
                        <label className="block text-[11px] font-bold uppercase text-[#64748B] mb-1">
                          Order Status
                        </label>
                        <select
                          value={ord.orderStatus}
                          disabled={saving}
                          onChange={(e) =>
                            updateOrder(ord.id, { orderStatus: e.target.value as WeddingOrderStatus })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-xs font-semibold"
                        >
                          {ORDER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-[11px] font-bold uppercase text-[#64748B] mb-1">
                          Payment Status
                        </label>
                        <select
                          value={ord.paymentStatus}
                          disabled={saving}
                          onChange={(e) =>
                            updateOrder(ord.id, { paymentStatus: e.target.value as WeddingPaymentStatus })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-xs font-semibold"
                        >
                          {PAYMENT_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-6 flex items-end gap-2">
                        <div className="flex-1">
                          <label className="block text-[11px] font-bold uppercase text-[#64748B] mb-1">
                            Admin Notes (Visible to team)
                          </label>
                          <input
                            type="text"
                            value={noteDrafts[ord.id] ?? ''}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [ord.id]: e.target.value }))
                            }
                            placeholder="Add UTR verification note, revision feedback..."
                            className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-xs"
                          />
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={saving}
                          onClick={() =>
                            updateOrder(ord.id, { adminNotes: noteDrafts[ord.id] ?? '' })
                          }
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          3. INVITATIONS PUBLISHING TAB
         ==================================================================== */}
      {subTab === 'invitations' && wedding && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'customer', 'demo'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setInviteFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  inviteFilter === f
                    ? 'bg-[#0B1F4D] text-white'
                    : 'bg-white dark:bg-[#0E1E3C] text-[#5B6B82] dark:text-[#CBD5E1] border border-[#DCE4F0] dark:border-white/15'
                }`}
              >
                {f === 'all' ? 'All Invitations' : f === 'customer' ? 'Customer Invitations' : 'Demo Showcase'}
              </button>
            ))}
          </div>

          <Card variant="white" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F8FAFD] dark:bg-[#0B1730] border-b border-[#E5EAF2] dark:border-white/10 text-[11px] uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">Couple & Slug</th>
                    <th className="px-4 py-3">Template</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Expiry</th>
                    <th className="px-4 py-3">Views</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF2] dark:divide-white/10">
                  {filteredInvitations.map((inv) => {
                    const tpl = templateMap.get(inv.templateId);
                    return (
                      <tr key={inv.id} className="hover:bg-[#F8FAFD]/70 dark:hover:bg-white/5">
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                            <span>
                              {inv.groomName} & {inv.brideName}
                            </span>
                            {inv.isDemo && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 text-[10px] font-bold">
                                DEMO
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-[11px] text-[#64748B]">
                            /invite/{inv.slug}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-[#172033] dark:text-[#E2E8F0]">
                            {tpl?.name || inv.templateSlug}
                          </span>
                          <div className="text-[11px] text-[#64748B] capitalize">{inv.category}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              inv.status === 'published'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                                : inv.status === 'expired'
                                ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                            }`}
                          >
                            {inv.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs tabular-nums text-[#64748B]">
                          {fmtDate(inv.expiresAt)}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold tabular-nums">
                          {inv.viewCount}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            <Button variant="ghost" size="xs" onClick={() => openInvitationPreview(inv)}>
                              <Eye className="w-3.5 h-3.5" />
                            </Button>
                            {inv.status !== 'published' ? (
                              <Button
                                variant="primary"
                                size="xs"
                                disabled={saving}
                                onClick={() => updateInvitationStatus(inv.id, 'published')}
                              >
                                Publish
                              </Button>
                            ) : (
                              <>
                                <Button
                                  variant="outline"
                                  size="xs"
                                  disabled={saving}
                                  onClick={() => updateInvitationStatus(inv.id, 'unpublished')}
                                >
                                  Unpublish
                                </Button>
                                <Button
                                  variant="outline"
                                  size="xs"
                                  disabled={saving}
                                  onClick={() => updateInvitationStatus(inv.id, 'expired')}
                                >
                                  Expire
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ====================================================================
          4. TEMPLATES & CATEGORIES TAB
         ==================================================================== */}
      {subTab === 'templates' && wedding && (
        <div className="space-y-6">
          {/* Categories Management Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {wedding.categories.map((cat) => (
              <Card key={cat.id} variant="white" className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#0B1F4D] dark:text-white truncate">
                    {cat.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">{cat.tagline}</p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => toggleCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer shrink-0 ${
                    cat.active
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {cat.active ? 'Active' : 'Hidden'}
                </button>
              </Card>
            ))}
          </div>

          {/* Template Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'hindu', 'muslim', 'christian', 'other'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTemplateCatFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer ${
                    templateCatFilter === cat
                      ? 'bg-[#0B1F4D] text-white'
                      : 'bg-white dark:bg-[#0E1E3C] text-[#5B6B82] dark:text-[#CBD5E1] border border-[#DCE4F0] dark:border-white/15'
                  }`}
                >
                  {cat === 'all' ? `All Templates (${wedding.templates.length})` : `${cat} Wedding`}
                </button>
              ))}
            </div>
            <Button variant="primary" size="sm" onClick={() => setAddingTemplate(true)}>
              <Plus className="w-4 h-4" />
              <span>Add New Template</span>
            </Button>
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTemplates.map((tpl) => (
              <Card key={tpl.id} variant="white" className="overflow-hidden flex flex-col">
                <div
                  className="h-28 relative p-4 flex flex-col justify-between text-white"
                  style={{
                    background: `linear-gradient(135deg, ${tpl.primaryColor} 0%, ${tpl.secondaryColor} 100%)`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-black/30 text-[10px] font-bold uppercase tracking-wider">
                      {tpl.category} · {tpl.tier}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        title="Toggle Featured"
                        onClick={() => toggleTemplateFlag(tpl, { featured: !tpl.featured })}
                        className={`p-1.5 rounded-lg cursor-pointer ${
                          tpl.featured ? 'bg-amber-400 text-[#0B1F4D]' : 'bg-black/25 text-white/80 hover:bg-black/40'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleTemplateFlag(tpl, { active: !tpl.active })}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                          tpl.active ? 'bg-emerald-500 text-white' : 'bg-black/45 text-white/80'
                        }`}
                      >
                        {tpl.active ? 'Active' : 'Inactive'}
                      </button>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-extrabold leading-tight">
                      {tpl.name}
                    </h3>
                    <p className="text-[11px] text-white/85 truncate">{tpl.layoutStyle}</p>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#5B6B82] dark:text-[#CBD5E1] line-clamp-2">
                      {tpl.description || tpl.tagline}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2 text-[11px] font-mono text-[#64748B]">
                      <span
                        className="w-4 h-4 rounded-full border border-black/10"
                        style={{ backgroundColor: tpl.primaryColor }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-black/10"
                        style={{ backgroundColor: tpl.secondaryColor }}
                      />
                      <span className="truncate">/{tpl.slug}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E5EAF2] dark:border-white/10">
                    <Button variant="outline" size="xs" onClick={() => openTemplatePreview(tpl)}>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </Button>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          setCodeStudioTemplateId(tpl.id);
                          setSubTab('code_studio');
                        }}
                        title="Open in Template Code Studio"
                      >
                        <Code2 className="w-3.5 h-3.5 text-amber-500" />
                        <span>Code</span>
                      </Button>
                      <Button variant="ghost" size="xs" onClick={() => setEditingTemplate({ ...tpl })}>
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={saving}
                        onClick={() => deleteTemplate(tpl)}
                        className="!text-rose-600 hover:!bg-rose-50 dark:hover:!bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ====================================================================
          4B. TEMPLATE CODE STUDIO (FULL CODE IDE, LIVE PREVIEW & VERSIONING)
         ==================================================================== */}
      {subTab === 'code_studio' && (
        <WeddingTemplateCodeStudio
          api={api}
          initialTemplateId={codeStudioTemplateId}
          onTemplatesChanged={() => void loadOverview()}
        />
      )}

      {/* ====================================================================
          5. PAYMENTS, RSVPs & GUEST WISHES TAB
         ==================================================================== */}
      {subTab === 'payments' && wedding && (
        <div className="space-y-6">
          {/* Payments Log */}
          <Card variant="white" className="overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5EAF2] dark:border-white/10">
              <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                Wedding Order Payments ({wedding.payments.length})
              </h2>
            </div>
            {wedding.payments.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#64748B]">
                No Razorpay or Manual UPI QR transactions recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFD] dark:bg-[#0B1730] text-[11px] uppercase text-[#64748B]">
                    <tr>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">Gateway</th>
                      <th className="px-4 py-3">Transaction / UTR</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF2] dark:divide-white/10">
                    {wedding.payments.map((pay) => {
                      const ord = wedding.orders.find((o) => o.id === pay.orderId);
                      return (
                        <tr key={pay.id}>
                          <td className="px-4 py-3 font-mono font-bold">
                            {ord?.orderNumber || pay.orderId}
                          </td>
                          <td className="px-4 py-3 capitalize font-semibold">
                            {pay.gateway.replace('_', ' ')}
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {pay.upiUtrNumber || pay.transactionId || '—'}
                          </td>
                          <td className="px-4 py-3 font-bold tabular-nums">
                            ₹{pay.amountInr.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                pay.status === 'paid'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {pay.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-[#64748B]">{fmtDate(pay.createdAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* RSVPs */}
            <Card variant="white" className="p-5 space-y-3">
              <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                Guest RSVPs ({wedding.rsvps.length})
              </h2>
              {wedding.rsvps.length === 0 ? (
                <p className="text-xs text-[#64748B] py-4">No RSVPs submitted yet.</p>
              ) : (
                <div className="divide-y divide-[#E5EAF2] dark:divide-white/10 max-h-80 overflow-y-auto">
                  {wedding.rsvps.map((r) => {
                    const inv = invitationMap.get(r.invitationId);
                    return (
                      <div key={r.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold text-[#0B1F4D] dark:text-white">
                            {r.guestName} · <span className="capitalize text-[#FF6A13]">{r.attendance.replace('_', ' ')}</span> ({r.guestCount} guests)
                          </p>
                          <p className="text-[#64748B]">
                            {inv ? `${inv.groomName} & ${inv.brideName}` : r.invitationId}
                            {r.guestPhone ? ` · ${r.guestPhone}` : ''}
                          </p>
                          {r.selectedEvents && r.selectedEvents.length > 0 && (
                            <p className="text-[11px] text-[#64748B] mt-0.5">
                              Events: {r.selectedEvents.join(', ')}
                            </p>
                          )}
                          {r.message && <p className="italic text-[#5B6B82] mt-0.5">"{r.message}"</p>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] text-[#64748B]">{fmtDate(r.createdAt)}</span>
                          <Button
                            variant="ghost"
                            size="xs"
                            disabled={saving}
                            onClick={() => deleteRsvp(r.id)}
                            className="!text-rose-600"
                            title="Delete RSVP"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Guest Wishes Moderation */}
            <Card variant="white" className="p-5 space-y-3">
              <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                Guest Blessings & Wishes Moderation ({wedding.guestMessages.length})
              </h2>
              {wedding.guestMessages.length === 0 ? (
                <p className="text-xs text-[#64748B] py-4">No guest wishes yet.</p>
              ) : (
                <div className="divide-y divide-[#E5EAF2] dark:divide-white/10 max-h-80 overflow-y-auto">
                  {wedding.guestMessages.map((w) => {
                    const inv = invitationMap.get(w.invitationId);
                    return (
                      <div key={w.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold text-[#0B1F4D] dark:text-white">
                            {w.guestName}
                          </p>
                          <p className="text-[#475569] dark:text-[#CBD5E1] mt-0.5">{w.message}</p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            {inv ? `${inv.groomName} & ${inv.brideName}` : w.invitationId} · {fmtDate(w.createdAt)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="xs"
                          disabled={saving}
                          onClick={() => deleteWish(w.id)}
                          className="!text-rose-600 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* ====================================================================
          6. PRICING PACKAGES & MODULE SETTINGS TAB
         ==================================================================== */}
      {subTab === 'settings' && settingsDraft && (
        <div className="space-y-6">
          {/* Dynamic Pricing Packages */}
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">
              Configurable Pricing Packages & Hosting Durations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pkgDrafts.map((pkg, idx) => (
                <Card key={pkg.id} variant="white" className="p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={pkg.name}
                      onChange={(e) => {
                        const next = [...pkgDrafts];
                        next[idx] = { ...pkg, name: e.target.value };
                        setPkgDrafts(next);
                      }}
                      className="font-heading text-base font-extrabold bg-transparent border-b border-dashed border-[#DCE4F0] dark:border-white/20 focus:outline-none text-[#0B1F4D] dark:text-white"
                    />
                    <span className="text-[11px] uppercase font-mono text-[#64748B]">{pkg.slug}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#64748B] mb-1">
                        Price (INR ₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={pkg.priceInr}
                        onChange={(e) => {
                          const next = [...pkgDrafts];
                          next[idx] = { ...pkg, priceInr: Number(e.target.value) || 0 };
                          setPkgDrafts(next);
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm font-bold tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#64748B] mb-1">
                        Hosting Validity (Days)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={pkg.durationDays}
                        onChange={(e) => {
                          const next = [...pkgDrafts];
                          next[idx] = { ...pkg, durationDays: Number(e.target.value) || 30 };
                          setPkgDrafts(next);
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm font-bold tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#64748B] mb-1">
                      Features (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={pkg.features.join('\n')}
                      onChange={(e) => {
                        const next = [...pkgDrafts];
                        next[idx] = {
                          ...pkg,
                          features: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                        };
                        setPkgDrafts(next);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pkg.popular}
                        onChange={(e) => {
                          const next = [...pkgDrafts];
                          next[idx] = { ...pkg, popular: e.target.checked };
                          setPkgDrafts(next);
                        }}
                      />
                      <span>Popular Badge</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pkg.active}
                        onChange={(e) => {
                          const next = [...pkgDrafts];
                          next[idx] = { ...pkg, active: e.target.checked };
                          setPkgDrafts(next);
                        }}
                      />
                      <span>Active</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-amber-700 dark:text-amber-300">
                      <input
                        type="checkbox"
                        checked={Boolean(pkg.allowPersonalizedGuests)}
                        onChange={(e) => {
                          const next = [...pkgDrafts];
                          next[idx] = { ...pkg, allowPersonalizedGuests: e.target.checked };
                          setPkgDrafts(next);
                        }}
                      />
                      <span>Personalized Guest Invites</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-sky-700 dark:text-sky-300">
                      <input
                        type="checkbox"
                        checked={Boolean(pkg.allowGuestReminders)}
                        onChange={(e) => {
                          const next = [...pkgDrafts];
                          next[idx] = { ...pkg, allowGuestReminders: e.target.checked };
                          setPkgDrafts(next);
                        }}
                      />
                      <span>Guest Reminders</span>
                    </label>
                  </div>

                  <div className="pt-2 border-t border-[#E5EAF2] dark:border-white/10 flex items-center justify-between gap-2">
                    <Button
                      variant="ghost"
                      size="xs"
                      disabled={saving || pkgDrafts.length <= 1}
                      onClick={() => deletePackage(pkg)}
                      className="!text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </Button>
                    <Button variant="primary" size="sm" disabled={saving} onClick={() => savePackage(pkg)}>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save {pkg.name}</span>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {/* Create New Pricing Package */}
            <Card variant="white" className="p-5 space-y-4 border-dashed">
              <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#FF7A00]" />
                <span>Add New Pricing Package</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="Package Name (e.g. Signature)"
                  value={newPkg.name}
                  onChange={(e) => setNewPkg({ ...newPkg, name: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
                <input
                  type="text"
                  placeholder="Short Subtitle"
                  value={newPkg.subtitle}
                  onChange={(e) => setNewPkg({ ...newPkg, subtitle: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Price (INR)"
                  value={newPkg.priceInr}
                  onChange={(e) => setNewPkg({ ...newPkg, priceInr: Number(e.target.value) || 0 })}
                  className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Hosting Days"
                  value={newPkg.durationDays}
                  onChange={(e) => setNewPkg({ ...newPkg, durationDays: Number(e.target.value) || 30 })}
                  className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Features (one per line)"
                value={newPkg.featuresText}
                onChange={(e) => setNewPkg({ ...newPkg, featuresText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-xs"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newPkg.popular}
                    onChange={(e) => setNewPkg({ ...newPkg, popular: e.target.checked })}
                  />
                  <span>Mark as Popular</span>
                </label>
                <Button variant="primary" size="sm" disabled={saving} onClick={createPackage}>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Package</span>
                </Button>
              </div>
            </Card>
          </div>

          {/* Payment & Brand Settings */}
          <Card variant="white" className="p-6 space-y-5">
            <div>
              <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">
                Hybrid Payment Gateway & Publishing Settings
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Razorpay secret key is kept exclusively in server environment variables (<code className="font-mono">RAZORPAY_KEY_SECRET</code>) and never stored in browser state.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#0B1F4D] dark:text-white mb-1">
                  Product Brand Title
                </label>
                <input
                  type="text"
                  value={settingsDraft.brandTitle}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, brandTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1F4D] dark:text-white mb-1">
                  Public Base URL
                </label>
                <input
                  type="url"
                  value={settingsDraft.publicBaseUrl}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, publicBaseUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1F4D] dark:text-white mb-1">
                  WhatsApp Support Number (with country code)
                </label>
                <input
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1F4D] dark:text-white mb-1">
                  Support Email
                </label>
                <input
                  type="email"
                  value={settingsDraft.supportEmail}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, supportEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1F4D] dark:text-white mb-1">
                  Manual UPI ID (QR Fallback)
                </label>
                <input
                  type="text"
                  value={settingsDraft.upiId}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, upiId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1F4D] dark:text-white mb-1">
                  UPI Payee Name
                </label>
                <input
                  type="text"
                  value={settingsDraft.upiPayeeName}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, upiPayeeName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#0B1F4D] dark:text-white mb-1">
                  Razorpay Key ID (Public Key — e.g. rzp_live_xxxx)
                </label>
                <input
                  type="text"
                  value={settingsDraft.razorpayKeyId}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, razorpayKeyId: e.target.value })}
                  placeholder="rzp_live_..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] text-sm font-mono"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2 text-xs font-bold text-[#0B1F4D] dark:text-white">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.razorpayEnabled}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, razorpayEnabled: e.target.checked })
                  }
                />
                <span>Enable Razorpay Checkout</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.manualUpiEnabled}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, manualUpiEnabled: e.target.checked })
                  }
                />
                <span>Enable Manual UPI QR + UTR Fallback</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.autoPublishOnVerifiedPayment}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      autoPublishOnVerifiedPayment: e.target.checked,
                    })
                  }
                />
                <span>Auto-Publish on Verified Razorpay Payment</span>
              </label>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E5EAF2] dark:border-white/10">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <AlertCircle className="w-4 h-4 text-[#FF7A00] shrink-0" />
                <span>Manual UPI payments always require admin approval before publishing.</span>
              </div>
              <Button variant="primary" size="md" disabled={saving} onClick={saveSettings}>
                <Save className="w-4 h-4" />
                <span>Save Settings</span>
              </Button>
            </div>
          </Card>

          {/* Personalized Guest Invitations, Languages, Reminders & Default WhatsApp Templates */}
          {settingsDraft.guestManagement && (
            <Card variant="white" className="p-6 space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#FF7A00]" />
                  <span>Personalized Guest Invitations, Languages &amp; Reminder Settings</span>
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Configure global feature availability, invitation languages, expiry grace period, and editable default Hindi/English WhatsApp messages. Customer guest contact lists remain strictly private to each customer.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-bold text-[#0B1F4D] dark:text-white">
                <label className="rounded-xl border border-[#DCE4F0] dark:border-white/15 p-3 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.guestManagement.personalizedInvitesEnabled}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestManagement: {
                          ...settingsDraft.guestManagement!,
                          personalizedInvitesEnabled: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Enable Personalized Guest Invites</span>
                </label>
                <label className="rounded-xl border border-[#DCE4F0] dark:border-white/15 p-3 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.guestManagement.rsvpGlobalEnabled}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestManagement: {
                          ...settingsDraft.guestManagement!,
                          rsvpGlobalEnabled: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Enable RSVP Globally</span>
                </label>
                <label className="rounded-xl border border-[#DCE4F0] dark:border-white/15 p-3 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.guestManagement.reminderSystemEnabled}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestManagement: {
                          ...settingsDraft.guestManagement!,
                          reminderSystemEnabled: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Enable Guest Reminders</span>
                </label>
                <label className="rounded-xl border border-[#DCE4F0] dark:border-white/15 p-3 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.guestManagement.bulkRemindersEnabled}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestManagement: {
                          ...settingsDraft.guestManagement!,
                          bulkRemindersEnabled: e.target.checked,
                        },
                      })
                    }
                  />
                  <span>Enable Bulk Reminder Workflow</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1.5">
                    Enabled Invitation Languages
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(['English', 'Hindi', 'Hinglish', 'Urdu + English'] as WeddingLanguage[]).map(
                      (lng) => {
                        const active = (
                          settingsDraft.guestManagement?.enabledLanguages || []
                        ).includes(lng);
                        return (
                          <label
                            key={lng}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE4F0] dark:border-white/15 cursor-pointer font-semibold"
                          >
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={(e) => {
                                const current =
                                  settingsDraft.guestManagement?.enabledLanguages || [];
                                const next = e.target.checked
                                  ? Array.from(new Set([...current, lng]))
                                  : current.filter((x) => x !== lng);
                                setSettingsDraft({
                                  ...settingsDraft,
                                  guestManagement: {
                                    ...settingsDraft.guestManagement!,
                                    enabledLanguages: next.length > 0 ? next : ['English'],
                                  },
                                });
                              }}
                            />
                            <span>{lng}</span>
                          </label>
                        );
                      }
                    )}
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">
                    Default Invitation Expiry Grace Period (Days)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={settingsDraft.defaultExpiryGraceDays ?? 7}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        defaultExpiryGraceDays: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-40 px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">
                    Default WhatsApp Invitation Message (English)
                  </label>
                  <textarea
                    rows={4}
                    value={settingsDraft.guestManagement.defaultWhatsappMessageEn}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestManagement: {
                          ...settingsDraft.guestManagement!,
                          defaultWhatsappMessageEn: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">
                    Default WhatsApp Invitation Message (Hindi)
                  </label>
                  <textarea
                    rows={4}
                    value={settingsDraft.guestManagement.defaultWhatsappMessageHi}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestManagement: {
                          ...settingsDraft.guestManagement!,
                          defaultWhatsappMessageHi: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">
                    Default WhatsApp Reminder Message (English)
                  </label>
                  <textarea
                    rows={4}
                    value={settingsDraft.guestManagement.defaultReminderMessageEn}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestManagement: {
                          ...settingsDraft.guestManagement!,
                          defaultReminderMessageEn: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">
                    Default WhatsApp Reminder Message (Hindi)
                  </label>
                  <textarea
                    rows={4}
                    value={settingsDraft.guestManagement.defaultReminderMessageHi}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        guestManagement: {
                          ...settingsDraft.guestManagement!,
                          defaultReminderMessageHi: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E5EAF2] dark:border-white/10 text-xs">
                <span className="text-[#64748B]">
                  Placeholders: <code className="font-mono">[GUEST_NAME]</code>,{' '}
                  <code className="font-mono">[PERSONALIZED_INVITATION_LINK]</code>,{' '}
                  <code className="font-mono">[COUPLE_NAME]</code>
                </span>
                <Button variant="primary" size="sm" disabled={saving} onClick={saveSettings}>
                  <Save className="w-4 h-4" />
                  <span>Save Guest &amp; Reminder Settings</span>
                </Button>
              </div>
            </Card>
          )}

          {/* Landing Page Copy & Transparent Policies */}
          {settingsDraft.landing && (
            <Card variant="white" className="p-6 space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">
                  Landing Page Headlines & Transparent Policies
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Control hero headlines, delivery timelines, editing/hosting/refund policies, and final CTA text displayed on the Digital Wedding Invitations page.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">Hero Headline</label>
                  <input
                    type="text"
                    value={settingsDraft.landing.heroHeadline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        landing: { ...settingsDraft.landing!, heroHeadline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">Hero Subheadline</label>
                  <input
                    type="text"
                    value={settingsDraft.landing.heroSubheadline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        landing: { ...settingsDraft.landing!, heroSubheadline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">Delivery Timeline Policy</label>
                  <textarea
                    rows={2}
                    value={settingsDraft.landing.deliveryTimeline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        landing: { ...settingsDraft.landing!, deliveryTimeline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">Editing & Revisions Policy</label>
                  <textarea
                    rows={2}
                    value={settingsDraft.landing.editingPolicy}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        landing: { ...settingsDraft.landing!, editingPolicy: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">Hosting Validity Policy</label>
                  <textarea
                    rows={2}
                    value={settingsDraft.landing.hostingPolicy}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        landing: { ...settingsDraft.landing!, hostingPolicy: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">Refund Policy Summary</label>
                  <textarea
                    rows={2}
                    value={settingsDraft.landing.refundPolicySummary}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        landing: { ...settingsDraft.landing!, refundPolicySummary: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">Final CTA Headline</label>
                  <input
                    type="text"
                    value={settingsDraft.landing.finalCtaHeadline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        landing: { ...settingsDraft.landing!, finalCtaHeadline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B1F4D] dark:text-white mb-1">Final CTA Subheadline</label>
                  <input
                    type="text"
                    value={settingsDraft.landing.finalCtaSubheadline}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        landing: { ...settingsDraft.landing!, finalCtaSubheadline: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2 border-t border-[#E5EAF2] dark:border-white/10">
                <Button variant="primary" size="sm" disabled={saving} onClick={saveSettings}>
                  <Save className="w-4 h-4" />
                  <span>Save Landing Copy & Policies</span>
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ====================================================================
          7. ADD-ONS, COUPONS, TESTIMONIALS & FAQS TAB
         ==================================================================== */}
      {subTab === 'marketing' && wedding && (
        <div className="space-y-6">
          {/* 7A. Configurable Add-ons */}
          <Card variant="white" className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#FF7A00]" />
                  <span>Optional Add-ons ({(wedding.addons || []).length})</span>
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Customers can select active add-ons during checkout; pricing is enforced server-side.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(wedding.addons || []).map((addon) => (
                <div
                  key={addon.id}
                  className="rounded-xl border border-[#E5EAF2] dark:border-white/12 p-3.5 flex flex-col justify-between gap-3 bg-[#F8FAFD] dark:bg-[#0B1730]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#0B1F4D] dark:text-white">{addon.name}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">{addon.description}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white dark:bg-white/10 text-[#64748B]">
                      {addon.category}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5EAF2] dark:border-white/10">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#64748B]">₹</span>
                      <input
                        type="number"
                        min={0}
                        value={addonPriceDrafts[addon.id] ?? addon.priceInr}
                        onChange={(e) =>
                          setAddonPriceDrafts((prev) => ({
                            ...prev,
                            [addon.id]: Number(e.target.value) || 0,
                          }))
                        }
                        className="w-24 px-2 py-1 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0E1E3C] text-xs font-bold tabular-nums"
                      />
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={saving}
                        onClick={() =>
                          updateAddon(addon, { priceInr: addonPriceDrafts[addon.id] ?? addon.priceInr })
                        }
                      >
                        <Save className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={saving}
                        onClick={() => updateAddon(addon, { active: !addon.active })}
                      >
                        {addon.active ? 'Active' : 'Paused'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={saving}
                        onClick={() => deleteAddon(addon)}
                        className="!text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Add-on */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-3 border-t border-[#E5EAF2] dark:border-white/10 text-xs">
              <input
                type="text"
                placeholder="New Add-on Name"
                value={newAddon.name}
                onChange={(e) => setNewAddon({ ...newAddon, name: e.target.value })}
                className="md:col-span-3 px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
              />
              <input
                type="text"
                placeholder="Short description"
                value={newAddon.description}
                onChange={(e) => setNewAddon({ ...newAddon, description: e.target.value })}
                className="md:col-span-4 px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
              />
              <select
                value={newAddon.category}
                onChange={(e) =>
                  setNewAddon({ ...newAddon, category: e.target.value as WeddingAddon['category'] })
                }
                className="md:col-span-2 px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
              >
                <option value="design">Design</option>
                <option value="content">Content</option>
                <option value="hosting">Hosting</option>
                <option value="media">Media</option>
              </select>
              <input
                type="number"
                min={0}
                placeholder="Price ₹"
                value={newAddon.priceInr}
                onChange={(e) => setNewAddon({ ...newAddon, priceInr: Number(e.target.value) || 0 })}
                className="md:col-span-1 px-2 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
              />
              <div className="md:col-span-2 flex justify-end">
                <Button variant="primary" size="sm" disabled={saving} onClick={createAddon} className="w-full">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </Button>
              </div>
            </div>
          </Card>

          {/* 7B. Promo Coupons */}
          <Card variant="white" className="p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                <Ticket className="w-4 h-4 text-[#FF7A00]" />
                <span>Promo & Discount Coupons ({(wedding.coupons || []).length})</span>
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Validated live at checkout and enforced server-side when creating customer orders.
              </p>
            </div>

            {(wedding.coupons || []).length === 0 ? (
              <p className="text-xs text-[#64748B]">No active promo coupons created yet.</p>
            ) : (
              <div className="divide-y divide-[#E5EAF2] dark:divide-white/10">
                {(wedding.coupons || []).map((c) => (
                  <div key={c.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-mono font-extrabold text-sm text-[#0B1F4D] dark:text-white">
                        {c.code}
                      </span>
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                        {c.discountType === 'flat' ? `₹${c.discountValue} OFF` : `${c.discountValue}% OFF`}
                      </span>
                      <p className="text-[#64748B] mt-0.5">
                        {c.description || 'Discount coupon'} · Min ₹{c.minOrderInr} · Used {c.usageCount}x
                        {c.expiresAt ? ` · Expires ${fmtDate(c.expiresAt)}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button variant="ghost" size="xs" disabled={saving} onClick={() => toggleCoupon(c)}>
                        {c.active ? 'Active' : 'Paused'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={saving}
                        onClick={() => deleteCoupon(c)}
                        className="!text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-6 gap-2.5 pt-3 border-t border-[#E5EAF2] dark:border-white/10 text-xs">
              <input
                type="text"
                placeholder="CODE (e.g. SHUBH10)"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730] font-mono uppercase"
              />
              <select
                value={newCoupon.discountType}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, discountType: e.target.value as 'percent' | 'flat' })
                }
                className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
              >
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
              <input
                type="number"
                min={1}
                placeholder="Value"
                value={newCoupon.discountValue}
                onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) || 1 })}
                className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
              />
              <input
                type="number"
                min={0}
                placeholder="Min Order ₹"
                value={newCoupon.minOrderInr}
                onChange={(e) => setNewCoupon({ ...newCoupon, minOrderInr: Number(e.target.value) || 0 })}
                className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
              />
              <input
                type="text"
                placeholder="Description"
                value={newCoupon.description}
                onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
              />
              <Button variant="primary" size="sm" disabled={saving} onClick={createCoupon}>
                <Plus className="w-3.5 h-3.5" />
                <span>Create</span>
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 7C. Genuine Testimonials */}
            <Card variant="white" className="p-5 space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                  <Quote className="w-4 h-4 text-[#FF7A00]" />
                  <span>Genuine Couple Testimonials ({(wedding.testimonials || []).length})</span>
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Empty by default — the testimonials section remains hidden on the landing page until you publish verified real couple feedback.
                </p>
              </div>

              {(wedding.testimonials || []).length > 0 && (
                <div className="divide-y divide-[#E5EAF2] dark:divide-white/10 max-h-60 overflow-y-auto">
                  {(wedding.testimonials || []).map((t) => (
                    <div key={t.id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-[#0B1F4D] dark:text-white">
                          {t.coupleName} {t.city ? `· ${t.city}` : ''} ({t.rating}★)
                        </p>
                        <p className="text-[#475569] dark:text-[#CBD5E1] mt-0.5 italic">"{t.quote}"</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant="ghost" size="xs" disabled={saving} onClick={() => toggleTestimonial(t)}>
                          {t.active ? 'Visible' : 'Hidden'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          disabled={saving}
                          onClick={() => deleteTestimonial(t)}
                          className="!text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2.5 pt-3 border-t border-[#E5EAF2] dark:border-white/10 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Couple Name (verified customer)"
                    value={newTestimonial.coupleName}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, coupleName: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                  <input
                    type="text"
                    placeholder="City (e.g. Jaipur)"
                    value={newTestimonial.city}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, city: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Verified customer quote..."
                  value={newTestimonial.quote}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
                <div className="flex justify-end">
                  <Button variant="primary" size="sm" disabled={saving} onClick={createTestimonial}>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Genuine Review</span>
                  </Button>
                </div>
              </div>
            </Card>

            {/* 7D. Dynamic FAQs */}
            <Card variant="white" className="p-5 space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#FF7A00]" />
                  <span>Landing Page FAQs ({(wedding.faqs || []).length})</span>
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Manage frequently asked questions displayed on the Wedding Invitations page.
                </p>
              </div>

              <div className="divide-y divide-[#E5EAF2] dark:divide-white/10 max-h-60 overflow-y-auto">
                {(wedding.faqs || []).map((f) => (
                  <div key={f.id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B1F4D] dark:text-white">{f.question}</p>
                      <p className="text-[#64748B] mt-0.5">{f.answer}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button variant="ghost" size="xs" disabled={saving} onClick={() => toggleFaq(f)}>
                        {f.active ? 'Visible' : 'Hidden'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={saving}
                        onClick={() => deleteFaq(f)}
                        className="!text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#E5EAF2] dark:border-white/10 text-xs">
                <input
                  type="text"
                  placeholder="FAQ Question"
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
                <textarea
                  rows={2}
                  placeholder="Clear, transparent answer..."
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
                <div className="flex justify-end">
                  <Button variant="primary" size="sm" disabled={saving} onClick={createFaq}>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add FAQ</span>
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ====================================================================
          LIVE INVITATION PREVIEW MODAL
         ==================================================================== */}
      {previewPayload && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white dark:bg-[#0A1730] rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-[#E5EAF2] dark:border-white/12 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                  Preview: {previewPayload.invitation.groomName} & {previewPayload.invitation.brideName}
                </p>
                <p className="text-xs text-[#64748B]">
                  Template: {previewPayload.template.name} ({previewPayload.template.category})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPayload(null)}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <WeddingInvitationRenderer
                invitation={previewPayload.invitation}
                template={previewPayload.template}
                previewMode
              />
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          EDIT TEMPLATE MODAL
         ==================================================================== */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-extrabold text-[#0B1F4D] dark:text-white">
                Edit Template
              </h3>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold mb-1">Template Name</label>
                <input
                  type="text"
                  value={editingTemplate.name}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <select
                    value={editingTemplate.category}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        category: e.target.value as WeddingCategorySlug,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  >
                    <option value="hindu">Hindu Wedding</option>
                    <option value="muslim">Muslim Wedding</option>
                    <option value="christian">Christian Wedding</option>
                    <option value="other">Other / Modern</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Package Tier</label>
                  <select
                    value={editingTemplate.tier}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        tier: e.target.value as WeddingPackageTier,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  >
                    <option value="basic">Basic</option>
                    <option value="premium">Premium</option>
                    <option value="royal">Royal</option>
                    <option value="luxury">Luxury</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Marketplace Badge</label>
                  <select
                    value={editingTemplate.badge || ''}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        badge: e.target.value as WeddingTemplateBadge,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  >
                    <option value="">None</option>
                    <option value="Trending">Trending</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="New Design">New Design</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Default Opening Experience</label>
                  <select
                    value={editingTemplate.defaultOpening || 'envelope'}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        defaultOpening: e.target.value as WeddingOpeningStyle,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  >
                    {WEDDING_OPENING_EXPERIENCES.map((op) => (
                      <option key={op.id} value={op.id}>
                        {op.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Primary Color</label>
                  <input
                    type="color"
                    value={editingTemplate.primaryColor}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, primaryColor: e.target.value })
                    }
                    className="w-full h-10 rounded-lg border border-[#DCE4F0] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Accent Color</label>
                  <input
                    type="color"
                    value={editingTemplate.secondaryColor}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, secondaryColor: e.target.value })
                    }
                    className="w-full h-10 rounded-lg border border-[#DCE4F0] cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Default Blessing Header</label>
                <input
                  type="text"
                  value={editingTemplate.blessingText}
                  onChange={(e) =>
                    setEditingTemplate({ ...editingTemplate, blessingText: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Tagline</label>
                <input
                  type="text"
                  value={editingTemplate.tagline}
                  onChange={(e) =>
                    setEditingTemplate({ ...editingTemplate, tagline: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingTemplate.description}
                  onChange={(e) =>
                    setEditingTemplate({ ...editingTemplate, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setEditingTemplate(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" disabled={saving} onClick={saveEditedTemplate}>
                <Save className="w-3.5 h-3.5" />
                <span>Save Template</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          ADD NEW TEMPLATE MODAL
         ==================================================================== */}
      {addingTemplate && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-extrabold text-[#0B1F4D] dark:text-white">
                Add New Wedding Template
              </h3>
              <button
                type="button"
                onClick={() => setAddingTemplate(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold mb-1">Template Name *</label>
                <input
                  type="text"
                  value={newTpl.name}
                  onChange={(e) => setNewTpl({ ...newTpl, name: e.target.value })}
                  placeholder="e.g. Udaipur Palace Heritage"
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <select
                    value={newTpl.category}
                    onChange={(e) =>
                      setNewTpl({ ...newTpl, category: e.target.value as WeddingCategorySlug })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  >
                    <option value="hindu">Hindu Wedding</option>
                    <option value="muslim">Muslim Wedding</option>
                    <option value="christian">Christian Wedding</option>
                    <option value="other">Other / Modern</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Tier</label>
                  <select
                    value={newTpl.tier}
                    onChange={(e) =>
                      setNewTpl({ ...newTpl, tier: e.target.value as WeddingPackageTier })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  >
                    <option value="basic">Basic</option>
                    <option value="premium">Premium</option>
                    <option value="royal">Royal</option>
                    <option value="luxury">Luxury</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Marketplace Badge</label>
                  <select
                    value={newTpl.badge}
                    onChange={(e) =>
                      setNewTpl({ ...newTpl, badge: e.target.value as WeddingTemplateBadge })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  >
                    <option value="">None</option>
                    <option value="Trending">Trending</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="New Design">New Design</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Default Opening</label>
                  <select
                    value={newTpl.defaultOpening}
                    onChange={(e) =>
                      setNewTpl({ ...newTpl, defaultOpening: e.target.value as WeddingOpeningStyle })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                  >
                    {WEDDING_OPENING_EXPERIENCES.map((op) => (
                      <option key={op.id} value={op.id}>
                        {op.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Primary Color</label>
                  <input
                    type="color"
                    value={newTpl.primaryColor}
                    onChange={(e) => setNewTpl({ ...newTpl, primaryColor: e.target.value })}
                    className="w-full h-10 rounded-lg border border-[#DCE4F0] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Accent Color</label>
                  <input
                    type="color"
                    value={newTpl.secondaryColor}
                    onChange={(e) => setNewTpl({ ...newTpl, secondaryColor: e.target.value })}
                    className="w-full h-10 rounded-lg border border-[#DCE4F0] cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Blessing Text</label>
                <input
                  type="text"
                  value={newTpl.blessingText}
                  onChange={(e) => setNewTpl({ ...newTpl, blessingText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Tagline</label>
                <input
                  type="text"
                  value={newTpl.tagline}
                  onChange={(e) => setNewTpl({ ...newTpl, tagline: e.target.value })}
                  placeholder="Short editorial subtitle"
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0B1730]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setAddingTemplate(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" disabled={saving} onClick={createTemplate}>
                <Plus className="w-3.5 h-3.5" />
                <span>Create Template</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

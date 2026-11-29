import React, { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  Copy,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Heart,
  LogOut,
  MessageSquareHeart,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Share2,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { useWeddingAuth } from '../context/WeddingAuthContext.tsx';
import type {
  WeddingGuestManagementSettings,
  WeddingGuestMessage,
  WeddingInvitation,
  WeddingOrder,
  WeddingPayment,
  WeddingRsvp,
  WeddingTemplate,
} from '../types/wedding.ts';
import {
  INITIAL_WEDDING_GUEST_CONFIG,
  INITIAL_WEDDING_TEMPLATES,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from '../data/weddingSeed.ts';
import { wt } from '../data/weddingI18n.ts';
import { WeddingInvitationRenderer } from '../components/wedding/WeddingInvitationRenderer.tsx';
import {
  WeddingBackBar,
  WeddingLanguageSwitcher,
} from '../components/wedding/WeddingNavigationControls.tsx';
import {
  WeddingGuestManager,
  type InvitationEligibilityInfo,
} from '../components/wedding/WeddingGuestManager.tsx';
import { useScrollReveal } from '../hooks/useScrollReveal.ts';

interface DashboardData {
  invitations: WeddingInvitation[];
  orders: WeddingOrder[];
  payments: WeddingPayment[];
  rsvps: WeddingRsvp[];
  guestMessages: WeddingGuestMessage[];
  guestConfig: WeddingGuestManagementSettings;
  guestSummary: { totalGuests: number; dueRemindersCount: number };
  eligibilityByInvitation: Record<string, InvitationEligibilityInfo>;
}

export function WeddingCustomerDashboardPage() {
  const { navigate, lang } = useSite();
  const uiLang: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en';
  const { customer, setSession, clearSession, customerFetch } = useWeddingAuth();
  const authCardReveal = useScrollReveal<HTMLDivElement>({
    theme: 'ws',
    variant: 'scale-reveal',
    threshold: 0,
    rootMargin: '0px',
  });

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<'invitations' | 'guests' | 'reminders' | 'orders' | 'rsvps'>('invitations');
  const [selectedGuestInvId, setSelectedGuestInvId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<WeddingTemplate[]>(INITIAL_WEDDING_TEMPLATES);
  const [data, setData] = useState<DashboardData>({
    invitations: [],
    orders: [],
    payments: [],
    rsvps: [],
    guestMessages: [],
    guestConfig: INITIAL_WEDDING_GUEST_CONFIG,
    guestSummary: { totalGuests: 0, dueRemindersCount: 0 },
    eligibilityByInvitation: {},
  });
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [qrModalInv, setQrModalInv] = useState<{
    inv: WeddingInvitation;
    qrUrl: string;
    style: 'royal' | 'emerald' | 'classic';
  } | null>(null);
  const [previewInv, setPreviewInv] = useState<WeddingInvitation | null>(null);
  const [rsvpSearch, setRsvpSearch] = useState('');
  const [rsvpAttendanceFilter, setRsvpAttendanceFilter] = useState<'all' | 'attending' | 'maybe' | 'not_attending'>('all');
  const [rsvpInviteFilter, setRsvpInviteFilter] = useState<string>('all');

  const loadDashboard = useCallback(async () => {
    if (!customer) return;
    setLoading(true);
    try {
      const [meRes, catRes] = await Promise.all([
        customerFetch('/api/wedding/auth/me'),
        fetch('/api/wedding/catalog'),
      ]);
      if (meRes.ok) {
        const json = await meRes.json();
        const invs: WeddingInvitation[] = json.invitations || [];
        setData({
          invitations: invs,
          orders: json.orders || [],
          payments: json.payments || [],
          rsvps: json.rsvps || [],
          guestMessages: json.guestMessages || [],
          guestConfig: json.guestConfig || INITIAL_WEDDING_GUEST_CONFIG,
          guestSummary: json.guestSummary || { totalGuests: 0, dueRemindersCount: 0 },
          eligibilityByInvitation: json.eligibilityByInvitation || {},
        });
        if (invs.length > 0) {
          setSelectedGuestInvId((prev) => (prev && invs.some((i) => i.id === prev) ? prev : invs[0].id));
        }
      }
      if (catRes.ok) {
        const catJson = await catRes.json();
        if (Array.isArray(catJson.templates)) setTemplates(catJson.templates);
      }
    } finally {
      setLoading(false);
    }
  }, [customer, customerFetch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    try {
      const endpoint =
        authMode === 'register' ? '/api/wedding/auth/register' : '/api/wedding/auth/login';
      const payload =
        authMode === 'register'
          ? authForm
          : { email: authForm.email, password: authForm.password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.token || !json.user) {
        setAuthError(json.error || 'Could not sign in.');
        return;
      }
      setSession(json.token, json.user);
    } finally {
      setAuthBusy(false);
    }
  };

  const getPublicUrl = (slug: string) =>
    `${window.location.origin}/w/${encodeURIComponent(slug)}`;

  const handleCopy = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(getPublicUrl(slug));
      setCopiedSlug(slug);
      window.setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      setCopiedSlug(null);
    }
  };

  const generateStyledQr = async (
    inv: WeddingInvitation,
    style: 'royal' | 'emerald' | 'classic' = 'royal'
  ) => {
    const url = getPublicUrl(inv.slug);
    const palette =
      style === 'royal'
        ? { dark: '#4A1726', light: '#FAF7F2' }
        : style === 'emerald'
          ? { dark: '#153B34', light: '#FAF7F2' }
          : { dark: '#21131B', light: '#FFFFFF' };
    const qrUrl = await QRCode.toDataURL(url, {
      width: 420,
      margin: 2,
      color: palette,
    });
    setQrModalInv({ inv, qrUrl, style });
  };

  const handleOpenQr = async (inv: WeddingInvitation) => {
    await generateStyledQr(inv, 'royal');
  };

  const handleDownloadQr = () => {
    if (!qrModalInv) return;
    const a = document.createElement('a');
    a.href = qrModalInv.qrUrl;
    a.download = `${qrModalInv.inv.slug}-qr-${qrModalInv.style}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const filteredRsvps = useMemo(() => {
    const q = rsvpSearch.trim().toLowerCase();
    return data.rsvps.filter((r) => {
      if (rsvpInviteFilter !== 'all' && r.invitationId !== rsvpInviteFilter) return false;
      if (rsvpAttendanceFilter !== 'all' && r.attendance !== rsvpAttendanceFilter) return false;
      if (q) {
        const hay = `${r.guestName} ${r.guestPhone || ''} ${r.message} ${(r.selectedEvents || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.rsvps, rsvpSearch, rsvpAttendanceFilter, rsvpInviteFilter]);

  const handleExportRsvpsCsv = () => {
    const safeCell = (raw: unknown): string => {
      const str = String(raw ?? '').replace(/\r?\n/g, ' ');
      const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };
    const headers = [
      'Guest Name',
      'Phone',
      'Attendance',
      'Guest Count',
      'Selected Ceremonies',
      'Note',
      'Custom Answers',
      'Submitted At',
    ];
    const rows = filteredRsvps.map((r) => [
      r.guestName,
      r.guestPhone || '',
      r.attendance,
      r.guestCount,
      (r.selectedEvents || []).join('; '),
      r.message || '',
      r.customAnswers
        ? Object.entries(r.customAnswers)
            .map(([k, v]) => `${k}: ${v}`)
            .join(' | ')
        : '',
      r.createdAt,
    ]);
    const csv = [headers.map(safeCell).join(','), ...rows.map((row) => row.map(safeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wedding-rsvps-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!customer) {
    return (
      <div className={`ws-studio-root min-h-[82vh] bg-[#FAF7F2] dark:bg-[#170E13] ${uiLang === 'hi' ? 'ws-font-hi' : ''}`}>
        <WeddingBackBar
          onBack={() => navigate('/wedding-invitations')}
          backLabel={wt('backToStudio', uiLang)}
          breadcrumbs={[
            { label: wt('navStudio', uiLang), onClick: () => navigate('/wedding-invitations') },
            { label: wt('navDashboard', uiLang) },
          ]}
        />
        <div className="py-10 px-4 flex items-center justify-center">
        <div
          {...authCardReveal.getRevealProps({
            className:
              'max-w-md w-full rounded-[28px] bg-white dark:bg-[#21131B] border border-[#C6A15B]/35 p-6 sm:p-8 shadow-2xl space-y-5',
          })}
        >
          <div className="text-center space-y-1.5">
            <Heart className="w-8 h-8 mx-auto text-[#C6A15B]" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
              HK Computers · Wedding Studio Portal
            </p>
            <h1 className="ws-font-editorial text-3xl font-semibold text-[#241B19] dark:text-[#FAF7F2]">
              {authMode === 'login' ? wt('dashSignIn', uiLang) : wt('dashRegister', uiLang)}
            </h1>
            <p className="text-xs text-[#241B19]/65 dark:text-[#E9D9B8]/70">
              Manage your wedding invitation drafts, personalized guests, reminders, QR codes, and RSVPs.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F4EEE4] dark:bg-white/10">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
              }}
              className={`py-2 rounded-full text-xs font-semibold cursor-pointer ${
                authMode === 'login' ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] shadow-sm' : 'text-[#241B19]/70 dark:text-[#E9D9B8]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError(null);
              }}
              className={`py-2 rounded-full text-xs font-semibold cursor-pointer ${
                authMode === 'register' ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] shadow-sm' : 'text-[#241B19]/70 dark:text-[#E9D9B8]'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {authMode === 'register' ? (
              <>
                <input
                  type="text"
                  required
                  value={authForm.fullName}
                  onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                  placeholder="Full Name *"
                  className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                />
                <input
                  type="tel"
                  required
                  value={authForm.phone}
                  onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                  placeholder="WhatsApp / Mobile Number *"
                  className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </>
            ) : null}
            <input
              type="email"
              required
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              placeholder="Email Address *"
              className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              placeholder="Password (6+ chars) *"
              className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
            />
            {authError ? <p className="text-xs font-semibold text-rose-600">{authError}</p> : null}
            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 rounded-full text-[#21131B] text-sm font-semibold cursor-pointer min-h-[46px]"
              style={{
                backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
              }}
            >
              {authBusy ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => navigate('/wedding-invitations')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6B2F] dark:text-[#C6A15B] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{wt('backToStudio', uiLang)}</span>
            </button>
          </div>
        </div>
        </div>
      </div>
    );
  }

  const totalAttendingGuests = data.rsvps
    .filter((r) => r.attendance === 'attending')
    .reduce((sum, r) => sum + r.guestCount, 0);

  return (
    <div className={`ws-studio-root min-h-screen bg-[#FAF7F2] dark:bg-[#170E13] text-[#241B19] dark:text-[#FAF7F2] pb-16 ${uiLang === 'hi' ? 'ws-font-hi' : ''}`}>
      {/* Consistent Back Navigation & Language Switcher Bar */}
      <WeddingBackBar
        onBack={() =>
          tab === 'guests' || tab === 'reminders'
            ? setTab('invitations')
            : navigate('/wedding-invitations')
        }
        backLabel={
          tab === 'guests' || tab === 'reminders'
            ? wt('tabInvitations', uiLang)
            : wt('backToStudio', uiLang)
        }
        breadcrumbs={[
          { label: wt('navStudio', uiLang), onClick: () => navigate('/wedding-invitations') },
          { label: wt('navDashboard', uiLang), onClick: () => setTab('invitations') },
          ...(tab === 'guests'
            ? [{ label: wt('tabGuests', uiLang) }]
            : tab === 'reminders'
              ? [{ label: wt('tabReminders', uiLang) }]
              : []),
        ]}
        dark={true}
      />

      {/* Header Bar */}
      <div className="bg-[#21131B] text-[#FAF7F2] py-6 border-b border-[#C6A15B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C6A15B]">
              {wt('dashTitle', uiLang)}
            </p>
            <h1 className="ws-font-editorial text-3xl font-semibold mt-0.5">
              {wt('dashWelcome', uiLang)}, {customer.fullName}
            </h1>
            <p className="text-xs text-[#E9D9B8]/75 mt-0.5">
              {customer.email} · {customer.phone}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <WeddingLanguageSwitcher dark={true} compact={true} />
            <button
              type="button"
              onClick={() => navigate('/wedding-invitations/builder')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[#21131B] text-xs font-semibold cursor-pointer min-h-[44px]"
              style={{
                backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
              }}
            >
              <Plus className="w-4 h-4" />
              <span>{wt('createNewInvitation', uiLang)}</span>
            </button>
            <button
              type="button"
              onClick={() => loadDashboard()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#C6A15B]/40 hover:bg-white/10 text-xs font-semibold cursor-pointer min-h-[44px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#C6A15B] ${loading ? 'animate-spin' : ''}`} />
              <span>{wt('refresh', uiLang)}</span>
            </button>
            <button
              type="button"
              onClick={clearSession}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-white/20 hover:bg-rose-600/80 text-xs font-semibold cursor-pointer min-h-[44px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{wt('signOut', uiLang)}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Due Reminders Alert Banner */}
        {data.guestSummary.dueRemindersCount > 0 && tab !== 'reminders' ? (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200">
              <Bell className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
              <span>
                {uiLang === 'hi'
                  ? `आपके ${data.guestSummary.dueRemindersCount} अतिथि रिमाइंडर आज या लंबित हैं।`
                  : `You have ${data.guestSummary.dueRemindersCount} due guest reminder${data.guestSummary.dueRemindersCount > 1 ? 's' : ''} waiting for follow-up.`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTab('reminders')}
              className="px-4 py-1.5 rounded-full bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] text-xs font-bold cursor-pointer"
            >
              {wt('tabReminders', uiLang)}
            </button>
          </div>
        ) : null}

        {/* Quick Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {[
            { label: wt('tabInvitations', uiLang), val: data.invitations.length },
            {
              label: uiLang === 'hi' ? 'लाइव प्रकाशित' : 'Published Live',
              val: data.invitations.filter((i) => i.status === 'published').length,
            },
            { label: wt('tabGuests', uiLang), val: data.guestSummary.totalGuests },
            { label: wt('tabOrders', uiLang), val: data.orders.length },
            {
              label: uiLang === 'hi' ? 'पुष्ट RSVP अतिथि' : 'Confirmed RSVP Guests',
              val: totalAttendingGuests,
            },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-2xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-4"
            >
              <p className="text-xs opacity-65">{m.label}</p>
              <p className="text-2xl font-bold font-mono text-[#241B19] dark:text-[#E9D9B8] mt-1 tabular-nums">
                {m.val}
              </p>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['invitations', `${wt('tabInvitations', uiLang)} (${data.invitations.length})`, Heart, 0],
              ['guests', `${wt('tabGuests', uiLang)} (${data.guestSummary.totalGuests})`, Crown, 0],
              ['reminders', wt('tabReminders', uiLang), Bell, data.guestSummary.dueRemindersCount],
              ['orders', `${wt('tabOrders', uiLang)} (${data.orders.length})`, ShoppingBag, 0],
              ['rsvps', `${wt('tabRsvps', uiLang)} (${data.rsvps.length + data.guestMessages.length})`, Users, 0],
            ] as const
          ).map(([key, label, Icon, badgeCount]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer min-h-[44px] ${
                tab === key
                  ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                  : 'bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 text-[#241B19]/75 dark:text-[#E9D9B8]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
              {badgeCount > 0 ? (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                  {badgeCount}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* TAB 1: MY INVITATIONS */}
        {tab === 'invitations' ? (
          data.invitations.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-10 text-center space-y-3">
              <Heart className="w-10 h-10 mx-auto text-[#C6A15B]" />
              <h2 className="ws-font-editorial text-2xl font-semibold">
                No Wedding Invitations Created Yet
              </h2>
              <p className="text-xs opacity-70">
                Choose one of our 15 Hindu, Muslim, or Christian designs and start customizing.
              </p>
              <button
                type="button"
                onClick={() => navigate('/wedding-invitations/builder')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[#21131B] text-xs font-bold cursor-pointer"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
                }}
              >
                <Plus className="w-4 h-4" />
                <span>Create Your First Invitation</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.invitations.map((inv) => {
                const linkedOrder = data.orders.find((o) => o.invitationId === inv.id);
                const publicUrl = getPublicUrl(inv.slug);
                const waHref = `https://wa.me/?text=${encodeURIComponent(
                  `You are warmly invited to the wedding of ${inv.groomName} & ${inv.brideName}! View our digital invitation here: ${publicUrl}`
                )}`;
                return (
                  <div
                    key={inv.id}
                    className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-5 space-y-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-mono text-[#9A6B2F] dark:text-[#C6A15B]">
                          /w/{inv.slug}
                        </p>
                        <h3 className="ws-font-editorial text-2xl font-semibold">
                          {inv.groomName} &amp; {inv.brideName}
                        </h3>
                        <p className="text-xs opacity-75 flex items-center gap-1.5 mt-0.5">
                          <Calendar className="w-3.5 h-3.5 text-[#C6A15B]" />
                          <span>{inv.weddingDate || 'Date TBD'}</span>
                          <span>·</span>
                          <span className="capitalize">{inv.status.replace('_', ' ')}</span>
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        {linkedOrder ? (
                          <p className="font-bold text-[#9A6B2F] dark:text-[#C6A15B]">
                            {PAYMENT_STATUS_META[linkedOrder.paymentStatus]?.label}
                          </p>
                        ) : (
                          <p className="opacity-55">Draft</p>
                        )}
                        {inv.expiresAt ? (
                          <p className="text-[11px] opacity-65 font-mono">
                            Exp: {inv.expiresAt.slice(0, 10)}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-3 border-t border-[#C6A15B]/20">
                      <button
                        type="button"
                        onClick={() => navigate(`/wedding-invitations/builder?edit=${encodeURIComponent(inv.id)}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C6A15B]/35 text-xs font-semibold hover:bg-[#C6A15B]/10 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#C6A15B]" />
                        <span>Edit Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewInv(inv)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C6A15B]/35 text-xs font-semibold hover:bg-[#C6A15B]/10 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#C6A15B]" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenQr(inv)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C6A15B]/35 text-xs font-semibold hover:bg-[#C6A15B]/10 cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5 text-[#C6A15B]" />
                        <span>QR Code</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(inv.slug)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C6A15B]/35 text-xs font-semibold hover:bg-[#C6A15B]/10 cursor-pointer"
                      >
                        {copiedSlug === inv.slug ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-[#C6A15B]" />
                        )}
                        <span>{copiedSlug === inv.slug ? 'Copied' : 'Copy Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGuestInvId(inv.id);
                          setTab('guests');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C6A15B] bg-[#C6A15B]/12 text-[#7A511D] dark:text-[#E9D9B8] text-xs font-bold hover:bg-[#C6A15B]/20 cursor-pointer"
                      >
                        <Crown className="w-3.5 h-3.5 text-[#C6A15B]" />
                        <span>
                          {data.eligibilityByInvitation[inv.id]?.eligible
                            ? wt('manageGuests', uiLang)
                            : `${wt('manageGuests', uiLang)} (Royal)`}
                        </span>
                      </button>
                      {inv.status === 'published' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => navigate(`/w/${inv.slug}`)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-semibold cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Open Live</span>
                          </button>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#15803D] text-white text-xs font-semibold"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        </>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : null}

        {/* TAB 1B / 1C: PERSONALIZED GUEST INVITATIONS & REMINDERS */}
        {tab === 'guests' || tab === 'reminders' ? (
          <WeddingGuestManager
            mode={tab}
            invitations={data.invitations}
            selectedInvitationId={selectedGuestInvId || data.invitations[0]?.id || ''}
            onSelectInvitation={setSelectedGuestInvId}
            templates={templates}
            eligibilityByInvitation={data.eligibilityByInvitation}
            guestConfig={data.guestConfig}
            customerFetch={customerFetch}
            onBack={() => setTab('invitations')}
            onOpenRsvpTab={() => setTab('rsvps')}
            onNavigateToBuilder={(invId) =>
              navigate(
                invId
                  ? `/wedding-invitations/builder?edit=${encodeURIComponent(invId)}&step=10`
                  : '/wedding-invitations/builder'
              )
            }
            onDataChanged={loadDashboard}
          />
        ) : null}

        {/* TAB 2: MY ORDERS */}
        {tab === 'orders' ? (
          <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 overflow-hidden">
            {data.orders.length === 0 ? (
              <div className="p-10 text-center text-xs opacity-70">
                You haven&apos;t placed any wedding invitation orders yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAF7F2] dark:bg-white/5 border-b border-[#C6A15B]/20 uppercase text-[11px]">
                      <th className="py-3 px-4">Order #</th>
                      <th className="py-3 px-4">Template, Package &amp; Add-ons</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Order Status</th>
                      <th className="py-3 px-4">Expiry</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C6A15B]/15">
                    {data.orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-3 px-4 font-mono font-bold">{ord.orderNumber}</td>
                        <td className="py-3 px-4">
                          <p className="font-semibold">{ord.templateName}</p>
                          <p className="text-[11px] opacity-70">
                            {ord.packageName} ({ord.durationDays} days)
                          </p>
                          {ord.addons && ord.addons.length > 0 ? (
                            <p className="text-[10px] text-[#9A6B2F] dark:text-[#C6A15B] mt-0.5">
                              + {ord.addons.map((a) => a.name).join(', ')}
                            </p>
                          ) : null}
                          {ord.couponCode && ord.discountInr ? (
                            <p className="text-[10px] text-emerald-600 dark:text-emerald-400">
                              Coupon {ord.couponCode} (-₹{ord.discountInr})
                            </p>
                          ) : null}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold tabular-nums">
                          ₹{ord.amountInr.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 font-semibold">
                          {PAYMENT_STATUS_META[ord.paymentStatus]?.label || ord.paymentStatus}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#9A6B2F] dark:text-[#C6A15B]">
                          {ORDER_STATUS_META[ord.orderStatus]?.label || ord.orderStatus}
                        </td>
                        <td className="py-3 px-4 font-mono opacity-70">
                          {ord.expiresAt ? ord.expiresAt.slice(0, 10) : 'Upon Publish'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : null}

        {/* TAB 3: RSVPs & GUEST WISHES */}
        {tab === 'rsvps' ? (
          <div className="space-y-5">
            {/* RSVP Summary Strip + Search/Filter + CSV Export */}
            <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <span>
                    <strong className="font-mono text-base">{data.rsvps.length}</strong> Responses
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    <strong className="font-mono text-base">{totalAttendingGuests}</strong> Attending Guests
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">
                    <strong className="font-mono text-base">
                      {data.rsvps.filter((r) => r.attendance === 'maybe').length}
                    </strong>{' '}
                    Tentative
                  </span>
                  <span className="text-rose-500">
                    <strong className="font-mono text-base">
                      {data.rsvps.filter((r) => r.attendance === 'not_attending').length}
                    </strong>{' '}
                    Unable to Attend
                  </span>
                </div>
                <button
                  type="button"
                  disabled={filteredRsvps.length === 0}
                  onClick={handleExportRsvpsCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-semibold cursor-pointer disabled:opacity-40"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Export CSV ({filteredRsvps.length})</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#C6A15B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={rsvpSearch}
                    onChange={(e) => setRsvpSearch(e.target.value)}
                    placeholder="Search guest name, phone, ceremony..."
                    className="hk-input pl-9 pr-3 py-2 text-xs min-h-[40px]"
                  />
                </div>
                <select
                  value={rsvpAttendanceFilter}
                  onChange={(e) =>
                    setRsvpAttendanceFilter(
                      e.target.value as 'all' | 'attending' | 'maybe' | 'not_attending'
                    )
                  }
                  className="hk-input px-3 py-2 text-xs min-h-[40px]"
                >
                  <option value="all">All Attendance Statuses</option>
                  <option value="attending">Joyfully Attending</option>
                  <option value="maybe">Tentative</option>
                  <option value="not_attending">Unable to Attend</option>
                </select>
                <select
                  value={rsvpInviteFilter}
                  onChange={(e) => setRsvpInviteFilter(e.target.value)}
                  className="hk-input px-3 py-2 text-xs min-h-[40px]"
                >
                  <option value="all">All Invitations</option>
                  {data.invitations.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.groomName} &amp; {inv.brideName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-5 space-y-3">
                <h3 className="ws-font-editorial text-xl font-semibold flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#C6A15B]" />
                  <span>Guest RSVP Responses ({filteredRsvps.length})</span>
                </h3>
                {filteredRsvps.length === 0 ? (
                  <p className="text-xs opacity-65 py-6 text-center">
                    No matching guest RSVPs yet. Share your published link to collect attendance.
                  </p>
                ) : (
                  <div className="divide-y divide-[#C6A15B]/15">
                    {filteredRsvps.map((r) => (
                      <div key={r.id} className="py-3 flex items-start justify-between gap-2 text-xs">
                        <div className="space-y-1">
                          <p className="font-bold">
                            {r.guestName}
                            {r.guestPhone ? (
                              <span className="font-mono font-normal opacity-65 ml-2">
                                {r.guestPhone}
                              </span>
                            ) : null}
                          </p>
                          {r.selectedEvents && r.selectedEvents.length > 0 ? (
                            <p className="text-[11px] text-[#9A6B2F] dark:text-[#C6A15B]">
                              Events: {r.selectedEvents.join(', ')}
                            </p>
                          ) : null}
                          {r.message ? <p className="opacity-75">{r.message}</p> : null}
                          {r.customAnswers && Object.keys(r.customAnswers).length > 0 ? (
                            <div className="text-[11px] opacity-75 space-y-0.5 pt-0.5">
                              {Object.entries(r.customAnswers).map(([q, ans]) => (
                                <p key={q}>
                                  <span className="font-semibold">{q}:</span> {ans}
                                </p>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <div className="text-right shrink-0">
                          <p
                            className={`font-bold capitalize ${
                              r.attendance === 'attending'
                                ? 'text-emerald-600'
                                : r.attendance === 'maybe'
                                  ? 'text-amber-600'
                                  : 'text-rose-500'
                            }`}
                          >
                            {r.attendance.replace('_', ' ')}
                          </p>
                          <p className="text-[11px] font-mono opacity-65">
                            {r.guestCount} guest{r.guestCount > 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-5 space-y-3">
                <h3 className="ws-font-editorial text-xl font-semibold flex items-center gap-2">
                  <MessageSquareHeart className="w-4 h-4 text-[#C6A15B]" />
                  <span>Guest Blessings &amp; Wishes ({data.guestMessages.length})</span>
                </h3>
                {data.guestMessages.length === 0 ? (
                  <p className="text-xs opacity-65 py-6 text-center">
                    No guest wishes posted yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {data.guestMessages.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl p-3 border border-[#C6A15B]/25 text-xs bg-[#FAF7F2] dark:bg-[#170E13]"
                      >
                        <p className="italic">&ldquo;{m.message}&rdquo;</p>
                        <p className="font-semibold text-[#9A6B2F] dark:text-[#C6A15B] mt-1">
                          — {m.guestName}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Styled QR Code Customizer Modal */}
      {qrModalInv ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setQrModalInv(null)}
        >
          <div
            className="max-w-sm w-full rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/40 p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="ws-font-editorial text-xl font-semibold">
                Print-Ready Invitation QR
              </h3>
              <button
                type="button"
                onClick={() => setQrModalInv(null)}
                className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5">
              {(
                [
                  ['royal', 'Royal Burgundy'],
                  ['emerald', 'Emerald Gold'],
                  ['classic', 'Classic Dark'],
                ] as const
              ).map(([st, lbl]) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => generateStyledQr(qrModalInv.inv, st)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                    qrModalInv.style === st
                      ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                      : 'border border-[#C6A15B]/35 opacity-75'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <img
              src={qrModalInv.qrUrl}
              alt="Wedding Invitation QR Code"
              className="w-56 h-56 mx-auto rounded-2xl border-2 border-[#C6A15B]/50 bg-[#FAF7F2] p-2"
            />
            <p className="text-xs font-mono opacity-75 break-all">
              {getPublicUrl(qrModalInv.inv.slug)}
            </p>
            <button
              type="button"
              onClick={handleDownloadQr}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-[#21131B] text-xs font-bold cursor-pointer min-h-[44px]"
              style={{
                backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
              }}
            >
              <Download className="w-4 h-4" />
              <span>Download High-Res QR PNG</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Full Preview Modal */}
      {previewInv ? (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3"
          onClick={() => setPreviewInv(null)}
        >
          <div
            className="max-w-3xl w-full max-h-[92vh] bg-[#FAF7F2] dark:bg-[#170E13] rounded-3xl overflow-hidden flex flex-col border border-[#C6A15B]/35"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#21131B] text-[#FAF7F2] flex items-center justify-between">
              <span className="text-xs font-semibold">
                Preview · {previewInv.groomName} &amp; {previewInv.brideName}
              </span>
              <button
                type="button"
                onClick={() => setPreviewInv(null)}
                className="p-1.5 rounded-full bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <WeddingInvitationRenderer
                invitation={previewInv}
                template={
                  templates.find(
                    (t) => t.id === previewInv.templateId || t.slug === previewInv.templateSlug
                  ) || templates[0]
                }
                previewMode={false}
                showOpeningInPreview={true}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

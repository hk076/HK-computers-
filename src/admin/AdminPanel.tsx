import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  FolderKanban,
  BookOpen,
  Image as ImageIcon,
  Inbox,
  FileSpreadsheet,
  FileCheck2,
  MessageSquareQuote,
  HelpCircle,
  UserCheck,
  SearchCode,
  BarChart3,
  Globe,
  Bell,
  Settings,
  ShieldCheck,
  History,
  Menu,
  X,
  LogOut,
  ExternalLink,
  ArrowRight,
  Plus,
  Sun,
  Moon,
  Receipt,
  Package,
  Boxes,
  Users,
  Wallet,
  FileBarChart2,
  SlidersHorizontal,
  ClipboardCheck,
  TrendingUp,
  ChevronRight,
  Search,
  Power,
  Wrench,
  Truck,
  ShoppingCart,
  Cpu,
  Home,
  Heart,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Loader,
  StatCard,
} from '../components/DesignSystem.tsx';
import { AdminAuthScreen } from './AdminAuthScreen.tsx';
import {
  PagesManager,
  ServicesManager,
  PortfolioManager,
  BlogManager,
  FaqManager,
  TestimonialsManager,
  FounderManager,
} from './AdminContentModules.tsx';
import {
  MediaLibraryManager,
  EnquiriesManager,
  ProposalsManager,
} from './AdminOperationsModules.tsx';
import {
  SeoManager,
  AnalyticsManager,
  LanguageManager,
  NotificationsManager,
  SettingsManager,
  SecurityManager,
  ActivityLogsManager,
} from './AdminSystemModules.tsx';
import { BillingDashboardView } from './billing/BillingDashboardView.tsx';
import { BillingInvoicesView } from './billing/BillingInvoicesView.tsx';
import { BillingCatalogInventoryView } from './billing/BillingCatalogInventoryView.tsx';
import { BillingCustomersFinanceView } from './billing/BillingCustomersFinanceView.tsx';
import { BillingReportsSettingsView } from './billing/BillingReportsSettingsView.tsx';
import { WeddingAdminView } from './wedding/WeddingAdminView.tsx';
import type { CmsDatabase } from '../types/cms.ts';
import type {
  BillingInvoiceType,
  BillingRolePermissions,
  BillingStaffRole,
} from '../types/billing.ts';
import {
  BILLING_ROLE_META,
  createInitialBillingDatabase,
  getRolePermissions,
} from '../utils/billingCalc.ts';
import { billingT, type BillingDictKey } from '../utils/billingI18n.ts';
import { formatDate } from '../utils/safeUrl.ts';

type AdminTab =
  | 'dashboard'
  | 'billing-dashboard'
  | 'billing-invoices'
  | 'billing-quotations'
  | 'billing-catalog'
  | 'billing-inventory'
  | 'billing-customers'
  | 'billing-finance'
  | 'billing-reports'
  | 'billing-settings'
  | 'wedding-admin'
  | 'pages'
  | 'services'
  | 'portfolio'
  | 'blog'
  | 'media'
  | 'enquiries'
  | 'quotes'
  | 'proposals'
  | 'testimonials'
  | 'faq'
  | 'founder'
  | 'seo'
  | 'analytics'
  | 'language'
  | 'notifications'
  | 'settings'
  | 'security'
  | 'logs';

interface AdminSessionUser {
  username: string;
  displayName: string;
  role: BillingStaffRole;
  permissions?: BillingRolePermissions;
}

interface AdminBootstrap extends Omit<CmsDatabase, 'admin'> {
  adminUsername: string;
  sessionUser?: AdminSessionUser;
}

interface SidebarItem {
  id: AdminTab;
  key?: string;
  label: string;
  labelKey?: BillingDictKey;
  icon: React.ComponentType<{ className?: string }>;
  catalogSub?: 'products' | 'services' | 'stock' | 'suppliers';
  financeSub?: 'payments' | 'expenses';
  hasChevron?: boolean;
}

const BILLING_MENU_ITEMS: SidebarItem[] = [
  { id: 'billing-dashboard', key: 'bm-dashboard', label: 'Dashboard', icon: Home },
  { id: 'billing-invoices', key: 'bm-invoices', label: 'Billing / Invoices', icon: Receipt },
  { id: 'billing-quotations', key: 'bm-sales', label: 'Sales', icon: ShoppingCart, hasChevron: true },
  {
    id: 'billing-catalog',
    key: 'bm-products',
    label: 'Products & Stock',
    icon: Package,
    catalogSub: 'products',
    hasChevron: true,
  },
  {
    id: 'billing-catalog',
    key: 'bm-services',
    label: 'Services & Repair',
    icon: Wrench,
    catalogSub: 'services',
    hasChevron: true,
  },
  { id: 'billing-customers', key: 'bm-customers', label: 'Customers (CRM)', icon: Users, hasChevron: true },
  {
    id: 'billing-inventory',
    key: 'bm-suppliers',
    label: 'Suppliers',
    icon: Truck,
    catalogSub: 'suppliers',
    hasChevron: true,
  },
  {
    id: 'billing-finance',
    key: 'bm-expenses',
    label: 'Expenses',
    icon: FileText,
    financeSub: 'expenses',
    hasChevron: true,
  },
  { id: 'billing-reports', key: 'bm-reports', label: 'Reports & Analytics', icon: BarChart3, hasChevron: true },
  {
    id: 'billing-inventory',
    key: 'bm-automation',
    label: 'Business Automation',
    icon: Cpu,
    catalogSub: 'stock',
    hasChevron: true,
  },
  { id: 'wedding-admin', key: 'bm-wedding', label: 'Wedding Invitations', icon: Heart },
  { id: 'billing-settings', key: 'bm-settings', label: 'Settings', icon: Settings },
];

const SIDEBAR_GROUPS: { group: string; groupKey?: BillingDictKey; items: SidebarItem[] }[] = [
  {
    group: 'Website Overview',
    items: [
      { id: 'dashboard', label: 'CMS Dashboard', icon: LayoutDashboard },
      { id: 'analytics', label: 'Site Analytics', icon: BarChart3 },
      { id: 'notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    group: 'Content CMS',
    items: [
      { id: 'pages', label: 'Pages', icon: FileText },
      { id: 'services', label: 'Services', icon: Briefcase },
      { id: 'portfolio', label: 'Portfolio', icon: FolderKanban },
      { id: 'blog', label: 'Blog', icon: BookOpen },
      { id: 'media', label: 'Media Library', icon: ImageIcon },
      { id: 'faq', label: 'FAQ', icon: HelpCircle },
      { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { id: 'founder', label: 'Founder', icon: UserCheck },
    ],
  },
  {
    group: 'CRM & Leads',
    items: [
      { id: 'enquiries', label: 'Enquiries', icon: Inbox },
      { id: 'quotes', label: 'Quote Requests', icon: FileSpreadsheet },
      { id: 'proposals', label: 'Proposals', icon: FileCheck2 },
    ],
  },
  {
    group: 'System & Security',
    items: [
      { id: 'seo', label: 'SEO', icon: SearchCode },
      { id: 'language', label: 'Language', icon: Globe },
      { id: 'settings', label: 'Site Settings', icon: Settings },
      { id: 'security', label: 'Security', icon: ShieldCheck },
      { id: 'logs', label: 'Activity Logs', icon: History },
    ],
  },
];

const ALL_SIDEBAR_ITEMS = [...BILLING_MENU_ITEMS, ...SIDEBAR_GROUPS.flatMap((g) => g.items)];

export function AdminPanel({ initialTab }: { initialTab?: AdminTab } = {}) {
  const { adminToken, adminUsername, logoutAdmin, navigate, refreshSite, theme, toggleTheme, lang, toggleLang } = useSite();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab || 'billing-dashboard');
  const [activeMenuKey, setActiveMenuKey] = useState<string>(
    initialTab === 'wedding-admin' ? 'bm-wedding' : 'bm-dashboard'
  );
  const [catalogSubTab, setCatalogSubTab] = useState<'products' | 'services' | 'stock' | 'suppliers'>('products');
  const [financeSubTab, setFinanceSubTab] = useState<'payments' | 'expenses'>('expenses');
  const [quickSearch, setQuickSearch] = useState('');
  const [cmsMenuOpen, setCmsMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<AdminBootstrap | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [autoCreateInvoiceType, setAutoCreateInvoiceType] = useState<BillingInvoiceType | null>(null);

  const api = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      if (adminToken) headers.set('Authorization', `Bearer ${adminToken}`);
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        await logoutAdmin();
      }
      return res;
    },
    [adminToken, logoutAdmin]
  );

  const loadBootstrap = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    setLoadError('');
    try {
      const res = await api('/api/admin/bootstrap');
      if (res.ok) {
        const json = (await res.json()) as AdminBootstrap;
        setData(json);
        await refreshSite();
      } else {
        setLoadError('Unable to load admin workspace data.');
      }
    } catch {
      setLoadError('Network error while connecting to CMS backend.');
    } finally {
      setLoading(false);
    }
  }, [adminToken, api, refreshSite]);

  useEffect(() => {
    if (adminToken) {
      loadBootstrap();
    }
  }, [adminToken, loadBootstrap]);

  const currentRole: BillingStaffRole = data?.sessionUser?.role || 'super_admin';
  const permissions: BillingRolePermissions = useMemo(
    () => data?.sessionUser?.permissions || getRolePermissions(currentRole),
    [data?.sessionUser?.permissions, currentRole]
  );
  const currentDisplayName =
    data?.sessionUser?.displayName || data?.founder?.name?.en || 'Hariom Kushwah';
  const billingData = useMemo(
    () => data?.billing || createInitialBillingDatabase(),
    [data?.billing]
  );

  const visibleBillingMenuItems = useMemo(() => {
    return BILLING_MENU_ITEMS.filter((item) => {
      if (item.id === 'billing-dashboard') return true;
      if (item.id === 'billing-invoices' || item.id === 'billing-quotations') {
        return permissions.canManageInvoices || permissions.canViewReports;
      }
      if (item.id === 'billing-catalog' || item.id === 'billing-inventory') {
        return permissions.canManageInventory;
      }
      if (item.id === 'billing-customers') {
        return permissions.canManageCustomers || permissions.canManageInvoices;
      }
      if (item.id === 'billing-finance') {
        return permissions.canManageInvoices || permissions.canViewReports;
      }
      if (item.id === 'billing-reports') {
        return permissions.canViewReports;
      }
      if (item.id === 'wedding-admin') {
        return ['super_admin', 'admin', 'billing_operator'].includes(currentRole);
      }
      if (item.id === 'billing-settings') {
        return permissions.canManageSettings || permissions.canManageStaff || permissions.canViewReports;
      }
      return true;
    });
  }, [permissions, currentRole]);

  const canAccessWebsiteCms = currentRole === 'super_admin' || currentRole === 'admin';

  const dashboardMetrics = useMemo(() => {
    if (!data) return null;
    const totalEnq = data.enquiries.length;
    const newEnq = data.enquiries.filter((e) => e.status === 'New').length;
    const pendingEnq = data.enquiries.filter((e) =>
      ['New', 'Contacted', 'In Progress', 'Quote Sent'].includes(e.status)
    ).length;
    const wonEnq = data.enquiries.filter((e) => e.status === 'Won').length;
    const statusBuckets = ['New', 'Contacted', 'In Progress', 'Quote Sent', 'Won', 'Closed'].map(
      (st) => ({
        label: st,
        count: data.enquiries.filter((e) => e.status === st).length,
      })
    );
    const unreadNotifs = data.notifications.filter((n) => !n.read).length;

    // 7-day real activity trend (strictly computed from stored timestamps — zero fabricated data)
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      return { key, label, views: 0, leads: 0 };
    });

    const dayIndex = new Map(last7Days.map((entry, idx) => [entry.key, idx]));
    const toLocalKey = (iso: string) => {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
    };

    data.pageViews.forEach((pv) => {
      const idx = dayIndex.get(toLocalKey(pv.timestamp));
      if (idx !== undefined) last7Days[idx].views += 1;
    });
    data.enquiries.forEach((eq) => {
      const idx = dayIndex.get(toLocalKey(eq.createdAt));
      if (idx !== undefined) last7Days[idx].leads += 1;
    });

    return { totalEnq, newEnq, pendingEnq, wonEnq, statusBuckets, unreadNotifs, last7Days };
  }, [data]);

  if (!adminToken) {
    return <AdminAuthScreen />;
  }

  const currentTabMeta = ALL_SIDEBAR_ITEMS.find((i) => i.id === activeTab) || ALL_SIDEBAR_ITEMS[0];
  const currentTabLabel = currentTabMeta.labelKey ? billingT(lang, currentTabMeta.labelKey) : currentTabMeta.label;
  const isBillingTab = activeTab.startsWith('billing-');

  // SVG line chart helper for 7-day trend
  const renderActivityChart = () => {
    if (!dashboardMetrics) return null;
    const series = dashboardMetrics.last7Days;
    const maxVal = Math.max(1, ...series.map((d) => Math.max(d.views, d.leads)));
    const w = 520;
    const h = 150;
    const padX = 24;
    const padY = 18;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;

    const toPoints = (getter: (d: (typeof series)[number]) => number) =>
      series.map((d, i) => {
        const x = padX + (i / Math.max(1, series.length - 1)) * plotW;
        const y = padY + plotH - (getter(d) / maxVal) * plotH;
        return { x, y, val: getter(d), label: d.label };
      });

    const viewPts = toPoints((d) => d.views);
    const leadPts = toPoints((d) => d.leads);
    const toPolyline = (pts: { x: number; y: number }[]) =>
      pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath =
      viewPts.length > 0
        ? `M ${viewPts[0].x},${padY + plotH} L ${viewPts
            .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
            .join(' L ')} L ${viewPts[viewPts.length - 1].x},${padY + plotH} Z`
        : '';

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F4D] dark:text-[#93C5FD]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0B1F4D] dark:bg-[#60A5FA]" />
              Page Views ({series.reduce((s, d) => s + d.views, 0)})
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#FF7A00]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FF7A00]" />
              Enquiries ({series.reduce((s, d) => s + d.leads, 0)})
            </span>
          </div>
          <span className="text-[11px] text-[#64748B] dark:text-[#CBD5E1]">Last 7 days · Live server records</span>
        </div>

        <svg
          viewBox={`0 0 ${w} ${h + 24}`}
          className="w-full h-44 overflow-visible"
          role="img"
          aria-label="7-day live page views and enquiries trend"
        >
          <defs>
            <linearGradient id="hkViewsArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme === 'dark' ? '#60A5FA' : '#0B1F4D'} stopOpacity="0.22" />
              <stop offset="100%" stopColor={theme === 'dark' ? '#60A5FA' : '#0B1F4D'} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((ratio) => {
            const y = padY + plotH * ratio;
            return (
              <line
                key={ratio}
                x1={padX}
                y1={y}
                x2={w - padX}
                y2={y}
                stroke={theme === 'dark' ? 'rgba(255,255,255,0.12)' : '#E5EAF2'}
                strokeDasharray="3 3"
              />
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#hkViewsArea)" />}

          <polyline
            fill="none"
            stroke={theme === 'dark' ? '#60A5FA' : '#0B1F4D'}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={toPolyline(viewPts)}
          />
          <polyline
            fill="none"
            stroke="#FF7A00"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={toPolyline(leadPts)}
          />

          {viewPts.map((pt, i) => (
            <g key={series[i].key}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="3.5"
                fill={theme === 'dark' ? '#0E1E3C' : '#FFFFFF'}
                stroke={theme === 'dark' ? '#60A5FA' : '#0B1F4D'}
                strokeWidth="2"
              />
              <circle
                cx={leadPts[i].x}
                cy={leadPts[i].y}
                r="3.5"
                fill={theme === 'dark' ? '#0E1E3C' : '#FFFFFF'}
                stroke="#FF7A00"
                strokeWidth="2"
              />
              <text
                x={pt.x}
                y={h + 14}
                textAnchor="middle"
                className="fill-[#64748B] dark:fill-[#CBD5E1] text-[10px] font-mono"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip flex bg-[#F5F7FC] dark:bg-[#071124] text-[#172033] dark:text-[#F1F5F9]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#07152E]/60 backdrop-blur-xs lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Deep Navy Sidebar (Exact Image 1 Style) */}
      <aside
        className={`no-print fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-50 w-64 text-white flex flex-col shrink-0 border-r border-white/10 transition-transform duration-200 overflow-hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{
          background:
            'linear-gradient(180deg, #0D2356 0%, #0B1F4B 52%, #071433 100%)',
        }}
      >
        {/* Subtle Warm Orange Bottom Glow matching Image 1 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 w-56 h-36 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, #FF7A00 0%, transparent 72%)' }}
        />

        {/* Sidebar Top Brand Header */}
        <div className="px-4 py-4 flex items-center justify-between border-b border-white/10 relative z-10">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="bg-white rounded-lg px-1.5 py-1 shadow-sm shrink-0">
              <img src="/assets/hk-logo.png" alt="HK COMPUTERS" className="h-7 w-auto object-contain" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="font-heading text-[14.5px] font-extrabold tracking-tight truncate">
                <span className="text-[#FF7A13]">HK</span>{' '}
                <span className="text-white">COMPUTERS</span>
                <sup className="text-[8px] text-white/75 ml-0.5">®</sup>
              </p>
              <p className="text-[10px] font-medium text-white/75 truncate mt-0.5">
                Business Management System
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Admin / Staff Profile Card */}
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center gap-3 relative z-10">
          <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-white/75 bg-white/15 shrink-0 shadow-md flex items-center justify-center">
            {currentRole === 'super_admin' && data?.founder?.photo ? (
              <img
                src={data.founder.photo}
                alt={currentDisplayName}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <span className="font-heading font-extrabold text-sm text-white">
                {currentDisplayName
                  .split(' ')
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join('')
                  .toUpperCase() || 'HK'}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-heading text-[13.5px] font-bold text-white truncate leading-snug">
              {currentDisplayName}
            </p>
            <p className="text-[11px] font-medium text-[#FF9E44] truncate">
              {BILLING_ROLE_META[currentRole]?.label || (adminUsername || 'Admin')}
            </p>
          </div>
        </div>

        {/* Primary Billing Menu Items (Role-Filtered) + Collapsible Website CMS */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 relative z-10">
          {visibleBillingMenuItems.map((item) => {
            const Icon = item.icon;
            const active = activeMenuKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setActiveMenuKey(item.key || item.id);
                  if (item.catalogSub) setCatalogSubTab(item.catalogSub);
                  if (item.financeSub) setFinanceSubTab(item.financeSub);
                  setSidebarOpen(false);
                }}
                className={`w-full min-h-[40px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white font-bold shadow-[0_8px_18px_-6px_rgba(255,106,19,0.75)]'
                    : 'text-white/85 font-medium hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className="w-[17px] h-[17px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.hasChevron && !active ? (
                  <ChevronRight className="w-3.5 h-3.5 text-white/45 shrink-0" />
                ) : null}
              </button>
            );
          })}

          {/* Website CMS & System Modules (Only visible to Super Admin / Admin) */}
          {canAccessWebsiteCms ? (
          <div className="pt-3 mt-3 border-t border-white/12">
            <button
              type="button"
              onClick={() => setCmsMenuOpen((v) => !v)}
              className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-white/60 hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
            >
              <span>Website CMS &amp; Admin</span>
              <ChevronRight
                className={`w-3.5 h-3.5 transition-transform ${cmsMenuOpen ? 'rotate-90' : ''}`}
              />
            </button>
            {cmsMenuOpen ? (
              <div className="mt-2 space-y-3.5 pb-2">
                {SIDEBAR_GROUPS.map((group) => (
                  <div key={group.group} className="space-y-0.5">
                    <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">
                      {group.group}
                    </p>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id && activeMenuKey === item.id;
                      const unread =
                        item.id === 'notifications' && (dashboardMetrics?.unreadNotifs || 0) > 0;
                      const newLeads =
                        item.id === 'enquiries' && (dashboardMetrics?.newEnq || 0) > 0;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setActiveMenuKey(item.id);
                            setSidebarOpen(false);
                          }}
                          className={`w-full min-h-[36px] flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white font-semibold shadow-sm'
                              : 'text-white/75 hover:bg-white/8 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {unread && (
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white text-[#0B1F4B] tabular-nums">
                              {dashboardMetrics?.unreadNotifs}
                            </span>
                          )}
                          {newLeads && !active && (
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#FF6A13]/25 text-[#FF9933] tabular-nums">
                              {dashboardMetrics?.newEnq}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          ) : null}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5 bg-[#06122E]/85 relative z-10">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FF8A00]" />
            <span>View Public Website</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        {/* White Top Header Bar (Exact Image 1 Style) */}
        <header className="no-print h-14 sm:h-16 bg-white dark:bg-[#0A1730] border-b border-[#E6ECF5] dark:border-white/10 px-2.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30 shadow-[0_4px_20px_-14px_rgba(11,31,75,0.16)]">
          {/* Left: Mobile Hamburger + HK COMPUTERS Business Management & Billing System */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#0B1F4B] dark:text-white hover:bg-[#F4F7FC] dark:hover:bg-white/10 shrink-0 cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="dark:bg-white/95 dark:rounded-lg dark:px-1 dark:py-0.5 shrink-0">
                <img src="/assets/hk-logo.png" alt="HK COMPUTERS" className="h-7 sm:h-8 w-auto object-contain" />
              </span>
              <div className="min-w-0 leading-tight hidden sm:block">
                <p className="font-heading text-[15px] font-extrabold tracking-tight truncate">
                  <span className="text-[#FF6A13]">HK</span>{' '}
                  <span className="text-[#0B1F4B] dark:text-white">COMPUTERS</span>
                  <sup className="text-[8px] text-[#0B1F4B]/70 dark:text-white/70 ml-0.5">®</sup>
                </p>
                <p className="text-[10.5px] font-semibold text-[#5B6B82] dark:text-slate-400 truncate">
                  Business Management &amp; Billing System
                </p>
              </div>
            </div>
          </div>

          {/* Center: Pill Search Bar matching Image 1 */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = quickSearch.trim().toLowerCase();
              if (!q) return;
              if (q.includes('inv') || q.includes('bill')) {
                setActiveTab('billing-invoices');
                setActiveMenuKey('bm-invoices');
              } else if (q.includes('cust') || q.includes('crm')) {
                setActiveTab('billing-customers');
                setActiveMenuKey('bm-customers');
              } else if (q.includes('prod') || q.includes('stock') || q.includes('laptop')) {
                setActiveTab('billing-catalog');
                setActiveMenuKey('bm-products');
                setCatalogSubTab('products');
              } else {
                setActiveTab('billing-invoices');
                setActiveMenuKey('bm-invoices');
              }
            }}
            className="hidden md:flex flex-1 max-w-md mx-2"
          >
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder={
                  lang === 'hi'
                    ? 'इनवॉइस, ग्राहक, उत्पाद खोजें...'
                    : 'Search Invoice, Customer, Product...'
                }
                className="w-full pl-10 pr-4 py-2 rounded-full bg-[#F3F6FB] dark:bg-[#13264A] border border-[#E2E8F0] dark:border-white/14 text-xs font-medium text-[#0B1F4B] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#FF6A13] transition-colors"
              />
            </div>
          </form>

          {/* Right Controls: Language, Theme, Notification Bell with Badge, Help, Power Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
              className="inline-flex items-center justify-center gap-1 h-8 sm:h-9 px-2 sm:px-2.5 rounded-full border border-[#E2E8F0] dark:border-white/15 bg-[#F8FAFD] dark:bg-[#13264A] text-[11px] sm:text-xs font-bold text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] hover:text-[#FF6A13] transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#FF6A13]" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-full border border-[#E2E8F0] dark:border-white/15 bg-[#F8FAFD] dark:bg-[#13264A] text-[#0B1F4B] dark:text-[#FF8A00] hover:border-[#FF6A13] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Bell Icon with Orange Unread Badge */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('notifications');
                setActiveMenuKey('notifications');
              }}
              aria-label="Notifications"
              title="Notifications"
              className="relative w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-full border border-[#E2E8F0] dark:border-white/15 bg-[#F8FAFD] dark:bg-[#13264A] text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {(dashboardMetrics?.unreadNotifs || 0) > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF6A13] text-white text-[9.5px] font-extrabold flex items-center justify-center tabular-nums">
                  {dashboardMetrics?.unreadNotifs}
                </span>
              ) : null}
            </button>

            {/* Help / Billing Setup Shortcut */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('billing-settings');
                setActiveMenuKey('bm-settings');
              }}
              aria-label="Billing Setup & Help"
              title="Billing Settings"
              className="hidden sm:inline-flex w-9 h-9 items-center justify-center rounded-full border border-[#E2E8F0] dark:border-white/15 bg-[#F8FAFD] dark:bg-[#13264A] text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Circular Red Power Sign-Out Button matching Image 1 */}
            <button
              type="button"
              onClick={logoutAdmin}
              aria-label="Sign Out"
              title={`Sign Out (${adminUsername || 'Admin'})`}
              className="w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-full bg-[#FEF2F2] dark:bg-red-500/15 border border-[#FECACA] dark:border-red-500/30 text-[#DC2626] dark:text-red-400 hover:bg-[#DC2626] hover:text-white transition-colors cursor-pointer"
            >
              <Power className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className={`flex-1 p-3.5 sm:p-5 lg:p-6 max-w-[1360px] w-full mx-auto overflow-x-hidden ${isBillingTab ? 'pb-24 lg:pb-8' : ''}`}>
          {loading && !data ? (
            <Loader label="Loading CMS Workspace..." />
          ) : loadError ? (
            <ErrorState message={loadError} onRetry={loadBootstrap} />
          ) : data ? (
            <>
              {activeTab === 'dashboard' && dashboardMetrics && (
                <div className="space-y-6">
                  {/* Top KPI Stat Cards (100% Real DB Data) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                      label="Total Enquiries"
                      value={dashboardMetrics.totalEnq}
                      sublabel={`${dashboardMetrics.newEnq} new incoming`}
                      icon={<Inbox className="w-4 h-4" />}
                      accent="orange"
                    />
                    <StatCard
                      label="Pending Follow-Up"
                      value={dashboardMetrics.pendingEnq}
                      sublabel={`${dashboardMetrics.wonEnq} converted won`}
                      icon={<FileSpreadsheet className="w-4 h-4" />}
                      accent="navy"
                    />
                    <StatCard
                      label="Published Services"
                      value={data.services.filter((s) => s.status === 'published').length}
                      sublabel={`${data.services.length} total configured`}
                      icon={<Briefcase className="w-4 h-4" />}
                      accent="success"
                    />
                    <StatCard
                      label="Content & Media"
                      value={data.portfolio.length + data.blog.length}
                      sublabel={`${data.media.length} validated media assets`}
                      icon={<ImageIcon className="w-4 h-4" />}
                      accent="navy"
                    />
                  </div>

                  {/* Quick Actions Bento Strip */}
                  <Card variant="white" className="p-5">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div>
                        <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">Quick Actions</h2>
                        <p className="text-xs text-[#64748B] dark:text-[#CBD5E1]">
                          Jump straight into content publishing, CRM follow-ups, or proposal generation.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { label: 'Add Service', tab: 'services' as AdminTab, icon: Plus },
                        { label: 'Add Portfolio', tab: 'portfolio' as AdminTab, icon: FolderKanban },
                        { label: 'Write Blog', tab: 'blog' as AdminTab, icon: BookOpen },
                        { label: 'Upload Media', tab: 'media' as AdminTab, icon: ImageIcon },
                        { label: 'View Enquiries', tab: 'enquiries' as AdminTab, icon: Inbox },
                        { label: 'Create Proposal PDF', tab: 'proposals' as AdminTab, icon: FileCheck2 },
                        { label: 'Add Testimonial', tab: 'testimonials' as AdminTab, icon: MessageSquareQuote },
                        { label: 'Edit Founder', tab: 'founder' as AdminTab, icon: UserCheck },
                      ].map((qa) => {
                        const Icon = qa.icon;
                        return (
                          <button
                            key={qa.label}
                            type="button"
                            onClick={() => setActiveTab(qa.tab)}
                            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F5F7FC] dark:bg-[#0A1730] hover:bg-[#0B1F4D] dark:hover:bg-[#FF7A00] text-[#0B1F4D] dark:text-white hover:text-white border border-[#E5EAF2] dark:border-white/12 hover:border-[#0B1F4D] dark:hover:border-[#FF7A00] text-xs font-semibold transition-all cursor-pointer"
                          >
                            <Icon className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                            <span className="truncate">{qa.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </Card>

                  {/* 7-Day Activity Chart + Live CRM Pipeline */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <Card variant="white" className="lg:col-span-7 p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                          7-Day Live Website & Lead Trend
                        </h2>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setActiveTab('analytics')}
                        >
                          <span>Full Analytics</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      {renderActivityChart()}
                    </Card>

                    <Card variant="white" className="lg:col-span-5 p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">
                          CRM Pipeline Breakdown
                        </h2>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setActiveTab('enquiries')}
                        >
                          <span>Open CRM</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <div className="space-y-3">
                        {dashboardMetrics.statusBuckets.map((b) => {
                          const maxVal = Math.max(
                            1,
                            ...dashboardMetrics.statusBuckets.map((x) => x.count)
                          );
                          const widthPct =
                            b.count === 0 ? 0 : Math.max(8, Math.round((b.count / maxVal) * 100));
                          return (
                            <div
                              key={b.label}
                              className="grid grid-cols-12 items-center gap-3 text-xs"
                            >
                              <span className="col-span-4 text-[#64748B] dark:text-[#CBD5E1] font-semibold">
                                {b.label}
                              </span>
                              <div className="col-span-6 h-2.5 rounded-md bg-[#F5F7FC] dark:bg-[#071124] overflow-hidden border border-[#E5EAF2] dark:border-white/12">
                                <div
                                  className={`h-full transition-all duration-300 ${
                                    b.label === 'Won'
                                      ? 'bg-[#16A34A]'
                                      : b.label === 'New'
                                      ? 'bg-[#FF7A00]'
                                      : 'bg-[#0B1F4D] dark:bg-[#60A5FA]'
                                  }`}
                                  style={{ width: `${widthPct}%` }}
                                />
                              </div>
                              <span className="col-span-2 text-right font-mono font-bold text-[#0B1F4D] dark:text-white tabular-nums">
                                {b.count}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </Card>
                  </div>

                  {/* Recent Enquiries + Recent Activity Logs */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <Card variant="white" className="lg:col-span-7 overflow-hidden">
                      <div className="px-6 py-4 border-b border-[#E5EAF2] dark:border-white/12 flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">Recent Enquiries</h2>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setActiveTab('enquiries')}
                        >
                          <span>View All</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      {data.enquiries.length === 0 ? (
                        <div className="p-6">
                          <EmptyState
                            title="No enquiries recorded yet"
                            description="Submissions from your Contact and Request a Quote pages appear here in real time."
                            icon={<Inbox className="w-5 h-5" />}
                          />
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-[#F5F7FC] dark:bg-[#0A1730] border-b border-[#E5EAF2] dark:border-white/12 text-[#64748B] dark:text-[#CBD5E1]">
                              <tr>
                                <th className="px-5 py-3 font-semibold">Client</th>
                                <th className="px-5 py-3 font-semibold">Service</th>
                                <th className="px-5 py-3 font-semibold">Status</th>
                                <th className="px-5 py-3 font-semibold text-right">Date</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5EAF2] dark:divide-white/10">
                              {data.enquiries.slice(0, 5).map((eq) => (
                                <tr
                                  key={eq.id}
                                  onClick={() => setActiveTab('enquiries')}
                                  className="hover:bg-[#F5F7FC]/70 dark:hover:bg-white/5 cursor-pointer"
                                >
                                  <td className="px-5 py-3">
                                    <p className="font-bold text-[#0B1F4D] dark:text-white">{eq.name}</p>
                                    <p className="text-[11px] text-[#64748B] dark:text-[#CBD5E1] font-mono tabular-nums">
                                      {eq.phone}
                                    </p>
                                  </td>
                                  <td className="px-5 py-3 text-[#172033] dark:text-[#F1F5F9]">{eq.service}</td>
                                  <td className="px-5 py-3 font-bold">
                                    <span
                                      className={
                                        eq.status === 'Won'
                                          ? 'text-[#16A34A] dark:text-[#4ADE80]'
                                          : eq.status === 'New'
                                          ? 'text-[#FF7A00]'
                                          : 'text-[#0B1F4D] dark:text-[#93C5FD]'
                                      }
                                    >
                                      {eq.status}
                                    </span>
                                  </td>
                                  <td className="px-5 py-3 text-right font-mono text-[11px] text-[#64748B] dark:text-[#CBD5E1] tabular-nums whitespace-nowrap">
                                    {formatDate(eq.createdAt)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </Card>

                    <Card variant="white" className="lg:col-span-5 p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">Recent Activity</h2>
                        <Button variant="ghost" size="xs" onClick={() => setActiveTab('logs')}>
                          <span>Audit Log</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <ul className="divide-y divide-[#E5EAF2] dark:divide-white/10 text-xs">
                        {data.activityLogs.slice(0, 6).map((act) => (
                          <li key={act.id} className="py-3">
                            <p className="font-semibold text-[#0B1F4D] dark:text-white leading-snug">
                              {act.details}
                            </p>
                            <p className="text-[11px] text-[#64748B] dark:text-[#CBD5E1] mt-1 font-mono tabular-nums">
                              {act.actor} · {formatDate(act.createdAt)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </div>
                </div>
              )}

              {activeTab === 'billing-dashboard' && (
                <BillingDashboardView
                  billing={billingData}
                  api={api}
                  onRefresh={loadBootstrap}
                  currentRole={currentRole}
                  permissions={permissions}
                  displayName={currentDisplayName}
                  onNavigateTab={(tab) => {
                    setActiveTab(tab as AdminTab);
                    const matched = BILLING_MENU_ITEMS.find((m) => m.id === tab);
                    if (matched?.key) setActiveMenuKey(matched.key);
                  }}
                  onQuickCreateInvoice={(type) => {
                    setAutoCreateInvoiceType(type);
                    setActiveTab('billing-invoices');
                    setActiveMenuKey('bm-invoices');
                  }}
                />
              )}
              {activeTab === 'billing-invoices' && (
                <BillingInvoicesView
                  mode="invoices"
                  billing={billingData}
                  api={api}
                  onRefresh={loadBootstrap}
                  currentRole={currentRole}
                  permissions={permissions}
                  autoCreateType={autoCreateInvoiceType}
                  onClearAutoCreate={() => setAutoCreateInvoiceType(null)}
                />
              )}
              {activeTab === 'billing-quotations' && (
                <BillingInvoicesView
                  mode="quotations"
                  billing={billingData}
                  api={api}
                  onRefresh={loadBootstrap}
                  currentRole={currentRole}
                  permissions={permissions}
                />
              )}
              {activeTab === 'billing-catalog' && (
                <BillingCatalogInventoryView
                  mode="catalog"
                  initialSubTab={catalogSubTab === 'services' ? 'services' : 'products'}
                  billing={billingData}
                  media={data.media}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'billing-inventory' && (
                <BillingCatalogInventoryView
                  mode="inventory"
                  initialSubTab={catalogSubTab === 'suppliers' ? 'suppliers' : 'stock'}
                  billing={billingData}
                  media={data.media}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'billing-customers' && (
                <BillingCustomersFinanceView
                  mode="customers"
                  billing={billingData}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'billing-finance' && (
                <BillingCustomersFinanceView
                  mode="finance"
                  initialFinTab={financeSubTab}
                  billing={billingData}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'billing-reports' && (
                <BillingReportsSettingsView
                  mode="reports"
                  billing={billingData}
                  api={api}
                  onRefresh={loadBootstrap}
                  currentRole={currentRole}
                  permissions={permissions}
                />
              )}
              {activeTab === 'billing-settings' && (
                <BillingReportsSettingsView
                  mode="settings"
                  billing={billingData}
                  api={api}
                  onRefresh={loadBootstrap}
                  currentRole={currentRole}
                  permissions={permissions}
                />
              )}
              {activeTab === 'wedding-admin' && (
                <WeddingAdminView api={api} onNavigate={navigate} />
              )}

              {activeTab === 'pages' && (
                <PagesManager
                  pages={data.pages}
                  media={data.media}
                  api={api}
                  onRefresh={loadBootstrap}
                  onPreview={(p) => navigate(p)}
                />
              )}
              {activeTab === 'services' && (
                <ServicesManager
                  services={data.services}
                  media={data.media}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'portfolio' && (
                <PortfolioManager
                  portfolio={data.portfolio}
                  media={data.media}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'blog' && (
                <BlogManager
                  posts={data.blog}
                  media={data.media}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'media' && (
                <MediaLibraryManager media={data.media} api={api} onRefresh={loadBootstrap} />
              )}
              {activeTab === 'enquiries' && (
                <EnquiriesManager
                  enquiries={data.enquiries}
                  mode="all"
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'quotes' && (
                <EnquiriesManager
                  enquiries={data.enquiries}
                  mode="quote"
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'proposals' && (
                <ProposalsManager
                  proposals={data.proposals}
                  settings={data.settings}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'testimonials' && (
                <TestimonialsManager
                  testimonials={data.testimonials}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'faq' && (
                <FaqManager faqs={data.faqs} api={api} onRefresh={loadBootstrap} />
              )}
              {activeTab === 'founder' && (
                <FounderManager
                  founder={data.founder}
                  media={data.media}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'seo' && (
                <SeoManager
                  settings={data.settings}
                  redirects={data.redirects}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'analytics' && (
                <AnalyticsManager
                  pageViews={data.pageViews}
                  enquiries={data.enquiries}
                  settings={data.settings}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'language' && (
                <LanguageManager services={data.services} blog={data.blog} faqs={data.faqs} />
              )}
              {activeTab === 'notifications' && (
                <NotificationsManager
                  notifications={data.notifications}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'settings' && (
                <SettingsManager
                  settings={data.settings}
                  media={data.media}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'security' && (
                <SecurityManager
                  settings={data.settings}
                  api={api}
                  onRefresh={loadBootstrap}
                />
              )}
              {activeTab === 'logs' && <ActivityLogsManager logs={data.activityLogs} />}
            </>
          ) : null}
        </main>

        {/* Mobile Sticky Bottom Navigation for Billing & ERP */}
        {isBillingTab ? (
          <nav
            aria-label="Billing mobile navigation"
            className="lg:hidden no-print fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-[#0A1730] border-t border-[#E5EAF2] dark:border-white/12 shadow-[0_-4px_16px_rgba(11,31,77,0.08)]"
          >
            <div className="grid grid-cols-5 max-w-lg mx-auto">
              {(
                [
                  { id: 'billing-dashboard', label: billingT(lang, 'mobileHome'), icon: TrendingUp },
                  { id: 'billing-invoices', label: billingT(lang, 'mobileBills'), icon: Receipt },
                  { id: 'billing-catalog', label: billingT(lang, 'mobileCatalog'), icon: Package },
                  { id: 'billing-customers', label: billingT(lang, 'mobileCrm'), icon: Users },
                  { id: '__menu__', label: billingT(lang, 'mobileMore'), icon: Menu },
                ] as const
              ).map((nav) => {
                const Icon = nav.icon;
                const active = nav.id !== '__menu__' && activeTab === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => {
                      if (nav.id === '__menu__') setSidebarOpen(true);
                      else setActiveTab(nav.id);
                    }}
                    className={`min-h-[56px] flex flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'text-[#FF7A00]'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F4D] dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="truncate max-w-full">{nav.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        ) : null}
      </div>
    </div>
  );
}

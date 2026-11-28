import { useEffect, useState, useMemo } from 'react';
import {
  Save,
  Download,
  Trash2,
  Check,
  ExternalLink,
  Shield,
  BarChart3,
  Monitor,
  Smartphone,
  Inbox,
  Bell,
} from 'lucide-react';
import type {
  ActivityLogItem,
  BlogPost,
  EnquiryItem,
  FaqItem,
  MediaItem,
  NotificationItem,
  PageViewRecord,
  RedirectRule,
  ServiceItem,
  SiteSettings,
} from '../types/cms.ts';
import { formatDate } from '../utils/safeUrl.ts';
import {
  Button,
  Card,
  EmptyState,
  FormField,
  Input,
  Modal,
  Select,
  StatCard,
  StatusBanner,
  Textarea,
  useToast,
} from '../components/DesignSystem.tsx';

type AdminApiFn = (url: string, options?: RequestInit) => Promise<Response>;

// =========================================================================
// 1. SEO MANAGER (Meta Defaults, Sitemap, Robots.txt, Redirect Manager)
// =========================================================================
export function SeoManager({
  settings,
  redirects,
  api,
  onRefresh,
}: {
  settings: SiteSettings;
  redirects: RedirectRule[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [seoDefaults, setSeoDefaults] = useState(() => structuredClone(settings.seoDefaults));
  const [fromPath, setFromPath] = useState('');
  const [toPath, setToPath] = useState('');
  const [statusCode, setStatusCode] = useState<301 | 302>(301);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<RedirectRule | null>(null);

  useEffect(() => {
    setSeoDefaults(structuredClone(settings.seoDefaults));
  }, [settings]);

  const saveSeo = async () => {
    setSaving(true);
    try {
      const res = await api('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ seoDefaults }),
      });
      if (res.ok) {
        pushToast('SEO defaults and robots.txt saved.', 'success');
        await onRefresh();
      } else {
        pushToast('Failed to save SEO defaults.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const addRedirect = async () => {
    if (!fromPath.startsWith('/') || !toPath.startsWith('/')) {
      pushToast('Redirect paths must start with "/".', 'error');
      return;
    }
    const res = await api('/api/admin/redirects', {
      method: 'POST',
      body: JSON.stringify({ fromPath, toPath, statusCode }),
    });
    if (res.ok) {
      setFromPath('');
      setToPath('');
      pushToast('Redirect rule added.', 'success');
      await onRefresh();
    } else {
      pushToast('Failed to add redirect rule.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card variant="white" className="p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF2]">
          <h3 className="text-sm font-extrabold text-[#0B1F4D]">Global SEO & Robots.txt</h3>
          <Button variant="primary" size="sm" loading={saving} onClick={saveSeo}>
            <Save className="w-3.5 h-3.5" />
            <span>Save SEO</span>
          </Button>
        </div>

        <FormField label="Title Suffix">
          <Input
            value={seoDefaults.titleSuffix}
            onChange={(e) => setSeoDefaults({ ...seoDefaults, titleSuffix: e.target.value })}
          />
        </FormField>
        <FormField label="Default Meta Description (EN)">
          <Textarea
            rows={2}
            value={seoDefaults.defaultDescription.en}
            onChange={(e) =>
              setSeoDefaults({
                ...seoDefaults,
                defaultDescription: { ...seoDefaults.defaultDescription, en: e.target.value },
              })
            }
          />
        </FormField>
        <FormField label="Default Meta Description (HI)">
          <Textarea
            rows={2}
            value={seoDefaults.defaultDescription.hi}
            onChange={(e) =>
              setSeoDefaults({
                ...seoDefaults,
                defaultDescription: { ...seoDefaults.defaultDescription, hi: e.target.value },
              })
            }
          />
        </FormField>
        <FormField label="robots.txt Content">
          <Textarea
            rows={5}
            value={seoDefaults.robotsTxt}
            onChange={(e) => setSeoDefaults({ ...seoDefaults, robotsTxt: e.target.value })}
            className="font-mono text-xs"
          />
        </FormField>

        <div className="flex flex-wrap gap-4 pt-2 text-xs font-bold">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#0B1F4D] hover:text-[#FF7A00]"
          >
            <span>View Live sitemap.xml</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#0B1F4D] hover:text-[#FF7A00]"
          >
            <span>View Live robots.txt</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </Card>

      <Card variant="white" className="p-6 space-y-4 h-fit">
        <div className="pb-3 border-b border-[#E5EAF2]">
          <h3 className="text-sm font-extrabold text-[#0B1F4D]">301 / 302 Redirect Manager</h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Preserve SEO equity when changing URLs.
          </p>
        </div>

        <div className="grid grid-cols-12 gap-2">
          <Input
            placeholder="/old-url"
            value={fromPath}
            onChange={(e) => setFromPath(e.target.value)}
            className="col-span-5 font-mono text-xs"
          />
          <Input
            placeholder="/new-url"
            value={toPath}
            onChange={(e) => setToPath(e.target.value)}
            className="col-span-5 font-mono text-xs"
          />
          <Select
            value={statusCode}
            onChange={(e) => setStatusCode(Number(e.target.value) as 301 | 302)}
            className="col-span-2 text-xs font-mono"
          >
            <option value={301}>301</option>
            <option value={302}>302</option>
          </Select>
        </div>

        <Button variant="secondary" size="sm" onClick={addRedirect}>
          Add Redirect Rule
        </Button>

        <div className="divide-y divide-[#E5EAF2] border-t border-[#E5EAF2]">
          {redirects.length === 0 ? (
            <p className="py-6 text-xs text-[#64748B]">No custom redirects configured.</p>
          ) : (
            redirects.map((r) => (
              <div
                key={r.id}
                className="py-3 flex items-center justify-between gap-3 text-xs font-mono"
              >
                <span className="truncate text-[#0B1F4D]">
                  {r.fromPath} → {r.toPath} ({r.statusCode})
                </span>
                <Button
                  variant="danger"
                  size="icon"
                  onClick={() => setConfirmDelete(r)}
                  aria-label="Delete redirect"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))
          )}
        </div>
      </Card>

      <Modal
        open={Boolean(confirmDelete)}
        title="Remove Redirect Rule?"
        description={`Delete redirect from ${confirmDelete?.fromPath} to ${confirmDelete?.toPath}?`}
        onClose={() => setConfirmDelete(null)}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={async () => {
                if (!confirmDelete) return;
                await api(`/api/admin/redirects/${confirmDelete.id}`, { method: 'DELETE' });
                setConfirmDelete(null);
                await onRefresh();
                pushToast('Redirect removed.', 'success');
              }}
            >
              Delete Redirect
            </Button>
          </>
        }
      />
    </div>
  );
}

// =========================================================================
// 2. ANALYTICS DASHBOARD (100% Real Recorded Data Only — Zero Fabricated Metrics)
// =========================================================================
export function AnalyticsManager({
  pageViews,
  enquiries,
  settings,
  api,
  onRefresh,
}: {
  pageViews: PageViewRecord[];
  enquiries: EnquiryItem[];
  settings: SiteSettings;
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [ga4, setGa4] = useState(settings.analytics.ga4MeasurementId);
  const [gsc, setGsc] = useState(settings.analytics.gscVerificationCode);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setGa4(settings.analytics.ga4MeasurementId);
    setGsc(settings.analytics.gscVerificationCode);
  }, [settings]);

  const stats = useMemo(() => {
    const byPage = new Map<string, number>();
    const byDevice = { desktop: 0, mobile: 0, tablet: 0 };
    const byLang = { en: 0, hi: 0 };
    pageViews.forEach((pv) => {
      byPage.set(pv.path, (byPage.get(pv.path) || 0) + 1);
      byDevice[pv.device] = (byDevice[pv.device] || 0) + 1;
      byLang[pv.lang] = (byLang[pv.lang] || 0) + 1;
    });
    const topPages = Array.from(byPage.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    return { topPages, byDevice, byLang };
  }, [pageViews]);

  const saveAnalyticsConfig = async () => {
    setSaving(true);
    try {
      const res = await api('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          analytics: { ga4MeasurementId: ga4.trim(), gscVerificationCode: gsc.trim() },
        }),
      });
      if (res.ok) {
        pushToast('Analytics integration settings saved.', 'success');
        await onRefresh();
      } else {
        pushToast('Failed to save analytics keys.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Recorded Page Views"
          value={pageViews.length}
          sublabel={`${stats.byLang.en} EN · ${stats.byLang.hi} HI`}
          icon={<BarChart3 className="w-4 h-4" />}
          accent="navy"
        />
        <StatCard
          label="Total Enquiries"
          value={enquiries.length}
          sublabel="Verified form submissions"
          icon={<Inbox className="w-4 h-4" />}
          accent="orange"
        />
        <StatCard
          label="Desktop Visits"
          value={stats.byDevice.desktop}
          icon={<Monitor className="w-4 h-4" />}
          accent="navy"
        />
        <StatCard
          label="Mobile / Tablet Visits"
          value={stats.byDevice.mobile + stats.byDevice.tablet}
          icon={<Smartphone className="w-4 h-4" />}
          accent="success"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="white" className="p-6 space-y-4">
          <h3 className="text-sm font-extrabold text-[#0B1F4D]">
            Top Visited Pages (Live Server Records)
          </h3>
          {stats.topPages.length === 0 ? (
            <EmptyState
              title="No public page visits recorded yet"
              description="Browse the website to record live server-side traffic analytics."
              icon={<BarChart3 className="w-5 h-5" />}
            />
          ) : (
            <div className="space-y-3">
              {stats.topPages.map(([route, count]) => {
                const pct = Math.max(8, Math.round((count / Math.max(1, pageViews.length)) * 100));
                return (
                  <div key={route} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-mono font-semibold text-[#0B1F4D]">{route}</span>
                      <span className="font-mono font-bold text-[#0B1F4D] tabular-nums">
                        {count}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-md bg-[#F5F7FC] border border-[#E5EAF2] overflow-hidden">
                      <div className="h-full bg-[#0B1F4D]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card variant="white" className="p-6 space-y-4 h-fit">
          <div>
            <h3 className="text-sm font-extrabold text-[#0B1F4D]">
              Google Analytics 4 & Search Console
            </h3>
            <p className="text-xs text-[#64748B] mt-1">
              Optional external analytics verification keys. Only genuine recorded metrics are ever displayed.
            </p>
          </div>
          <FormField label="GA4 Measurement ID (e.g. G-XXXXXXXXXX)">
            <Input
              value={ga4}
              onChange={(e) => setGa4(e.target.value)}
              className="font-mono"
            />
          </FormField>
          <FormField label="Google Search Console Verification Code">
            <Input
              value={gsc}
              onChange={(e) => setGsc(e.target.value)}
              className="font-mono"
            />
          </FormField>
          <Button variant="primary" size="sm" loading={saving} onClick={saveAnalyticsConfig}>
            <Save className="w-3.5 h-3.5" />
            <span>Save Integration Keys</span>
          </Button>
        </Card>
      </div>
    </div>
  );
}

// =========================================================================
// 3. LANGUAGE AUDIT, NOTIFICATIONS, SITE SETTINGS (Bug 6 Fixed), SECURITY & LOGS
// =========================================================================
export function LanguageManager({
  services,
  blog,
  faqs,
}: {
  services: ServiceItem[];
  blog: BlogPost[];
  faqs: FaqItem[];
}) {
  const srvHi = services.filter((s) => s.title.hi.trim().length > 0).length;
  const blogHi = blog.filter((b) => b.title.hi.trim().length > 0).length;
  const faqHi = faqs.filter((f) => f.question.hi.trim().length > 0).length;

  return (
    <Card variant="white" className="p-6 space-y-5">
      <div>
        <h3 className="text-base font-extrabold text-[#0B1F4D]">
          Bilingual Content Completeness (English & Hindi)
        </h3>
        <p className="text-xs text-[#64748B] mt-1">
          All translations are human-reviewed inside Services, Pages, Blog, and FAQ editors. Unreviewed machine translations are never auto-published.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Services (EN + HI)', ready: srvHi, total: services.length },
          { label: 'Blog Articles (EN + HI)', ready: blogHi, total: blog.length },
          { label: 'FAQs (EN + HI)', ready: faqHi, total: faqs.length },
        ].map((row) => (
          <StatCard
            key={row.label}
            label={row.label}
            value={`${row.ready} / ${row.total}`}
            sublabel={row.ready === row.total ? '100% bilingual parity' : 'Translation review pending'}
            accent={row.ready === row.total ? 'success' : 'orange'}
          />
        ))}
      </div>
    </Card>
  );
}

export function NotificationsManager({
  notifications,
  api,
  onRefresh,
}: {
  notifications: NotificationItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-xs font-semibold text-[#64748B] tabular-nums">
          {notifications.length} notifications
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            const res = await api('/api/admin/notifications/mark-read', { method: 'POST' });
            if (res.ok) {
              await onRefresh();
              pushToast('All notifications marked as read.', 'success');
            }
          }}
        >
          <Check className="w-3.5 h-3.5" />
          <span>Mark All Read</span>
        </Button>
      </div>
      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Alerts for new enquiries, quote requests, and security events appear here."
          icon={<Bell className="w-5 h-5" />}
        />
      ) : (
        <Card variant="white" className="divide-y divide-[#E5EAF2] overflow-hidden">
          {notifications.map((n) => (
            <div key={n.id} className={`p-4 ${n.read ? 'opacity-70' : 'bg-[#FF7A00]/6'}`}>
              <div className="flex justify-between gap-3 text-xs">
                <span className="font-extrabold text-[#0B1F4D]">{n.title}</span>
                <span className="font-mono text-[11px] text-[#64748B] tabular-nums whitespace-nowrap">
                  {formatDate(n.createdAt)}
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{n.message}</p>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

export function SettingsManager({
  settings,
  media,
  api,
  onRefresh,
}: {
  settings: SiteSettings;
  media: MediaItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [draft, setDraft] = useState<SiteSettings>(() => structuredClone(settings));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(settings));
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        pushToast('Site settings, branding & social links updated live.', 'success');
        await onRefresh();
      } else {
        pushToast('Failed to save settings.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card variant="white" className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5EAF2]">
        <div>
          <h3 className="text-base font-extrabold text-[#0B1F4D]">Website & Branding Settings</h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Changes apply immediately across Header, Footer, Contact details, and Proposal PDFs.
          </p>
        </div>
        <Button variant="primary" size="sm" loading={saving} onClick={handleSave}>
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </Button>
      </div>

      {/* Brand Identity & Logo Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label="Website Name">
          <Input
            value={draft.siteName}
            onChange={(e) => setDraft({ ...draft, siteName: e.target.value })}
          />
        </FormField>
        <FormField label="Tagline">
          <Input
            value={draft.tagline}
            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
          />
        </FormField>
        <FormField label="Official Logo (Upload in Media Library → Logo)">
          <div className="space-y-2">
            <Select
              value={draft.logoUrl}
              onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
            >
              <option value="">Default HK COMPUTERS Wordmark</option>
              {media.map((m) => (
                <option key={m.id} value={m.url}>
                  {m.originalName} ({m.category})
                </option>
              ))}
            </Select>
            {draft.logoUrl && (
              <div className="p-3 rounded-xl bg-[#F5F7FC] border border-[#E5EAF2] flex items-center gap-3">
                <img
                  src={draft.logoUrl}
                  alt={draft.siteName}
                  className="h-9 w-auto object-contain"
                />
                <span className="text-[11px] text-[#64748B]">Active Logo Preview</span>
              </div>
            )}
          </div>
        </FormField>
        <FormField label="Phone Number">
          <Input
            value={draft.phone}
            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
          />
        </FormField>
        <FormField label="WhatsApp Number (digits with country code)">
          <Input
            value={draft.whatsapp}
            onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
          />
        </FormField>
        <FormField label="Contact Email">
          <Input
            type="email"
            value={draft.email}
            onChange={(e) => setDraft({ ...draft, email: e.target.value })}
          />
        </FormField>
        <FormField label="Address (English)">
          <Input
            value={draft.address.en}
            onChange={(e) =>
              setDraft({ ...draft, address: { ...draft.address, en: e.target.value } })
            }
          />
        </FormField>
        <FormField label="Address (Hindi)">
          <Input
            value={draft.address.hi}
            onChange={(e) =>
              setDraft({ ...draft, address: { ...draft.address, hi: e.target.value } })
            }
          />
        </FormField>
        <FormField label="Business Hours (EN)">
          <Input
            value={draft.businessHours.en}
            onChange={(e) =>
              setDraft({
                ...draft,
                businessHours: { ...draft.businessHours, en: e.target.value },
              })
            }
          />
        </FormField>
        <FormField label="Business Hours (HI)">
          <Input
            value={draft.businessHours.hi}
            onChange={(e) =>
              setDraft({
                ...draft,
                businessHours: { ...draft.businessHours, hi: e.target.value },
              })
            }
          />
        </FormField>
      </div>

      {/* Header CTA & Footer Copy (Bug 6 Fix) */}
      <div className="pt-5 border-t border-[#E5EAF2] space-y-4">
        <h4 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#FF7A00]">
          Header CTA & Footer Copy
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Header CTA Label (EN)">
            <Input
              value={draft.headerCtaText.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  headerCtaText: { ...draft.headerCtaText, en: e.target.value },
                })
              }
            />
          </FormField>
          <FormField label="Header CTA Label (HI)">
            <Input
              value={draft.headerCtaText.hi}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  headerCtaText: { ...draft.headerCtaText, hi: e.target.value },
                })
              }
            />
          </FormField>
          <FormField label="Header CTA Link">
            <Input
              value={draft.headerCtaLink}
              onChange={(e) => setDraft({ ...draft, headerCtaLink: e.target.value })}
              placeholder="/quote"
            />
          </FormField>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Footer About Text (EN)">
            <Textarea
              rows={2}
              value={draft.footerAbout.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  footerAbout: { ...draft.footerAbout, en: e.target.value },
                })
              }
            />
          </FormField>
          <FormField label="Footer About Text (HI)">
            <Textarea
              rows={2}
              value={draft.footerAbout.hi}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  footerAbout: { ...draft.footerAbout, hi: e.target.value },
                })
              }
            />
          </FormField>
        </div>
      </div>

      {/* Social Links (Bug 6 Fix) */}
      <div className="pt-5 border-t border-[#E5EAF2] space-y-4">
        <h4 className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#FF7A00]">
          Social Media Profiles (Footer Links)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormField label="Facebook URL">
            <Input
              placeholder="https://facebook.com/..."
              value={draft.socialLinks.facebook}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  socialLinks: { ...draft.socialLinks, facebook: e.target.value },
                })
              }
            />
          </FormField>
          <FormField label="Instagram URL">
            <Input
              placeholder="https://instagram.com/..."
              value={draft.socialLinks.instagram}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  socialLinks: { ...draft.socialLinks, instagram: e.target.value },
                })
              }
            />
          </FormField>
          <FormField label="LinkedIn URL">
            <Input
              placeholder="https://linkedin.com/company/..."
              value={draft.socialLinks.linkedin}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  socialLinks: { ...draft.socialLinks, linkedin: e.target.value },
                })
              }
            />
          </FormField>
          <FormField label="YouTube URL">
            <Input
              placeholder="https://youtube.com/@..."
              value={draft.socialLinks.youtube}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  socialLinks: { ...draft.socialLinks, youtube: e.target.value },
                })
              }
            />
          </FormField>
          <FormField label="X (Twitter) URL">
            <Input
              placeholder="https://x.com/..."
              value={draft.socialLinks.x}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  socialLinks: { ...draft.socialLinks, x: e.target.value },
                })
              }
            />
          </FormField>
        </div>
      </div>
    </Card>
  );
}

export function SecurityManager({
  settings,
  api,
  onRefresh,
}: {
  settings: SiteSettings;
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [timeoutMin, setTimeoutMin] = useState(settings.security.sessionTimeoutMinutes || 60);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTimeoutMin(settings.security.sessionTimeoutMinutes || 60);
  }, [settings]);

  const changePassword = async () => {
    setErr('');
    setSaving(true);
    try {
      const res = await api('/api/admin/security/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error || 'Password update failed.');
      else {
        pushToast('Admin password updated securely.', 'success');
        setCurrentPassword('');
        setNewPassword('');
      }
    } finally {
      setSaving(false);
    }
  };

  const downloadBackup = async () => {
    const res = await api('/api/admin/backup/export');
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hkcomputers-cms-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      pushToast('CMS JSON backup downloaded.', 'info');
    } else {
      pushToast('Failed to export backup.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card variant="white" className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E5EAF2]">
          <Shield className="w-4 h-4 text-[#FF7A00]" />
          <h3 className="text-sm font-extrabold text-[#0B1F4D]">Update Admin Password</h3>
        </div>
        <FormField label="Current Password">
          <Input
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </FormField>
        <FormField label="New Password (min 8 characters)">
          <Input
            type="password"
            placeholder="New strong password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </FormField>
        {err && <StatusBanner tone="error" message={err} />}
        <Button variant="secondary" size="sm" loading={saving} onClick={changePassword}>
          Change Password
        </Button>

        <div className="pt-4 border-t border-[#E5EAF2] space-y-2">
          <FormField label="Session Timeout (Minutes)">
            <div className="flex gap-2">
              <Input
                type="number"
                min={10}
                max={720}
                value={timeoutMin}
                onChange={(e) => setTimeoutMin(Number(e.target.value) || 60)}
                className="!w-28 font-mono tabular-nums"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const res = await api('/api/admin/settings', {
                    method: 'PUT',
                    body: JSON.stringify({ security: { sessionTimeoutMinutes: timeoutMin } }),
                  });
                  if (res.ok) {
                    pushToast('Session timeout saved.', 'success');
                    await onRefresh();
                  }
                }}
              >
                Update Timeout
              </Button>
            </div>
          </FormField>
        </div>
      </Card>

      <Card variant="white" className="p-6 space-y-4 h-fit">
        <h3 className="text-sm font-extrabold text-[#0B1F4D]">Security Protections & Backup</h3>
        <ul className="space-y-2.5 text-xs text-[#172033]">
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>Public admin registration permanently locked</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>Server-side scrypt salted password hashing</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>Login & public form IP rate limiting active</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>Magic-byte image upload validation & path confinement</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>Activity audit trail logging enabled</span>
          </li>
        </ul>
        <Button variant="primary" size="md" onClick={downloadBackup}>
          <Download className="w-4 h-4" />
          <span>Download Full CMS Backup (JSON)</span>
        </Button>
      </Card>
    </div>
  );
}

export function ActivityLogsManager({ logs }: { logs: ActivityLogItem[] }) {
  return (
    <Card variant="white" className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#F5F7FC] border-b border-[#E5EAF2] text-[#64748B]">
          <tr>
            <th className="px-4 py-3 font-semibold">Timestamp</th>
            <th className="px-4 py-3 font-semibold">Actor</th>
            <th className="px-4 py-3 font-semibold">Action</th>
            <th className="px-4 py-3 font-semibold">Module</th>
            <th className="px-4 py-3 font-semibold">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5EAF2]">
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-[#F5F7FC]/55">
              <td className="px-4 py-3 font-mono text-[11px] text-[#64748B] tabular-nums whitespace-nowrap">
                {formatDate(log.createdAt)}
              </td>
              <td className="px-4 py-3 font-bold text-[#0B1F4D]">{log.actor}</td>
              <td className="px-4 py-3 font-mono text-[11px] font-bold text-[#FF7A00]">
                {log.action}
              </td>
              <td className="px-4 py-3 font-semibold text-[#172033]">{log.entity}</td>
              <td className="px-4 py-3 text-[#64748B]">{log.details}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

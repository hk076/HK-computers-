import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Eye,
  Check,
  Star,
  FolderKanban,
  MessageSquareQuote,
} from 'lucide-react';
import type {
  BlogPost,
  FaqItem,
  FounderProfile,
  ManagedPage,
  MediaItem,
  PortfolioItem,
  ServiceItem,
  TestimonialItem,
} from '../types/cms.ts';
import { slugify } from '../utils/safeUrl.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import {
  Button,
  Card,
  EmptyState,
  FormField,
  Input,
  Modal,
  Select,
  Tabs,
  Textarea,
  useToast,
} from '../components/DesignSystem.tsx';

type AdminApiFn = (url: string, options?: RequestInit) => Promise<Response>;

const cleanLines = (lines: string[]) => lines.map((l) => l.trim()).filter(Boolean);

// =========================================================================
// 1. PAGES MANAGER (Bug 1 Fixed: useEffect resync + ctaText.hi + seoDesc EN/HI)
// =========================================================================
export function PagesManager({
  pages,
  media,
  api,
  onRefresh,
  onPreview,
}: {
  pages: ManagedPage[];
  media: MediaItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
  onPreview: (path: string) => void;
}) {
  const { pushToast } = useToast();
  const [selectedId, setSelectedId] = useState(pages[0]?.id || '');
  const [draft, setDraft] = useState<ManagedPage | null>(() => {
    const found = pages.find((p) => p.id === (pages[0]?.id || '')) || pages[0];
    return found ? structuredClone(found) : null;
  });
  const [saving, setSaving] = useState(false);

  // Sync draft whenever selected page or refreshed pages data changes
  useEffect(() => {
    const active = pages.find((p) => p.id === selectedId) || pages[0];
    if (active) {
      setDraft(structuredClone(active));
      if (active.id !== selectedId) setSelectedId(active.id);
    } else {
      setDraft(null);
    }
  }, [pages, selectedId]);

  if (!draft) {
    return (
      <EmptyState
        title="No managed pages found"
        description="Managed website pages will appear here once initialized."
      />
    );
  }

  const updateSection = (idx: number, patch: Partial<ManagedPage['sections'][number]>) => {
    const next = structuredClone(draft);
    next.sections[idx] = { ...next.sections[idx], ...patch };
    setDraft(next);
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.sections.length) return;
    const next = structuredClone(draft);
    const [moved] = next.sections.splice(idx, 1);
    next.sections.splice(target, 0, moved);
    next.sections = next.sections.map((s, i) => ({ ...s, sortOrder: i + 1 }));
    setDraft(next);
  };

  const savePage = async () => {
    setSaving(true);
    try {
      const res = await api(`/api/admin/pages/${draft.id}`, {
        method: 'PUT',
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        await onRefresh();
        pushToast('Page sections and SEO metadata saved live.', 'success');
      } else {
        pushToast('Failed to save page changes.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs
          active={draft.id}
          onChange={(id) => setSelectedId(id)}
          items={pages.map((p) => ({ value: p.id, label: p.title.en }))}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={draft.status}
            onChange={(e) =>
              setDraft({ ...draft, status: e.target.value as 'published' | 'draft' })
            }
            className="!w-auto py-2 text-xs font-semibold"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPreview(draft.slug === 'home' ? '/' : `/${draft.slug}`)}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </Button>
          <Button variant="primary" size="sm" loading={saving} onClick={savePage}>
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Page'}</span>
          </Button>
        </div>
      </div>

      {/* Bilingual Page SEO Metadata */}
      <Card variant="white" className="p-4 sm:p-6 space-y-4">
        <h3 className="text-sm font-extrabold text-[#0B1F4D] dark:text-white">Page SEO Metadata (English & Hindi)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="SEO Title (English)">
            <Input
              value={draft.seoTitle.en}
              onChange={(e) =>
                setDraft({ ...draft, seoTitle: { ...draft.seoTitle, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="SEO Title (Hindi)">
            <Input
              value={draft.seoTitle.hi}
              onChange={(e) =>
                setDraft({ ...draft, seoTitle: { ...draft.seoTitle, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="SEO Meta Description (English)">
            <Textarea
              rows={2}
              value={draft.seoDesc.en}
              onChange={(e) =>
                setDraft({ ...draft, seoDesc: { ...draft.seoDesc, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="SEO Meta Description (Hindi)">
            <Textarea
              rows={2}
              value={draft.seoDesc.hi}
              onChange={(e) =>
                setDraft({ ...draft, seoDesc: { ...draft.seoDesc, hi: e.target.value } })
              }
            />
          </FormField>
        </div>
      </Card>

      {/* Sections */}
      <div className="space-y-4">
        {draft.sections.map((sec, idx) => (
          <Card key={sec.id} variant="white" className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5EAF2]">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-extrabold text-[#FF7A00] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="text-sm font-extrabold text-[#0B1F4D]">{sec.label}</h3>
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172033] cursor-pointer mr-2">
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={(e) => updateSection(idx, { enabled: e.target.checked })}
                  />
                  <span>Visible</span>
                </label>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move section up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === draft.sections.length - 1}
                  aria-label="Move section down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Heading (English)">
                <Input
                  value={sec.heading.en}
                  onChange={(e) =>
                    updateSection(idx, { heading: { ...sec.heading, en: e.target.value } })
                  }
                />
              </FormField>
              <FormField label="Heading (Hindi)">
                <Input
                  value={sec.heading.hi}
                  onChange={(e) =>
                    updateSection(idx, { heading: { ...sec.heading, hi: e.target.value } })
                  }
                />
              </FormField>
              <FormField label="Description (English)">
                <Textarea
                  rows={2}
                  value={sec.description.en}
                  onChange={(e) =>
                    updateSection(idx, { description: { ...sec.description, en: e.target.value } })
                  }
                />
              </FormField>
              <FormField label="Description (Hindi)">
                <Textarea
                  rows={2}
                  value={sec.description.hi}
                  onChange={(e) =>
                    updateSection(idx, { description: { ...sec.description, hi: e.target.value } })
                  }
                />
              </FormField>
              <FormField label="Primary CTA Label (English)">
                <Input
                  value={sec.ctaText.en}
                  onChange={(e) =>
                    updateSection(idx, { ctaText: { ...sec.ctaText, en: e.target.value } })
                  }
                />
              </FormField>
              <FormField label="Primary CTA Label (Hindi)">
                <Input
                  value={sec.ctaText.hi}
                  onChange={(e) =>
                    updateSection(idx, { ctaText: { ...sec.ctaText, hi: e.target.value } })
                  }
                />
              </FormField>
              <FormField label="CTA Link">
                <Input
                  value={sec.ctaLink}
                  onChange={(e) => updateSection(idx, { ctaLink: e.target.value })}
                  placeholder="/services"
                />
              </FormField>
              <FormField label="Section Image">
                <Select
                  value={sec.image}
                  onChange={(e) => updateSection(idx, { image: e.target.value })}
                >
                  <option value="">No image</option>
                  {media.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.originalName} ({m.category})
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// =========================================================================
// 2. SERVICES MANAGER (Bug 2 Fixed: intro, problems, solutions, benefits, seoTitle/seoDesc EN+HI, smooth newlines)
// =========================================================================
export function ServicesManager({
  services,
  media,
  api,
  onRefresh,
}: {
  services: ServiceItem[];
  media: MediaItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ServiceItem | null>(null);

  const startNew = () => {
    setEditing({
      id: '',
      slug: '',
      category: 'Web & Software',
      title: { en: '', hi: '' },
      shortDesc: { en: '', hi: '' },
      intro: { en: '', hi: '' },
      problems: { en: [], hi: [] },
      solutions: { en: [], hi: [] },
      features: { en: [], hi: [] },
      benefits: { en: [], hi: [] },
      process: [
        {
          step: '01',
          title: { en: 'Discovery', hi: 'परामर्श' },
          desc: { en: 'Requirement analysis.', hi: 'आवश्यकता समझना।' },
        },
        {
          step: '02',
          title: { en: 'Execution', hi: 'विकास' },
          desc: { en: 'Build and test.', hi: 'निर्माण और परीक्षण।' },
        },
      ],
      faqs: [],
      image: media[0]?.url || '',
      banner: media[0]?.url || '',
      gallery: [],
      ctaText: { en: 'Request Service Quote', hi: 'कोटेशन लें' },
      seoTitle: { en: '', hi: '' },
      seoDesc: { en: '', hi: '' },
      status: 'published',
      featured: false,
      sortOrder: services.length + 1,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSave = async () => {
    if (!editing || !editing.title.en.trim()) {
      pushToast('Please enter an English service title.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload: ServiceItem = {
        ...editing,
        slug: editing.slug || slugify(editing.title.en),
        problems: {
          en: cleanLines(editing.problems.en),
          hi: cleanLines(editing.problems.hi),
        },
        solutions: {
          en: cleanLines(editing.solutions.en),
          hi: cleanLines(editing.solutions.hi),
        },
        features: {
          en: cleanLines(editing.features.en),
          hi: cleanLines(editing.features.hi),
        },
        benefits: {
          en: cleanLines(editing.benefits.en),
          hi: cleanLines(editing.benefits.hi),
        },
        seoTitle: {
          en: editing.seoTitle.en.trim() || `${editing.title.en} | HK COMPUTERS`,
          hi:
            editing.seoTitle.hi.trim() ||
            `${editing.title.hi || editing.title.en} | HK COMPUTERS`,
        },
      };
      const res = editing.id
        ? await api(`/api/admin/services/${editing.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await api('/api/admin/services', { method: 'POST', body: JSON.stringify(payload) });
      if (res.ok) {
        setEditing(null);
        await onRefresh();
        pushToast('Service saved and published.', 'success');
      } else {
        pushToast('Failed to save service.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const res = await api(`/api/admin/services/${confirmDelete.id}`, { method: 'DELETE' });
    setConfirmDelete(null);
    if (res.ok) {
      await onRefresh();
      pushToast('Service removed.', 'success');
    } else {
      pushToast('Unable to delete service.', 'error');
    }
  };

  if (editing) {
    return (
      <Card variant="white" className="p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5EAF2]">
          <h3 className="text-base font-extrabold text-[#0B1F4D]">
            {editing.id ? `Edit Service: ${editing.title.en}` : 'Add New Service'}
          </h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={saving} onClick={handleSave}>
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Service'}</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Service Title (English) *">
            <Input
              value={editing.title.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  title: { ...editing.title, en: e.target.value },
                  slug: editing.id ? editing.slug : slugify(e.target.value),
                })
              }
            />
          </FormField>
          <FormField label="Service Title (Hindi)">
            <Input
              value={editing.title.hi}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="URL Slug">
            <Input
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
              className="font-mono"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category">
              <Select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              >
                <option value="Web & Software">Web & Software</option>
                <option value="Mobile & Apps">Mobile & Apps</option>
                <option value="Growth & Marketing">Growth & Marketing</option>
                <option value="Hardware & IT">Hardware & IT</option>
                <option value="Industry Solutions">Industry Solutions</option>
              </Select>
            </FormField>
            <FormField label="Status & Visibility">
              <div className="flex items-center gap-2 pt-1">
                <Select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as 'published' | 'draft' })
                  }
                  className="py-2 text-xs"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </Select>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172033] cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  <span>Featured</span>
                </label>
              </div>
            </FormField>
          </div>

          <FormField label="Short Description (EN)">
            <Textarea
              rows={2}
              value={editing.shortDesc.en}
              onChange={(e) =>
                setEditing({ ...editing, shortDesc: { ...editing.shortDesc, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Short Description (HI)">
            <Textarea
              rows={2}
              value={editing.shortDesc.hi}
              onChange={(e) =>
                setEditing({ ...editing, shortDesc: { ...editing.shortDesc, hi: e.target.value } })
              }
            />
          </FormField>

          <FormField label="Hero Introduction (EN)">
            <Textarea
              rows={3}
              value={editing.intro.en}
              onChange={(e) =>
                setEditing({ ...editing, intro: { ...editing.intro, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Hero Introduction (HI)">
            <Textarea
              rows={3}
              value={editing.intro.hi}
              onChange={(e) =>
                setEditing({ ...editing, intro: { ...editing.intro, hi: e.target.value } })
              }
            />
          </FormField>

          <FormField label="Business Challenges / Problems (EN — one per line)">
            <Textarea
              rows={4}
              value={editing.problems.en.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  problems: { ...editing.problems, en: e.target.value.split('\n') },
                })
              }
            />
          </FormField>
          <FormField label="Business Challenges / Problems (HI — one per line)">
            <Textarea
              rows={4}
              value={editing.problems.hi.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  problems: { ...editing.problems, hi: e.target.value.split('\n') },
                })
              }
            />
          </FormField>

          <FormField label="HK COMPUTERS Solutions (EN — one per line)">
            <Textarea
              rows={4}
              value={editing.solutions.en.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  solutions: { ...editing.solutions, en: e.target.value.split('\n') },
                })
              }
            />
          </FormField>
          <FormField label="HK COMPUTERS Solutions (HI — one per line)">
            <Textarea
              rows={4}
              value={editing.solutions.hi.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  solutions: { ...editing.solutions, hi: e.target.value.split('\n') },
                })
              }
            />
          </FormField>

          <FormField label="Included Features (EN — one per line)">
            <Textarea
              rows={4}
              value={editing.features.en.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  features: { ...editing.features, en: e.target.value.split('\n') },
                })
              }
            />
          </FormField>
          <FormField label="Included Features (HI — one per line)">
            <Textarea
              rows={4}
              value={editing.features.hi.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  features: { ...editing.features, hi: e.target.value.split('\n') },
                })
              }
            />
          </FormField>

          <FormField label="Key Business Benefits (EN — one per line)">
            <Textarea
              rows={4}
              value={editing.benefits.en.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  benefits: { ...editing.benefits, en: e.target.value.split('\n') },
                })
              }
            />
          </FormField>
          <FormField label="Key Business Benefits (HI — one per line)">
            <Textarea
              rows={4}
              value={editing.benefits.hi.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  benefits: { ...editing.benefits, hi: e.target.value.split('\n') },
                })
              }
            />
          </FormField>

          <FormField label="Service Image">
            <Select
              value={editing.image}
              onChange={(e) => setEditing({ ...editing, image: e.target.value })}
            >
              {media.map((m) => (
                <option key={m.id} value={m.url}>
                  {m.originalName} ({m.category})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="CTA Button Text (EN)">
            <Input
              value={editing.ctaText.en}
              onChange={(e) =>
                setEditing({ ...editing, ctaText: { ...editing.ctaText, en: e.target.value } })
              }
            />
          </FormField>

          <FormField label="SEO Title (EN)">
            <Input
              value={editing.seoTitle.en}
              onChange={(e) =>
                setEditing({ ...editing, seoTitle: { ...editing.seoTitle, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="SEO Title (HI)">
            <Input
              value={editing.seoTitle.hi}
              onChange={(e) =>
                setEditing({ ...editing, seoTitle: { ...editing.seoTitle, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="SEO Meta Description (EN)">
            <Textarea
              rows={2}
              value={editing.seoDesc.en}
              onChange={(e) =>
                setEditing({ ...editing, seoDesc: { ...editing.seoDesc, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="SEO Meta Description (HI)">
            <Textarea
              rows={2}
              value={editing.seoDesc.hi}
              onChange={(e) =>
                setEditing({ ...editing, seoDesc: { ...editing.seoDesc, hi: e.target.value } })
              }
            />
          </FormField>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#64748B] tabular-nums">
          {services.length} services configured
        </p>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="w-3.5 h-3.5" />
          <span>Add Service</span>
        </Button>
      </div>

      <Card variant="white" className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F5F7FC] border-b border-[#E5EAF2] text-[#64748B]">
            <tr>
              <th className="px-4 py-3 font-semibold">Service (EN / HI)</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Featured</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF2]">
            {services.map((s) => (
              <tr key={s.id} className="hover:bg-[#F5F7FC]/55">
                <td className="px-4 py-3">
                  <p className="font-bold text-[#0B1F4D]">{s.title.en}</p>
                  <p className="text-[#64748B]">{s.title.hi}</p>
                </td>
                <td className="px-4 py-3 text-[#172033]">{s.category}</td>
                <td className="px-4 py-3 font-bold">
                  <span className={s.status === 'published' ? 'text-[#16A34A]' : 'text-[#D97706]'}>
                    {s.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {s.featured ? <Star className="w-4 h-4 text-[#FF7A00] fill-[#FF7A00]" /> : '—'}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => setEditing(structuredClone(s))}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="icon"
                      onClick={() => setConfirmDelete(s)}
                      aria-label="Delete service"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete Service?"
        description={`Are you sure you want to permanently delete "${confirmDelete?.title.en}"? This action cannot be undone.`}
        onClose={() => setConfirmDelete(null)}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              Delete Service
            </Button>
          </>
        }
      />
    </div>
  );
}

// =========================================================================
// 3. PORTFOLIO MANAGER
// =========================================================================
export function PortfolioManager({
  portfolio,
  media,
  api,
  onRefresh,
}: {
  portfolio: PortfolioItem[];
  media: MediaItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<PortfolioItem | null>(null);

  const startNew = () => {
    setEditing({
      id: '',
      slug: '',
      category: 'Business Websites',
      title: { en: '', hi: '' },
      shortDesc: { en: '', hi: '' },
      description: { en: '', hi: '' },
      features: { en: [], hi: [] },
      technologies: ['PHP', 'MySQL', 'HTML5', 'CSS3'],
      projectUrl: '',
      image: media[0]?.url || '',
      gallery: [],
      caseStudy: {
        challenge: { en: '', hi: '' },
        solution: { en: '', hi: '' },
        deliverables: { en: [], hi: [] },
      },
      seoTitle: { en: '', hi: '' },
      seoDesc: { en: '', hi: '' },
      status: 'published',
      featured: true,
      createdAt: new Date().toISOString(),
    });
  };

  const handleSave = async () => {
    if (!editing || !editing.title.en.trim()) {
      pushToast('Please enter a project title.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...editing, slug: editing.slug || slugify(editing.title.en) };
      const res = editing.id
        ? await api(`/api/admin/portfolio/${editing.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await api('/api/admin/portfolio', { method: 'POST', body: JSON.stringify(payload) });
      if (res.ok) {
        setEditing(null);
        await onRefresh();
        pushToast('Portfolio project saved.', 'success');
      } else {
        pushToast('Failed to save portfolio project.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const res = await api(`/api/admin/portfolio/${confirmDelete.id}`, { method: 'DELETE' });
    setConfirmDelete(null);
    if (res.ok) {
      await onRefresh();
      pushToast('Portfolio project removed.', 'success');
    } else {
      pushToast('Unable to delete portfolio project.', 'error');
    }
  };

  if (editing) {
    return (
      <Card variant="white" className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5EAF2]">
          <h3 className="text-base font-extrabold text-[#0B1F4D]">
            {editing.id ? 'Edit Portfolio Project' : 'Add Verified Portfolio Project'}
          </h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={saving} onClick={handleSave}>
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Project'}</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Project Title (EN) *">
            <Input
              value={editing.title.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  title: { ...editing.title, en: e.target.value },
                  slug: editing.id ? editing.slug : slugify(e.target.value),
                })
              }
            />
          </FormField>
          <FormField label="Project Title (HI)">
            <Input
              value={editing.title.hi}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Category">
            <Select
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value as PortfolioItem['category'] })
              }
            >
              {[
                'Business Websites',
                'E-Commerce',
                'Hotel',
                'Agriculture',
                'Education',
                'Software',
                'Mobile Apps',
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Technologies (comma separated)">
            <Input
              value={editing.technologies.join(', ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  technologies: e.target.value
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
                })
              }
            />
          </FormField>
          <FormField label="Project Image">
            <Select
              value={editing.image}
              onChange={(e) => setEditing({ ...editing, image: e.target.value })}
            >
              {media.map((m) => (
                <option key={m.id} value={m.url}>
                  {m.originalName} ({m.category})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Live Project URL (optional)">
            <Input
              value={editing.projectUrl}
              onChange={(e) => setEditing({ ...editing, projectUrl: e.target.value })}
              placeholder="https://..."
            />
          </FormField>
          <FormField label="Short Description (EN)">
            <Textarea
              rows={2}
              value={editing.shortDesc.en}
              onChange={(e) =>
                setEditing({ ...editing, shortDesc: { ...editing.shortDesc, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Short Description (HI)">
            <Textarea
              rows={2}
              value={editing.shortDesc.hi}
              onChange={(e) =>
                setEditing({ ...editing, shortDesc: { ...editing.shortDesc, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Case Study: Challenge (EN)">
            <Textarea
              rows={3}
              value={editing.caseStudy.challenge.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  caseStudy: {
                    ...editing.caseStudy,
                    challenge: { ...editing.caseStudy.challenge, en: e.target.value },
                  },
                })
              }
            />
          </FormField>
          <FormField label="Case Study: Solution (EN)">
            <Textarea
              rows={3}
              value={editing.caseStudy.solution.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  caseStudy: {
                    ...editing.caseStudy,
                    solution: { ...editing.caseStudy.solution, en: e.target.value },
                  },
                })
              }
            />
          </FormField>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#64748B] tabular-nums">
          {portfolio.length} verified projects
        </p>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="w-3.5 h-3.5" />
          <span>Add Portfolio Project</span>
        </Button>
      </div>

      {portfolio.length === 0 ? (
        <EmptyState
          title="No client projects published yet"
          description="Add genuine completed projects with case studies and live URLs. Published items immediately appear on your Homepage, Portfolio, and Case Studies pages."
          icon={<FolderKanban className="w-5 h-5" />}
          action={
            <Button variant="secondary" size="sm" onClick={startNew}>
              Add First Project
            </Button>
          }
        />
      ) : (
        <Card variant="white" className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FC] border-b border-[#E5EAF2] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">Project</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF2]">
              {portfolio.map((p) => (
                <tr key={p.id} className="hover:bg-[#F5F7FC]/55">
                  <td className="px-4 py-3 font-bold text-[#0B1F4D]">{p.title.en}</td>
                  <td className="px-4 py-3 text-[#64748B]">{p.category}</td>
                  <td className="px-4 py-3 capitalize font-semibold">{p.status}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => setEditing(structuredClone(p))}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="icon"
                        onClick={() => setConfirmDelete(p)}
                        aria-label="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete Portfolio Project?"
        description={`Permanently remove "${confirmDelete?.title.en}" from your portfolio?`}
        onClose={() => setConfirmDelete(null)}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              Delete Project
            </Button>
          </>
        }
      />
    </div>
  );
}

// =========================================================================
// 4. BLOG CMS MANAGER
// =========================================================================
export function BlogManager({
  posts,
  media,
  api,
  onRefresh,
}: {
  posts: BlogPost[];
  media: MediaItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<BlogPost | null>(null);

  const startNew = () => {
    setEditing({
      id: '',
      slug: '',
      category: 'Website Development',
      title: { en: '', hi: '' },
      excerpt: { en: '', hi: '' },
      sections: [
        {
          id: 'sec-1',
          heading: { en: 'Introduction', hi: 'परिचय' },
          body: { en: '', hi: '' },
        },
      ],
      featuredImage: media[0]?.url || '',
      tags: [],
      author: 'HK COMPUTERS Editorial Team',
      status: 'published',
      publishedAt: new Date().toISOString(),
      seoTitle: { en: '', hi: '' },
      seoDesc: { en: '', hi: '' },
      readMinutes: 4,
    });
  };

  const handleSave = async () => {
    if (!editing || !editing.title.en.trim()) {
      pushToast('Please enter an English article title.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...editing, slug: editing.slug || slugify(editing.title.en) };
      const res = editing.id
        ? await api(`/api/admin/blog/${editing.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await api('/api/admin/blog', { method: 'POST', body: JSON.stringify(payload) });
      if (res.ok) {
        setEditing(null);
        await onRefresh();
        pushToast('Blog article saved.', 'success');
      } else {
        pushToast('Failed to save article.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const res = await api(`/api/admin/blog/${confirmDelete.id}`, { method: 'DELETE' });
    setConfirmDelete(null);
    if (res.ok) {
      await onRefresh();
      pushToast('Article deleted.', 'success');
    } else {
      pushToast('Failed to delete article.', 'error');
    }
  };

  if (editing) {
    return (
      <Card variant="white" className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5EAF2]">
          <h3 className="text-base font-extrabold text-[#0B1F4D]">
            {editing.id ? 'Edit Blog Article' : 'Write New Bilingual Article'}
          </h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={saving} onClick={handleSave}>
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Article'}</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Title (English) *">
            <Input
              value={editing.title.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  title: { ...editing.title, en: e.target.value },
                  slug: editing.id ? editing.slug : slugify(e.target.value),
                })
              }
            />
          </FormField>
          <FormField label="Title (Hindi)">
            <Input
              value={editing.title.hi}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Category">
            <Select
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value as BlogPost['category'] })
              }
            >
              {[
                'Computer Tips',
                'Laptop Tips',
                'Website Development',
                'WordPress',
                'SEO',
                'Digital Marketing',
                'AI & Technology',
                'Data Recovery',
                'Business Technology',
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Status">
              <Select
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as BlogPost['status'] })
                }
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
              </Select>
            </FormField>
            <FormField label="Featured Image">
              <Select
                value={editing.featuredImage}
                onChange={(e) => setEditing({ ...editing, featuredImage: e.target.value })}
              >
                {media.map((m) => (
                  <option key={m.id} value={m.url}>
                    {m.originalName}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField label="Excerpt (EN)">
            <Textarea
              rows={2}
              value={editing.excerpt.en}
              onChange={(e) =>
                setEditing({ ...editing, excerpt: { ...editing.excerpt, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Excerpt (HI)">
            <Textarea
              rows={2}
              value={editing.excerpt.hi}
              onChange={(e) =>
                setEditing({ ...editing, excerpt: { ...editing.excerpt, hi: e.target.value } })
              }
            />
          </FormField>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#E5EAF2]">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-[#0B1F4D]">
              Structured Article Sections (Auto-builds Table of Contents)
            </h4>
            <Button
              variant="secondary"
              size="xs"
              onClick={() =>
                setEditing({
                  ...editing,
                  sections: [
                    ...editing.sections,
                    {
                      id: `sec-${Date.now()}`,
                      heading: { en: '', hi: '' },
                      body: { en: '', hi: '' },
                    },
                  ],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Section</span>
            </Button>
          </div>
          {editing.sections.map((sec, idx) => (
            <div key={sec.id} className="p-4 rounded-xl bg-[#F5F7FC] border border-[#E5EAF2] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[#FF7A00]">
                  SECTION {String(idx + 1).padStart(2, '0')}
                </span>
                {editing.sections.length > 1 && (
                  <Button
                    variant="danger"
                    size="xs"
                    onClick={() => {
                      const next = structuredClone(editing);
                      next.sections.splice(idx, 1);
                      setEditing(next);
                    }}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  placeholder="Section Heading (EN)"
                  value={sec.heading.en}
                  onChange={(e) => {
                    const next = structuredClone(editing);
                    next.sections[idx].heading.en = e.target.value;
                    setEditing(next);
                  }}
                />
                <Input
                  placeholder="Section Heading (HI)"
                  value={sec.heading.hi}
                  onChange={(e) => {
                    const next = structuredClone(editing);
                    next.sections[idx].heading.hi = e.target.value;
                    setEditing(next);
                  }}
                />
                <Textarea
                  rows={3}
                  placeholder="Section Body (EN)"
                  value={sec.body.en}
                  onChange={(e) => {
                    const next = structuredClone(editing);
                    next.sections[idx].body.en = e.target.value;
                    setEditing(next);
                  }}
                />
                <Textarea
                  rows={3}
                  placeholder="Section Body (HI)"
                  value={sec.body.hi}
                  onChange={(e) => {
                    const next = structuredClone(editing);
                    next.sections[idx].body.hi = e.target.value;
                    setEditing(next);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#64748B] tabular-nums">
          {posts.length} articles in Blog CMS
        </p>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="w-3.5 h-3.5" />
          <span>Write Article</span>
        </Button>
      </div>

      <Card variant="white" className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F5F7FC] border-b border-[#E5EAF2] text-[#64748B]">
            <tr>
              <th className="px-4 py-3 font-semibold">Article Title</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF2]">
            {posts.map((post) => (
              <tr key={post.id} className="hover:bg-[#F5F7FC]/55">
                <td className="px-4 py-3">
                  <p className="font-bold text-[#0B1F4D]">{post.title.en}</p>
                  <p className="text-[#64748B]">{post.title.hi}</p>
                </td>
                <td className="px-4 py-3 text-[#172033]">{post.category}</td>
                <td className="px-4 py-3 capitalize font-bold text-[#0B1F4D]">{post.status}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => setEditing(structuredClone(post))}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="icon"
                      onClick={() => setConfirmDelete(post)}
                      aria-label="Delete article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete Blog Article?"
        description={`Are you sure you want to delete "${confirmDelete?.title.en}"?`}
        onClose={() => setConfirmDelete(null)}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              Delete Article
            </Button>
          </>
        }
      />
    </div>
  );
}

// =========================================================================
// 5. FAQ, TESTIMONIALS & FOUNDER MANAGERS (Bug 3 Fixed in FounderManager)
// =========================================================================
export function FaqManager({
  faqs,
  api,
  onRefresh,
}: {
  faqs: FaqItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [qEn, setQEn] = useState('');
  const [qHi, setQHi] = useState('');
  const [aEn, setAEn] = useState('');
  const [aHi, setAHi] = useState('');
  const [category, setCategory] = useState('General');
  const [confirmDelete, setConfirmDelete] = useState<FaqItem | null>(null);

  const addFaq = async () => {
    if (!qEn.trim() || !aEn.trim()) {
      pushToast('Please enter both English question and answer.', 'error');
      return;
    }
    const res = await api('/api/admin/faqs', {
      method: 'POST',
      body: JSON.stringify({
        category,
        question: { en: qEn, hi: qHi || qEn },
        answer: { en: aEn, hi: aHi || aEn },
        status: 'published',
      }),
    });
    if (res.ok) {
      setQEn('');
      setQHi('');
      setAEn('');
      setAHi('');
      await onRefresh();
      pushToast('FAQ published.', 'success');
    } else {
      pushToast('Failed to add FAQ.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Card variant="white" className="p-6 space-y-4">
        <h3 className="text-sm font-extrabold text-[#0B1F4D]">Add Bilingual FAQ</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            placeholder="Question (English) *"
            value={qEn}
            onChange={(e) => setQEn(e.target.value)}
          />
          <Input
            placeholder="Question (Hindi)"
            value={qHi}
            onChange={(e) => setQHi(e.target.value)}
          />
          <Textarea
            rows={2}
            placeholder="Answer (English) *"
            value={aEn}
            onChange={(e) => setAEn(e.target.value)}
          />
          <Textarea
            rows={2}
            placeholder="Answer (Hindi)"
            value={aHi}
            onChange={(e) => setAHi(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Input
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="!w-52"
          />
          <Button variant="primary" size="sm" onClick={addFaq}>
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </Button>
        </div>
      </Card>

      <div className="space-y-3">
        {faqs.map((faq) => (
          <Card
            key={faq.id}
            variant="white"
            className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-[#FF7A00]">
                {faq.category} · <span className="capitalize">{faq.status}</span>
              </p>
              <p className="text-sm font-extrabold text-[#0B1F4D]">{faq.question.en}</p>
              <p className="text-xs text-[#64748B]">{faq.question.hi}</p>
              <p className="text-xs text-[#172033] pt-1 leading-relaxed">{faq.answer.en}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="xs"
                onClick={async () => {
                  const res = await api(`/api/admin/faqs/${faq.id}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                      status: faq.status === 'published' ? 'draft' : 'published',
                    }),
                  });
                  if (res.ok) {
                    await onRefresh();
                    pushToast('FAQ visibility updated.', 'success');
                  }
                }}
              >
                {faq.status === 'published' ? 'Unpublish' : 'Publish'}
              </Button>
              <Button
                variant="danger"
                size="icon"
                onClick={() => setConfirmDelete(faq)}
                aria-label="Delete FAQ"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete FAQ?"
        description={`Permanently delete "${confirmDelete?.question.en}"?`}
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
                await api(`/api/admin/faqs/${confirmDelete.id}`, { method: 'DELETE' });
                setConfirmDelete(null);
                await onRefresh();
                pushToast('FAQ deleted.', 'success');
              }}
            >
              Delete FAQ
            </Button>
          </>
        }
      />
    </div>
  );
}

export function TestimonialsManager({
  testimonials,
  api,
  onRefresh,
}: {
  testimonials: TestimonialItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [clientName, setClientName] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [service, setService] = useState('');
  const [quoteEn, setQuoteEn] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<TestimonialItem | null>(null);

  const addItem = async () => {
    if (!clientName.trim() || !quoteEn.trim()) {
      pushToast('Please provide client name and genuine feedback quote.', 'error');
      return;
    }
    const res = await api('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify({
        clientName,
        role,
        organization,
        service,
        quote: { en: quoteEn, hi: quoteEn },
        status: 'published',
        featured: true,
      }),
    });
    if (res.ok) {
      setClientName('');
      setRole('');
      setOrganization('');
      setService('');
      setQuoteEn('');
      await onRefresh();
      pushToast('Verified testimonial published.', 'success');
    } else {
      pushToast('Unable to save testimonial.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Card variant="white" className="p-6 space-y-4">
        <h3 className="text-sm font-extrabold text-[#0B1F4D]">Add Verified Client Testimonial</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input
            placeholder="Client Full Name *"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
          />
          <Input
            placeholder="Role (e.g. Director)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
          <Input
            placeholder="Organization"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
          />
          <Input
            placeholder="Service Delivered"
            value={service}
            onChange={(e) => setService(e.target.value)}
          />
        </div>
        <Textarea
          rows={2}
          placeholder="Genuine client quote *"
          value={quoteEn}
          onChange={(e) => setQuoteEn(e.target.value)}
        />
        <Button variant="primary" size="sm" onClick={addItem}>
          <Check className="w-3.5 h-3.5" />
          <span>Publish Verified Testimonial</span>
        </Button>
      </Card>

      {testimonials.length === 0 ? (
        <EmptyState
          title="No client testimonials recorded yet"
          description="Client submissions from the public Testimonials page will appear here for moderation and approval."
          icon={<MessageSquareQuote className="w-5 h-5" />}
        />
      ) : (
        <div className="space-y-3">
          {testimonials.map((item) => (
            <Card
              key={item.id}
              variant="white"
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs text-[#64748B]">
                  <span className="font-bold text-[#0B1F4D]">{item.clientName}</span> ·{' '}
                  {item.organization || 'Client'} ·{' '}
                  <span className="font-bold text-[#FF7A00] capitalize">{item.status}</span>
                </p>
                <p className="mt-1.5 text-sm text-[#172033]">“{item.quote.en}”</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant={item.status === 'published' ? 'outline' : 'secondary'}
                  size="xs"
                  onClick={async () => {
                    const res = await api(`/api/admin/testimonials/${item.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({
                        status: item.status === 'published' ? 'pending' : 'published',
                      }),
                    });
                    if (res.ok) {
                      await onRefresh();
                      pushToast('Testimonial status updated.', 'success');
                    }
                  }}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{item.status === 'published' ? 'Unpublish' : 'Approve & Publish'}</span>
                </Button>
                <Button
                  variant="danger"
                  size="icon"
                  onClick={() => setConfirmDelete(item)}
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete Testimonial?"
        description={`Remove testimonial by ${confirmDelete?.clientName}?`}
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
                await api(`/api/admin/testimonials/${confirmDelete.id}`, { method: 'DELETE' });
                setConfirmDelete(null);
                await onRefresh();
                pushToast('Testimonial removed.', 'success');
              }}
            >
              Delete
            </Button>
          </>
        }
      />
    </div>
  );
}

export function FounderManager({
  founder,
  media,
  api,
  onRefresh,
}: {
  founder: FounderProfile;
  media: MediaItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [draft, setDraft] = useState<FounderProfile>(() => structuredClone(founder));
  const [saving, setSaving] = useState(false);

  // Sync draft when founder prop refreshes
  useEffect(() => {
    setDraft(structuredClone(founder));
  }, [founder]);

  const save = async () => {
    setSaving(true);
    try {
      const payload: FounderProfile = {
        ...draft,
        values: {
          en: cleanLines(draft.values.en),
          hi: cleanLines(draft.values.hi),
        },
      };
      const res = await api('/api/admin/founder', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await onRefresh();
        pushToast('Founder profile updated across Homepage and Founder page.', 'success');
      } else {
        pushToast('Failed to update Founder profile.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card variant="white" className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5EAF2]">
        <div>
          <h3 className="text-base font-extrabold text-[#0B1F4D]">
            Founder Profile & Leadership Message
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Controls the Founder Profile section on the Homepage and the dedicated /founder page.
          </p>
        </div>
        <Button variant="primary" size="sm" loading={saving} onClick={save}>
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save Founder Profile'}</span>
        </Button>
      </div>

      {/* Live Portrait Preview + Core Identity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-3 space-y-3">
          <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-[#E5EAF2] bg-[#F5F7FC]">
            <SafeImage
              src={draft.photo}
              alt={draft.name.en}
              fallbackTitle={draft.name.en}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <FormField label="Founder Photo (Media Library)">
            <Select
              value={draft.photo}
              onChange={(e) => setDraft({ ...draft, photo: e.target.value })}
            >
              <option value="">Default architectural avatar</option>
              {draft.photo && !media.some((m) => m.url === draft.photo) && (
                <option value={draft.photo}>Current Uploaded Portrait</option>
              )}
              {media.map((m) => (
                <option key={m.id} value={m.url}>
                  {m.originalName} ({m.category})
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Founder Name (EN)">
            <Input
              value={draft.name.en}
              onChange={(e) => setDraft({ ...draft, name: { ...draft.name, en: e.target.value } })}
            />
          </FormField>
          <FormField label="Founder Name (HI)">
            <Input
              value={draft.name.hi}
              onChange={(e) => setDraft({ ...draft, name: { ...draft.name, hi: e.target.value } })}
            />
          </FormField>
          <FormField label="Role / Designation (EN)">
            <Input
              value={draft.role.en}
              onChange={(e) => setDraft({ ...draft, role: { ...draft.role, en: e.target.value } })}
            />
          </FormField>
          <FormField label="Role / Designation (HI)">
            <Input
              value={draft.role.hi}
              onChange={(e) => setDraft({ ...draft, role: { ...draft.role, hi: e.target.value } })}
            />
          </FormField>
          <FormField label="Direct Phone">
            <Input
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            />
          </FormField>
          <FormField label="Direct Email">
            <Input
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            />
          </FormField>
          <FormField label="Location (EN)">
            <Input
              value={draft.location.en}
              onChange={(e) =>
                setDraft({ ...draft, location: { ...draft.location, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Location (HI)">
            <Input
              value={draft.location.hi}
              onChange={(e) =>
                setDraft({ ...draft, location: { ...draft.location, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Leadership Headline (EN)">
            <Input
              value={draft.headline.en}
              onChange={(e) =>
                setDraft({ ...draft, headline: { ...draft.headline, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Leadership Headline (HI)">
            <Input
              value={draft.headline.hi}
              onChange={(e) =>
                setDraft({ ...draft, headline: { ...draft.headline, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Biography (EN)">
            <Textarea
              rows={4}
              value={draft.bio.en}
              onChange={(e) => setDraft({ ...draft, bio: { ...draft.bio, en: e.target.value } })}
            />
          </FormField>
          <FormField label="Biography (HI)">
            <Textarea
              rows={4}
              value={draft.bio.hi}
              onChange={(e) => setDraft({ ...draft, bio: { ...draft.bio, hi: e.target.value } })}
            />
          </FormField>
          <FormField label="Vision Statement (EN)">
            <Textarea
              rows={3}
              value={draft.vision.en}
              onChange={(e) =>
                setDraft({ ...draft, vision: { ...draft.vision, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Vision Statement (HI)">
            <Textarea
              rows={3}
              value={draft.vision.hi}
              onChange={(e) =>
                setDraft({ ...draft, vision: { ...draft.vision, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Mission Statement (EN)">
            <Textarea
              rows={3}
              value={draft.mission.en}
              onChange={(e) =>
                setDraft({ ...draft, mission: { ...draft.mission, en: e.target.value } })
              }
            />
          </FormField>
          <FormField label="Mission Statement (HI)">
            <Textarea
              rows={3}
              value={draft.mission.hi}
              onChange={(e) =>
                setDraft({ ...draft, mission: { ...draft.mission, hi: e.target.value } })
              }
            />
          </FormField>
          <FormField label="My Expertise Items (EN — one per line)">
            <Textarea
              rows={5}
              value={draft.values.en.join('\n')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  values: { ...draft.values, en: e.target.value.split('\n') },
                })
              }
            />
          </FormField>
          <FormField label="My Expertise Items (HI — one per line)">
            <Textarea
              rows={5}
              value={draft.values.hi.join('\n')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  values: { ...draft.values, hi: e.target.value.split('\n') },
                })
              }
            />
          </FormField>
        </div>
      </div>
    </Card>
  );
}

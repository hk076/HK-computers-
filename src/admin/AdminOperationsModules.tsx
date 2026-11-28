import React, { useState, useMemo } from 'react';
import {
  Upload,
  Trash2,
  Download,
  Phone,
  Mail,
  ArrowUpRight,
  Printer,
  Plus,
  RefreshCw,
  Check,
  Inbox,
  FileCheck2,
  Image as ImageIcon,
} from 'lucide-react';
import type {
  EnquiryItem,
  EnquiryStatus,
  MediaCategory,
  MediaItem,
  ProposalItem,
  SiteSettings,
} from '../types/cms.ts';
import { formatBytes, formatDate } from '../utils/safeUrl.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import {
  Button,
  Card,
  EmptyState,
  FormField,
  Input,
  Modal,
  SearchBox,
  Select,
  Tabs,
  Textarea,
  useToast,
} from '../components/DesignSystem.tsx';

type AdminApiFn = (url: string, options?: RequestInit) => Promise<Response>;

const MEDIA_CATEGORIES: MediaCategory[] = [
  'Logo',
  'Founder',
  'Services',
  'Portfolio',
  'Blog',
  'Banner',
  'General',
];

function readImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = dataUrl;
  });
}

// =========================================================================
// 1. MEDIA LIBRARY MANAGER
// =========================================================================
export function MediaLibraryManager({
  media,
  api,
  onRefresh,
}: {
  media: MediaItem[];
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [uploadCategory, setUploadCategory] = useState<MediaCategory>('General');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<MediaItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return media.filter((m) => {
      const catOk = categoryFilter === 'All' || m.category === categoryFilter;
      const qOk =
        !q ||
        m.originalName.toLowerCase().includes(q) ||
        m.altText.toLowerCase().includes(q) ||
        m.folder.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [media, categoryFilter, search]);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);

    let successCount = 0;
    for (const file of files) {
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      const dims = await readImageDimensions(dataUrl);
      const res = await api('/api/admin/media/upload', {
        method: 'POST',
        body: JSON.stringify({
          dataUrl,
          originalName: file.name,
          category: uploadCategory,
          folder: uploadCategory.toLowerCase(),
          altText: file.name.replace(/\.[^.]+$/, ''),
          width: dims.width,
          height: dims.height,
        }),
      });
      if (res.ok) successCount += 1;
      else {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || `Failed to upload ${file.name}`, 'error');
      }
    }
    setUploading(false);
    e.target.value = '';
    if (successCount > 0) {
      pushToast(`Uploaded ${successCount} validated image(s).`, 'success');
      await onRefresh();
    }
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });
    const dims = await readImageDimensions(dataUrl);
    const res = await api(`/api/admin/media/${selected.id}/replace`, {
      method: 'PUT',
      body: JSON.stringify({ dataUrl, width: dims.width, height: dims.height }),
    });
    if (res.ok) {
      const updated = (await res.json()) as MediaItem;
      setSelected(updated);
      pushToast('Image file replaced safely.', 'success');
      await onRefresh();
    } else {
      pushToast('Failed to replace image.', 'error');
    }
    e.target.value = '';
  };

  const handleSaveMeta = async () => {
    if (!selected) return;
    const res = await api(`/api/admin/media/${selected.id}`, {
      method: 'PUT',
      body: JSON.stringify(selected),
    });
    if (res.ok) {
      pushToast('Media metadata updated.', 'success');
      await onRefresh();
    } else {
      pushToast('Failed to update media metadata.', 'error');
    }
  };

  const setAsSiteLogo = async (url: string) => {
    const res = await api('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ logoUrl: url }),
    });
    if (res.ok) {
      pushToast('Official HK COMPUTERS logo updated across Website, Admin & PDFs.', 'success');
      await onRefresh();
    } else {
      pushToast('Unable to update site logo.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const res = await api(`/api/admin/media/${confirmDelete.id}`, { method: 'DELETE' });
    setConfirmDelete(null);
    if (res.ok) {
      setSelected(null);
      await onRefresh();
      pushToast('Media asset deleted.', 'success');
    } else {
      pushToast('Unable to delete media asset.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Card
        variant="white"
        className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value as MediaCategory)}
            className="!w-auto py-2 text-xs font-semibold"
          >
            {MEDIA_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Upload to: {c}
              </option>
            ))}
          </Select>
          <label className="hk-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Images (Multi)'}</span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleUploadFiles}
              className="hidden"
            />
          </label>
          <span className="text-[11px] text-[#64748B]">
            JPEG, PNG, WebP, GIF · Max 5 MB · Magic-byte verified
          </span>
        </div>

        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Search media..."
          className="w-full lg:w-64"
        />
      </Card>

      <Tabs
        active={categoryFilter}
        onChange={setCategoryFilter}
        items={['All', ...MEDIA_CATEGORIES].map((cat) => ({ value: cat, label: cat }))}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No media assets match your filter"
          description="Upload images or clear the search/category filter to view existing library assets."
          icon={<ImageIcon className="w-5 h-5" />}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div
            className={`${
              selected ? 'lg:col-span-8' : 'lg:col-span-12'
            } grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4`}
          >
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(structuredClone(item))}
                className={`text-left rounded-2xl overflow-hidden border bg-white transition-all cursor-pointer ${
                  selected?.id === item.id
                    ? 'border-[#FF7A00] ring-2 ring-[#FF7A00]/20 shadow-[var(--hk-shadow-card)]'
                    : 'border-[#E5EAF2] hover:border-[#0B1F4D]/35'
                }`}
              >
                <div className="h-32 bg-[#F5F7FC] overflow-hidden">
                  <SafeImage src={item.url} alt={item.altText} />
                </div>
                <div className="p-3">
                  <p className="text-xs font-bold text-[#0B1F4D] truncate">{item.originalName}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                    {item.category} · {formatBytes(item.sizeBytes)}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {selected && (
            <Card variant="white" className="lg:col-span-4 p-5 space-y-4 h-fit">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF2]">
                <h3 className="text-sm font-extrabold text-[#0B1F4D]">Media Inspector</h3>
                <Button variant="ghost" size="xs" onClick={() => setSelected(null)}>
                  Close
                </Button>
              </div>
              <div className="h-44 rounded-xl overflow-hidden bg-[#F5F7FC] border border-[#E5EAF2]">
                <SafeImage src={selected.url} alt={selected.altText} />
              </div>
              <div className="text-[11px] text-[#64748B] space-y-1 font-mono tabular-nums">
                <p>Type: {selected.mimeType}</p>
                <p>
                  Size: {formatBytes(selected.sizeBytes)} · {selected.width}×{selected.height}px
                </p>
                <p>Uploaded: {formatDate(selected.uploadedAt)}</p>
              </div>

              <div className="space-y-3">
                <FormField label="Display Name">
                  <Input
                    value={selected.originalName}
                    onChange={(e) => setSelected({ ...selected, originalName: e.target.value })}
                  />
                </FormField>
                <FormField label="Category">
                  <Select
                    value={selected.category}
                    onChange={(e) =>
                      setSelected({ ...selected, category: e.target.value as MediaCategory })
                    }
                  >
                    {MEDIA_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Alt Text (SEO & Accessibility)">
                  <Input
                    value={selected.altText}
                    onChange={(e) => setSelected({ ...selected, altText: e.target.value })}
                  />
                </FormField>
                <FormField label="Caption">
                  <Input
                    value={selected.caption}
                    onChange={(e) => setSelected({ ...selected, caption: e.target.value })}
                  />
                </FormField>
              </div>

              <div className="pt-2 space-y-2">
                <Button variant="secondary" size="sm" onClick={handleSaveMeta} className="w-full">
                  Save Metadata
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAsSiteLogo(selected.url)}
                  className="w-full"
                >
                  Use as Official Site Logo
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <label className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#E5EAF2] hover:border-[#0B1F4D] text-xs font-semibold text-[#0B1F4D] cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Replace</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleReplaceFile}
                      className="hidden"
                    />
                  </label>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmDelete(selected)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete Media Asset?"
        description={`Are you sure you want to delete "${confirmDelete?.originalName}"? Pages referencing this URL will fall back to placeholders.`}
        onClose={() => setConfirmDelete(null)}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              Delete File
            </Button>
          </>
        }
      />
    </div>
  );
}

// =========================================================================
// 2. ENQUIRY & QUOTE REQUESTS CRM MANAGER (Bug 4 Fixed: Toast + Delete Modal)
// =========================================================================
const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Quote Sent',
  'Won',
  'Closed',
  'Spam',
];

export function EnquiriesManager({
  enquiries,
  mode,
  api,
  onRefresh,
}: {
  enquiries: EnquiryItem[];
  mode: 'all' | 'quote';
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState<EnquiryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<EnquiryItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (mode === 'quote' && e.type !== 'quote') return false;
      if (!showArchived && e.archived) return false;
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (
        q &&
        !e.name.toLowerCase().includes(q) &&
        !e.phone.toLowerCase().includes(q) &&
        !e.service.toLowerCase().includes(q) &&
        !e.enquiryCode.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [enquiries, mode, statusFilter, showArchived, search]);

  const exportCsv = () => {
    const headers = [
      'Enquiry ID',
      'Type',
      'Name',
      'Phone',
      'Email',
      'Business',
      'Service',
      'Budget',
      'Timeline',
      'Status',
      'Source Page',
      'Created At',
    ];
    const rows = filtered.map((e) => [
      e.enquiryCode,
      e.type,
      e.name,
      e.phone,
      e.email,
      e.business,
      e.service,
      e.budget,
      e.timeline,
      e.status,
      e.sourcePage,
      e.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hkcomputers-${mode === 'quote' ? 'quotes' : 'enquiries'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('CSV export downloaded.', 'info');
  };

  const saveEnquiry = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await api(`/api/admin/enquiries/${selected.id}`, {
        method: 'PUT',
        body: JSON.stringify(selected),
      });
      if (res.ok) {
        await onRefresh();
        pushToast(`CRM record ${selected.enquiryCode} updated.`, 'success');
      } else {
        pushToast('Failed to update enquiry record.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteEnquiry = async () => {
    if (!confirmDelete) return;
    const res = await api(`/api/admin/enquiries/${confirmDelete.id}`, { method: 'DELETE' });
    const code = confirmDelete.enquiryCode;
    setConfirmDelete(null);
    if (res.ok) {
      if (selected?.id === confirmDelete.id) setSelected(null);
      await onRefresh();
      pushToast(`Enquiry ${code} deleted permanently.`, 'success');
    } else {
      pushToast('Failed to delete enquiry.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search name, phone, ID..."
            className="w-60"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="!w-auto py-2.5 text-xs font-semibold"
          >
            <option value="All">All Statuses</option>
            {ENQUIRY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] cursor-pointer px-2">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            <span>Show Archived</span>
          </label>
        </div>

        <Button variant="secondary" size="sm" onClick={exportCsv}>
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card
          variant="white"
          className={`${selected ? 'lg:col-span-7' : 'lg:col-span-12'} overflow-x-auto`}
        >
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title={`No ${mode === 'quote' ? 'quote requests' : 'enquiries'} found`}
                description="Submissions from Contact and Request a Quote pages appear here instantly."
                icon={<Inbox className="w-5 h-5" />}
              />
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FC] border-b border-[#E5EAF2] text-[#64748B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID & Date</th>
                  <th className="px-4 py-3 font-semibold">Client</th>
                  <th className="px-4 py-3 font-semibold">Service</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2]">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelected(structuredClone(item))}
                    className={`cursor-pointer hover:bg-[#F5F7FC]/70 ${
                      selected?.id === item.id ? 'bg-[#FF7A00]/8' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-[#0B1F4D] tabular-nums">
                        {item.enquiryCode}
                      </p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">
                        {formatDate(item.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0B1F4D]">{item.name}</p>
                      <p className="text-[#64748B] tabular-nums">{item.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-[#172033]">{item.service}</td>
                    <td className="px-4 py-3 font-bold">
                      <span
                        className={
                          item.status === 'Won'
                            ? 'text-[#16A34A]'
                            : item.status === 'New'
                            ? 'text-[#FF7A00]'
                            : item.status === 'Spam'
                            ? 'text-[#DC2626]'
                            : 'text-[#0B1F4D]'
                        }
                      >
                        {item.status}
                      </span>
                    </td>
                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant="danger"
                        size="icon"
                        onClick={() => setConfirmDelete(item)}
                        aria-label={`Delete ${item.enquiryCode}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        {selected && (
          <Card variant="white" className="lg:col-span-5 p-5 space-y-4 h-fit">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF2]">
              <div>
                <p className="font-mono text-xs font-bold text-[#FF7A00] tabular-nums">
                  {selected.enquiryCode}
                </p>
                <h3 className="text-base font-extrabold text-[#0B1F4D]">{selected.name}</h3>
              </div>
              <Button variant="ghost" size="xs" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${selected.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1F4D] text-white text-xs font-semibold"
              >
                <Phone className="w-3.5 h-3.5 text-[#FF7A00]" />
                Call
              </a>
              <a
                href={`https://wa.me/${selected.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Hello ${selected.name}, this is HK COMPUTERS regarding your enquiry ${selected.enquiryCode} for ${selected.service}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#15803D] text-white text-xs font-semibold"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              {selected.email && (
                <a
                  href={`mailto:${selected.email}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E5EAF2] text-xs font-semibold text-[#0B1F4D]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </a>
              )}
            </div>

            <dl className="text-xs space-y-2 text-[#172033]">
              <div>
                <span className="font-bold text-[#0B1F4D]">Service:</span> {selected.service}
              </div>
              {selected.business && (
                <div>
                  <span className="font-bold text-[#0B1F4D]">Business:</span> {selected.business}
                </div>
              )}
              {selected.budget && (
                <div>
                  <span className="font-bold text-[#0B1F4D]">Budget:</span> {selected.budget}
                </div>
              )}
              {selected.timeline && (
                <div>
                  <span className="font-bold text-[#0B1F4D]">Timeline:</span> {selected.timeline}
                </div>
              )}
              <div>
                <span className="font-bold text-[#0B1F4D]">Source:</span> {selected.source} (
                {selected.sourcePage})
              </div>
              <div className="pt-2">
                <span className="font-bold text-[#0B1F4D] block mb-1">Requirement Message:</span>
                <p className="p-3 rounded-xl bg-[#F5F7FC] border border-[#E5EAF2] whitespace-pre-line leading-relaxed">
                  {selected.message}
                </p>
              </div>
            </dl>

            <div className="space-y-3 pt-3 border-t border-[#E5EAF2]">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="CRM Status">
                  <Select
                    value={selected.status}
                    onChange={(e) =>
                      setSelected({ ...selected, status: e.target.value as EnquiryStatus })
                    }
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Follow-Up Date">
                  <Input
                    type="date"
                    value={selected.followUpDate}
                    onChange={(e) => setSelected({ ...selected, followUpDate: e.target.value })}
                  />
                </FormField>
              </div>
              <FormField label="Internal CRM Notes">
                <Textarea
                  rows={3}
                  value={selected.notes}
                  onChange={(e) => setSelected({ ...selected, notes: e.target.value })}
                />
              </FormField>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172033] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected.archived}
                    onChange={(e) => setSelected({ ...selected, archived: e.target.checked })}
                  />
                  <span>Archive</span>
                </label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmDelete(selected)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={saving}
                    onClick={saveEnquiry}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{saving ? 'Updating...' : 'Update CRM'}</span>
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete Enquiry Permanently?"
        description={`Remove enquiry ${confirmDelete?.enquiryCode} (${confirmDelete?.name})? This cannot be undone.`}
        onClose={() => setConfirmDelete(null)}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={deleteEnquiry}>
              Delete Enquiry
            </Button>
          </>
        }
      />
    </div>
  );
}

// =========================================================================
// 3. PROPOSAL MANAGEMENT & BRANDED PDF GENERATOR (Bug 5 Fixed: email/terms/notes + remove item + delete)
// =========================================================================
export function ProposalsManager({
  proposals,
  settings,
  api,
  onRefresh,
}: {
  proposals: ProposalItem[];
  settings: SiteSettings;
  api: AdminApiFn;
  onRefresh: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<ProposalItem | null>(null);
  const [printing, setPrinting] = useState<ProposalItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ProposalItem | null>(null);

  const startNew = () => {
    setEditing({
      id: '',
      proposalNumber: '',
      customerName: '',
      customerBusiness: '',
      customerPhone: '',
      customerEmail: '',
      projectName: '',
      scope: '',
      services: ['Website Design & Development'],
      items: [
        {
          description: 'Website Design, Responsive Frontend & CMS Setup',
          quantity: 1,
          unitPrice: 15000,
        },
      ],
      taxPercent: 18,
      terms:
        '50% advance to initiate development, 50% upon UAT approval prior to final deployment.',
      validityDays: 15,
      notes: 'Includes domain/hosting guidance and admin handover session.',
      status: 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const calcTotals = (p: ProposalItem) => {
    const subtotal = p.items.reduce(
      (sum, it) => sum + Number(it.quantity || 0) * Number(it.unitPrice || 0),
      0
    );
    const tax = (subtotal * Number(p.taxPercent || 0)) / 100;
    return { subtotal, tax, total: subtotal + tax };
  };

  const saveProposal = async () => {
    if (!editing || !editing.customerName.trim() || !editing.projectName.trim()) {
      pushToast('Please enter Customer Name and Project Name.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = editing.id
        ? await api(`/api/admin/proposals/${editing.id}`, {
            method: 'PUT',
            body: JSON.stringify(editing),
          })
        : await api('/api/admin/proposals', { method: 'POST', body: JSON.stringify(editing) });
      if (res.ok) {
        setEditing(null);
        await onRefresh();
        pushToast('Branded proposal saved.', 'success');
      } else {
        pushToast('Failed to save proposal.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteProposal = async () => {
    if (!confirmDelete) return;
    const res = await api(`/api/admin/proposals/${confirmDelete.id}`, { method: 'DELETE' });
    const num = confirmDelete.proposalNumber;
    setConfirmDelete(null);
    if (res.ok) {
      await onRefresh();
      pushToast(`Proposal ${num} deleted.`, 'success');
    } else {
      pushToast('Failed to delete proposal.', 'error');
    }
  };

  if (printing) {
    const totals = calcTotals(printing);
    return (
      <div className="space-y-4">
        <Card
          variant="white"
          className="no-print flex flex-wrap items-center justify-between gap-3 p-4"
        >
          <p className="text-xs font-bold text-[#0B1F4D]">
            Branded Proposal Preview — Use Print / Save as PDF in your browser dialog
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPrinting(null)}>
              Back
            </Button>
            <Button variant="primary" size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save Branded PDF</span>
            </Button>
          </div>
        </Card>

        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-[#E5EAF2] max-w-4xl mx-auto space-y-8">
          <div className="flex items-start justify-between pb-6 border-b-2 border-[#0B1F4D]">
            <div>
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.siteName}
                  className="h-10 mb-2 object-contain"
                />
              ) : (
                <h2 className="text-2xl font-extrabold text-[#0B1F4D]">{settings.siteName}</h2>
              )}
              <p className="text-xs font-bold text-[#FF7A00]">{settings.tagline}</p>
              <p className="text-xs text-[#64748B] mt-1">{settings.address.en}</p>
              <p className="text-xs text-[#64748B] tabular-nums">
                {settings.phone} · {settings.email} · {settings.website}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-[#64748B]">PROJECT PROPOSAL</p>
              <p className="font-mono text-base font-extrabold text-[#0B1F4D] tabular-nums">
                {printing.proposalNumber}
              </p>
              <p className="text-xs text-[#64748B] mt-1">Date: {formatDate(printing.createdAt)}</p>
              <p className="text-xs text-[#64748B] tabular-nums">
                Valid for: {printing.validityDays} days
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 text-xs">
            <div>
              <p className="font-bold text-[#64748B] mb-1">PREPARED FOR</p>
              <p className="text-sm font-extrabold text-[#0B1F4D]">{printing.customerName}</p>
              {printing.customerBusiness && (
                <p className="text-[#172033]">{printing.customerBusiness}</p>
              )}
              <p className="text-[#64748B] tabular-nums">{printing.customerPhone}</p>
              <p className="text-[#64748B]">{printing.customerEmail}</p>
            </div>
            <div>
              <p className="font-bold text-[#64748B] mb-1">PROJECT</p>
              <p className="text-sm font-extrabold text-[#0B1F4D]">{printing.projectName}</p>
              <p className="text-[#64748B] mt-1 leading-relaxed">{printing.scope}</p>
            </div>
          </div>

          <table className="w-full text-left text-xs border-t border-b border-[#E5EAF2]">
            <thead className="bg-[#F5F7FC]">
              <tr>
                <th className="py-3 px-3 font-bold text-[#0B1F4D]">Deliverable / Item</th>
                <th className="py-3 px-3 font-bold text-[#0B1F4D] text-right">Qty</th>
                <th className="py-3 px-3 font-bold text-[#0B1F4D] text-right">Rate (₹)</th>
                <th className="py-3 px-3 font-bold text-[#0B1F4D] text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF2]">
              {printing.items.map((it, i) => (
                <tr key={i}>
                  <td className="py-3 px-3 text-[#172033]">{it.description}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">{it.quantity}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {Number(it.unitPrice).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold tabular-nums">
                    {(Number(it.quantity) * Number(it.unitPrice)).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Subtotal</span>
                <span className="font-mono tabular-nums">
                  ₹{totals.subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Tax ({printing.taxPercent}%)</span>
                <span className="font-mono tabular-nums">
                  ₹{totals.tax.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#0B1F4D]/20 text-sm font-extrabold text-[#0B1F4D]">
                <span>Total Estimate</span>
                <span className="font-mono text-[#FF7A00] tabular-nums">
                  ₹{totals.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E5EAF2] text-xs text-[#64748B] space-y-2">
            <p className="font-extrabold text-[#0B1F4D]">Terms & Notes</p>
            <p className="whitespace-pre-line">{printing.terms}</p>
            {printing.notes && <p className="whitespace-pre-line">{printing.notes}</p>}
          </div>
        </div>
      </div>
    );
  }

  if (editing) {
    const totals = calcTotals(editing);
    return (
      <Card variant="white" className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5EAF2]">
          <h3 className="text-base font-extrabold text-[#0B1F4D]">
            {editing.id ? `Edit Proposal ${editing.proposalNumber}` : 'Create Branded Proposal'}
          </h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={saving} onClick={saveProposal}>
              <span>{saving ? 'Saving...' : 'Save Proposal'}</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField label="Customer Name *">
            <Input
              placeholder="Client full name"
              value={editing.customerName}
              onChange={(e) => setEditing({ ...editing, customerName: e.target.value })}
            />
          </FormField>
          <FormField label="Business / Organization">
            <Input
              placeholder="Company or school name"
              value={editing.customerBusiness}
              onChange={(e) => setEditing({ ...editing, customerBusiness: e.target.value })}
            />
          </FormField>
          <FormField label="Customer Phone">
            <Input
              placeholder="+91 ..."
              value={editing.customerPhone}
              onChange={(e) => setEditing({ ...editing, customerPhone: e.target.value })}
            />
          </FormField>
          <FormField label="Customer Email">
            <Input
              type="email"
              placeholder="client@example.com"
              value={editing.customerEmail}
              onChange={(e) => setEditing({ ...editing, customerEmail: e.target.value })}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <FormField label="Project Name *">
              <Input
                placeholder="e.g. Corporate Website & Admin CMS"
                value={editing.projectName}
                onChange={(e) => setEditing({ ...editing, projectName: e.target.value })}
              />
            </FormField>
          </div>
          <FormField label="Proposal Status">
            <Select
              value={editing.status}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as ProposalItem['status'] })
              }
            >
              {['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label="Project Scope Summary">
          <Textarea
            rows={2}
            placeholder="Summarize deliverables, timeline, and milestones"
            value={editing.scope}
            onChange={(e) => setEditing({ ...editing, scope: e.target.value })}
          />
        </FormField>

        <div className="space-y-3 pt-2 border-t border-[#E5EAF2]">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-[#0B1F4D]">Line Items (₹)</h4>
            <Button
              variant="secondary"
              size="xs"
              onClick={() =>
                setEditing({
                  ...editing,
                  items: [...editing.items, { description: '', quantity: 1, unitPrice: 0 }],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </Button>
          </div>
          {editing.items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <Input
                placeholder="Deliverable description"
                value={item.description}
                onChange={(e) => {
                  const next = structuredClone(editing);
                  next.items[idx].description = e.target.value;
                  setEditing(next);
                }}
                className="col-span-6"
              />
              <Input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => {
                  const next = structuredClone(editing);
                  next.items[idx].quantity = Number(e.target.value) || 1;
                  setEditing(next);
                }}
                className="col-span-2 font-mono tabular-nums"
              />
              <Input
                type="number"
                min={0}
                value={item.unitPrice}
                onChange={(e) => {
                  const next = structuredClone(editing);
                  next.items[idx].unitPrice = Number(e.target.value) || 0;
                  setEditing(next);
                }}
                className="col-span-3 font-mono tabular-nums"
              />
              <div className="col-span-1 flex justify-end">
                <Button
                  variant="danger"
                  size="icon"
                  disabled={editing.items.length <= 1}
                  onClick={() => {
                    const next = structuredClone(editing);
                    next.items.splice(idx, 1);
                    setEditing(next);
                  }}
                  aria-label="Remove line item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 text-xs font-bold text-[#0B1F4D]">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2">
                <span>Tax %:</span>
                <Input
                  type="number"
                  min={0}
                  max={28}
                  value={editing.taxPercent}
                  onChange={(e) =>
                    setEditing({ ...editing, taxPercent: Number(e.target.value) || 0 })
                  }
                  className="!w-20 py-1.5 font-mono tabular-nums"
                />
              </label>
              <label className="flex items-center gap-2">
                <span>Validity (days):</span>
                <Input
                  type="number"
                  min={1}
                  value={editing.validityDays}
                  onChange={(e) =>
                    setEditing({ ...editing, validityDays: Number(e.target.value) || 15 })
                  }
                  className="!w-20 py-1.5 font-mono tabular-nums"
                />
              </label>
            </div>
            <span className="font-mono text-base text-[#FF7A00] tabular-nums">
              Total: ₹{totals.total.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E5EAF2]">
          <FormField label="Payment Terms & Conditions">
            <Textarea
              rows={3}
              value={editing.terms}
              onChange={(e) => setEditing({ ...editing, terms: e.target.value })}
            />
          </FormField>
          <FormField label="Additional Notes">
            <Textarea
              rows={3}
              value={editing.notes}
              onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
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
          {proposals.length} branded proposals
        </p>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="w-3.5 h-3.5" />
          <span>New Proposal</span>
        </Button>
      </div>

      {proposals.length === 0 ? (
        <EmptyState
          title="Create Branded HK COMPUTERS Proposals"
          description="Build itemized quotations with tax calculation, validity, payment terms, and export print-ready branded PDFs."
          icon={<FileCheck2 className="w-5 h-5" />}
          action={
            <Button variant="secondary" size="sm" onClick={startNew}>
              Create First Proposal
            </Button>
          }
        />
      ) : (
        <Card variant="white" className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FC] border-b border-[#E5EAF2] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">Proposal #</th>
                <th className="px-4 py-3 font-semibold">Client & Project</th>
                <th className="px-4 py-3 font-semibold text-right">Total (₹)</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF2]">
              {proposals.map((p) => {
                const { total } = calcTotals(p);
                return (
                  <tr key={p.id} className="hover:bg-[#F5F7FC]/55">
                    <td className="px-4 py-3 font-mono font-bold text-[#0B1F4D] tabular-nums">
                      {p.proposalNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0B1F4D]">{p.customerName}</p>
                      <p className="text-[#64748B]">{p.projectName}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-[#0B1F4D] tabular-nums">
                      ₹{total.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#0B1F4D]">{p.status}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Button variant="secondary" size="xs" onClick={() => setPrinting(p)}>
                          <Printer className="w-3 h-3" />
                          <span>PDF</span>
                        </Button>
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
                          aria-label={`Delete ${p.proposalNumber}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={Boolean(confirmDelete)}
        title="Delete Proposal?"
        description={`Permanently delete proposal ${confirmDelete?.proposalNumber} for ${confirmDelete?.customerName}?`}
        onClose={() => setConfirmDelete(null)}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={deleteProposal}>
              Delete Proposal
            </Button>
          </>
        }
      />
    </div>
  );
}

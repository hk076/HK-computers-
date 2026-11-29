import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileCode2,
  FileImage,
  FileJson,
  FilePlus2,
  FileText,
  Film,
  FolderOpen,
  History,
  Info,
  Loader2,
  Monitor,
  Music,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Tablet,
  Terminal,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { useToast } from '../../components/DesignSystem.tsx';
import type {
  WeddingCategorySlug,
  WeddingInvitation,
  WeddingTemplate,
  WeddingTemplateCodeAsset,
  WeddingTemplateCodeAssetFolder,
  WeddingTemplateCodeFiles,
  WeddingTemplateCodeProject,
  WeddingTemplateCodeType,
  WeddingTemplateCodeVersion,
} from '../../types/wedding.ts';
import {
  CODE_STUDIO_FILE_META,
  compileTemplateCodeDocument,
  computeLineDiff,
  parseTemplateJsonSafe,
  validateTemplateCodeFiles,
  type CodeDiagnostic,
  type CodeStudioFileKey,
} from '../../utils/templateCodeEngine.ts';
import {
  exportCodeTemplateToImage,
  exportCodeTemplateToPdf,
} from '../../utils/weddingCardExport.ts';
import { createSampleInvitationForTemplate } from '../../data/weddingSeed.ts';
import { CURATED_WEDDING_MUSIC_PRESETS } from '../../data/interactiveTemplatesData.ts';
import { CodeStudioEditorPane } from './CodeStudioEditorPane.tsx';

interface CodeStudioProjectSummary {
  templateId: string;
  templateSlug: string;
  name: string;
  hindiName: string;
  category: WeddingCategorySlug;
  collection: string;
  templateType: WeddingTemplateCodeType;
  active: boolean;
  featured: boolean;
  codeStudioEnabled: boolean;
  hasCodeProject: boolean;
  publishedVersion: number;
  versionsCount: number;
  assetsCount: number;
  lastPublishedAt: string | null;
  updatedAt: string | null;
  primaryColor: string;
  secondaryColor: string;
  thumbnailUrl: string;
}

interface RuntimeLogEntry {
  id: string;
  level: 'error' | 'warning' | 'info';
  message: string;
  time: string;
}

interface WeddingTemplateCodeStudioProps {
  api: (url: string, options?: RequestInit) => Promise<Response>;
  initialTemplateId?: string | null;
  onTemplatesChanged?: () => void;
}

const FILE_ORDER: CodeStudioFileKey[] = [
  'indexHtml',
  'stylesCss',
  'animationsCss',
  'scriptJs',
  'templateJson',
  'ornamentsSvg',
];

const ASSET_FOLDERS: {
  id: WeddingTemplateCodeAssetFolder;
  label: string;
  accept: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'images', label: 'images/', accept: 'image/jpeg,image/png,image/webp,image/gif', hint: 'JPG/PNG/WebP ≤5MB', icon: FileImage },
  { id: 'ornaments', label: 'ornaments/', accept: '.svg,image/svg+xml,image/png,image/webp', hint: 'Sanitized SVG/PNG ≤2MB', icon: Sparkles },
  { id: 'music', label: 'music/', accept: 'audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,.mp3,.wav,.ogg,.m4a', hint: 'MP3/WAV/OGG/M4A ≤6MB', icon: Music },
  { id: 'videos', label: 'videos/', accept: 'video/mp4,video/webm,.mp4,.webm', hint: 'MP4/WebM ≤8MB', icon: Film },
  { id: 'fonts', label: 'fonts/', accept: '.woff2,.woff,.ttf,.otf', hint: 'WOFF2/WOFF/TTF/OTF ≤4MB', icon: Type },
];

const TEMPLATE_TYPE_LABELS: Record<WeddingTemplateCodeType, string> = {
  digital_website: 'Digital 3D Website',
  printable_pdf: 'Printable PDF Card',
  png_jpg_card: 'PNG / JPG Share Card',
  hybrid_qr: 'Hybrid Print + QR',
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function WeddingTemplateCodeStudio({
  api,
  initialTemplateId,
  onTemplatesChanged,
}: WeddingTemplateCodeStudioProps) {
  const { pushToast } = useToast();

  // Catalog & active project state
  const [summaries, setSummaries] = useState<CodeStudioProjectSummary[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [templateSearch, setTemplateSearch] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(initialTemplateId || '');
  const [activeTemplate, setActiveTemplate] = useState<WeddingTemplate | null>(null);
  const [activeProject, setActiveProject] = useState<WeddingTemplateCodeProject | null>(null);
  const [projectLoading, setProjectLoading] = useState(false);

  // Editable code buffers
  const [draftFiles, setDraftFiles] = useState<WeddingTemplateCodeFiles | null>(null);
  const [dirtyFiles, setDirtyFiles] = useState<Set<CodeStudioFileKey>>(new Set());
  const [activeFile, setActiveFile] = useState<CodeStudioFileKey>('indexHtml');
  const [openAssetFolder, setOpenAssetFolder] = useState<WeddingTemplateCodeAssetFolder>('images');

  // Preview state
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewMode, setPreviewMode] = useState<
    'website' | 'animation' | 'pdf_preview' | 'png_preview' | 'music_test'
  >('website');
  const [previewNonce, setPreviewNonce] = useState(0);
  const [sampleDataOpen, setSampleDataOpen] = useState(false);
  const [sampleInvite, setSampleInvite] = useState<WeddingInvitation | null>(null);

  // Console & diagnostics
  const [runtimeLogs, setRuntimeLogs] = useState<RuntimeLogEntry[]>([]);
  const [consoleTab, setConsoleTab] = useState<'all' | 'errors' | 'warnings' | 'logs'>('all');

  // Action busy states
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [exportingKind, setExportingKind] = useState<'png' | 'jpg' | 'pdf' | null>(null);
  const [uploadingFolder, setUploadingFolder] = useState<WeddingTemplateCodeAssetFolder | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  // Modals: New / Clone / Import & Version History / Diff
  const [createModalMode, setCreateModalMode] = useState<'new' | 'clone' | 'import' | null>(null);
  const [createForm, setCreateForm] = useState({
    name: '',
    slug: '',
    hindiName: '',
    category: 'hindu' as WeddingCategorySlug,
    templateType: 'digital_website' as WeddingTemplateCodeType,
    primaryColor: '#6E1324',
    secondaryColor: '#D4AF37',
    canvasColor: '#1B070C',
    sourceTemplateId: '',
    importJsonText: '',
  });
  const [creatingProject, setCreatingProject] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [diffTargetVersion, setDiffTargetVersion] = useState<WeddingTemplateCodeVersion | null>(null);
  const [diffFileKey, setDiffFileKey] = useState<CodeStudioFileKey>('indexHtml');
  const [rollingBack, setRollingBack] = useState(false);

  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);

  // Load summaries list
  const fetchSummaries = useCallback(async (): Promise<CodeStudioProjectSummary[]> => {
    setListLoading(true);
    try {
      const res = await api('/api/admin/wedding/code-studio/projects');
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        pushToast(err.error || 'Could not load Code Studio templates.', 'error');
        return [];
      }
      const data = (await res.json()) as { items: CodeStudioProjectSummary[] };
      const items = data.items || [];
      setSummaries(items);
      return items;
    } catch {
      pushToast('Network error loading Template Code Studio.', 'error');
      return [];
    } finally {
      setListLoading(false);
    }
  }, [api, pushToast]);

  // Load single template code project
  const loadProject = useCallback(
    async (templateId: string) => {
      if (!templateId) return;
      setProjectLoading(true);
      try {
        const res = await api(
          `/api/admin/wedding/code-studio/projects/${encodeURIComponent(templateId)}`
        );
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          pushToast(err.error || 'Could not open template source code.', 'error');
          return;
        }
        const data = (await res.json()) as {
          template: WeddingTemplate;
          project: WeddingTemplateCodeProject;
        };
        setSelectedTemplateId(data.template.id);
        setActiveTemplate(data.template);
        setActiveProject(data.project);
        setDraftFiles({ ...data.project.draftFiles });
        setDirtyFiles(new Set());
        setRuntimeLogs([]);
        setSampleInvite(createSampleInvitationForTemplate(data.template));
      } catch {
        pushToast('Network error opening template project.', 'error');
      } finally {
        setProjectLoading(false);
      }
    },
    [api, pushToast]
  );

  useEffect(() => {
    void (async () => {
      const items = await fetchSummaries();
      const targetId = initialTemplateId || items[0]?.templateId;
      if (targetId) {
        await loadProject(targetId);
      }
    })();
  }, [fetchSummaries, initialTemplateId, loadProject]);

  // Listen to sandboxed preview console/error messages
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (!previewIframeRef.current || ev.source !== previewIframeRef.current.contentWindow) return;
      const d = ev.data;
      if (!d || typeof d !== 'object' || d.source !== 'hk-code-studio-preview') return;
      if (d.level && d.message) {
        setRuntimeLogs((prev) => [
          {
            id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            level: d.level === 'error' || d.level === 'warning' ? d.level : 'info',
            message: String(d.message).slice(0, 360),
            time: new Date().toLocaleTimeString(),
          },
          ...prev.slice(0, 49),
        ]);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Real-time static validation diagnostics
  const staticDiagnostics = useMemo<CodeDiagnostic[]>(() => {
    if (!draftFiles || !activeProject) return [];
    return validateTemplateCodeFiles(draftFiles, activeProject.assets || []);
  }, [draftFiles, activeProject]);

  const errorCount = useMemo(
    () =>
      staticDiagnostics.filter((d) => d.level === 'error').length +
      runtimeLogs.filter((l) => l.level === 'error').length,
    [staticDiagnostics, runtimeLogs]
  );
  const warningCount = useMemo(
    () =>
      staticDiagnostics.filter((d) => d.level === 'warning').length +
      runtimeLogs.filter((l) => l.level === 'warning').length,
    [staticDiagnostics, runtimeLogs]
  );

  // Live compiled preview HTML (debounced softly via useMemo + manual refresh nonce)
  const compiledPreviewHtml = useMemo(() => {
    if (!draftFiles || !activeProject || !activeTemplate || !sampleInvite) return '';
    return compileTemplateCodeDocument(draftFiles, activeProject.assets || [], {
      invitation: sampleInvite,
      template: activeTemplate,
      mode: previewMode,
      staticExportMode: previewMode === 'pdf_preview' || previewMode === 'png_preview',
      assetBaseUrl: typeof window !== 'undefined' ? window.location.origin : '',
    });
  }, [draftFiles, activeProject, activeTemplate, sampleInvite, previewMode, previewNonce]);

  const handleCodeChange = (nextValue: string) => {
    setDraftFiles((prev) => (prev ? { ...prev, [activeFile]: nextValue } : prev));
    setDirtyFiles((prev) => {
      const next = new Set(prev);
      next.add(activeFile);
      return next;
    });
  };

  const handleSaveDraft = async () => {
    if (!activeTemplate || !draftFiles) return;
    setSavingDraft(true);
    try {
      const res = await api(
        `/api/admin/wedding/code-studio/projects/${encodeURIComponent(activeTemplate.id)}/draft`,
        {
          method: 'PUT',
          body: JSON.stringify({
            files: draftFiles,
            templateType: activeProject?.templateType,
            createSnapshot: true,
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Could not save template draft.', 'error');
        return;
      }
      setActiveTemplate(json.template);
      setActiveProject(json.project);
      setDirtyFiles(new Set());
      pushToast('Draft saved with version snapshot.', 'success');
      void fetchSummaries();
    } catch {
      pushToast('Network error saving draft.', 'error');
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePublishLive = async () => {
    if (!activeTemplate || !draftFiles) return;
    const jsonCheck = parseTemplateJsonSafe(draftFiles.templateJson);
    if (jsonCheck.error) {
      pushToast(`Fix template.json before publishing: ${jsonCheck.error}`, 'error');
      setActiveFile('templateJson');
      return;
    }
    setPublishing(true);
    try {
      const res = await api(
        `/api/admin/wedding/code-studio/projects/${encodeURIComponent(activeTemplate.id)}/publish`,
        {
          method: 'POST',
          body: JSON.stringify({
            files: draftFiles,
            templateType: activeProject?.templateType,
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Publish failed.', 'error');
        return;
      }
      setActiveTemplate(json.template);
      setActiveProject(json.project);
      setDirtyFiles(new Set());
      pushToast(
        `Published ${json.template.name} live release v${json.project.activeVersion} (previous live version auto-backed up).`,
        'success'
      );
      void fetchSummaries();
      onTemplatesChanged?.();
    } catch {
      pushToast('Network error publishing template.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleToggleCodeMode = async (enabled: boolean) => {
    if (!activeTemplate) return;
    try {
      const res = await api(
        `/api/admin/wedding/code-studio/projects/${encodeURIComponent(activeTemplate.id)}/toggle-code-mode`,
        {
          method: 'POST',
          body: JSON.stringify({ enabled }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Could not toggle live renderer mode.', 'error');
        return;
      }
      setActiveTemplate(json.template);
      setActiveProject(json.project);
      pushToast(
        enabled
          ? 'Live Code Studio renderer activated for customers.'
          : 'Reverted live customers to built-in React renderer (your code draft is preserved).',
        'success'
      );
      void fetchSummaries();
      onTemplatesChanged?.();
    } catch {
      pushToast('Network error toggling renderer mode.', 'error');
    }
  };

  const handleAssetUpload = async (
    folder: WeddingTemplateCodeAssetFolder,
    file: File | undefined,
    replaceAssetId?: string
  ) => {
    if (!file || !activeTemplate) return;
    setUploadingFolder(folder);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await api(
        `/api/admin/wedding/code-studio/projects/${encodeURIComponent(activeTemplate.id)}/assets`,
        {
          method: 'POST',
          body: JSON.stringify({
            folder,
            name: file.name,
            dataUrl,
            replaceAssetId,
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || `Could not upload file to assets/${folder}/`, 'error');
        return;
      }
      setActiveProject((prev) => (prev ? { ...prev, assets: json.assets || [] } : prev));
      pushToast(
        `${replaceAssetId ? 'Replaced' : 'Uploaded'} assets/${folder}/${json.asset?.name || file.name}`,
        'success'
      );
      void fetchSummaries();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Asset upload failed.', 'error');
    } finally {
      setUploadingFolder(null);
    }
  };

  const handleDeleteAsset = async (asset: WeddingTemplateCodeAsset) => {
    if (!activeTemplate) return;
    try {
      const res = await api(
        `/api/admin/wedding/code-studio/projects/${encodeURIComponent(activeTemplate.id)}/assets/${encodeURIComponent(asset.id)}`,
        { method: 'DELETE' }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Could not delete asset.', 'error');
        return;
      }
      setActiveProject((prev) => (prev ? { ...prev, assets: json.assets || [] } : prev));
      pushToast(`Removed assets/${asset.folder}/${asset.name}`, 'success');
      void fetchSummaries();
    } catch {
      pushToast('Network error deleting asset.', 'error');
    }
  };

  const handleAssignStudioMusic = (trackId: string, audioUrl: string, label: string) => {
    if (!draftFiles) return;
    const parsed = parseTemplateJsonSafe(draftFiles.templateJson);
    if (!parsed.config) {
      pushToast('Fix template.json syntax first before assigning audio.', 'error');
      return;
    }
    const nextConfig = {
      ...parsed.config,
      audio: {
        enabled: true,
        allowCustomerOverride: true,
        volume: 0.65,
        loop: true,
        fadeInMs: 3000,
        fadeOutMs: 450,
        startAtSec: 0,
        ...(parsed.config.audio || {}),
        defaultTrackId: trackId,
        defaultAudioUrl: audioUrl,
      },
    };
    setDraftFiles((prev) =>
      prev ? { ...prev, templateJson: JSON.stringify(nextConfig, null, 2) } : prev
    );
    setDirtyFiles((prev) => new Set(prev).add('templateJson'));
    pushToast(`Assigned "${label}" (3s auto-fade) in template.json.`, 'success');
  };

  const handleTestExport = async (kind: 'png' | 'jpg' | 'pdf') => {
    if (!draftFiles || !activeProject || !activeTemplate || !sampleInvite) return;
    setExportingKind(kind);
    try {
      const slug = activeTemplate.slug || 'template-preview';
      if (kind === 'pdf') {
        const res = await exportCodeTemplateToPdf({
          files: draftFiles,
          assets: activeProject.assets || [],
          invitation: sampleInvite,
          template: activeTemplate,
          pageSize: 'a4',
          orientation: 'portrait',
          pixelRatio: 2,
          filename: `${slug}-studio-preview.pdf`,
        });
        pushToast(
          `Exported exact-match ${res.pageCount}-page Print-Ready PDF from current code.`,
          'success'
        );
      } else {
        await exportCodeTemplateToImage({
          files: draftFiles,
          assets: activeProject.assets || [],
          invitation: sampleInvite,
          template: activeTemplate,
          format: kind,
          pixelRatio: 2,
          widthPx: 900,
          heightPx: 1260,
          filename: `${slug}-studio-preview.${kind}`,
        });
        pushToast(`Exported 2x exact-match ${kind.toUpperCase()} from current code.`, 'success');
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Export test failed.', 'error');
    } finally {
      setExportingKind(null);
    }
  };

  const handleExportSourcePackage = () => {
    if (!draftFiles || !activeTemplate || !activeProject) return;
    const bundle = {
      format: 'hk-wedding-template-package-v1',
      exportedAt: new Date().toISOString(),
      name: activeTemplate.name,
      slug: activeTemplate.slug,
      category: activeTemplate.category,
      templateType: activeProject.templateType,
      primaryColor: activeTemplate.primaryColor,
      secondaryColor: activeTemplate.secondaryColor,
      canvasColor: activeTemplate.canvasColor,
      files: draftFiles,
      assets: activeProject.assets,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTemplate.slug}-source-package.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    pushToast(`Exported ${activeTemplate.slug}-source-package.json`, 'success');
  };

  const handleCreateOrCloneOrImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createModalMode) return;
    setCreatingProject(true);
    try {
      let payload: Record<string, unknown> = {
        mode: createModalMode,
        name: createForm.name.trim(),
        slug: createForm.slug.trim() || undefined,
        hindiName: createForm.hindiName.trim() || undefined,
        category: createForm.category,
        templateType: createForm.templateType,
        primaryColor: createForm.primaryColor,
        secondaryColor: createForm.secondaryColor,
        canvasColor: createForm.canvasColor,
      };
      if (createModalMode === 'clone') {
        payload.sourceTemplateId = createForm.sourceTemplateId || activeTemplate?.id;
      } else if (createModalMode === 'import') {
        const parsed = JSON.parse(createForm.importJsonText || '{}');
        if (!parsed || typeof parsed !== 'object' || !parsed.files) {
          pushToast('Import JSON must contain a valid "files" object.', 'error');
          setCreatingProject(false);
          return;
        }
        payload = {
          ...payload,
          name: createForm.name.trim() || parsed.name || 'Imported Wedding Template',
          category: parsed.category || createForm.category,
          templateType: parsed.templateType || createForm.templateType,
          files: parsed.files,
        };
      }

      const res = await api('/api/admin/wedding/code-studio/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Could not create template project.', 'error');
        return;
      }
      setCreateModalMode(null);
      await fetchSummaries();
      setSelectedTemplateId(json.template.id);
      setActiveTemplate(json.template);
      setActiveProject(json.project);
      setDraftFiles({ ...json.project.draftFiles });
      setDirtyFiles(new Set());
      setSampleInvite(createSampleInvitationForTemplate(json.template));
      pushToast(`Created "${json.template.name}" in Template Code Studio.`, 'success');
      onTemplatesChanged?.();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Invalid JSON or network error.', 'error');
    } finally {
      setCreatingProject(false);
    }
  };

  const handleRollback = async (versionNumber: number, publishNow: boolean) => {
    if (!activeTemplate) return;
    setRollingBack(true);
    try {
      const res = await api(
        `/api/admin/wedding/code-studio/projects/${encodeURIComponent(activeTemplate.id)}/rollback`,
        {
          method: 'POST',
          body: JSON.stringify({ versionNumber, publishNow }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast(json.error || 'Rollback failed.', 'error');
        return;
      }
      setActiveTemplate(json.template);
      setActiveProject(json.project);
      setDraftFiles({ ...json.project.draftFiles });
      setDirtyFiles(new Set());
      setHistoryOpen(false);
      pushToast(
        publishNow
          ? `Rolled back & published snapshot #${versionNumber} live.`
          : `Restored snapshot #${versionNumber} into draft editor.`,
        'success'
      );
      void fetchSummaries();
      onTemplatesChanged?.();
    } catch {
      pushToast('Network error during rollback.', 'error');
    } finally {
      setRollingBack(false);
    }
  };

  const copyAssetToken = (asset: WeddingTemplateCodeAsset) => {
    const token = `{{asset:${asset.name}}}`;
    void navigator.clipboard?.writeText(token).catch(() => {});
    setCopiedToken(asset.id);
    window.setTimeout(() => setCopiedToken(null), 1600);
    pushToast(`Copied ${token}`, 'success');
  };

  const filteredSummaries = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    if (!q) return summaries;
    return summaries.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.templateSlug.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [summaries, templateSearch]);

  const diffRows = useMemo(() => {
    if (!diffTargetVersion || !draftFiles) return [];
    return computeLineDiff(
      diffTargetVersion.files[diffFileKey] || '',
      draftFiles[diffFileKey] || ''
    );
  }, [diffTargetVersion, draftFiles, diffFileKey]);

  const previewFrameWidth =
    viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0B1120] text-slate-100 shadow-2xl overflow-hidden flex flex-col">
      {/* ====================================================================
          TOP IDE TOOLBAR
         ==================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-800 bg-[#0F172A]">
        {/* Left: Template Picker + New / Clone / Import / Export */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-xs pr-1">
            <Code2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Code Studio</span>
          </div>

          <select
            value={selectedTemplateId}
            onChange={(e) => void loadProject(e.target.value)}
            className="rounded-lg bg-[#1E293B] border border-slate-700 text-xs font-semibold text-slate-100 px-2.5 py-1.5 max-w-[230px] outline-none focus:border-amber-400"
          >
            {summaries.map((item) => (
              <option key={item.templateId} value={item.templateId}>
                {item.codeStudioEnabled ? '● ' : ''}
                {item.name} ({item.templateSlug})
              </option>
            ))}
          </select>

          {activeProject ? (
            <select
              value={activeProject.templateType}
              onChange={(e) => {
                const nextType = e.target.value as WeddingTemplateCodeType;
                setActiveProject((prev) => (prev ? { ...prev, templateType: nextType } : prev));
              }}
              className="rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-medium text-sky-300 px-2 py-1.5 outline-none"
              title="Template Output Type"
            >
              {(Object.keys(TEMPLATE_TYPE_LABELS) as WeddingTemplateCodeType[]).map((t) => (
                <option key={t} value={t}>
                  {TEMPLATE_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          ) : null}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setCreateForm({
                  name: '',
                  slug: '',
                  hindiName: '',
                  category: 'hindu',
                  templateType: 'digital_website',
                  primaryColor: '#6E1324',
                  secondaryColor: '#D4AF37',
                  canvasColor: '#1B070C',
                  sourceTemplateId: '',
                  importJsonText: '',
                });
                setCreateModalMode('new');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>New</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCreateForm((prev) => ({
                  ...prev,
                  name: activeTemplate ? `${activeTemplate.name} Copy` : 'Cloned Template',
                  slug: activeTemplate ? `${activeTemplate.slug}-v2` : '',
                  sourceTemplateId: activeTemplate?.id || '',
                  templateType: activeProject?.templateType || 'digital_website',
                }));
                setCreateModalMode('clone');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-sky-400" />
              <span>Clone</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateModalMode('import')}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
              title="Import Template JSON Source Package"
            >
              <Upload className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden xl:inline">Import</span>
            </button>
            <button
              type="button"
              onClick={handleExportSourcePackage}
              disabled={!draftFiles}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap disabled:opacity-40"
              title="Download Template Source JSON Package"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span className="hidden xl:inline">Package</span>
            </button>
          </div>
        </div>

        {/* Right: Save Draft, Export Test, Version History, Live Renderer Switch, Publish */}
        <div className="flex flex-wrap items-center gap-1.5">
          {activeTemplate?.codeStudioEnabled ? (
            <button
              type="button"
              onClick={() => void handleToggleCodeMode(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold cursor-pointer"
              title="Live customers render this Code Studio build. Click to revert to built-in React renderer."
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Live v{activeProject?.activeVersion || 1}</span>
            </button>
          ) : activeProject?.publishedFiles ? (
            <button
              type="button"
              onClick={() => void handleToggleCodeMode(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-slate-300 text-[11px] font-semibold cursor-pointer"
              title="Built-in React template is active. Click to activate published Code Studio build."
            >
              <span>Code Mode Off</span>
            </button>
          ) : null}

          <button
            type="button"
            disabled={savingDraft || !draftFiles}
            onClick={() => void handleSaveDraft()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {savingDraft ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-sky-400" />
            )}
            <span>Save Draft{dirtyFiles.size > 0 ? ' *' : ''}</span>
          </button>

          <button
            type="button"
            disabled={!activeProject}
            onClick={() => {
              setDiffTargetVersion(activeProject?.versions?.[0] || null);
              setDiffFileKey(activeFile);
              setHistoryOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-amber-300" />
            <span className="tabular-nums">
              History ({activeProject?.versions?.length || 0})
            </span>
          </button>

          <div className="hidden md:flex items-center rounded-lg border border-slate-700 overflow-hidden bg-slate-900 text-[11px]">
            {(['png', 'jpg', 'pdf'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                disabled={Boolean(exportingKind) || !draftFiles}
                onClick={() => void handleTestExport(fmt)}
                className="px-2 py-1.5 hover:bg-slate-800 text-slate-200 border-r last:border-r-0 border-slate-700 font-semibold uppercase cursor-pointer disabled:opacity-40"
                title={`Test exact-match ${fmt.toUpperCase()} export from current code`}
              >
                {exportingKind === fmt ? '...' : fmt}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={publishing || !draftFiles}
            onClick={() => void handlePublishLive()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#F6DF98] to-[#D4A138] hover:brightness-105 text-[#1A090D] text-xs font-extrabold cursor-pointer shadow disabled:opacity-50"
          >
            {publishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Rocket className="w-3.5 h-3.5" />
            )}
            <span>Publish Live</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          MAIN 3-COLUMN IDE WORKSPACE (LEFT EXPLORER | CENTER EDITOR | RIGHT PREVIEW)
         ==================================================================== */}
      {projectLoading && !draftFiles ? (
        <div className="h-[640px] flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
          <span>Loading Template Code Studio workspace...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[620px] lg:h-[670px]">
          {/* LEFT PANEL: Template Files & Assets Explorer */}
          <div className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0F172A] flex flex-col min-h-0 overflow-y-auto">
            {/* Template Source Files */}
            <div className="p-2.5 border-b border-slate-800">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1.5 mb-1.5">
                Template Files
              </p>
              <div className="space-y-0.5">
                {FILE_ORDER.map((fk) => {
                  const meta = CODE_STUDIO_FILE_META[fk];
                  const isActive = activeFile === fk;
                  const isDirty = dirtyFiles.has(fk);
                  const fileErrors = staticDiagnostics.filter(
                    (d) => d.file === fk && d.level === 'error'
                  ).length;
                  return (
                    <button
                      key={fk}
                      type="button"
                      onClick={() => setActiveFile(fk)}
                      className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-xs font-mono cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-slate-800 text-amber-300 font-semibold border border-slate-700'
                          : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        {fk === 'templateJson' ? (
                          <FileJson className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        ) : (
                          <FileCode2 className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
                        )}
                        <span className="truncate">{meta.filename}</span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        {fileErrors > 0 ? (
                          <span className="w-2 h-2 rounded-full bg-rose-500" title={`${fileErrors} error(s)`} />
                        ) : null}
                        {isDirty ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Unsaved changes" />
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Assets Explorer (music, images, videos, ornaments, fonts) */}
            <div className="p-2.5 border-b border-slate-800 space-y-2">
              <div className="flex items-center justify-between px-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <FolderOpen className="w-3 h-3 text-amber-400" />
                  <span>assets/ ({activeProject?.assets?.length || 0})</span>
                </p>
              </div>

              <div className="space-y-1">
                {ASSET_FOLDERS.map((folder) => {
                  const Icon = folder.icon;
                  const folderAssets = (activeProject?.assets || []).filter(
                    (a) => a.folder === folder.id
                  );
                  const expanded = openAssetFolder === folder.id;
                  return (
                    <div
                      key={folder.id}
                      className="rounded-lg border border-slate-800/90 bg-slate-900/60 overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-2 py-1.5">
                        <button
                          type="button"
                          onClick={() => setOpenAssetFolder(folder.id)}
                          className="flex items-center gap-1.5 text-[11px] font-mono text-slate-200 hover:text-amber-300 cursor-pointer"
                        >
                          <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span>{folder.label}</span>
                          <span className="text-slate-500 tabular-nums">({folderAssets.length})</span>
                        </button>
                        <label
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-amber-300 cursor-pointer"
                          title={`Upload into assets/${folder.label} (${folder.hint})`}
                        >
                          {uploadingFolder === folder.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Upload className="w-3 h-3" />
                          )}
                          <span>Add</span>
                          <input
                            type="file"
                            accept={folder.accept}
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              void handleAssetUpload(folder.id, file);
                            }}
                          />
                        </label>
                      </div>

                      {expanded ? (
                        <div className="px-2 pb-2 space-y-1 border-t border-slate-800/80 pt-1.5">
                          <p className="text-[10px] text-slate-500">{folder.hint}</p>
                          {folderAssets.length === 0 ? (
                            <p className="text-[10.5px] text-slate-500 italic py-1">
                              No files uploaded yet.
                            </p>
                          ) : (
                            folderAssets.map((asset) => (
                              <div
                                key={asset.id}
                                className="rounded bg-slate-950/70 border border-slate-800 p-1.5 space-y-1"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className="text-[10.5px] font-mono text-slate-200 truncate"
                                    title={asset.name}
                                  >
                                    {asset.name}
                                  </span>
                                  <span className="text-[9.5px] text-slate-500 tabular-nums shrink-0">
                                    {formatBytes(asset.sizeBytes)}
                                  </span>
                                </div>
                                {folder.id === 'images' || folder.id === 'ornaments' ? (
                                  <img
                                    src={asset.url}
                                    alt={asset.name}
                                    className="w-full h-12 object-cover rounded border border-slate-800 bg-black/30"
                                  />
                                ) : null}
                                <div className="flex items-center justify-between gap-1">
                                  <button
                                    type="button"
                                    onClick={() => copyAssetToken(asset)}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-sky-300 cursor-pointer"
                                    title="Copy {{asset:filename}} token"
                                  >
                                    {copiedToken === asset.id ? (
                                      <Check className="w-2.5 h-2.5 text-emerald-400" />
                                    ) : (
                                      <Copy className="w-2.5 h-2.5" />
                                    )}
                                    <span>Token</span>
                                  </button>
                                  <div className="flex items-center gap-1">
                                    <label
                                      className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 cursor-pointer"
                                      title="Replace file"
                                    >
                                      Replace
                                      <input
                                        type="file"
                                        accept={folder.accept}
                                        className="hidden"
                                        onChange={(e) => {
                                          const f = e.target.files?.[0];
                                          e.target.value = '';
                                          void handleAssetUpload(folder.id, f, asset.id);
                                        }}
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => void handleDeleteAsset(asset)}
                                      className="p-0.5 rounded text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                                      title="Delete asset"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Built-in Studio Audio Library Quick-Assign */}
            <div className="p-2.5 border-b border-slate-800 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1 flex items-center gap-1">
                <Music className="w-3 h-3 text-amber-400" />
                <span>Studio MP3 Library</span>
              </p>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5">
                {CURATED_WEDDING_MUSIC_PRESETS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() =>
                      handleAssignStudioMusic(track.id, track.audioUrl, track.label)
                    }
                    className="w-full text-left px-2 py-1 rounded bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-[10.5px] text-slate-200 flex items-center justify-between gap-1 cursor-pointer"
                    title={`Assign ${track.label} as default template track (3s auto-fade)`}
                  >
                    <span className="truncate">{track.label}</span>
                    <span className="text-[9.5px] text-amber-400 shrink-0">Use</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Template Catalog Filter */}
            <div className="p-2.5 space-y-1.5">
              <div className="relative">
                <Search className="w-3 h-3 text-slate-500 absolute left-2 top-2" />
                <input
                  type="text"
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  placeholder={`Switch template (${summaries.length})...`}
                  className="w-full rounded-md bg-slate-900 border border-slate-800 pl-6 pr-2 py-1 text-[11px] text-slate-200 outline-none focus:border-amber-400"
                />
              </div>
              {listLoading ? null : (
                <div className="max-h-36 overflow-y-auto space-y-0.5">
                  {filteredSummaries.slice(0, 20).map((s) => (
                    <button
                      key={s.templateId}
                      type="button"
                      onClick={() => void loadProject(s.templateId)}
                      className={`w-full text-left px-2 py-1 rounded text-[11px] truncate flex items-center justify-between gap-1 cursor-pointer ${
                        s.templateId === selectedTemplateId
                          ? 'bg-amber-500/20 text-amber-200 font-semibold'
                          : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate">{s.name}</span>
                      {s.codeStudioEnabled ? (
                        <span className="text-[9px] text-emerald-400 font-mono shrink-0">
                          v{s.publishedVersion}
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CENTER PANEL: Syntax-Highlighted Code Editor */}
          <div className="lg:col-span-5 xl:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col min-h-[420px] lg:min-h-0">
            {/* Open File Tabs */}
            <div className="flex items-center gap-0.5 overflow-x-auto bg-[#0F172A] border-b border-slate-800 px-1.5 pt-1 shrink-0">
              {FILE_ORDER.map((fk) => {
                const active = activeFile === fk;
                const dirty = dirtyFiles.has(fk);
                return (
                  <button
                    key={fk}
                    type="button"
                    onClick={() => setActiveFile(fk)}
                    className={`px-2.5 py-1.5 text-[11px] font-mono rounded-t-md border-t border-x whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0B1120] border-slate-700 text-amber-300 font-semibold'
                        : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {CODE_STUDIO_FILE_META[fk].filename}
                    {dirty ? ' •' : ''}
                  </button>
                );
              })}
            </div>

            {draftFiles ? (
              <div className="flex-1 min-h-0">
                <CodeStudioEditorPane
                  fileKey={activeFile}
                  value={draftFiles[activeFile] || ''}
                  onChange={handleCodeChange}
                  onSaveShortcut={() => void handleSaveDraft()}
                  errorCount={errorCount}
                  warningCount={warningCount}
                />
              </div>
            ) : null}
          </div>

          {/* RIGHT PANEL: Sandboxed Multi-Mode Live Preview */}
          <div className="lg:col-span-4 xl:col-span-5 bg-[#070B14] flex flex-col min-h-[460px] lg:min-h-0">
            {/* Preview Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 border-b border-slate-800 bg-[#0F172A] shrink-0">
              {/* Viewport Switcher */}
              <div className="flex items-center rounded-md border border-slate-700 bg-slate-900 p-0.5">
                {(
                  [
                    { id: 'desktop', icon: Monitor, label: 'Desktop' },
                    { id: 'tablet', icon: Tablet, label: 'Tablet' },
                    { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                  ] as const
                ).map((vp) => {
                  const Icon = vp.icon;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      onClick={() => setViewport(vp.id)}
                      className={`p-1 rounded cursor-pointer ${
                        viewport === vp.id
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                      title={`${vp.label} preview`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>

              {/* Preview Mode Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto">
                {(
                  [
                    { id: 'website', label: 'Website' },
                    { id: 'animation', label: 'Anim' },
                    { id: 'pdf_preview', label: 'PDF' },
                    { id: 'png_preview', label: 'PNG' },
                    { id: 'music_test', label: 'Audio' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPreviewMode(m.id)}
                    className={`px-2 py-1 rounded text-[10.5px] font-semibold cursor-pointer whitespace-nowrap ${
                      previewMode === m.id
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Sample Data & Reload */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSampleDataOpen((o) => !o)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10.5px] font-semibold border cursor-pointer ${
                    sampleDataOpen
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                  title="Edit Sample Wedding Data for Preview Testing"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Test Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewNonce((n) => n + 1)}
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                  title="Reload Sandboxed Preview"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Collapsible Sample Wedding Data Tester */}
            {sampleDataOpen && sampleInvite ? (
              <div className="p-2.5 border-b border-slate-800 bg-[#111A2E] grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] shrink-0">
                <label className="space-y-0.5">
                  <span className="text-slate-400">Groom Name</span>
                  <input
                    type="text"
                    value={sampleInvite.groomName}
                    onChange={(e) =>
                      setSampleInvite({ ...sampleInvite, groomName: e.target.value })
                    }
                    className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-slate-100"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-slate-400">Bride Name</span>
                  <input
                    type="text"
                    value={sampleInvite.brideName}
                    onChange={(e) =>
                      setSampleInvite({ ...sampleInvite, brideName: e.target.value })
                    }
                    className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-slate-100"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-slate-400">Wedding Date</span>
                  <input
                    type="date"
                    value={sampleInvite.weddingDate}
                    onChange={(e) =>
                      setSampleInvite({ ...sampleInvite, weddingDate: e.target.value })
                    }
                    className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-slate-100"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-slate-400">Venue</span>
                  <input
                    type="text"
                    value={sampleInvite.weddingVenue}
                    onChange={(e) =>
                      setSampleInvite({ ...sampleInvite, weddingVenue: e.target.value })
                    }
                    className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-slate-100"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-slate-400">City</span>
                  <input
                    type="text"
                    value={sampleInvite.venueCity}
                    onChange={(e) =>
                      setSampleInvite({ ...sampleInvite, venueCity: e.target.value })
                    }
                    className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-slate-100"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-slate-400">Language</span>
                  <select
                    value={sampleInvite.language}
                    onChange={(e) =>
                      setSampleInvite({
                        ...sampleInvite,
                        language: e.target.value as WeddingInvitation['language'],
                      })
                    }
                    className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-slate-100"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Hinglish">Hinglish</option>
                  </select>
                </label>
              </div>
            ) : null}

            {/* Sandboxed Preview Iframe Container */}
            <div className="flex-1 min-h-0 overflow-auto p-3 flex justify-center items-start bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
              <div
                className="h-full min-h-[520px] rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-[#12070B] transition-all duration-200"
                style={{ width: previewFrameWidth, maxWidth: '100%' }}
              >
                <iframe
                  key={`${selectedTemplateId}-${previewMode}-${previewNonce}`}
                  ref={previewIframeRef}
                  title="Sandboxed Template Live Preview"
                  srcDoc={compiledPreviewHtml}
                  sandbox="allow-scripts"
                  className="w-full h-full border-0 block"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          BOTTOM PANEL: VALIDATION DIAGNOSTICS & RUNTIME CONSOLE
         ==================================================================== */}
      <div className="border-t border-slate-800 bg-[#0A0F1E]">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800/80 text-[11px]">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-slate-200">Diagnostics &amp; Runtime Console</span>
            <div className="flex items-center gap-1 ml-2">
              {(
                [
                  { id: 'all', label: `All (${staticDiagnostics.length + runtimeLogs.length})` },
                  { id: 'errors', label: `Errors (${errorCount})` },
                  { id: 'warnings', label: `Warnings (${warningCount})` },
                  { id: 'logs', label: `Runtime (${runtimeLogs.length})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setConsoleTab(t.id)}
                  className={`px-2 py-0.5 rounded text-[10.5px] font-medium cursor-pointer tabular-nums ${
                    consoleTab === t.id
                      ? 'bg-slate-800 text-amber-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          {runtimeLogs.length > 0 ? (
            <button
              type="button"
              onClick={() => setRuntimeLogs([])}
              className="text-[10.5px] text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Clear Logs
            </button>
          ) : null}
        </div>

        <div className="max-h-32 overflow-y-auto px-3 py-2 font-mono text-[11px] space-y-1">
          {staticDiagnostics.length === 0 && runtimeLogs.length === 0 ? (
            <div className="flex items-center gap-1.5 text-emerald-400/90">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>No syntax errors or missing asset references detected. Ready to publish.</span>
            </div>
          ) : (
            <>
              {consoleTab !== 'logs' &&
                staticDiagnostics
                  .filter(
                    (d) =>
                      consoleTab === 'all' ||
                      (consoleTab === 'errors' && d.level === 'error') ||
                      (consoleTab === 'warnings' && d.level === 'warning')
                  )
                  .map((diag) => (
                    <button
                      key={diag.id}
                      type="button"
                      onClick={() => setActiveFile(diag.file)}
                      className="w-full text-left flex items-start gap-2 hover:bg-slate-800/50 rounded px-1.5 py-0.5 cursor-pointer"
                    >
                      {diag.level === 'error' ? (
                        <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      ) : diag.level === 'warning' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                      )}
                      <span className="text-sky-300 shrink-0">
                        [{CODE_STUDIO_FILE_META[diag.file].filename}]
                      </span>
                      <span className="text-slate-200">{diag.message}</span>
                    </button>
                  ))}

              {(consoleTab === 'all' ||
                consoleTab === 'logs' ||
                consoleTab === 'errors' ||
                consoleTab === 'warnings') &&
                runtimeLogs
                  .filter(
                    (l) =>
                      consoleTab === 'all' ||
                      consoleTab === 'logs' ||
                      (consoleTab === 'errors' && l.level === 'error') ||
                      (consoleTab === 'warnings' && l.level === 'warning')
                  )
                  .map((log) => (
                    <div key={log.id} className="flex items-start gap-2 px-1.5 py-0.5">
                      <span className="text-slate-500 tabular-nums shrink-0">{log.time}</span>
                      <span
                        className={
                          log.level === 'error'
                            ? 'text-rose-400'
                            : log.level === 'warning'
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                        }
                      >
                        [{log.level}]
                      </span>
                      <span className="text-slate-200">{log.message}</span>
                    </div>
                  ))}
            </>
          )}
        </div>
      </div>

      {/* ====================================================================
          MODAL 1: CREATE NEW / CLONE / IMPORT TEMPLATE
         ==================================================================== */}
      {createModalMode ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !creatingProject && setCreateModalMode(null)}
        >
          <form
            onSubmit={handleCreateOrCloneOrImport}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0F172A] text-slate-100 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
              <h3 className="text-sm font-bold text-amber-300">
                {createModalMode === 'clone'
                  ? 'Clone Existing Wedding Template'
                  : createModalMode === 'import'
                    ? 'Import Template JSON Source Package'
                    : 'Create New Code-Based Wedding Template'}
              </h3>
              <button
                type="button"
                onClick={() => setCreateModalMode(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-slate-300 font-semibold">Template Name *</span>
                  <input
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    placeholder="e.g. Royal Jaipur 3D Envelope"
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 font-semibold">URL Slug (Optional)</span>
                  <input
                    type="text"
                    value={createForm.slug}
                    onChange={(e) => setCreateForm({ ...createForm, slug: e.target.value })}
                    placeholder="royal-jaipur-3d"
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100 font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-slate-300 font-semibold">Template Type</span>
                  <select
                    value={createForm.templateType}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        templateType: e.target.value as WeddingTemplateCodeType,
                      })
                    }
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100"
                  >
                    {(Object.keys(TEMPLATE_TYPE_LABELS) as WeddingTemplateCodeType[]).map((t) => (
                      <option key={t} value={t}>
                        {TEMPLATE_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 font-semibold">Category</span>
                  <select
                    value={createForm.category}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        category: e.target.value as WeddingCategorySlug,
                      })
                    }
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100"
                  >
                    <option value="hindu">Hindu Wedding</option>
                    <option value="muslim">Muslim / Nikah</option>
                    <option value="christian">Christian Wedding</option>
                    <option value="other">Modern / Other</option>
                  </select>
                </label>
              </div>

              {createModalMode === 'clone' ? (
                <label className="block space-y-1">
                  <span className="text-slate-300 font-semibold">Source Template to Clone</span>
                  <select
                    value={createForm.sourceTemplateId}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, sourceTemplateId: e.target.value })
                    }
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100"
                  >
                    {summaries.map((s) => (
                      <option key={s.templateId} value={s.templateId}>
                        {s.name} ({s.templateSlug})
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              {createModalMode === 'import' ? (
                <label className="block space-y-1">
                  <span className="text-slate-300 font-semibold">
                    Paste Exported Template JSON Package
                  </span>
                  <textarea
                    rows={6}
                    required
                    value={createForm.importJsonText}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, importJsonText: e.target.value })
                    }
                    placeholder='{"name":"...", "files":{"indexHtml":"...", "stylesCss":"...", ...}}'
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 font-mono text-[11px] text-slate-200"
                  />
                </label>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="text-slate-400">Primary</span>
                    <input
                      type="color"
                      value={createForm.primaryColor}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, primaryColor: e.target.value })
                      }
                      className="w-full h-9 rounded bg-slate-900 border border-slate-700 cursor-pointer"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">Gold / Accent</span>
                    <input
                      type="color"
                      value={createForm.secondaryColor}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, secondaryColor: e.target.value })
                      }
                      className="w-full h-9 rounded bg-slate-900 border border-slate-700 cursor-pointer"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">Canvas</span>
                    <input
                      type="color"
                      value={createForm.canvasColor}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, canvasColor: e.target.value })
                      }
                      className="w-full h-9 rounded bg-slate-900 border border-slate-700 cursor-pointer"
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-800 bg-slate-900/60">
              <button
                type="button"
                onClick={() => setCreateModalMode(null)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingProject}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#F6DF98] to-[#D4A138] text-[#1A090D] text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                {creatingProject ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Create &amp; Open in Studio</span>
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 2: VERSION HISTORY, LINE-BY-LINE CODE DIFF & ROLLBACK
         ==================================================================== */}
      {historyOpen && activeProject ? (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !rollingBack && setHistoryOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[86vh] rounded-2xl border border-slate-700 bg-[#0F172A] text-slate-100 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 shrink-0">
              <div>
                <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                  <History className="w-4 h-4" />
                  <span>Version History, Backups &amp; Code Diff — {activeTemplate?.name}</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Every publish automatically creates a backup snapshot before going live.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-0">
              {/* Left: Version Timeline */}
              <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-800 overflow-y-auto p-3 space-y-2">
                {activeProject.versions.map((ver) => {
                  const selected = diffTargetVersion?.versionNumber === ver.versionNumber;
                  return (
                    <div
                      key={`${ver.versionNumber}-${ver.createdAt}`}
                      onClick={() => setDiffTargetVersion(ver)}
                      className={`rounded-xl border p-3 space-y-2 cursor-pointer transition-colors ${
                        selected
                          ? 'border-amber-400/60 bg-slate-800/90'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold font-mono text-slate-100 tabular-nums">
                          Snapshot #{ver.versionNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            ver.status === 'published'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : ver.status === 'backup'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {ver.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">{ver.notes}</p>
                      <p className="text-[10px] text-slate-500 tabular-nums">
                        {ver.createdBy} · {new Date(ver.createdAt).toLocaleString()}
                      </p>
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          disabled={rollingBack}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleRollback(ver.versionNumber, false);
                          }}
                          className="flex-1 py-1 px-2 rounded bg-slate-700 hover:bg-slate-600 text-[10.5px] font-semibold text-slate-100 cursor-pointer"
                        >
                          Restore Draft
                        </button>
                        <button
                          type="button"
                          disabled={rollingBack}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleRollback(ver.versionNumber, true);
                          }}
                          className="flex-1 py-1 px-2 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-[10.5px] font-semibold text-amber-200 inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Rollback Live</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right: Line-by-Line Code Diff Viewer */}
              <div className="md:col-span-8 flex flex-col min-h-0 bg-[#0B1120]">
                <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-[#0F172A] shrink-0">
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {FILE_ORDER.map((fk) => (
                      <button
                        key={fk}
                        type="button"
                        onClick={() => setDiffFileKey(fk)}
                        className={`px-2 py-1 rounded text-[11px] font-mono cursor-pointer ${
                          diffFileKey === fk
                            ? 'bg-slate-800 text-amber-300 font-semibold'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {CODE_STUDIO_FILE_META[fk].filename}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10.5px] text-slate-400 whitespace-nowrap">
                    Snapshot #{diffTargetVersion?.versionNumber ?? '—'} → Current Draft
                  </span>
                </div>

                <div className="flex-1 overflow-auto p-3 font-mono text-[11.5px] leading-relaxed">
                  {diffRows.length === 0 ? (
                    <p className="text-slate-500">Select a snapshot on the left to inspect diff.</p>
                  ) : (
                    diffRows.map((row, idx) => (
                      <div
                        key={idx}
                        className={`flex gap-3 px-2 rounded ${
                          row.type === 'added'
                            ? 'bg-emerald-500/15 text-emerald-200'
                            : row.type === 'removed'
                              ? 'bg-rose-500/15 text-rose-200'
                              : 'text-slate-400'
                        }`}
                      >
                        <span className="w-8 text-right opacity-50 select-none tabular-nums shrink-0">
                          {row.leftLine ?? ''}
                        </span>
                        <span className="w-8 text-right opacity-50 select-none tabular-nums shrink-0">
                          {row.rightLine ?? ''}
                        </span>
                        <span className="w-3 shrink-0 font-bold">
                          {row.type === 'added' ? '+' : row.type === 'removed' ? '-' : ' '}
                        </span>
                        <span className="whitespace-pre-wrap break-all">{row.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

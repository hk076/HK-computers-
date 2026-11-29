import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  Info,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  PublicPersonalizedGuest,
  WeddingCardPage,
  WeddingInvitation,
  WeddingTemplate,
} from '../../types/wedding.ts';
import {
  WeddingExportCardSurface,
  type ExportCardLayout,
  type ExportCardScope,
} from './WeddingExportCardSurface.tsx';
import { AuthenticIndianCardPage } from './AuthenticIndianCardPage.tsx';
import {
  createDefaultPagesForLocalTemplate,
  isIndianLocalCardTemplate,
} from '../../data/indianLocalCardTemplates.ts';
import {
  downloadHighResImageFromNode,
  downloadPremiumPdfFromNodes,
  exportAnimatedInvitationVideo,
  exportCodeTemplateToImage,
  exportCodeTemplateToPdf,
  type ExportImageFormat,
  type ExportPdfPageSize,
} from '../../utils/weddingCardExport.ts';
import { compileTemplateCodeDocument } from '../../utils/templateCodeEngine.ts';
import { resolveWeddingMusicPreset } from '../../data/interactiveTemplatesData.ts';

function getExportCardDimensions(
  layout: ExportCardLayout,
  customWidth?: number,
  customHeight?: number
): { width: number; height: number } {
  if (layout === 'landscape') return { width: 1280, height: 860 };
  if (layout === 'square') return { width: 1080, height: 1080 };
  if (layout === 'custom') {
    const w = Math.max(500, Math.min(2400, Math.round(customWidth || 1080)));
    const h = Math.max(500, Math.min(2400, Math.round(customHeight || 1350)));
    return { width: w, height: h };
  }
  return { width: 900, height: 1260 };
}

export type ExportStudioTab = 'png' | 'pdf' | 'video';

export interface WeddingExportStudioModalProps {
  open: boolean;
  onClose: () => void;
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  shareUrl: string;
  qrDataUrl?: string;
  personalizedGuest?: PublicPersonalizedGuest | null;
  initialTab?: ExportStudioTab;
}

export function WeddingExportStudioModal({
  open,
  onClose,
  invitation,
  template,
  shareUrl,
  qrDataUrl,
  personalizedGuest = null,
  initialTab = 'png',
}: WeddingExportStudioModalProps) {
  const [tab, setTab] = useState<ExportStudioTab>(initialTab);

  // PNG / JPG Controls
  const [imageFormat, setImageFormat] = useState<ExportImageFormat>('png');
  const [pngScale, setPngScale] = useState<1 | 2 | 3>(2);
  const [pngLayout, setPngLayout] = useState<ExportCardLayout>('portrait');
  const [pngScope, setPngScope] = useState<ExportCardScope>('full_invitation');
  const [customW, setCustomW] = useState(1080);
  const [customH, setCustomH] = useState(1350);

  // PDF Controls
  const [pdfFormat, setPdfFormat] = useState<ExportPdfPageSize>('a4');
  const [pdfOrientation, setPdfOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [pdfMode, setPdfMode] = useState<'single_card' | 'booklet_4page'>('booklet_4page');
  const [previewBookletPage, setPreviewBookletPage] = useState<1 | 2 | 3 | 4>(1);
  const [selectedLocalPageIdx, setSelectedLocalPageIdx] = useState(0);

  // Video Controls
  const [videoProgress, setVideoProgress] = useState(0);

  // Export status
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Admin Code Studio custom-coded template detection
  const isCodeStudioExport = Boolean(
    template.codeStudioEnabled && template.publishedCode?.files
  );

  const codeStudioPrintPreviewDoc = useMemo(() => {
    if (!isCodeStudioExport || !template.publishedCode) return '';
    return compileTemplateCodeDocument(
      template.publishedCode.files,
      template.publishedCode.assets || [],
      {
        invitation,
        template,
        qrDataUrl,
        mode: tab === 'pdf' ? 'pdf_preview' : 'png_preview',
        staticExportMode: true,
        assetBaseUrl: typeof window !== 'undefined' ? window.location.origin : '',
      }
    );
  }, [isCodeStudioExport, template, invitation, qrDataUrl, tab]);

  // Authentic Indian Local Print Card detection & page deck
  const isLocalCardExport = useMemo(
    () =>
      !isCodeStudioExport &&
      (isIndianLocalCardTemplate(template.slug) ||
        template.collection === 'indian_local_print' ||
        (Array.isArray(invitation.customPages) && invitation.customPages.length > 0)),
    [isCodeStudioExport, template.slug, template.collection, invitation.customPages]
  );

  const localExportPages = useMemo<WeddingCardPage[]>(() => {
    if (!isLocalCardExport) return [];
    const enabled = (invitation.customPages || []).filter((p) => p.enabled !== false);
    if (enabled.length > 0) return enabled;
    return createDefaultPagesForLocalTemplate(template.slug, invitation);
  }, [isLocalCardExport, invitation, template.slug]);

  const safeLocalPageIdx = Math.max(
    0,
    Math.min(selectedLocalPageIdx, Math.max(0, localExportPages.length - 1))
  );
  const activeLocalPage = localExportPages[safeLocalPageIdx] || localExportPages[0];

  // Capture refs (unscaled full-resolution DOM surfaces for pixel-sharp 1x/2x/3x rasterization)
  const pngCaptureRef = useRef<HTMLDivElement | null>(null);
  const pdfSingleRef = useRef<HTMLDivElement | null>(null);
  const bookletPage1Ref = useRef<HTMLDivElement | null>(null);
  const bookletPage2Ref = useRef<HTMLDivElement | null>(null);
  const bookletPage3Ref = useRef<HTMLDivElement | null>(null);
  const bookletPage4Ref = useRef<HTMLDivElement | null>(null);
  const localPngCaptureRef = useRef<HTMLDivElement | null>(null);
  const localPageCaptureRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setStatusMsg(null);
      setVideoProgress(0);
      setSelectedLocalPageIdx(0);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  const activeLayoutForPreview: ExportCardLayout =
    tab === 'pdf'
      ? pdfOrientation === 'landscape'
        ? 'landscape'
        : 'portrait'
      : pngLayout;

  const activeScopeForPreview: ExportCardScope =
    tab === 'pdf' ? 'full_invitation' : pngScope;

  const getLocalCardDims = (layout: ExportCardLayout): { width: number; height: number } => {
    if (layout === 'landscape') return { width: 1200, height: 900 };
    if (layout === 'square') return { width: 1080, height: 1080 };
    if (layout === 'custom') return getExportCardDimensions('custom', customW, customH);
    return { width: 900, height: 1200 }; // Authentic 3:4 Indian printed card proportion
  };

  const activeDims = useMemo(
    () =>
      isLocalCardExport
        ? getLocalCardDims(activeLayoutForPreview)
        : getExportCardDimensions(
            activeLayoutForPreview,
            activeLayoutForPreview === 'custom' ? customW : undefined,
            activeLayoutForPreview === 'custom' ? customH : undefined
          ),
    [isLocalCardExport, activeLayoutForPreview, customW, customH]
  );

  // Scale preview smoothly to fit inside the live preview stage
  const previewScale = useMemo(() => {
    const maxW = 360;
    const maxH = 480;
    return Math.min(maxW / activeDims.width, maxH / activeDims.height, 0.55);
  }, [activeDims.width, activeDims.height]);

  const safeSlug = useMemo(() => {
    const raw = invitation.slug || `${invitation.groomName}-${invitation.brideName}`;
    return raw.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 48) || 'wedding-invitation';
  }, [invitation.slug, invitation.groomName, invitation.brideName]);

  if (!open) return null;

  const handleDownloadPng = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const dims = isLocalCardExport
        ? getLocalCardDims(pngLayout)
        : getExportCardDimensions(
            pngLayout,
            pngLayout === 'custom' ? customW : undefined,
            pngLayout === 'custom' ? customH : undefined
          );
      const ext = imageFormat === 'jpg' ? 'jpg' : 'png';

      if (isCodeStudioExport && template.publishedCode) {
        await exportCodeTemplateToImage({
          files: template.publishedCode.files,
          assets: template.publishedCode.assets || [],
          invitation,
          template,
          format: imageFormat,
          pixelRatio: pngScale,
          widthPx: dims.width,
          heightPx: dims.height,
          pageIndex: pngScope === 'individual_card' ? 0 : undefined,
          filename: `${safeSlug}-${pngLayout}-${pngScale}x.${ext}`,
          qrDataUrl,
          shareUrl,
        });
        setStatusMsg({
          ok: true,
          text: `Downloaded exact-match ${Math.round(dims.width * pngScale)}×${Math.round(dims.height * pngScale)}px ${ext.toUpperCase()} from Code Studio template.`,
        });
        return;
      }

      const targetNode = isLocalCardExport ? localPngCaptureRef.current : pngCaptureRef.current;
      if (!targetNode) return;
      const pageSuffix = isLocalCardExport ? `-page${safeLocalPageIdx + 1}` : '';
      await downloadHighResImageFromNode({
        node: targetNode,
        format: imageFormat,
        filename: `${safeSlug}${pageSuffix}-${pngLayout}-${pngScale}x.${ext}`,
        pixelRatio: pngScale,
      });
      setStatusMsg({
        ok: true,
        text: isLocalCardExport
          ? `Downloaded Page ${safeLocalPageIdx + 1} (${activeLocalPage?.titleHi || activeLocalPage?.title || 'Card'}) at ${Math.round(dims.width * pngScale)}×${Math.round(dims.height * pngScale)}px Print-Ready ${ext.toUpperCase()}.`
          : `Downloaded ${Math.round(dims.width * pngScale)}×${Math.round(dims.height * pngScale)}px 3D Print-Ready ${ext.toUpperCase()}.`,
      });
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Image export failed. Please retry.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadPdf = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      if (isCodeStudioExport && template.publishedCode) {
        const res = await exportCodeTemplateToPdf({
          files: template.publishedCode.files,
          assets: template.publishedCode.assets || [],
          invitation,
          template,
          pageSize: pdfFormat,
          orientation: pdfOrientation,
          pixelRatio: 2,
          filename: `${safeSlug}-${pdfMode === 'single_card' ? 'page1' : 'print-booklet'}-${pdfFormat}.pdf`,
          qrDataUrl,
          shareUrl,
          singlePageIndex: pdfMode === 'single_card' ? 0 : undefined,
        });
        setStatusMsg({
          ok: true,
          text: `Downloaded exact-match ${res.pageCount}-Page Print-Ready PDF (${pdfFormat.toUpperCase()} ${pdfOrientation}) preserving all custom CSS, ornaments & Hindi/English typography.`,
        });
        return;
      }

      let nodes: HTMLElement[] = [];
      if (isLocalCardExport) {
        if (pdfMode === 'single_card') {
          const single = localPageCaptureRefs.current[safeLocalPageIdx];
          if (single) nodes = [single];
        } else {
          nodes = localExportPages
            .map((_, idx) => localPageCaptureRefs.current[idx])
            .filter((n): n is HTMLDivElement => Boolean(n));
        }
      } else {
        nodes =
          pdfMode === 'single_card'
            ? [pdfSingleRef.current].filter((n): n is HTMLDivElement => Boolean(n))
            : [
                bookletPage1Ref.current,
                bookletPage2Ref.current,
                bookletPage3Ref.current,
                bookletPage4Ref.current,
              ].filter((n): n is HTMLDivElement => Boolean(n));
      }

      if (nodes.length === 0) {
        throw new Error('Preview surface not ready yet. Please try again.');
      }

      const pageCount = nodes.length;
      await downloadPremiumPdfFromNodes({
        nodes,
        filename: `${safeSlug}-${pdfMode === 'booklet_4page' ? `${pageCount}page-booklet` : `page${safeLocalPageIdx + 1}`}-${pdfFormat}.pdf`,
        pageSize: pdfFormat,
        orientation: pdfOrientation,
        pixelRatio: 2,
      });

      setStatusMsg({
        ok: true,
        text:
          pdfMode === 'booklet_4page'
            ? `Downloaded ${pageCount}-Page Print-Ready Wedding Booklet PDF (${pdfFormat.toUpperCase()} ${pdfOrientation}).`
            : `Downloaded Single-Page Print-Ready PDF (${pdfFormat.toUpperCase()} ${pdfOrientation}).`,
      });
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'PDF export failed. Please retry.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleExportVideo = async () => {
    setBusy(true);
    setStatusMsg(null);
    setVideoProgress(0);
    try {
      const res = await exportAnimatedInvitationVideo({
        invitation,
        template,
        durationMs: 5200,
        onProgress: (p) => setVideoProgress(p),
      });
      if (!res.ok) {
        throw new Error(res.error || 'Animated video recording is not supported in this browser.');
      }
      setStatusMsg({
        ok: true,
        text: res.hasAudio
          ? `Downloaded 5-second animated invitation video with soundtrack "${res.trackTitle || 'Wedding Music'}" (${res.mimeType || 'video/webm'}).`
          : `Downloaded 5-second animated invitation video (${res.mimeType || 'video/webm'}).`,
      });
    } catch (err) {
      setStatusMsg({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : 'Animated video recording is not supported in this browser.',
      });
    } finally {
      setBusy(false);
    }
  };

  const pdfDims = isLocalCardExport
    ? getLocalCardDims(pdfOrientation === 'landscape' ? 'landscape' : 'portrait')
    : getExportCardDimensions(pdfOrientation === 'landscape' ? 'landscape' : 'portrait');
  const pngDims = isLocalCardExport
    ? getLocalCardDims(pngLayout)
    : getExportCardDimensions(
        pngLayout,
        pngLayout === 'custom' ? customW : undefined,
        pngLayout === 'custom' ? customH : undefined
      );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={() => !busy && onClose()}
    >
      <div
        className="relative w-full max-w-5xl rounded-3xl border border-[#C6A15B]/45 bg-[#120A0E] text-[#FAF7F2] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Studio Bar */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-[#C6A15B]/25 bg-[#1C0F16]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#E6C574] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>HK COMPUTERS 3D Print &amp; Export Studio</span>
            </p>
            <h2 className="text-base sm:text-lg font-semibold mt-0.5">
              Live Preview &amp; Download — {invitation.groomName} &amp; {invitation.brideName}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center cursor-pointer disabled:opacity-50"
            aria-label="Close Export Studio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2 px-5 sm:px-7 pt-4 border-b border-white/10 pb-3 bg-[#160C11]">
          {[
            { id: 'png' as ExportStudioTab, label: 'High-Res PNG / JPG (1x–3x)', icon: ImageIcon },
            {
              id: 'pdf' as ExportStudioTab,
              label: isCodeStudioExport
                ? 'Print-Ready PDF (Exact Multi-Page)'
                : isLocalCardExport
                  ? `Print-Ready PDF (${localExportPages.length}-Page Booklet)`
                  : 'Print-Ready PDF (Card / 4-Page)',
              icon: FileText,
            },
            { id: 'video' as ExportStudioTab, label: 'Animated Video Export (5s)', icon: Film },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={busy}
                onClick={() => {
                  setTab(item.id);
                  setStatusMsg(null);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#F6DF98] to-[#C89B3C] text-[#210A10] shadow-md'
                    : 'bg-white/5 text-[#E8D9C2] border border-white/10 hover:border-[#C6A15B]/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Workspace: Left Controls | Right Live WYSIWYG Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* LEFT: Export Controls */}
          <div className="lg:col-span-5 p-5 sm:p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#140B10]">
            {tab === 'png' ? (
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                    1. Image Format &amp; Resolution
                  </p>
                  <div className="grid grid-cols-2 gap-2 mb-2.5">
                    {(['png', 'jpg'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setImageFormat(fmt)}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold uppercase tracking-wider cursor-pointer transition-all ${
                          imageFormat === fmt
                            ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                            : 'border-white/12 bg-white/5 text-white/75 hover:border-white/25'
                        }`}
                      >
                        {fmt === 'png' ? 'PNG (Lossless)' : 'JPG (95% Print/Share)'}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {([1, 2, 3] as const).map((scale) => (
                      <button
                        key={scale}
                        type="button"
                        onClick={() => setPngScale(scale)}
                        className={`py-2.5 px-2 rounded-xl border text-center cursor-pointer transition-all ${
                          pngScale === scale
                            ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                            : 'border-white/12 bg-white/5 text-white/75 hover:border-white/25'
                        }`}
                      >
                        <p className="text-sm font-bold">{scale}x</p>
                        <p className="text-[10px] opacity-75">
                          {scale === 1 ? 'Web Share' : scale === 2 ? 'HD Print' : 'Ultra 300dpi'}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                    2. Layout &amp; Dimensions
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'portrait', label: 'Portrait (900×1260)' },
                        { id: 'landscape', label: 'Landscape (1280×860)' },
                        { id: 'square', label: 'Square (1080×1080)' },
                        { id: 'custom', label: 'Custom W × H' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPngLayout(opt.id)}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium text-left cursor-pointer ${
                          pngLayout === opt.id
                            ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                            : 'border-white/12 bg-white/5 text-white/75 hover:border-white/25'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {pngLayout === 'custom' ? (
                    <div className="grid grid-cols-2 gap-2.5 mt-2.5">
                      <label className="text-[11px] text-white/75">
                        Width (px)
                        <input
                          type="number"
                          min={500}
                          max={2400}
                          value={customW}
                          onChange={(e) => setCustomW(Number(e.target.value) || 1080)}
                          className="mt-1 w-full rounded-lg bg-black/40 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                      </label>
                      <label className="text-[11px] text-white/75">
                        Height (px)
                        <input
                          type="number"
                          min={500}
                          max={2400}
                          value={customH}
                          onChange={(e) => setCustomH(Number(e.target.value) || 1350)}
                          className="mt-1 w-full rounded-lg bg-black/40 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                      </label>
                    </div>
                  ) : null}
                </div>

                {isLocalCardExport ? (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                      3. Select Card Page to Export ({localExportPages.length} Pages)
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                      {localExportPages.map((pg, idx) => (
                        <button
                          key={pg.id}
                          type="button"
                          onClick={() => setSelectedLocalPageIdx(idx)}
                          className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-medium text-left truncate cursor-pointer ${
                            safeLocalPageIdx === idx
                              ? 'border-[#E6C574] bg-[#C6A15B]/25 text-[#FFF5DC]'
                              : 'border-white/12 bg-white/5 text-white/75 hover:border-white/25'
                          }`}
                        >
                          P{idx + 1}: {pg.titleHi || pg.title}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                      3. Card Content Scope
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPngScope('full_invitation')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                          pngScope === 'full_invitation'
                            ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                            : 'border-white/12 bg-white/5 text-white/75'
                        }`}
                      >
                        Full Invitation Card
                      </button>
                      <button
                        type="button"
                        onClick={() => setPngScope('individual_card')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                          pngScope === 'individual_card'
                            ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                            : 'border-white/12 bg-white/5 text-white/75'
                        }`}
                      >
                        Save-The-Date Cover
                      </button>
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-[#C6A15B]/25 bg-white/5 p-3 text-[11px] text-[#E6DAC8]/85 flex items-start gap-2">
                  <Info className="w-4 h-4 text-[#E6C574] shrink-0 mt-0.5" />
                  <span>
                    Captures the exact 3D metallic foil text, paper textures, ornaments, Hindi/English fonts, and QR code shown in the preview. Output:{' '}
                    <strong>
                      {Math.round(activeDims.width * pngScale)}×{Math.round(activeDims.height * pngScale)}px
                    </strong>
                    .
                  </span>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDownloadPng()}
                  className="w-full py-3.5 px-5 rounded-xl font-bold text-xs uppercase tracking-[0.18em] text-[#210A10] bg-gradient-to-r from-[#FCEAC0] via-[#E2B95B] to-[#B8862D] shadow-lg hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  <span>
                    {busy
                      ? `Rendering High-Res ${imageFormat.toUpperCase()}...`
                      : `Download ${pngScale}x Print ${imageFormat.toUpperCase()}`}
                  </span>
                </button>
              </div>
            ) : tab === 'pdf' ? (
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                    1. PDF Structure
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPdfMode('booklet_4page')}
                      className={`py-2.5 px-3 rounded-xl border text-left cursor-pointer ${
                        pdfMode === 'booklet_4page'
                          ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                          : 'border-white/12 bg-white/5 text-white/75'
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {isLocalCardExport
                          ? `All ${localExportPages.length}-Page Print Booklet`
                          : '4-Page Luxury Booklet'}
                      </p>
                      <p className="text-[10px] opacity-75">
                        {isLocalCardExport
                          ? 'Every edited Hindi/English card page in 1 PDF'
                          : 'Cover · Family · Events · Venue/QR'}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPdfMode('single_card')}
                      className={`py-2.5 px-3 rounded-xl border text-left cursor-pointer ${
                        pdfMode === 'single_card'
                          ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                          : 'border-white/12 bg-white/5 text-white/75'
                      }`}
                    >
                      <p className="text-xs font-bold">Single Selected Page</p>
                      <p className="text-[10px] opacity-75">
                        {isLocalCardExport
                          ? `Page ${safeLocalPageIdx + 1} (${activeLocalPage?.titleHi || activeLocalPage?.title})`
                          : '1-Page Full Invitation'}
                      </p>
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                    2. Print Paper Size
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'a4', label: 'A4', sub: '210×297mm' },
                        { id: 'a5', label: 'A5', sub: '148×210mm' },
                        { id: 'card_5x7', label: '5×7 Card', sub: '127×178mm' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPdfFormat(f.id)}
                        className={`py-2 px-2 rounded-xl border text-center cursor-pointer ${
                          pdfFormat === f.id
                            ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                            : 'border-white/12 bg-white/5 text-white/75'
                        }`}
                      >
                        <p className="text-xs font-bold">{f.label}</p>
                        <p className="text-[10px] opacity-70">{f.sub}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                    3. Orientation
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['portrait', 'landscape'] as const).map((ori) => (
                      <button
                        key={ori}
                        type="button"
                        onClick={() => setPdfOrientation(ori)}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold capitalize cursor-pointer ${
                          pdfOrientation === ori
                            ? 'border-[#E6C574] bg-[#C6A15B]/20 text-[#FFF5DC]'
                            : 'border-white/12 bg-white/5 text-white/75'
                        }`}
                      >
                        {ori}
                      </button>
                    ))}
                  </div>
                </div>

                {isLocalCardExport ? (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                      Preview Card Page ({safeLocalPageIdx + 1} of {localExportPages.length})
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto pr-1">
                      {localExportPages.map((pg, idx) => (
                        <button
                          key={pg.id}
                          type="button"
                          onClick={() => setSelectedLocalPageIdx(idx)}
                          className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold truncate cursor-pointer ${
                            safeLocalPageIdx === idx
                              ? 'border-[#E6C574] bg-[#C6A15B]/25 text-white'
                              : 'border-white/12 bg-white/5 text-white/70'
                          }`}
                        >
                          P{idx + 1} · {pg.titleHi || pg.title}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : pdfMode === 'booklet_4page' ? (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C574] font-semibold mb-2">
                      Preview Booklet Page
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(
                        [
                          { p: 1 as const, label: 'P1 Cover' },
                          { p: 2 as const, label: 'P2 Family' },
                          { p: 3 as const, label: 'P3 Events' },
                          { p: 4 as const, label: 'P4 Venue' },
                        ]
                      ).map((pg) => (
                        <button
                          key={pg.p}
                          type="button"
                          onClick={() => setPreviewBookletPage(pg.p)}
                          className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                            previewBookletPage === pg.p
                              ? 'border-[#E6C574] bg-[#C6A15B]/25 text-white'
                              : 'border-white/12 bg-white/5 text-white/70'
                          }`}
                        >
                          {pg.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="rounded-xl border border-[#C6A15B]/25 bg-white/5 p-3 text-[11px] text-[#E6DAC8]/85 flex items-start gap-2">
                  <Info className="w-4 h-4 text-[#E6C574] shrink-0 mt-0.5" />
                  <span>
                    Every PDF page is rendered at high resolution from the exact styled invitation surface so Hindi/Devanagari scripts, metallic foil 3D text, and ornaments print crisply with zero broken fonts.
                  </span>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDownloadPdf()}
                  className="w-full py-3.5 px-5 rounded-xl font-bold text-xs uppercase tracking-[0.18em] text-[#210A10] bg-gradient-to-r from-[#FCEAC0] via-[#E2B95B] to-[#B8862D] shadow-lg hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  <span>
                    {busy
                      ? 'Building Print-Ready PDF...'
                      : pdfMode === 'booklet_4page'
                        ? `Download ${isLocalCardExport ? localExportPages.length : 4}-Page PDF (${pdfFormat.toUpperCase()})`
                        : `Download 1-Page PDF (${pdfFormat.toUpperCase()})`}
                  </span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#C6A15B]/35 bg-[#1D1017] p-4 space-y-2.5">
                  <p className="text-xs font-bold text-[#F6DF98] flex items-center gap-1.5">
                    <Film className="w-4 h-4" />
                    <span>Static Export vs Animated Video</span>
                  </p>
                  <p className="text-xs text-[#E8D9C2]/85 leading-relaxed">
                    Static <strong>PNG</strong> and <strong>PDF</strong> files are print-ready visual files (no audio).
                  </p>
                  <p className="text-xs text-[#E8D9C2]/85 leading-relaxed">
                    To share shimmering metallic text, floating petals/bokeh, and your chosen wedding music on WhatsApp Status or Reels, export a <strong>5-second Animated Invitation Video</strong> with your soundtrack embedded directly in the video.
                  </p>
                  <div className="rounded-xl border border-[#C6A15B]/30 bg-black/30 px-3 py-2 text-[11px] text-[#F6DF98]">
                    {invitation.musicEnabled !== false ? (
                      <span>
                        Included Soundtrack:{' '}
                        <strong>
                          {invitation.musicUrl
                            ? invitation.musicCustomTitle || 'Custom Uploaded Track'
                            : resolveWeddingMusicPreset(invitation.musicTrack, template.slug).label}
                        </strong>
                        {typeof invitation.musicStartSec === 'number' && invitation.musicStartSec > 0
                          ? ` (starts at ${invitation.musicStartSec}s)`
                          : ''}
                      </span>
                    ) : (
                      <span className="opacity-80">
                        Background music is currently OFF (video will export silently).
                      </span>
                    )}
                  </div>
                </div>

                {busy || videoProgress > 0 ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#E6C574]">
                      <span>Recording 1080×1350 Animated Invitation...</span>
                      <span>{videoProgress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#FCEAC0] to-[#C89B3C] transition-all duration-150"
                        style={{ width: `${videoProgress}%` }}
                      />
                    </div>
                  </div>
                ) : null}

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleExportVideo()}
                  className="w-full py-3.5 px-5 rounded-xl font-bold text-xs uppercase tracking-[0.18em] text-[#210A10] bg-gradient-to-r from-[#FCEAC0] via-[#E2B95B] to-[#B8862D] shadow-lg hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
                  <span>{busy ? `Recording (${videoProgress}%)...` : 'Export 5s Animated Invitation Video'}</span>
                </button>
              </div>
            )}

            {statusMsg ? (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2 border ${
                  statusMsg.ok
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{statusMsg.text}</span>
              </div>
            ) : null}
          </div>

          {/* RIGHT: Live WYSIWYG Preview Stage */}
          <div className="lg:col-span-7 p-5 sm:p-6 bg-[#0B0609] flex flex-col items-center justify-center min-h-[460px]">
            <div className="w-full flex items-center justify-between mb-3 text-[11px] text-[#E8D9C2]/75">
              <span className="uppercase tracking-[0.2em] font-semibold text-[#E6C574]">
                Live Print Preview
              </span>
              <span>
                {isLocalCardExport
                  ? `Page ${safeLocalPageIdx + 1} of ${localExportPages.length} · ${activeDims.width}×${activeDims.height}px`
                  : tab === 'pdf' && pdfMode === 'booklet_4page'
                    ? `Page ${previewBookletPage} of 4 · ${pdfDims.width}×${pdfDims.height}`
                    : `${activeDims.width}×${activeDims.height}px`}
              </span>
            </div>

            <div
              className="relative flex items-center justify-center rounded-2xl border border-white/10 bg-[#140B10] p-4 shadow-inner overflow-hidden"
              style={{
                width: `${Math.round(activeDims.width * previewScale) + 32}px`,
                height: `${Math.round(activeDims.height * previewScale) + 32}px`,
              }}
            >
              <div
                style={{
                  width: `${activeDims.width}px`,
                  height: `${activeDims.height}px`,
                  transform: `scale(${previewScale})`,
                  transformOrigin: 'center center',
                  flexShrink: 0,
                }}
                className="shadow-2xl rounded-lg overflow-hidden"
              >
                {isCodeStudioExport ? (
                  <iframe
                    title="Code Studio Static Print Preview"
                    srcDoc={codeStudioPrintPreviewDoc}
                    sandbox="allow-scripts"
                    className="w-full h-full border-0 bg-[#140B10]"
                  />
                ) : isLocalCardExport && activeLocalPage ? (
                  <AuthenticIndianCardPage
                    page={activeLocalPage}
                    pageIndex={safeLocalPageIdx}
                    totalPages={localExportPages.length}
                    invitation={invitation}
                    template={template}
                    events={invitation.events}
                    qrDataUrl={qrDataUrl}
                    staticExportMode
                  />
                ) : (
                  <WeddingExportCardSurface
                    invitation={invitation}
                    template={template}
                    qrDataUrl={qrDataUrl}
                    personalizedGuest={personalizedGuest}
                    layout={activeLayoutForPreview}
                    scope={activeScopeForPreview}
                    widthPx={activeDims.width}
                    heightPx={activeDims.height}
                    bookletPage={tab === 'pdf' && pdfMode === 'booklet_4page' ? previewBookletPage : undefined}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden Unscaled Full-Resolution Capture Staging Nodes (Zero Transform Distortion for 1x/2x/3x PNG & Multi-Page PDF) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-99999px',
          top: '0px',
          pointerEvents: 'none',
          opacity: 1,
          zIndex: -1,
        }}
      >
        {isLocalCardExport ? (
          <>
            {activeLocalPage ? (
              <div
                ref={localPngCaptureRef}
                style={{ width: `${pngDims.width}px`, height: `${pngDims.height}px` }}
              >
                <AuthenticIndianCardPage
                  page={activeLocalPage}
                  pageIndex={safeLocalPageIdx}
                  totalPages={localExportPages.length}
                  invitation={invitation}
                  template={template}
                  events={invitation.events}
                  qrDataUrl={qrDataUrl}
                  staticExportMode
                />
              </div>
            ) : null}

            {localExportPages.map((pg, idx) => (
              <div
                key={pg.id}
                ref={(el) => {
                  localPageCaptureRefs.current[idx] = el;
                }}
                style={{ width: `${pdfDims.width}px`, height: `${pdfDims.height}px` }}
              >
                <AuthenticIndianCardPage
                  page={pg}
                  pageIndex={idx}
                  totalPages={localExportPages.length}
                  invitation={invitation}
                  template={template}
                  events={invitation.events}
                  qrDataUrl={qrDataUrl}
                  staticExportMode
                />
              </div>
            ))}
          </>
        ) : (
          <>
            <div ref={pngCaptureRef}>
              <WeddingExportCardSurface
                invitation={invitation}
                template={template}
                qrDataUrl={qrDataUrl}
                personalizedGuest={personalizedGuest}
                layout={pngLayout}
                scope={pngScope}
                widthPx={pngDims.width}
                heightPx={pngDims.height}
              />
            </div>

            <div ref={pdfSingleRef}>
              <WeddingExportCardSurface
                invitation={invitation}
                template={template}
                qrDataUrl={qrDataUrl}
                personalizedGuest={personalizedGuest}
                layout={pdfOrientation === 'landscape' ? 'landscape' : 'portrait'}
                scope="full_invitation"
                widthPx={pdfDims.width}
                heightPx={pdfDims.height}
              />
            </div>

            <div ref={bookletPage1Ref}>
              <WeddingExportCardSurface
                invitation={invitation}
                template={template}
                qrDataUrl={qrDataUrl}
                personalizedGuest={personalizedGuest}
                layout={pdfOrientation === 'landscape' ? 'landscape' : 'portrait'}
                widthPx={pdfDims.width}
                heightPx={pdfDims.height}
                bookletPage={1}
              />
            </div>
            <div ref={bookletPage2Ref}>
              <WeddingExportCardSurface
                invitation={invitation}
                template={template}
                qrDataUrl={qrDataUrl}
                personalizedGuest={personalizedGuest}
                layout={pdfOrientation === 'landscape' ? 'landscape' : 'portrait'}
                widthPx={pdfDims.width}
                heightPx={pdfDims.height}
                bookletPage={2}
              />
            </div>
            <div ref={bookletPage3Ref}>
              <WeddingExportCardSurface
                invitation={invitation}
                template={template}
                qrDataUrl={qrDataUrl}
                personalizedGuest={personalizedGuest}
                layout={pdfOrientation === 'landscape' ? 'landscape' : 'portrait'}
                widthPx={pdfDims.width}
                heightPx={pdfDims.height}
                bookletPage={3}
              />
            </div>
            <div ref={bookletPage4Ref}>
              <WeddingExportCardSurface
                invitation={invitation}
                template={template}
                qrDataUrl={qrDataUrl}
                personalizedGuest={personalizedGuest}
                layout={pdfOrientation === 'landscape' ? 'landscape' : 'portrait'}
                widthPx={pdfDims.width}
                heightPx={pdfDims.height}
                bookletPage={4}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

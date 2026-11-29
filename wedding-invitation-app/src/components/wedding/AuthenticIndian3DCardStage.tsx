import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Heart,
  Image as ImageIcon,
  Layers,
  MapPin,
  MessageSquareHeart,
  Printer,
  QrCode,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Box,
} from 'lucide-react';
import type {
  PublicPersonalizedGuest,
  WeddingCardPage,
  WeddingDisplayMode,
  WeddingEvent,
  WeddingGuestMessage,
  WeddingInvitation,
  WeddingTemplate,
} from '../../types/wedding.ts';
import {
  HINDI_EVENT_ICON_OPTIONS,
  createDefaultPagesForLocalTemplate,
  getIndianLocalCardDesign,
} from '../../data/indianLocalCardTemplates.ts';
import { sanitizeHref } from '../../utils/safeUrl.ts';
import { WeddingAudioPlayer } from './WeddingAudioPlayer.tsx';
import { AuthenticIndianCardPage } from './AuthenticIndianCardPage.tsx';
import type { ExportStudioTab } from './WeddingExportStudioModal.tsx';

export interface AuthenticIndian3DCardStageProps {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  visibleEvents: WeddingEvent[];
  personalizedGuest?: PublicPersonalizedGuest | null;
  greetingText?: string | null;
  countdown: { days: number; hours: number; minutes: number; seconds: number; passed: boolean };
  canonicalUrl: string;
  qrDataUrl: string;
  waShareHref: string;
  copied: boolean;
  onCopyLink: () => void;
  onDownloadQr: () => void;
  showCountdown: boolean;
  showMaps: boolean;
  showGallery: boolean;
  showRsvp: boolean;
  showWishes: boolean;
  showQr: boolean;
  compact?: boolean;
  previewMode?: boolean;
  showOpeningInPreview?: boolean;
  onLightbox?: (img: { url: string; caption: string }) => void;
  onOpenExportStudio?: (tab: ExportStudioTab) => void;
  rsvpState: {
    name: string;
    setName: (v: string) => void;
    phone: string;
    setPhone: (v: string) => void;
    count: number;
    setCount: (v: number) => void;
    attendance: 'attending' | 'not_attending' | 'maybe';
    setAttendance: (v: 'attending' | 'not_attending' | 'maybe') => void;
    note: string;
    setNote: (v: string) => void;
    submitting: boolean;
    feedback: { ok: boolean; text: string } | null;
    onSubmit: (e: React.FormEvent) => void;
  };
  wishState: {
    wishes: WeddingGuestMessage[];
    name: string;
    setName: (v: string) => void;
    text: string;
    setText: (v: string) => void;
    submitting: boolean;
    feedback: { ok: boolean; text: string } | null;
    onSubmit: (e: React.FormEvent) => void;
  };
}

function getEventIconBadge(evt: WeddingEvent): string {
  if (evt.icon) {
    const found = HINDI_EVENT_ICON_OPTIONS.find((o) => o.id === evt.icon);
    if (found) return found.symbol;
  }
  const n = evt.name.toLowerCase();
  if (n.includes('गणेश') || n.includes('ganesh')) return 'ॐ';
  if (n.includes('माता') || n.includes('mata')) return '🪔';
  if (n.includes('मंडप') || n.includes('mandap')) return '🏛';
  if (n.includes('हल्दी') || n.includes('haldi')) return '🌼';
  if (n.includes('मेहंदी') || n.includes('mehendi')) return '🌿';
  if (n.includes('संगीत') || n.includes('sangeet')) return '🎶';
  if (n.includes('बारात') || n.includes('baraat')) return '🎺';
  if (n.includes('प्रीतिभोज') || n.includes('preetibhoj')) return '🍽';
  if (n.includes('विदाई') || n.includes('vidai')) return '🌸';
  return '🔥';
}

export function AuthenticIndian3DCardStage({
  invitation,
  template,
  visibleEvents,
  personalizedGuest,
  greetingText,
  countdown,
  canonicalUrl,
  qrDataUrl,
  waShareHref,
  copied,
  onCopyLink,
  onDownloadQr,
  showCountdown,
  showMaps,
  showGallery,
  showRsvp,
  showWishes,
  showQr,
  compact = false,
  previewMode = false,
  showOpeningInPreview = false,
  onLightbox,
  onOpenExportStudio,
  rsvpState,
  wishState,
}: AuthenticIndian3DCardStageProps) {
  const spec = getIndianLocalCardDesign(template.slug);

  const pages: WeddingCardPage[] = useMemo(() => {
    if (Array.isArray(invitation.customPages) && invitation.customPages.length > 0) {
      const enabledPages = invitation.customPages.filter((p) => p.enabled !== false);
      if (enabledPages.length > 0) return enabledPages;
    }
    return createDefaultPagesForLocalTemplate(template.slug, invitation);
  }, [invitation, template.slug]);

  const [displayMode, setDisplayMode] = useState<WeddingDisplayMode>(
    invitation.defaultDisplayMode || 'digital'
  );
  const startClosed = showOpeningInPreview ? true : !previewMode;
  const [cardOpened, setCardOpened] = useState(!startClosed);
  const [pageIdx, setPageIdx] = useState(0);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [zoom, setZoom] = useState(1);
  const [tilt3DEnabled, setTilt3DEnabled] = useState(true);
  const [tiltCoords, setTiltCoords] = useState({ rx: 0, ry: 0 });
  const [musicOpenTrigger, setMusicOpenTrigger] = useState(0);

  useEffect(() => {
    setPageIdx((prev) => Math.min(prev, Math.max(0, pages.length - 1)));
  }, [pages.length]);

  useEffect(() => {
    if (invitation.defaultDisplayMode) {
      setDisplayMode(invitation.defaultDisplayMode);
    }
  }, [invitation.defaultDisplayMode]);

  useEffect(() => {
    setCardOpened(showOpeningInPreview ? false : previewMode);
    setPageIdx(0);
  }, [template.slug, previewMode, showOpeningInPreview]);

  const currentPage = pages[pageIdx] || pages[0];
  const safeMapHref = sanitizeHref(invitation.googleMapsLink);

  const handleOpenCard = () => {
    setCardOpened(true);
    setMusicOpenTrigger((n) => n + 1);
  };

  const handleReplayOpening = () => {
    setCardOpened(false);
    setPageIdx(0);
  };

  const handleFlipPage = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= pages.length || nextIndex === pageIdx) return;
    setFlipDirection(nextIndex > pageIdx ? 'next' : 'prev');
    window.setTimeout(() => {
      setPageIdx(nextIndex);
      setFlipDirection(null);
    }, 180);
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tilt3DEnabled || displayMode === 'print') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTiltCoords({
      rx: Number((-y * 10).toFixed(2)),
      ry: Number((x * 12).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setTiltCoords({ rx: 0, ry: 0 });
  };

  const stageBg =
    displayMode === 'print'
      ? '#EFECE6'
      : spec.isDark
        ? 'radial-gradient(circle at 50% 0%, #2B0D18 0%, #12080C 60%, #090507 100%)'
        : 'radial-gradient(circle at 50% 0%, #F7EFE1 0%, #ECE0CC 60%, #E3D3BA 100%)';

  const stageTextColor = displayMode === 'print' ? '#241815' : spec.isDark ? '#FAF2E1' : '#2D1812';
  const stageBorderColor = displayMode === 'print' ? '#D6CBB8' : `${spec.accentGold}44`;

  return (
    <div
      className="relative w-full min-h-[540px] transition-colors duration-300"
      style={{ background: stageBg, color: stageTextColor }}
    >
      {/* Floating Ambient Particles in Digital Mode */}
      {displayMode === 'digital' && cardOpened && !compact ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="absolute rounded-full animate-pulse"
              style={{
                left: `${(i * 8.5 + 4) % 94}%`,
                top: `${(i * 13 + 8) % 88}%`,
                width: spec.particleType === 'rose_petals' ? 10 : 6,
                height: spec.particleType === 'rose_petals' ? 7 : 6,
                backgroundColor:
                  spec.particleType === 'rose_petals'
                    ? '#D94B64'
                    : spec.particleType === 'marigold'
                      ? '#F59E0B'
                      : spec.accentGold,
                opacity: 0.28,
                animationDelay: `${i * 0.45}s`,
                animationDuration: `${3.2 + (i % 4) * 0.7}s`,
              }}
            />
          ))}
        </div>
      ) : null}

      {/* Top Mode & Music Control Bar */}
      <div
        className="relative z-20 px-3 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-2.5 backdrop-blur-md"
        style={{
          borderColor: stageBorderColor,
          backgroundColor:
            displayMode === 'print'
              ? 'rgba(255,255,255,0.92)'
              : spec.isDark
                ? 'rgba(18, 9, 13, 0.85)'
                : 'rgba(252, 247, 238, 0.88)',
        }}
      >
        {/* Dual Mode Switcher: Digital Invitation Mode vs Print Card Mode */}
        <div
          className="inline-flex rounded-xl p-1 border"
          style={{
            borderColor: stageBorderColor,
            backgroundColor: displayMode === 'print' ? '#F3EFE6' : 'rgba(0,0,0,0.16)',
          }}
        >
          <button
            type="button"
            onClick={() => setDisplayMode('digital')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              displayMode === 'digital'
                ? 'bg-[#C6A15B] text-[#1A0D0A] shadow-sm'
                : 'opacity-80 hover:opacity-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Digital 3D Invite</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setDisplayMode('print');
              setCardOpened(true);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              displayMode === 'print'
                ? 'bg-[#7F1D1D] text-white shadow-sm'
                : 'opacity-80 hover:opacity-100'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Card Mode</span>
          </button>
        </div>

        {/* Right Quick Controls: Export PNG/PDF */}
        <div className="flex flex-wrap items-center gap-2">

          {onOpenExportStudio ? (
            <button
              type="button"
              onClick={() => onOpenExportStudio(displayMode === 'print' ? 'pdf' : 'png')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                borderColor: spec.accentGold,
                backgroundColor: displayMode === 'print' ? '#7F1D1D' : `${spec.accentGold}22`,
                color: displayMode === 'print' ? '#FFFFFF' : spec.isDark ? '#FBE8C2' : '#5C1119',
              }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{displayMode === 'print' ? 'Export Print PDF / PNG' : 'Download PNG / PDF'}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Personalized Guest Plaque (when opened with ?guest=<token>) */}
      {personalizedGuest && greetingText ? (
        <div className="relative z-10 max-w-xl mx-auto px-4 pt-5">
          <div
            className="rounded-2xl border px-5 py-3.5 text-center shadow-sm"
            style={{
              borderColor: spec.accentGold,
              backgroundColor: spec.isDark ? 'rgba(216,176,88,0.12)' : 'rgba(255,251,242,0.9)',
            }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: spec.accentGold }}>
              सादर व्यक्तिगत निमंत्रण · PERSONALIZED INVITE
            </p>
            <p className="text-lg sm:text-xl font-bold mt-0.5" style={{ fontFamily: spec.fontHiHeading }}>
              {greetingText}
            </p>
          </div>
        </div>
      ) : null}

      {/* MAIN PHYSICAL 3D CARD VIEWPORT */}
      <section className={`relative z-10 ${compact ? 'px-3 py-5' : 'px-4 sm:px-8 py-8 sm:py-10'}`}>
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Interactive Physical Card Controls */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5"
            style={{
              borderColor: stageBorderColor,
              backgroundColor:
                displayMode === 'print'
                  ? '#FFFFFF'
                  : spec.isDark
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(255,255,255,0.72)',
            }}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {displayMode === 'digital' ? (
                <>
                  <button
                    type="button"
                    onClick={() => (cardOpened ? handleReplayOpening() : handleOpenCard())}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors"
                    style={{
                      borderColor: stageBorderColor,
                      backgroundColor: cardOpened ? 'transparent' : spec.accentGold,
                      color: cardOpened ? stageTextColor : '#1A0D0A',
                    }}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{cardOpened ? 'Close Cover' : 'Open Card'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReplayOpening}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer opacity-85 hover:opacity-100"
                    style={{ borderColor: stageBorderColor }}
                    title="Replay 3D opening animation"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Replay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTilt3DEnabled((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      tilt3DEnabled ? 'opacity-100' : 'opacity-65'
                    }`}
                    style={{
                      borderColor: tilt3DEnabled ? spec.accentGold : stageBorderColor,
                      backgroundColor: tilt3DEnabled ? `${spec.accentGold}22` : 'transparent',
                    }}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">3D Tilt {tilt3DEnabled ? 'On' : 'Off'}</span>
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7F1D1D]">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Print Sheet View ({pages.length} Pages · 3:4 Card Ratio)</span>
                </span>
              )}
            </div>

            {/* Front / Inner Switch + Zoom */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCardOpened(true);
                  handleFlipPage(0);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
                style={{
                  borderColor: pageIdx === 0 ? spec.accentGold : stageBorderColor,
                  backgroundColor: pageIdx === 0 ? `${spec.accentGold}24` : 'transparent',
                }}
              >
                Front Cover
              </button>
              {pages.length > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCardOpened(true);
                    handleFlipPage(pageIdx === 0 ? 1 : pageIdx);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
                  style={{
                    borderColor: pageIdx > 0 ? spec.accentGold : stageBorderColor,
                    backgroundColor: pageIdx > 0 ? `${spec.accentGold}24` : 'transparent',
                  }}
                >
                  Inner Pages
                </button>
              ) : null}

              <div className="inline-flex items-center rounded-lg border overflow-hidden" style={{ borderColor: stageBorderColor }}>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
                  className="p-1.5 hover:bg-black/10 cursor-pointer"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-[11px] font-mono tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                  className="p-1.5 hover:bg-black/10 cursor-pointer"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 3D PHYSICAL INVITATION CARD / BOOKLET STAGE */}
          <div
            className="relative flex flex-col items-center justify-center py-3 sm:py-5"
            style={{ perspective: '1600px' }}
            onMouseMove={handlePointerMove}
            onMouseLeave={handlePointerLeave}
          >
            <div
              className="relative w-full max-w-[490px] transition-transform duration-500 ease-out"
              style={{
                transformStyle: 'preserve-3d',
                transform:
                  displayMode === 'print'
                    ? `scale(${zoom})`
                    : `scale(${zoom}) rotateX(${tiltCoords.rx}deg) rotateY(${
                        flipDirection === 'next'
                          ? -14
                          : flipDirection === 'prev'
                            ? 14
                            : tiltCoords.ry
                      }deg)`,
              }}
            >
              {/* Realistic Stacked Physical Paper Thickness Layers */}
              <div
                className="pointer-events-none absolute -bottom-2 left-2 right-2 h-3 rounded-b-xl border"
                style={{
                  backgroundColor: spec.isDark ? '#2A181D' : '#E5D8C0',
                  borderColor: `${spec.accentGold}66`,
                  transform: 'translateZ(-14px)',
                }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -right-2 top-2 bottom-2 w-2.5 rounded-r-xl border"
                style={{
                  backgroundColor: spec.isDark ? '#321D22' : '#EADEC8',
                  borderColor: `${spec.accentGold}66`,
                  transform: 'translateZ(-10px)',
                }}
                aria-hidden="true"
              />

              {/* Main Card Body with Deep Studio Shadow */}
              <div
                className="relative rounded-xl overflow-hidden border-2 transition-all duration-500"
                style={{
                  borderColor: spec.accentGold,
                  boxShadow:
                    displayMode === 'print'
                      ? '0 14px 36px rgba(0,0,0,0.16)'
                      : '0 28px 70px rgba(0,0,0,0.45), 0 8px 20px rgba(0,0,0,0.28)',
                }}
              >
                {/* CLOSED 3D SEALED COVER / PALACE DOORS OVERLAY (Digital Mode before opening) */}
                {displayMode === 'digital' && !cardOpened ? (
                  <div
                    onClick={handleOpenCard}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handleOpenCard();
                    }}
                    className="relative cursor-pointer group"
                  >
                    <AuthenticIndianCardPage
                      page={pages[0]}
                      pageIndex={0}
                      totalPages={pages.length}
                      invitation={invitation}
                      template={template}
                      events={visibleEvents}
                      qrDataUrl={qrDataUrl}
                      compact={compact}
                    />
                    {/* Interactive Wax Seal / Palace Crest Opening Prompt Overlay */}
                    <div className="absolute inset-0 bg-black/38 backdrop-blur-[1.5px] flex flex-col items-center justify-center p-6 text-center transition-all group-hover:bg-black/28">
                      <div
                        className="w-24 h-24 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-105"
                        style={{
                          background: `radial-gradient(circle at 35% 30%, #F7DC94 0%, ${spec.accentGold} 58%, #8F6418 100%)`,
                          borderColor: '#FFF5D6',
                          color: '#2C0A12',
                        }}
                      >
                        <span className="text-lg font-bold leading-none">शुभ</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest mt-1">
                          OPEN
                        </span>
                      </div>
                      <p className="mt-4 px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-[#FFF6E0] bg-black/70 border border-[#E5BC61]/70 shadow-lg">
                        {template.slug === 'local-royal-palace-mandap'
                          ? 'शाही महल द्वार खोलें · Tap to Open Palace Doors'
                          : template.slug === 'local-multipage-royal-booklet'
                            ? '12-पेज शाही पुस्तिका खोलें · Tap to Open Booklet'
                            : 'विवाह पत्रिका खोलें · Tap to Open 3D Card'}
                      </p>
                      <p className="mt-1.5 text-[11px] text-[#F5DFB0]">
                        {invitation.musicEnabled !== false
                          ? 'Includes Wedding Music with Smooth 3s Fade-In'
                          : 'Interactive 3D Multi-Page Indian Wedding Card'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`transition-all duration-300 ${
                      flipDirection ? 'opacity-65 scale-[0.98]' : 'opacity-100 scale-100'
                    }`}
                  >
                    <AuthenticIndianCardPage
                      page={currentPage}
                      pageIndex={pageIdx}
                      totalPages={pages.length}
                      invitation={invitation}
                      template={template}
                      events={visibleEvents}
                      qrDataUrl={qrDataUrl}
                      staticExportMode={displayMode === 'print'}
                      compact={compact}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Page Flip Navigation & Multi-Page Strip */}
            {pages.length > 1 ? (
              <div className="mt-6 w-full max-w-2xl space-y-3">
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={pageIdx <= 0}
                    onClick={() => {
                      setCardOpened(true);
                      handleFlipPage(pageIdx - 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border disabled:opacity-40 cursor-pointer transition-colors"
                    style={{
                      borderColor: stageBorderColor,
                      backgroundColor: displayMode === 'print' ? '#FFFFFF' : 'rgba(255,255,255,0.08)',
                    }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev Page</span>
                  </button>

                  <span className="text-xs font-semibold tabular-nums px-3 py-1.5 rounded-lg border" style={{ borderColor: stageBorderColor }}>
                    पृष्ठ {pageIdx + 1} / {pages.length} · {currentPage.titleHi || currentPage.title}
                  </span>

                  <button
                    type="button"
                    disabled={pageIdx >= pages.length - 1}
                    onClick={() => {
                      setCardOpened(true);
                      handleFlipPage(pageIdx + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border disabled:opacity-40 cursor-pointer transition-colors"
                    style={{
                      borderColor: stageBorderColor,
                      backgroundColor: displayMode === 'print' ? '#FFFFFF' : 'rgba(255,255,255,0.08)',
                    }}
                  >
                    <span>Next Page</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Clickable Page Jump Chips */}
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {pages.map((pg, idx) => (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => {
                        setCardOpened(true);
                        handleFlipPage(idx);
                      }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer transition-all"
                      style={{
                        borderColor: idx === pageIdx ? spec.accentGold : stageBorderColor,
                        backgroundColor:
                          idx === pageIdx
                            ? spec.accentGold
                            : displayMode === 'print'
                              ? '#FFFFFF'
                              : 'rgba(255,255,255,0.05)',
                        color: idx === pageIdx ? '#1D0D09' : stageTextColor,
                      }}
                    >
                      {idx + 1}. {pg.titleHi || pg.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Print Mode Helper Banner */}
          {displayMode === 'print' ? (
            <div className="rounded-2xl bg-white border border-[#D6CBB8] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 text-[#2A1914] shadow-sm">
              <div className="space-y-0.5">
                <p className="text-sm font-bold flex items-center gap-2">
                  <Printer className="w-4 h-4 text-[#7F1D1D]" />
                  <span>Print-Ready Card Sheet Mode ({pages.length} Pages)</span>
                </p>
                <p className="text-xs text-[#6B5A4E]">
                  Animations are disabled for razor-sharp print proofing. Export any single page as High-Res PNG or all {pages.length} pages into a Print-Ready Multi-Page PDF.
                </p>
              </div>
              {onOpenExportStudio ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenExportStudio('png')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#7F1D1D] text-[#7F1D1D] hover:bg-[#7F1D1D]/5 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>High-Res PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenExportStudio('pdf')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#7F1D1D] text-white hover:bg-[#661414] cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>All {pages.length} Pages PDF</span>
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {/* DIGITAL INVITATION COMPANION SECTIONS (Countdown, Events, Maps, Gallery, RSVP, Wishes, Share) */}
      {displayMode === 'digital' && cardOpened ? (
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 pb-12 space-y-8">
          {/* 1. Live Countdown */}
          {showCountdown ? (
            <section
              className="rounded-2xl border p-5 sm:p-6 text-center space-y-4"
              style={{
                borderColor: stageBorderColor,
                backgroundColor: spec.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.75)',
              }}
            >
              <p className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: spec.accentGold }}>
                शुभ विवाह उलटी गिनती · WEDDING COUNTDOWN
              </p>
              {countdown.passed ? (
                <p className="text-lg font-bold" style={{ fontFamily: spec.fontHiHeading }}>
                  शुभ विवाह उत्सव प्रारंभ हो चुका है!
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
                  {[
                    { label: 'दिन / Days', val: countdown.days },
                    { label: 'घंटे / Hrs', val: countdown.hours },
                    { label: 'मिनट / Min', val: countdown.minutes },
                    { label: 'सेकंड / Sec', val: countdown.seconds },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border py-3 px-2"
                      style={{
                        borderColor: stageBorderColor,
                        backgroundColor: spec.isDark ? 'rgba(0,0,0,0.28)' : '#FFFDF8',
                      }}
                    >
                      <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums" style={{ color: spec.accentGold }}>
                        {String(item.val).padStart(2, '0')}
                      </p>
                      <p className="text-[10px] opacity-80 mt-0.5">{item.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {/* 2. Complete Traditional Ceremonies Schedule */}
          {visibleEvents.length > 0 ? (
            <section className="space-y-4">
              <div className="text-center space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: spec.accentGold }}>
                  मांगलिक कार्यक्रम · CEREMONY TIMELINE
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold" style={{ fontFamily: spec.fontHiHeading }}>
                  विवाह उत्सव कार्यक्रम
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {visibleEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="rounded-2xl border p-4 space-y-1.5"
                    style={{
                      borderColor: stageBorderColor,
                      backgroundColor: spec.isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.82)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold flex items-center gap-2" style={{ fontFamily: spec.fontHiHeading }}>
                        <span className="text-lg" aria-hidden="true">
                          {getEventIconBadge(evt)}
                        </span>
                        <span>{evt.name}</span>
                      </h3>
                    </div>
                    <p className="text-xs font-semibold flex items-center gap-1.5" style={{ color: spec.accentGold }}>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {evt.date} · {evt.time}
                      </span>
                    </p>
                    {evt.venue ? (
                      <p className="text-xs opacity-85 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: spec.accentGold }} />
                        <span>{evt.venue}</span>
                      </p>
                    ) : null}
                    {evt.description ? (
                      <p className="text-xs opacity-75 leading-relaxed">{evt.description}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 3. Venue & Google Maps */}
          {showMaps && safeMapHref ? (
            <section
              className="rounded-2xl border p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
              style={{
                borderColor: stageBorderColor,
                backgroundColor: spec.isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.82)',
              }}
            >
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: spec.accentGold }}>
                  विवाह स्थल एवं मार्ग · VENUE DIRECTIONS
                </p>
                <h3 className="text-lg sm:text-xl font-bold" style={{ fontFamily: spec.fontHiHeading }}>
                  {invitation.weddingVenue}
                </h3>
                <p className="text-xs opacity-80">{invitation.venueCity}</p>
              </div>
              <a
                href={safeMapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                style={{ backgroundColor: spec.accentGold, color: '#1E0E0A' }}
              >
                <MapPin className="w-4 h-4" />
                <span>Open Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </section>
          ) : null}

          {/* 4. Photo Gallery */}
          {showGallery && invitation.galleryPhotos.length > 0 ? (
            <section className="space-y-3">
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: spec.accentGold }}>
                  स्मृति झलकियाँ · WEDDING GALLERY
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {invitation.galleryPhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => onLightbox?.({ url: photo.url, caption: photo.caption })}
                    className="group relative aspect-[3/4] rounded-xl overflow-hidden border cursor-pointer"
                    style={{ borderColor: stageBorderColor }}
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                      <Eye className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {/* 5. RSVP & Guest Wishes Grid */}
          {(showRsvp || showWishes) ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {showRsvp ? (
                <form
                  onSubmit={rsvpState.onSubmit}
                  className="rounded-2xl border p-5 space-y-3"
                  style={{
                    borderColor: stageBorderColor,
                    backgroundColor: spec.isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.86)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4" style={{ color: spec.accentGold }} />
                    <h3 className="text-base font-bold" style={{ fontFamily: spec.fontHiHeading }}>
                      उपस्थिति पुष्टि · RSVP
                    </h3>
                  </div>
                  <input
                    type="text"
                    required
                    value={rsvpState.name}
                    onChange={(e) => rsvpState.setName(e.target.value)}
                    placeholder="आपका नाम / Your Full Name"
                    className="w-full rounded-xl border px-3 py-2 text-xs bg-transparent"
                    style={{ borderColor: stageBorderColor }}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={rsvpState.attendance}
                      onChange={(e) =>
                        rsvpState.setAttendance(e.target.value as 'attending' | 'not_attending' | 'maybe')
                      }
                      className="rounded-xl border px-3 py-2 text-xs bg-transparent"
                      style={{ borderColor: stageBorderColor }}
                    >
                      <option value="attending" className="text-slate-900">सपरिवार पधारेंगे (Attending)</option>
                      <option value="maybe" className="text-slate-900">प्रयास करेंगे (Maybe)</option>
                      <option value="not_attending" className="text-slate-900">असमर्थ (Unable)</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={rsvpState.count}
                      onChange={(e) => rsvpState.setCount(Number(e.target.value) || 1)}
                      className="rounded-xl border px-3 py-2 text-xs bg-transparent"
                      style={{ borderColor: stageBorderColor }}
                      placeholder="Guests"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={rsvpState.note}
                    onChange={(e) => rsvpState.setNote(e.target.value)}
                    placeholder="शुभकामना संदेश / Note for Family"
                    className="w-full rounded-xl border px-3 py-2 text-xs bg-transparent"
                    style={{ borderColor: stageBorderColor }}
                  />
                  <button
                    type="submit"
                    disabled={rsvpState.submitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: spec.accentGold, color: '#1E0E0A' }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{rsvpState.submitting ? 'Sending...' : 'Confirm RSVP'}</span>
                  </button>
                  {rsvpState.feedback ? (
                    <p className={`text-xs font-medium ${rsvpState.feedback.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {rsvpState.feedback.text}
                    </p>
                  ) : null}
                </form>
              ) : null}

              {showWishes ? (
                <div
                  className="rounded-2xl border p-5 space-y-3"
                  style={{
                    borderColor: stageBorderColor,
                    backgroundColor: spec.isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.86)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <MessageSquareHeart className="w-4 h-4" style={{ color: spec.accentGold }} />
                    <h3 className="text-base font-bold" style={{ fontFamily: spec.fontHiHeading }}>
                      शुभकामनाएँ एवं आशीर्वाद · Wishes
                    </h3>
                  </div>
                  <form onSubmit={wishState.onSubmit} className="space-y-2.5">
                    <input
                      type="text"
                      required
                      value={wishState.name}
                      onChange={(e) => wishState.setName(e.target.value)}
                      placeholder="आपका नाम / Your Name"
                      className="w-full rounded-xl border px-3 py-2 text-xs bg-transparent"
                      style={{ borderColor: stageBorderColor }}
                    />
                    <textarea
                      rows={2}
                      required
                      value={wishState.text}
                      onChange={(e) => wishState.setText(e.target.value)}
                      placeholder="नवदम्पत्ति को आशीर्वाद लिखें..."
                      className="w-full rounded-xl border px-3 py-2 text-xs bg-transparent"
                      style={{ borderColor: stageBorderColor }}
                    />
                    <button
                      type="submit"
                      disabled={wishState.submitting}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border cursor-pointer"
                      style={{ borderColor: spec.accentGold, color: spec.accentGold }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{wishState.submitting ? 'Posting...' : 'Post Blessing'}</span>
                    </button>
                  </form>
                  {wishState.feedback ? (
                    <p className={`text-xs font-medium ${wishState.feedback.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {wishState.feedback.text}
                    </p>
                  ) : null}
                  {wishState.wishes.length > 0 ? (
                    <div className="space-y-2 max-h-36 overflow-y-auto pt-1">
                      {wishState.wishes.slice(0, 4).map((w) => (
                        <div key={w.id} className="rounded-lg border p-2 text-xs" style={{ borderColor: stageBorderColor }}>
                          <p className="font-bold" style={{ color: spec.accentGold }}>{w.guestName}</p>
                          <p className="opacity-85 mt-0.5">{w.message}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* 6. WhatsApp Share, QR Code & Print Export Bar */}
          <section
            className="rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4"
            style={{
              borderColor: stageBorderColor,
              backgroundColor: spec.isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.86)',
            }}
          >
            <div className="flex items-center gap-3">
              {showQr && qrDataUrl ? (
                <div className="p-1.5 rounded-xl bg-white border shadow-sm" style={{ borderColor: spec.accentGold }}>
                  <img src={qrDataUrl} alt="Invitation QR" className="w-16 h-16" />
                </div>
              ) : null}
              <div className="space-y-1">
                <p className="text-sm font-bold" style={{ fontFamily: spec.fontHiHeading }}>
                  पत्रिका साझा करें या प्रिंट डाउनलोड करें
                </p>
                <p className="text-xs opacity-75 break-all">{canonicalUrl}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={waShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#15803D] text-white"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                style={{ borderColor: stageBorderColor }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </button>
              {showQr && qrDataUrl ? (
                <button
                  type="button"
                  onClick={onDownloadQr}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{ borderColor: stageBorderColor }}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>QR</span>
                </button>
              ) : null}
              {onOpenExportStudio ? (
                <button
                  type="button"
                  onClick={() => onOpenExportStudio('pdf')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: spec.accentGold, color: '#1E0E0A' }}
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print PNG / PDF</span>
                </button>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

      {/* Persistent 3D Royal Gold Wedding Music Dock (Digital 3D Mode) */}
      {displayMode === 'digital' && invitation.musicEnabled !== false ? (
        <div className="sticky bottom-3 sm:bottom-5 z-40 px-3 sm:px-5 pb-2 flex justify-end pointer-events-none">
          <div className="pointer-events-auto">
            <WeddingAudioPlayer
              enabled={true}
              trackId={invitation.musicTrack}
              templateSlug={template.slug}
              customMusicUrl={invitation.musicUrl}
              customTitle={invitation.musicCustomTitle}
              initialVolume={invitation.musicVolume ?? 0.65}
              startAtSec={invitation.musicStartSec ?? 0}
              autoStartTrigger={musicOpenTrigger}
              autoStartOnMount={!previewMode && !startClosed}
              fadeInDurationMs={3000}
              startMode={invitation.musicStartMode || 'on_envelope_open'}
              durationSec={invitation.musicDurationSec || 0}
              accentColor={spec.accentGold}
              darkSurface={spec.isDark}
              variant="royal_crest"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import type { WeddingInvitation, WeddingTemplate } from '../../types/wedding.ts';
import { useSite } from '../../context/SiteContext.tsx';
import { wt } from '../../data/weddingI18n.ts';
import { WeddingInvitationRenderer } from './WeddingInvitationRenderer.tsx';
import { WeddingScrollRootProvider } from './Reveal.tsx';
import { WeddingLanguageSwitcher } from './WeddingNavigationControls.tsx';

interface WeddingPreviewModalProps {
  template: WeddingTemplate | null;
  invitation: WeddingInvitation | null;
  initialViewport?: 'mobile' | 'desktop' | 'fullscreen';
  onClose: () => void;
  onCustomize: (template: WeddingTemplate) => void;
}

type PreviewViewport = 'mobile' | 'desktop' | 'fullscreen';

export function WeddingPreviewModal({
  template,
  invitation,
  initialViewport = 'mobile',
  onClose,
  onCustomize,
}: WeddingPreviewModalProps) {
  const { lang } = useSite();
  const uiLang = lang === 'hi' ? 'hi' : 'en';
  const [viewport, setViewport] = useState<PreviewViewport>(initialViewport);
  const [replaySeed, setReplaySeed] = useState(0);

  useEffect(() => {
    if (!template) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [template, onClose]);

  useEffect(() => {
    if (!template) return;
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setViewport('fullscreen');
    } else {
      setViewport(initialViewport);
    }
    setReplaySeed((s) => s + 1);
  }, [template, initialViewport]);

  if (!template || !invitation) return null;

  const isFullscreen = viewport === 'fullscreen';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{
        backgroundColor: 'rgba(18, 10, 14, 0.92)',
        backdropFilter: 'blur(12px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Live interactive preview of ${template.name}`}
    >
      {/* Top Studio Control Bar */}
      <div
        className={`shrink-0 border-b border-[#C6A15B]/25 text-[#FAF7F2] px-4 sm:px-6 ${
          isFullscreen ? 'py-2.5' : 'py-3'
        }`}
        style={{ backgroundColor: '#21131B' }}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Proper Back Button + Template Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-[#C6A15B] text-[#FAF7F2] hover:text-[#21131B] border border-[#C6A15B]/45 text-xs font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{wt('back', uiLang)}</span>
            </button>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A15B] truncate">
                Sample Demo Preview · {template.category}
              </p>
              <h3 className="ws-font-editorial text-lg sm:text-2xl font-semibold text-[#FAF7F2] truncate leading-tight">
                {template.name}
              </h3>
            </div>
          </div>

          {/* Center: Mobile / Desktop / Full Screen Switcher */}
          <div className="hidden sm:flex items-center p-1 rounded-full border border-[#C6A15B]/30 bg-white/5">
            {(
              [
                ['mobile', 'Mobile', Smartphone],
                ['desktop', 'Desktop', Monitor],
                ['fullscreen', 'Full Screen', isFullscreen ? Minimize2 : Maximize2],
              ] as const
            ).map(([mode, label, Icon]) => {
              const active = viewport === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewport(mode)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer min-h-[36px] ${
                    active
                      ? 'bg-[#C6A15B] text-[#21131B]'
                      : 'text-[#E9D9B8]/80 hover:text-[#FAF7F2]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Language Switcher + Replay Opening + Customize CTA + Close */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:block">
              <WeddingLanguageSwitcher tone="dark" compact />
            </div>
            <button
              type="button"
              onClick={() => setReplaySeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#C6A15B]/35 text-[11px] font-semibold text-[#E9D9B8] hover:bg-white/10 transition-colors cursor-pointer min-h-[38px]"
              title={wt('replayOpening', uiLang)}
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span className="hidden md:inline">{wt('replayOpening', uiLang)}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onCustomize(template);
              }}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs font-semibold text-[#21131B] transition-all hover:brightness-105 cursor-pointer min-h-[40px]"
              style={{
                backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{wt('customizeThisDesign', uiLang)}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close Preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Stage */}
      <div
        className={`flex-1 overflow-y-auto flex justify-center ${
          isFullscreen ? 'p-0' : 'p-4 sm:p-8'
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {viewport === 'mobile' ? (
          <div className="my-auto w-full max-w-[404px] shrink-0">
            <div
              className="rounded-[46px] p-3 shadow-[0_32px_90px_-10px_rgba(0,0,0,0.85)] border-[3px]"
              style={{
                backgroundColor: '#120C10',
                borderColor: '#4A3A33',
              }}
            >
              <div className="flex items-center justify-center pt-1 pb-2.5">
                <div className="w-24 h-5 rounded-full bg-black flex items-center justify-center gap-2 border border-white/10">
                  <span className="w-10 h-1 rounded-full bg-white/15" />
                  <span className="w-2 h-2 rounded-full bg-[#1E293B]" />
                </div>
              </div>

              <WeddingScrollRootProvider className="h-[72vh] max-h-[760px] overflow-y-auto rounded-[32px] bg-[#FAF7F2]">
                <WeddingInvitationRenderer
                  key={`preview-mobile-${template.slug}-${replaySeed}`}
                  invitation={invitation}
                  template={template}
                  previewMode={false}
                  showOpeningInPreview={true}
                  compact={true}
                />
              </WeddingScrollRootProvider>

              <div className="flex items-center justify-center pt-2.5 pb-1">
                <span className="w-28 h-1 rounded-full bg-white/25" />
              </div>
            </div>
          </div>
        ) : viewport === 'desktop' ? (
          <div className="w-full max-w-5xl my-auto rounded-2xl overflow-hidden border border-[#C6A15B]/35 shadow-[0_30px_90px_-15px_rgba(0,0,0,0.85)] bg-[#FAF7F2]">
            <div
              className="px-4 py-2.5 flex items-center justify-between border-b border-white/10 text-[11px] text-[#E9D9B8]/75"
              style={{ backgroundColor: '#1B1117' }}
            >
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              </div>
              <span className="font-mono text-[11px] truncate max-w-xs sm:max-w-md">
                hkcomputers.in/w/{invitation.slug}
              </span>
              <span className="text-[#C6A15B] font-medium">Sample Demo</span>
            </div>
            <WeddingScrollRootProvider className="max-h-[78vh] overflow-y-auto">
              <WeddingInvitationRenderer
                key={`preview-desktop-${template.slug}-${replaySeed}`}
                invitation={invitation}
                template={template}
                previewMode={false}
                showOpeningInPreview={true}
                compact={false}
              />
            </WeddingScrollRootProvider>
          </div>
        ) : (
          <div className="w-full max-w-6xl mx-auto min-h-full py-2 sm:py-6 px-2 sm:px-6">
            <WeddingInvitationRenderer
              key={`preview-full-${template.slug}-${replaySeed}`}
              invitation={invitation}
              template={template}
              previewMode={false}
              showOpeningInPreview={true}
              compact={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}

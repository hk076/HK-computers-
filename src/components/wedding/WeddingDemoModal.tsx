import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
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

interface WeddingDemoModalProps {
  open: boolean;
  demoInvitations: WeddingInvitation[];
  templates: WeddingTemplate[];
  onClose: () => void;
  onCustomizeTemplate: (templateSlug: string) => void;
  onOpenLiveSlug: (slug: string) => void;
}

export function WeddingDemoModal({
  open,
  demoInvitations,
  templates,
  onClose,
  onCustomizeTemplate,
  onOpenLiveSlug,
}: WeddingDemoModalProps) {
  const { lang } = useSite();
  const uiLang = lang === 'hi' ? 'hi' : 'en';
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewport, setViewport] = useState<'mobile' | 'desktop'>('mobile');
  const [replayNonce, setReplayNonce] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || demoInvitations.length === 0) return null;

  const activeDemo = demoInvitations[selectedIdx] || demoInvitations[0];
  const matchedTemplate =
    templates.find((t) => t.id === activeDemo.templateId || t.slug === activeDemo.templateSlug) ||
    templates[0];

  const demoLabels = [
    'Royal Hindu Wedding',
    'Emerald Muslim Nikah',
    'Ivory Garden Christian',
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#120A0E]/90 backdrop-blur-md flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Wedding Invitation Demo Showcase"
    >
      {/* Top Studio Bar */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#21131B] border-b border-[#C6A15B]/30 flex flex-wrap items-center justify-between gap-3 text-[#FAF7F2]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-[#C6A15B] text-[#FAF7F2] hover:text-[#21131B] border border-[#C6A15B]/45 text-xs font-semibold transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{wt('back', uiLang)}</span>
          </button>
          <div className="min-w-0">
            <p className="ws-font-editorial text-lg sm:text-xl font-semibold truncate">
              {activeDemo.groomName} &amp; {activeDemo.brideName} · {matchedTemplate.name}
            </p>
            <p className="text-[11px] text-[#E9D9B8]/70 hidden sm:block">
              Interactive sample wedding invitation — click &ldquo;{wt('customizeThisDesign', uiLang)}&rdquo; to enter your own details.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Demo Selector */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-white/5 border border-[#C6A15B]/30 overflow-x-auto max-w-[380px] sm:max-w-[540px] ws-scrollbar-hide">
            {demoInvitations.map((demo, idx) => {
              const tpl = templates.find((t) => t.id === demo.templateId || t.slug === demo.templateSlug);
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setReplayNonce((n) => n + 1);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    selectedIdx === idx
                      ? 'bg-[#C6A15B] text-[#21131B]'
                      : 'text-[#E9D9B8]/80 hover:text-white'
                  }`}
                >
                  {tpl?.name || demoLabels[idx] || demo.category}
                </button>
              );
            })}
          </div>

          {/* Mobile / Desktop Toggle */}
          <div className="hidden md:flex items-center p-1 rounded-full bg-white/5 border border-[#C6A15B]/30">
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                viewport === 'mobile' ? 'bg-[#FAF7F2] text-[#21131B]' : 'text-[#E9D9B8]/75'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                viewport === 'desktop' ? 'bg-[#FAF7F2] text-[#21131B]' : 'text-[#E9D9B8]/75'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-[#C6A15B]/40 text-xs font-semibold text-[#E9D9B8] hover:bg-white/10 cursor-pointer"
            title="Replay opening animation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Replay Opening</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onCustomizeTemplate(matchedTemplate.slug);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#21131B] cursor-pointer min-h-[38px]"
            style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Customize This Design</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLiveSlug(activeDemo.slug);
            }}
            className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-full border border-white/20 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Live URL</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Close demo preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Stage */}
      <WeddingScrollRootProvider className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center items-start">
        <div
          className={`transition-all duration-300 ${
            viewport === 'mobile'
              ? 'w-full max-w-[405px] rounded-[36px] border-[8px] border-[#2A1B24] shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden bg-black'
              : 'w-full max-w-5xl rounded-[24px] border border-[#C6A15B]/35 shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden bg-black'
          }`}
        >
          <WeddingInvitationRenderer
            key={`${activeDemo.id}-${replayNonce}`}
            invitation={activeDemo}
            template={matchedTemplate}
            previewMode={true}
            showOpeningInPreview={true}
          />
        </div>
      </WeddingScrollRootProvider>
    </div>
  );
}

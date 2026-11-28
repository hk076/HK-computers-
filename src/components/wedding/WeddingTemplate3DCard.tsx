import React, { useCallback, useRef, useState } from 'react';
import { Eye, Monitor, Smartphone, Sparkles } from 'lucide-react';
import type { WeddingTemplate } from '../../types/wedding.ts';
import { WeddingTopOrnament } from './WeddingOrnaments.tsx';

interface WeddingTemplate3DCardProps {
  template: WeddingTemplate;
  index: number;
  priceLabel: string;
  onPreview: (template: WeddingTemplate, viewport?: 'mobile' | 'desktop') => void;
  onCustomize: (template: WeddingTemplate) => void;
}

const DARK_SLUGS = new Set([
  'rajwada-royal-wedding',
  'mayur-shehnai-booklet',
  'royal-palace-wedding',
  'cinematic-story-wedding',
  'emerald-nikah',
  'crescent-gold',
  'midnight-elegance',
]);

function getCoupleSampleNames(template: WeddingTemplate): [string, string] {
  if (template.collection === 'interactive_website') return ['Aarav', 'Meera'];
  if (template.category === 'muslim') return ['Zaid', 'Ayesha'];
  if (template.category === 'christian') return ['Daniel', 'Hannah'];
  return ['Aarav', 'Ananya'];
}

export function WeddingTemplate3DCard({
  template,
  index,
  priceLabel,
  onPreview,
  onCustomize,
}: WeddingTemplate3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, bgX: 0, bgY: 0, active: false });

  const handleMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 9).toFixed(2)),
      ry: Number((nx * 11).toFixed(2)),
      bgX: Number((-nx * 11).toFixed(1)),
      bgY: Number((-ny * 9).toFixed(1)),
      active: true,
    });
  }, []);

  const handleLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0, bgX: 0, bgY: 0, active: false });
  }, []);

  const isDark = DARK_SLUGS.has(template.slug);
  const [groom, bride] = getCoupleSampleNames(template);
  const numLabel = String(index + 1).padStart(2, '0');
  const styleText = (template.styleTags || [])
    .filter((t) => !['trending', 'new', 'bestseller'].includes(t))
    .slice(0, 2)
    .map((t) =>
      t === 'interactive_website'
        ? 'Interactive'
        : t === 'indian_heritage'
          ? 'Patrika'
          : t.charAt(0).toUpperCase() + t.slice(1)
    )
    .join(' · ');

  const isInteractiveReference = template.collection === 'interactive_website';
  const isArchWindow =
    template.slug === 'royal-red-gold' ||
    template.slug === 'royal-palace-wedding' ||
    template.slug === 'emerald-nikah' ||
    template.slug === 'rajwada-royal-wedding' ||
    template.slug === 'white-roses' ||
    template.slug === 'noor';
  const isMagazineCover =
    template.slug === 'modern-vows' || template.slug === 'cinematic-story-wedding';
  const isMinimalSplit =
    template.slug === 'minimal-modern' ||
    template.slug === 'floral-elegance' ||
    template.slug === 'modern-minimal-wedding' ||
    template.slug === 'floral-ivory-luxury';
  const isCoastal = template.slug === 'beach-wedding';

  return (
    <article
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="group ws-perspective flex flex-col"
    >
      {/* 3D Interactive Showcase Stage */}
      <div
        className="relative ws-preserve-3d rounded-[22px] overflow-hidden border transition-shadow duration-300 active:scale-[0.99]"
        style={{
          borderColor: tilt.active ? '#C6A15B' : 'rgba(198,161,91,0.32)',
          backgroundColor: template.canvasColor,
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(0, ${
            tilt.active ? -4 : 0
          }px, 0)`,
          transition: tilt.active
            ? 'transform 130ms ease-out, box-shadow 260ms ease, border-color 260ms ease'
            : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 360ms ease, border-color 300ms ease',
          boxShadow: tilt.active
            ? '0 26px 48px -18px rgba(33, 19, 27, 0.38)'
            : '0 10px 28px -16px rgba(33, 19, 27, 0.18)',
        }}
      >
        {/* Curated editorial badge (single top-left tag only when present) */}
        {template.badge ? (
          <div className="pointer-events-none absolute top-3.5 left-3.5 z-20">
            <span
              className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-[0.16em] shadow-md"
              style={{
                backgroundColor:
                  template.badge === 'Best Seller'
                    ? '#4A1726'
                    : template.badge === 'New Design'
                      ? '#153B34'
                      : '#21131B',
                color: '#E9D9B8',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'rgba(198,161,91,0.55)',
              }}
            >
              {template.badge}
            </span>
          </div>
        ) : null}

        {/* Quick Mobile / Desktop Viewport Triggers (visible on desktop hover, always accessible below) */}
        <div className="hidden sm:flex items-center gap-1.5 absolute top-3.5 right-3.5 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(template, 'mobile');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-semibold text-[#FAF7F2] shadow-lg border border-[#E9D9B8]/40 cursor-pointer hover:bg-[#C6A15B] hover:text-[#21131B] transition-colors"
            style={{ backgroundColor: 'rgba(33, 19, 27, 0.85)', backdropFilter: 'blur(8px)' }}
            title="Mobile Preview"
          >
            <Smartphone className="w-3 h-3" />
            <span>Mobile</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(template, 'desktop');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-semibold text-[#FAF7F2] shadow-lg border border-[#E9D9B8]/40 cursor-pointer hover:bg-[#C6A15B] hover:text-[#21131B] transition-colors"
            style={{ backgroundColor: 'rgba(33, 19, 27, 0.85)', backdropFilter: 'blur(8px)' }}
            title="Desktop Preview"
          >
            <Monitor className="w-3 h-3" />
            <span>Desktop</span>
          </button>
        </div>

        {/* Interactive clickable stage opens full live preview */}
        <button
          type="button"
          onClick={() => onPreview(template, 'mobile')}
          className="block w-full text-left cursor-pointer focus:outline-none"
          aria-label={`Preview ${template.name} wedding invitation template`}
        >
          <div className={`relative aspect-[3/4] w-full overflow-hidden ${isInteractiveReference ? 'ws-gold-sheen' : ''}`}>
            {/* Layer 1: Independent Moving Photographic Backdrop */}
            <img
              src={template.thumbnailUrl}
              alt={template.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out"
              style={{
                transform: `translate3d(${tilt.bgX}px, ${tilt.bgY}px, 0) scale(${
                  tilt.active ? 1.09 : 1.03
                })`,
              }}
            />

            {/* Layer 2: Template-Specific Architectural Framing & Scrim */}
            {isInteractiveReference ? (
              <div className="absolute inset-0 flex flex-col justify-end pointer-events-none">
                {/* Delicate antique gold inner studio frame leaving artwork completely clear */}
                <div
                  className="absolute inset-2.5 rounded-2xl border"
                  style={{ borderColor: `${template.secondaryColor}88` }}
                />
                <div
                  className="relative px-4 pt-12 pb-4 text-[#FAF7F2]"
                  style={{
                    backgroundImage:
                      'linear-gradient(180deg, rgba(16,8,12,0) 0%, rgba(16,8,12,0.58) 46%, rgba(16,8,12,0.92) 100%)',
                    transform: 'translateZ(26px)',
                  }}
                >
                  <p
                    className="text-[9px] font-bold uppercase tracking-[0.24em]"
                    style={{ color: '#E9C877' }}
                  >
                    3D Interactive · Wedding Music
                  </p>
                  <p className="ws-font-editorial text-2xl sm:text-[26px] font-semibold leading-tight mt-0.5">
                    {groom}{' '}
                    <span className="italic font-normal text-[#E9C877]">&amp;</span>{' '}
                    {bride}
                  </p>
                  <p className="text-[10px] text-[#FAF7F2]/80 mt-0.5 truncate">
                    {template.layoutStyle}
                  </p>
                </div>
              </div>
            ) : isMagazineCover ? (
              <div
                className="absolute inset-0 flex flex-col justify-between p-5"
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, rgba(18,16,15,0.28) 0%, rgba(18,16,15,0.08) 42%, rgba(18,16,15,0.88) 100%)',
                }}
              >
                <div className="flex items-center justify-between text-[10px] tracking-[0.26em] uppercase text-[#FAF7F2]/90 border-b border-white/25 pb-2 mt-7">
                  <span>THE WEDDING ISSUE</span>
                  <span className="font-mono">{numLabel}</span>
                </div>
                <div style={{ transform: 'translateZ(24px)' }} className="space-y-1 text-[#FAF7F2]">
                  <p className="text-[10px] tracking-[0.22em] uppercase text-[#E9D9B8]">
                    Editorial Vows
                  </p>
                  <p className="ws-font-editorial text-3xl font-semibold leading-none">
                    {groom} <span className="italic font-normal">&amp;</span> {bride}
                  </p>
                  <p className="text-[11px] text-white/75 pt-1">14 February 2027 · Ujjain</p>
                </div>
              </div>
            ) : isMinimalSplit ? (
              <div className="absolute inset-0 flex flex-col justify-end">
                <div
                  className="mx-3.5 mb-3.5 p-4 border shadow-lg"
                  style={{
                    backgroundColor: `${template.canvasColor}F2`,
                    borderColor: `${template.secondaryColor}80`,
                    borderRadius: template.slug === 'floral-elegance' ? '22px' : '4px',
                    transform: 'translateZ(24px)',
                  }}
                >
                  <p
                    className="text-[9px] font-semibold uppercase tracking-[0.22em]"
                    style={{ color: template.primaryColor }}
                  >
                    {template.blessingText}
                  </p>
                  <p
                    className="ws-font-editorial text-2xl font-semibold mt-1"
                    style={{ color: template.textColor }}
                  >
                    {groom}{' '}
                    <span className="italic font-normal" style={{ color: template.secondaryColor }}>
                      &amp;
                    </span>{' '}
                    {bride}
                  </p>
                  <p className="text-[10px] mt-1 opacity-75" style={{ color: template.textColor }}>
                    {template.layoutStyle}
                  </p>
                </div>
              </div>
            ) : isCoastal ? (
              <div className="absolute inset-0 flex flex-col justify-end">
                <svg
                  viewBox="0 0 360 46"
                  className="w-full h-9 -mb-px relative z-10"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0,22 C95,48 245,0 360,26 L360,46 L0,46 Z"
                    fill={template.canvasColor}
                  />
                </svg>
                <div
                  className="px-5 pb-5 pt-2 text-center"
                  style={{ backgroundColor: template.canvasColor, color: template.textColor }}
                >
                  <p
                    className="text-[9px] uppercase tracking-[0.24em] font-semibold"
                    style={{ color: template.primaryColor }}
                  >
                    Destination By The Shore
                  </p>
                  <p className="ws-font-editorial text-2xl font-semibold mt-0.5">
                    {groom} &amp; {bride}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: isDark
                      ? `linear-gradient(180deg, ${template.canvasColor}55 0%, ${template.canvasColor}30 35%, ${template.canvasColor}F5 88%)`
                      : `linear-gradient(180deg, rgba(36,27,25,0.28) 0%, rgba(36,27,25,0.08) 38%, ${template.canvasColor}FA 88%)`,
                  }}
                />
                <div
                  className={`pointer-events-none absolute inset-3 border ${
                    isArchWindow ? 'rounded-t-[130px] rounded-b-xl' : 'rounded-2xl'
                  }`}
                  style={{ borderColor: `${template.secondaryColor}AA` }}
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-x-4 bottom-4 text-center space-y-1.5"
                  style={{ transform: 'translateZ(26px)' }}
                >
                  <div className="scale-75 origin-bottom -mb-1 opacity-90">
                    <WeddingTopOrnament
                      slug={template.slug}
                      accent={template.primaryColor}
                      secondary={template.secondaryColor}
                    />
                  </div>
                  <p
                    className="text-[9px] font-semibold uppercase tracking-[0.2em] truncate px-2"
                    style={{ color: isDark ? template.secondaryColor : template.primaryColor }}
                  >
                    {template.blessingText}
                  </p>
                  <p
                    className="ws-font-editorial text-2xl sm:text-[26px] font-semibold leading-tight"
                    style={{ color: isDark ? '#FAF7F2' : template.textColor }}
                  >
                    {groom}{' '}
                    <span
                      className="italic font-normal"
                      style={{ color: template.secondaryColor }}
                    >
                      &amp;
                    </span>{' '}
                    {bride}
                  </p>
                </div>
              </>
            )}
          </div>
        </button>
      </div>

      {/* Editorial Metadata Below Card */}
      <div className="pt-4 px-1 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 text-[11px] text-[#241B19]/62 dark:text-[#E9D9B8]/65">
            <span className="font-medium capitalize">
              <span className="font-mono text-[#C6A15B] mr-1.5">{numLabel}</span>
              {template.category}
              {styleText ? ` · ${styleText}` : ''}
            </span>
            <span className="font-mono font-semibold text-[#241B19] dark:text-[#E9D9B8] tabular-nums">
              {priceLabel}
            </span>
          </div>

          <h3 className="ws-font-editorial text-2xl font-semibold text-[#241B19] dark:text-[#FAF7F2] leading-snug">
            {template.name}
          </h3>

          <p className="text-xs text-[#241B19]/72 dark:text-[#E9D9B8]/72 line-clamp-2 leading-relaxed">
            {template.description || template.tagline}
          </p>

          {template.highlights && template.highlights.length > 0 ? (
            <p className="text-[11px] text-[#9A6B2F] dark:text-[#C6A15B] truncate pt-0.5">
              {template.highlights.slice(0, 3).join(' · ')}
            </p>
          ) : null}
        </div>

        {/* Clean Action Bar */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onPreview(template, 'mobile')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#241B19]/20 dark:border-[#C6A15B]/35 text-xs font-semibold text-[#241B19] dark:text-[#FAF7F2] hover:border-[#C6A15B] hover:bg-[#C6A15B]/10 transition-colors cursor-pointer min-h-[44px]"
          >
            <Eye className="w-3.5 h-3.5 text-[#C6A15B]" />
            <span>Live Demo</span>
          </button>
          <button
            type="button"
            onClick={() => onCustomize(template)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#FAF7F2] transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer min-h-[44px]"
            style={{ backgroundColor: '#21131B' }}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C6A15B]" />
            <span>Customize</span>
          </button>
        </div>
      </div>
    </article>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { Film, Flower2, Play, Sparkles } from 'lucide-react';
import type { WeddingTextStyleConfig } from '../../types/wedding.ts';
import { INTERACTIVE_WEBSITE_MEDIA } from '../../data/interactiveTemplatesData.ts';
import { Wedding3DText } from './Wedding3DText.tsx';

export type ParticleTheme = 'rose-petals' | 'blush-blooms' | 'palace-embers' | 'cinema-bokeh';

/**
 * Lightweight, GPU-accelerated ambient particles (petals, blooms, palace embers, bokeh).
 * Automatically capped to 10–12 particles for smooth 60fps mobile performance.
 */
export function AmbientParticleLayer({
  theme,
  dense = false,
}: {
  theme: ParticleTheme;
  dense?: boolean;
}) {
  const items = dense
    ? [
        { left: '6%', top: '8%', delay: '0s', dur: '11s', size: 12 },
        { left: '16%', top: '22%', delay: '1.8s', dur: '13s', size: 9 },
        { left: '28%', top: '6%', delay: '3.2s', dur: '12s', size: 13 },
        { left: '41%', top: '14%', delay: '0.9s', dur: '14s', size: 10 },
        { left: '55%', top: '4%', delay: '2.4s', dur: '11.5s', size: 11 },
        { left: '68%', top: '16%', delay: '4.1s', dur: '13.5s', size: 12 },
        { left: '79%', top: '7%', delay: '1.1s', dur: '12.5s', size: 10 },
        { left: '91%', top: '19%', delay: '2.9s', dur: '14s', size: 13 },
        { left: '22%', top: '68%', delay: '1.4s', dur: '8.5s', size: 7 },
        { left: '74%', top: '72%', delay: '3.0s', dur: '9.2s', size: 8 },
      ]
    : [
        { left: '9%', top: '10%', delay: '0s', dur: '12.5s', size: 11 },
        { left: '27%', top: '5%', delay: '2.2s', dur: '14s', size: 10 },
        { left: '52%', top: '8%', delay: '4.0s', dur: '13s', size: 12 },
        { left: '76%', top: '12%', delay: '1.3s', dur: '13.5s', size: 11 },
        { left: '90%', top: '6%', delay: '3.1s', dur: '15s', size: 9 },
        { left: '38%', top: '74%', delay: '0.8s', dur: '8.5s', size: 7 },
      ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10" aria-hidden="true">
      {items.map((p, idx) => {
        if (theme === 'rose-petals') {
          return (
            <span
              key={idx}
              className="ws-rose-petal-3d absolute"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 1.45)}px`,
                borderRadius: '68% 32% 72% 28% / 58% 42% 58% 42%',
                backgroundImage:
                  idx % 2 === 0
                    ? 'linear-gradient(140deg, #B51F42 0%, #6F0D26 65%, #3B0413 100%)'
                    : 'linear-gradient(140deg, #D9536F 0%, #8C1433 70%, #4A0819 100%)',
                boxShadow: '0 4px 10px rgba(45,4,14,0.35)',
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
            />
          );
        }

        if (theme === 'blush-blooms') {
          return (
            <span
              key={idx}
              className="ws-rose-petal-3d absolute"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 1.25)}px`,
                borderRadius: '70% 30% 65% 35% / 52% 48% 52% 48%',
                backgroundImage:
                  idx % 2 === 0
                    ? 'linear-gradient(135deg, rgba(244,210,206,0.92) 0%, rgba(217,165,160,0.75) 100%)'
                    : 'linear-gradient(135deg, rgba(247,232,201,0.9) 0%, rgba(206,174,116,0.68) 100%)',
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
            />
          );
        }

        if (theme === 'palace-embers') {
          return (
            <span
              key={idx}
              className="ws-palace-ember absolute rounded-full"
              style={{
                left: p.left,
                bottom: `${8 + (idx % 4) * 14}%`,
                width: `${Math.max(4, p.size - 5)}px`,
                height: `${Math.max(4, p.size - 5)}px`,
                backgroundImage:
                  'radial-gradient(circle, #FFF4C8 0%, #E7BE5C 55%, rgba(212,175,55,0) 100%)',
                boxShadow: '0 0 12px rgba(245,213,128,0.85)',
                animationDelay: p.delay,
                animationDuration: `${6.2 + (idx % 4) * 1.3}s`,
              }}
            />
          );
        }

        return (
          <span
            key={idx}
            className="ws-palace-ember absolute rounded-full"
            style={{
              left: p.left,
              bottom: `${6 + (idx % 5) * 15}%`,
              width: `${p.size + 4}px`,
              height: `${p.size + 4}px`,
              backgroundImage:
                'radial-gradient(circle, rgba(255,232,168,0.68) 0%, rgba(212,175,55,0.2) 55%, transparent 100%)',
              animationDelay: p.delay,
              animationDuration: `${8.5 + (idx % 4) * 1.6}s`,
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * Interactive 3D perspective stage with subtle desktop pointer tilt & smooth mobile stability.
 */
export function Cinema3DStage({
  children,
  className = '',
  maxTilt = 6,
  disabled = false,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  disabled?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType === 'touch') return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * maxTilt * 2).toFixed(2)),
      ry: Number((nx * maxTilt * 2).toFixed(2)),
    });
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      className={`ws-3d-stage ${className}`}
    >
      <div
        className="ws-3d-world transition-transform duration-300 ease-out"
        style={{
          transform: disabled
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Subtle scroll-linked parallax wrapper for hero photography layers.
 */
export function ParallaxPhotoBackdrop({
  src,
  alt,
  className = '',
  imgClassName = '',
  intensity = 28,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  intensity?: number;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const el = hostRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1, Math.min(1, progress));
      setOffsetY(Math.round(clamped * intensity));
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [intensity]);

  return (
    <div ref={hostRef} className={`absolute inset-0 overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`w-full h-[118%] -mt-[9%] object-cover transition-transform duration-150 ease-out ${imgClassName}`}
        style={{ transform: `translate3d(0, ${offsetY}px, 0)` }}
      />
    </div>
  );
}

/**
 * Bespoke ornamental SVG dividers tailored per luxury wedding theme.
 */
export function RoyalOrnamentDivider({
  variant,
  color = '#D4AF37',
  className = '',
}: {
  variant: 'baroque-crest' | 'botanical-sprig' | 'palace-jharokha' | 'editorial-rule' | 'film-slate';
  color?: string;
  className?: string;
}) {
  if (variant === 'editorial-rule') {
    return (
      <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
        <span className="h-px flex-1 max-w-[90px]" style={{ backgroundColor: color, opacity: 0.35 }} />
        <span className="w-1.5 h-1.5 rotate-45" style={{ backgroundColor: color }} />
        <span className="h-px flex-1 max-w-[90px]" style={{ backgroundColor: color, opacity: 0.35 }} />
      </div>
    );
  }

  if (variant === 'film-slate') {
    return (
      <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
        <span
          className="h-px flex-1 max-w-[110px]"
          style={{ backgroundImage: `linear-gradient(90deg, transparent, ${color})` }}
        />
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}` }} />
        <span
          className="h-px flex-1 max-w-[110px]"
          style={{ backgroundImage: `linear-gradient(270deg, transparent, ${color})` }}
        />
      </div>
    );
  }

  if (variant === 'botanical-sprig') {
    return (
      <svg
        viewBox="0 0 240 28"
        className={`w-48 h-6 mx-auto ${className}`}
        fill="none"
        aria-hidden="true"
      >
        <path d="M12 14 C56 14, 86 14, 108 14" stroke={color} strokeWidth="0.9" opacity="0.65" />
        <path d="M132 14 C154 14, 184 14, 228 14" stroke={color} strokeWidth="0.9" opacity="0.65" />
        <path d="M108 14 C112 7, 120 5, 120 14 C120 5, 128 7, 132 14" stroke={color} strokeWidth="1.2" />
        <path d="M108 14 C112 21, 120 23, 120 14 C120 23, 128 21, 132 14" stroke={color} strokeWidth="1.2" />
        <circle cx="120" cy="14" r="2.6" fill={color} />
        <ellipse cx="86" cy="10" rx="7" ry="3" transform="rotate(-16 86 10)" fill={color} fillOpacity="0.35" />
        <ellipse cx="154" cy="18" rx="7" ry="3" transform="rotate(-16 154 18)" fill={color} fillOpacity="0.35" />
      </svg>
    );
  }

  if (variant === 'palace-jharokha') {
    return (
      <svg
        viewBox="0 0 260 32"
        className={`w-56 h-7 mx-auto ${className}`}
        fill="none"
        aria-hidden="true"
      >
        <path d="M8 16 H94" stroke={color} strokeWidth="1" opacity="0.55" />
        <path d="M166 16 H252" stroke={color} strokeWidth="1" opacity="0.55" />
        <path
          d="M96 16 C104 16, 108 6, 118 6 C124 6, 127 10, 130 3 C133 10, 136 6, 142 6 C152 6, 156 16, 164 16 C156 16, 152 26, 142 26 C136 26, 133 22, 130 29 C127 22, 124 26, 118 26 C108 26, 104 16, 96 16 Z"
          stroke={color}
          strokeWidth="1.25"
          fill={color}
          fillOpacity="0.16"
        />
        <circle cx="130" cy="16" r="3.2" fill={color} />
        <circle cx="76" cy="16" r="2" fill={color} opacity="0.7" />
        <circle cx="184" cy="16" r="2" fill={color} opacity="0.7" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 260 30"
      className={`w-52 h-7 mx-auto ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M10 15 H98" stroke={color} strokeWidth="1" opacity="0.6" />
      <path d="M162 15 H250" stroke={color} strokeWidth="1" opacity="0.6" />
      <path
        d="M104 15 L130 4 L156 15 L130 26 Z"
        stroke={color}
        strokeWidth="1.2"
        fill={color}
        fillOpacity="0.18"
      />
      <circle cx="130" cy="15" r="3" fill={color} />
      <circle cx="94" cy="15" r="2" fill={color} />
      <circle cx="166" cy="15" r="2" fill={color} />
    </svg>
  );
}

export interface CinemaOpeningCommonProps {
  groom: string;
  bride: string;
  monogram: string;
  longDate: string;
  dateParts: { day: string; month: string; year: string };
  venueCity: string;
  couplePhoto: string;
  galleryPhotos?: { url: string; caption?: string }[];
  displayFont: string;
  primary: string;
  secondary: string;
  isHi: boolean;
  showGaneshVandana?: boolean;
  textStyle?: WeddingTextStyleConfig;
  templateSlug?: string;
  guestPlaque: React.ReactNode;
  stage: 0 | 1 | 2 | 3;
  onTriggerOpen: () => void;
}

/**
 * TEMPLATE 1 — ROYAL MAROON 3D ENVELOPE OPENING
 * Multi-phase physical 3D velvet envelope: camera zoom -> wax seal crack -> 3D flap swing ->
 * embossed invitation card rises & tilts toward viewer -> transitions into royal scene.
 */
export function RoyalMaroon3DEnvelopeOpening({
  groom,
  bride,
  monogram,
  longDate,
  dateParts,
  couplePhoto,
  displayFont,
  isHi,
  showGaneshVandana = true,
  textStyle,
  templateSlug = 'royal-maroon-envelope',
  guestPlaque,
  stage,
  onTriggerOpen,
}: CinemaOpeningCommonProps) {
  const isZooming = stage >= 1;
  const isFlapOpen = stage >= 2;
  const isExiting = stage >= 3;

  return (
    <div
      className="relative min-h-[600px] sm:min-h-[690px] flex flex-col items-center justify-center p-5 sm:p-10 overflow-hidden select-none"
      style={{
        backgroundColor: '#2A0510',
      }}
    >
      {/* Layered candlelit royal rose & portrait backdrop */}
      <img
        src={couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMaroonCouple}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover transition-all duration-1000"
        style={{
          opacity: isExiting ? 0.52 : 0.24,
          transform: isExiting ? 'scale(1.16)' : isZooming ? 'scale(1.07)' : 'scale(1.02)',
          filter: isExiting ? 'blur(0px)' : 'blur(2px) saturate(1.15)',
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 44%, rgba(110,16,42,0.58) 0%, rgba(44,5,16,0.92) 70%, rgba(22,2,8,0.98) 100%)',
          opacity: isExiting ? 0.45 : 1,
        }}
      />
      {/* Warm golden overhead studio spotlight */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[340px] rounded-full blur-3xl opacity-45"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(232,198,118,0.55) 0%, transparent 72%)',
        }}
      />

      {/* Ornamental outer antique gold frame */}
      <div className="pointer-events-none absolute inset-3 sm:inset-6 border border-[#D4AF37]/35 rounded-2xl">
        <span className="absolute -top-px -left-px w-6 h-6 border-t-2 border-l-2 border-[#E9C877] rounded-tl-xl" />
        <span className="absolute -top-px -right-px w-6 h-6 border-t-2 border-r-2 border-[#E9C877] rounded-tr-xl" />
        <span className="absolute -bottom-px -left-px w-6 h-6 border-b-2 border-l-2 border-[#E9C877] rounded-bl-xl" />
        <span className="absolute -bottom-px -right-px w-6 h-6 border-b-2 border-r-2 border-[#E9C877] rounded-br-xl" />
      </div>

      <AmbientParticleLayer theme="rose-petals" dense />

      <div
        className="relative z-20 w-full max-w-md text-center space-y-5 transition-all duration-700"
        style={{
          transform: isExiting
            ? 'scale(1.1) translate3d(0, -14px, 0)'
            : isZooming
              ? 'scale(1.04)'
              : 'scale(1)',
        }}
      >
        {guestPlaque}

        <div className="space-y-1.5 transition-opacity duration-500" style={{ opacity: isExiting ? 0 : 1 }}>
          {showGaneshVandana ? (
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-xl text-[#F5DE98] drop-shadow-[0_2px_10px_rgba(245,222,152,0.55)]" aria-hidden="true">
                ॐ
              </span>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.3em] text-[#E9C877] font-semibold ws-font-hi">
                {isHi ? '॥ श्री गणेशाय नमः · शाही विवाह निमंत्रण ॥' : 'SHREE GANESHAYA NAMAH · ROYAL WEDDING'}
              </p>
            </div>
          ) : (
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#E9C877] font-semibold">
              {isHi ? 'शाही विवाह निमंत्रण' : 'ROYAL WEDDING INVITATION'}
            </p>
          )}
          <Wedding3DText
            as="h1"
            text={`${groom} & ${bride}`}
            config={textStyle}
            templateSlug={templateSlug}
            baseFontSizePx={42}
            className="font-semibold italic leading-tight"
          />
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#F5E6C8]/80">
            {dateParts.day} {dateParts.month} {dateParts.year}
          </p>
        </div>

        {/* PHYSICAL 3D VELVET ENVELOPE STAGE */}
        <Cinema3DStage maxTilt={6} disabled={stage > 0} className="pt-8 pb-3">
          <div
            onClick={onTriggerOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTriggerOpen();
              }
            }}
            aria-label="Tap wax seal to open 3D Royal Maroon Velvet Envelope"
            className={`relative mx-auto w-full max-w-[348px] h-[228px] cursor-pointer ws-preserve-3d group ${
              stage === 0 ? 'ws-3d-card-float' : ''
            }`}
            style={{
              transition: 'transform 720ms cubic-bezier(0.22, 1, 0.36, 1)',
              transform: isExiting
                ? 'rotateX(12deg) scale(1.08) translate3d(0, 24px, 0)'
                : isZooming
                  ? 'rotateX(7deg) scale(1.05)'
                  : undefined,
            }}
          >
            {/* Ground Contact Shadow */}
            <div
              className="absolute -bottom-7 left-1/2 -translate-x-1/2 w-[88%] h-10 rounded-full blur-2xl pointer-events-none transition-all duration-700"
              style={{
                backgroundColor: 'rgba(10, 0, 4, 0.78)',
                transform: isFlapOpen ? 'translateX(-50%) scale(1.12)' : 'translateX(-50%) scale(1)',
              }}
            />

            {/* Envelope Back Wall + Gold Damask Inner Lining */}
            <div
              className="absolute inset-0 rounded-xl border-2 overflow-hidden ws-velvet-maroon shadow-[0_28px_60px_-14px_rgba(12,0,5,0.9)]"
              style={{
                borderColor: '#D4AF37',
                transform: 'translateZ(0px)',
              }}
            >
              {/* Shimmering antique gold inner liner visible once flap lifts */}
              <div
                className="absolute inset-1.5 rounded-lg opacity-85"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 50% 20%, #F5E0A0 0%, #C89B3C 55%, #7C541A 100%)',
                }}
              />
            </div>

            {/* RISING EMBOSSED IVORY PARCHMENT INVITATION CARD INSIDE POCKET */}
            <div
              className="absolute left-[7%] right-[7%] top-[10%] h-[200px] rounded-xl ws-paper-cotton border-2 border-[#C89B3C] px-4 py-5 flex flex-col items-center justify-center text-center shadow-[0_22px_50px_rgba(20,2,8,0.55)] overflow-hidden ws-gold-sheen"
              style={{
                zIndex: isFlapOpen ? 26 : 12,
                transition: 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease',
                transform: isExiting
                  ? 'translate3d(0, -135px, 95px) rotateX(-4deg) scale(1.18)'
                  : isFlapOpen
                    ? 'translate3d(0, -108px, 60px) rotateX(-7deg) rotateZ(-1.2deg) scale(1.04)'
                    : 'translate3d(0, 6px, 8px) scale(0.96)',
              }}
            >
              <div className="absolute inset-2 rounded-lg border border-[#C89B3C]/45 pointer-events-none" />
              <p className="text-[9px] uppercase tracking-[0.3em] text-[#8C1632] font-bold">
                {isHi ? 'सादर आमंत्रण' : 'YOU ARE INVITED'}
              </p>
              <p
                className="text-2xl sm:text-3xl font-semibold italic text-[#4D0A1B] mt-1"
                style={{ fontFamily: displayFont }}
              >
                {groom} &amp; {bride}
              </p>
              <RoyalOrnamentDivider variant="baroque-crest" color="#C89B3C" className="my-1.5 scale-75" />
              <p className="text-[11px] font-semibold text-[#5C0F24]">{longDate}</p>
            </div>

            {/* Folded Front Velvet Pocket (Left, Right & Bottom Flaps with Zari Trim) */}
            <div
              className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
              style={{ zIndex: 20, transform: 'translateZ(18px)' }}
            >
              {/* Left Fold Triangle */}
              <div
                className="absolute inset-0 ws-velvet-maroon"
                style={{
                  clipPath: 'polygon(0 0, 52% 54%, 0 100%)',
                  filter: 'brightness(1.06)',
                }}
              />
              {/* Right Fold Triangle */}
              <div
                className="absolute inset-0 ws-velvet-maroon"
                style={{
                  clipPath: 'polygon(100% 0, 48% 54%, 100% 100%)',
                  filter: 'brightness(0.92)',
                }}
              />
              {/* Bottom Fold Triangle */}
              <div
                className="absolute inset-0 ws-velvet-maroon"
                style={{
                  clipPath: 'polygon(0 100%, 50% 44%, 100% 100%)',
                  boxShadow: 'inset 0 2px 0 rgba(232,200,119,0.55)',
                }}
              />
              {/* Gold Diagonal Zari Crease Highlight */}
              <svg
                viewBox="0 0 348 228"
                className="absolute inset-0 w-full h-full opacity-70"
                fill="none"
                aria-hidden="true"
              >
                <path d="M2 226 L174 102 L346 226" stroke="#E8C675" strokeWidth="1.2" />
                <path d="M4 224 L174 108 L344 224" stroke="#F6E5B8" strokeWidth="0.6" strokeDasharray="3 3" />
              </svg>
              {/* Gold Inner Perimeter Stitch */}
              <div className="absolute inset-2 rounded-lg border border-[#E8C675]/45" />
            </div>

            {/* 3D ROTATING TOP VELVET FLAP */}
            <div
              className="absolute top-0 inset-x-0 h-[138px] origin-top ws-preserve-3d pointer-events-none"
              style={{
                zIndex: isFlapOpen ? 10 : 30,
                transition: 'transform 780ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: isFlapOpen
                  ? 'translateZ(22px) rotateX(174deg)'
                  : 'translateZ(22px) rotateX(0deg)',
              }}
            >
              {/* Flap Front (Deep Velvet + Gold Scalloped Border) */}
              <div
                className="absolute inset-0 ws-backface-hidden ws-velvet-maroon"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  filter: 'drop-shadow(0 10px 14px rgba(15,0,5,0.65))',
                }}
              >
                <svg
                  viewBox="0 0 348 138"
                  className="absolute inset-0 w-full h-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M4 2 L174 132 L344 2" stroke="#E8C675" strokeWidth="2.2" />
                  <path d="M14 2 L174 123 L334 2" stroke="#F9EBC4" strokeWidth="0.9" strokeDasharray="3 4" />
                </svg>
              </div>
              {/* Flap Inside Lining (Antique Gold Foil when flipped open) */}
              <div
                className="absolute inset-0 ws-backface-hidden"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  transform: 'rotateX(180deg)',
                  backgroundImage:
                    'linear-gradient(180deg, #D9B056 0%, #F2DB9F 58%, #B0802B 100%)',
                }}
              />
            </div>

            {/* EMBOSSED 3D GOLD & PEARL WAX SEAL WITH SILK GOLDEN TASSEL */}
            <div
              className={`absolute left-1/2 top-[122px] -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center ${
                stage >= 1 ? 'ws-seal-breaking' : ''
              }`}
              style={{ zIndex: 40, transform: stage === 0 ? 'translate(-50%, -36%) translateZ(34px)' : undefined }}
            >
              <div
                className="relative w-[74px] h-[74px] rounded-full border-2 border-[#FCEEC7] flex items-center justify-center ws-seal-pulse group-hover:scale-110 transition-transform overflow-hidden ws-gold-sheen shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 32% 28%, #FFF7DC 0%, #E5C16A 38%, #A87624 78%, #63400D 100%)',
                }}
              >
                <div className="w-[56px] h-[56px] rounded-full border border-[#5C0F24]/45 flex items-center justify-center bg-[#D6AC52]/30 shadow-inner">
                  <span
                    className="text-sm font-bold tracking-wider text-[#3A0614]"
                    style={{ fontFamily: displayFont }}
                  >
                    {monogram}
                  </span>
                </div>
              </div>
              {/* Signature Royal Golden Silk Tassel */}
              <div className="flex flex-col items-center -mt-1.5 drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]" aria-hidden="true">
                <span className="w-3 h-3 rounded-full bg-gradient-to-b from-[#FFF3C4] via-[#D4AF37] to-[#8A5E14] border border-[#FCEAC0]/70" />
                <span
                  className="w-5 h-11 rounded-b-full -mt-0.5"
                  style={{
                    clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
                    backgroundImage:
                      'repeating-linear-gradient(90deg, #9C6F1E 0px, #F6E0A2 2px, #C89B3C 4px, #7A5212 6px)',
                  }}
                />
              </div>
            </div>
          </div>
        </Cinema3DStage>

        <div
          className="pt-4 transition-opacity duration-500 space-y-2"
          style={{ opacity: stage >= 1 ? 0 : 1 }}
        >
          <button
            type="button"
            onClick={onTriggerOpen}
            className="relative overflow-hidden ws-gold-sheen inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.22em] text-[#2A0510] shadow-[0_14px_34px_rgba(212,175,55,0.4)] transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer min-h-[46px]"
            style={{
              backgroundImage: 'linear-gradient(135deg, #FCEAC0 0%, #D9B056 52%, #B58229 100%)',
            }}
          >
            <Sparkles className="w-4 h-4" />
            <span>{isHi ? 'शाही लिफाफा खोलें' : 'Tap Wax Seal To Open'}</span>
          </button>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#E9C877]/70">
            {isHi ? 'ध्वनि एवं 3D अनुभव के लिए स्पर्श करें' : 'Interactive 3D Keepsake · Sound Ready'}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * TEMPLATE 2 — FLORAL IVORY 3D LUXURY BIFOLD OPENING
 * Tactile layered deckle-edge handmade cotton card framed by photographic blush peonies.
 * Tap unties champagne ribbon -> peonies bloom -> cover swings open in 3D -> reveals letterpress sheet.
 */
export function FloralIvory3DBifoldOpening({
  groom,
  bride,
  monogram,
  longDate,
  venueCity,
  displayFont,
  isHi,
  textStyle,
  templateSlug = 'floral-ivory-luxury',
  guestPlaque,
  stage,
  onTriggerOpen,
}: CinemaOpeningCommonProps) {
  const ribbonReleased = stage >= 1;
  const coverOpened = stage >= 2;
  const isExiting = stage >= 3;

  return (
    <div
      className="relative min-h-[600px] sm:min-h-[690px] flex flex-col items-center justify-center p-5 sm:p-10 overflow-hidden select-none"
      style={{ backgroundColor: '#F7F1E8' }}
    >
      {/* Full fine-art peony floral table photograph that gently blooms on open */}
      <img
        src={INTERACTIVE_WEBSITE_MEDIA.luxuryFloralPeonies}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out"
        style={{
          transform: isExiting
            ? 'scale(1.18)'
            : ribbonReleased
              ? 'scale(1.08)'
              : 'scale(1.01)',
          opacity: isExiting ? 0.35 : 0.82,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(252,249,244,0.65) 0%, rgba(246,238,228,0.42) 55%, rgba(120,76,82,0.22) 100%)',
        }}
      />
      <AmbientParticleLayer theme="blush-blooms" dense />

      <div className="relative z-20 w-full max-w-md text-center space-y-5">
        {guestPlaque}

        {/* PHYSICAL 3D BI-FOLD COTTON STATIONERY CARD */}
        <Cinema3DStage maxTilt={5} disabled={stage > 0}>
          <div
            onClick={onTriggerOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTriggerOpen();
              }
            }}
            aria-label="Tap to unfold the Floral Ivory 3D Wedding Card"
            className={`relative mx-auto w-full max-w-[332px] h-[410px] cursor-pointer ws-preserve-3d ${
              stage === 0 ? 'ws-3d-card-float' : ''
            }`}
            style={{
              transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease',
              transform: isExiting
                ? 'scale(1.12) translate3d(0, -12px, 60px)'
                : coverOpened
                  ? 'translate3d(26px, 0, 30px) scale(1.03)'
                  : undefined,
              opacity: isExiting ? 0 : 1,
            }}
          >
            {/* Layered Stacked Cotton Paper Edges Underneath (Real Paper Depth) */}
            <div
              className="absolute inset-0 rounded-[26px] bg-[#EAE0D2] border border-[#D4C3AE] shadow-xl pointer-events-none"
              style={{ transform: 'translate3d(8px, 10px, -16px)' }}
            />
            <div
              className="absolute inset-0 rounded-[26px] bg-[#F3ECE1] border border-[#DFCFC0] shadow-lg pointer-events-none"
              style={{ transform: 'translate3d(4px, 5px, -8px)' }}
            />

            {/* INSIDE LETTERPRESS SHEET (Revealed as Cover Swings Open) */}
            <div
              className="absolute inset-0 rounded-[24px] ws-paper-cotton border border-[#C8A96E]/65 p-7 flex flex-col items-center justify-center text-center shadow-[0_24px_60px_-20px_rgba(95,52,60,0.38)]"
              style={{ transform: 'translateZ(0px)' }}
            >
              <div className="absolute inset-3 rounded-[18px] border border-[#C8A96E]/40 pointer-events-none" />
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#9A7A44] font-semibold">
                {isHi ? 'सादर विवाह निमंत्रण' : 'TOGETHER WITH THEIR FAMILIES'}
              </p>
              <Wedding3DText
                as="h2"
                text={`${groom} & ${bride}`}
                config={textStyle}
                templateSlug={templateSlug}
                baseFontSizePx={34}
                className="font-medium mt-3 leading-tight"
              />
              <RoyalOrnamentDivider variant="botanical-sprig" color="#C8A96E" className="my-3" />
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#6D5A54]">{longDate}</p>
              <p className="text-[11px] text-[#8B4A58] mt-1">{venueCity}</p>
            </div>

            {/* 3D HINGED FRONT EMBOSSED COVER */}
            <div
              className="absolute inset-0 rounded-[24px] origin-left ws-preserve-3d"
              style={{
                transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: coverOpened ? 'rotateY(-158deg)' : 'rotateY(0deg)',
                zIndex: 20,
              }}
            >
              {/* Front Face of Hinged Cover */}
              <div className="absolute inset-0 rounded-[24px] ws-paper-cotton ws-backface-hidden border border-[#C8A96E]/70 p-7 flex flex-col items-center justify-between text-center shadow-[0_28px_60px_-18px_rgba(88,48,54,0.36)] overflow-hidden ws-gold-sheen">
                {/* Inner blind-debossed letterpress arched border */}
                <div className="absolute inset-3.5 rounded-t-[130px] rounded-b-[18px] border border-[#D8B4B0]/70 pointer-events-none" />
                <div className="absolute inset-5 rounded-t-[120px] rounded-b-[14px] border border-[#C8A96E]/45 pointer-events-none" />

                <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A7A44] pt-2 relative z-10">
                  {isHi ? 'शुभ विवाह पत्रिका' : 'FINE WEDDING INVITATION'}
                </p>

                {/* Embossed Botanical Wreath Crest Monogram */}
                <div className="relative z-10 space-y-4">
                  <div className="relative w-24 h-24 mx-auto rounded-full border-2 border-[#C8A96E]/80 bg-white/85 shadow-[inset_0_2px_10px_rgba(200,169,110,0.22)] flex items-center justify-center">
                    <div className="absolute -inset-1.5 rounded-full border border-dashed border-[#C8A96E]/55 pointer-events-none" />
                    <span
                      className="text-2xl italic font-semibold ws-gold-foil-text"
                      style={{ fontFamily: displayFont }}
                    >
                      {monogram}
                    </span>
                  </div>
                  <div>
                    <Wedding3DText
                      as="h1"
                      text={`${groom} & ${bride}`}
                      config={textStyle}
                      templateSlug={templateSlug}
                      baseFontSizePx={32}
                      className="font-medium leading-tight"
                    />
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#7B625A] mt-2">
                      {longDate}
                    </p>
                  </div>
                </div>

                {/* Champagne Silk Ribbon Band across bottom third */}
                <div
                  className="relative z-10 w-[112%] -mx-[6%] py-2.5 px-4 flex items-center justify-center gap-2 transition-all duration-500 shadow-sm"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, #E8D5B7 0%, #F7EBDA 50%, #DFC6A0 100%)',
                    borderTop: '1px solid rgba(200,169,110,0.55)',
                    borderBottom: '1px solid rgba(200,169,110,0.55)',
                    transform: ribbonReleased ? 'scaleX(1.35) translateY(16px)' : 'scaleX(1)',
                    opacity: ribbonReleased ? 0 : 1,
                  }}
                >
                  <Flower2 className="w-3.5 h-3.5 text-[#8B4A58]" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#5F343E]">
                    {isHi ? 'खोलने हेतु स्पर्श करें' : 'Tap Ribbon To Unfold'}
                  </span>
                </div>
              </div>

              {/* Back Face of Hinged Cover (Soft Blush Silk Paper Liner) */}
              <div
                className="absolute inset-0 rounded-[24px] ws-backface-hidden border border-[#C8A96E]/55 flex items-center justify-center"
                style={{
                  transform: 'rotateY(180deg)',
                  backgroundImage:
                    'linear-gradient(135deg, #F6E6E2 0%, #FAF4EC 60%, #EFE1D3 100%)',
                }}
              >
                <div className="w-20 h-20 rounded-full border border-[#C8A96E]/45 flex items-center justify-center opacity-50">
                  <span className="text-lg italic text-[#8B4A58]" style={{ fontFamily: displayFont }}>
                    {monogram}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Cinema3DStage>
      </div>
    </div>
  );
}

/**
 * TEMPLATE 3 — ROYAL PALACE 3D GATE OPENING
 * Carved sandstone Mughal arch + Twin 3D Emerald & Gold Palace Doors swing inward as camera pushes
 * forward through the illuminated courtyard amid rising golden diya embers.
 */
export function RoyalPalace3DGateOpening({
  groom,
  bride,
  monogram,
  longDate,
  couplePhoto,
  displayFont,
  isHi,
  showGaneshVandana = true,
  textStyle,
  templateSlug = 'royal-palace-wedding',
  guestPlaque,
  stage,
  onTriggerOpen,
}: CinemaOpeningCommonProps) {
  const sealUnlocked = stage >= 1;
  const doorsOpen = stage >= 2;
  const cameraThrough = stage >= 3;

  return (
    <div
      className="relative min-h-[610px] sm:min-h-[700px] flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden select-none bg-[#051411]"
    >
      {/* Deep Twilight Palace Courtyard Backdrop (Zooms forward as camera passes through gates) */}
      <img
        src={couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryPalaceArchway}
        alt="Royal Indian Heritage Palace"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out"
        style={{
          transform: cameraThrough
            ? 'scale(1.32)'
            : doorsOpen
              ? 'scale(1.16)'
              : sealUnlocked
                ? 'scale(1.06)'
                : 'scale(1.01)',
          opacity: doorsOpen ? 0.92 : 0.55,
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(232,190,88,0.22) 0%, rgba(5,20,17,0.72) 60%, rgba(3,12,10,0.95) 100%)',
          opacity: cameraThrough ? 0.28 : 1,
        }}
      />

      <AmbientParticleLayer theme="palace-embers" dense />

      <div className="relative z-20 w-full max-w-lg text-center space-y-4">
        {guestPlaque}

        {/* 3D PALACE ARCHWAY WITH FLANKING CARVED GOLDEN PILLARS & TWIN DOORS */}
        <div
          className="ws-3d-stage relative mx-auto w-full max-w-[468px] px-4 sm:px-7"
          style={{
            transition: 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease',
            transform: cameraThrough ? 'scale(1.26)' : 'scale(1)',
            opacity: cameraThrough ? 0 : 1,
          }}
        >
          {/* Left Carved Golden Palace Pillar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 sm:left-1 top-10 bottom-2 w-7 sm:w-9 rounded-t-xl border border-[#DFB958]/75 shadow-[0_20px_40px_rgba(0,0,0,0.85)] flex flex-col justify-between overflow-hidden z-10"
            style={{
              backgroundImage:
                'linear-gradient(90deg, #5F4211 0%, #D9B157 32%, #FFF0BC 50%, #B9872C 74%, #4D330B 100%)',
            }}
          >
            <div className="h-5 border-b border-[#5F4211]/60 bg-gradient-to-b from-[#FCE9B0] to-[#B68228]" />
            <div className="flex-1 mx-1.5 border-x border-[#5F4211]/35" />
            <div className="h-6 border-t border-[#5F4211]/60 bg-gradient-to-t from-[#5C3D0E] to-[#DFB958]" />
          </div>

          {/* Right Carved Golden Palace Pillar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 sm:right-1 top-10 bottom-2 w-7 sm:w-9 rounded-t-xl border border-[#DFB958]/75 shadow-[0_20px_40px_rgba(0,0,0,0.85)] flex flex-col justify-between overflow-hidden z-10"
            style={{
              backgroundImage:
                'linear-gradient(90deg, #5F4211 0%, #D9B157 32%, #FFF0BC 50%, #B9872C 74%, #4D330B 100%)',
            }}
          >
            <div className="h-5 border-b border-[#5F4211]/60 bg-gradient-to-b from-[#FCE9B0] to-[#B68228]" />
            <div className="flex-1 mx-1.5 border-x border-[#5F4211]/35" />
            <div className="h-6 border-t border-[#5F4211]/60 bg-gradient-to-t from-[#5C3D0E] to-[#DFB958]" />
          </div>

          <div
            onClick={onTriggerOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTriggerOpen();
              }
            }}
            aria-label="Tap to open 3D Royal Palace Doors"
            className="relative w-full h-[468px] rounded-t-[210px] rounded-b-2xl border-[3px] border-[#DFB958] overflow-hidden cursor-pointer shadow-[0_34px_90px_rgba(0,0,0,0.85)] ws-preserve-3d group"
            style={{
              boxShadow:
                '0 34px 90px rgba(0,0,0,0.85), inset 0 0 40px rgba(212,175,55,0.28)',
            }}
          >
            {/* Illuminated Inner Courtyard Revealed Behind Doors */}
            <img
              src={INTERACTIVE_WEBSITE_MEDIA.luxuryPalaceArchway}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061814]/90 via-[#061814]/25 to-[#061814]/55" />

            {/* Royal Crimson Velvet Arch Curtains + Twin Glowing Palace Lanterns */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-16 h-[290px] z-30 rounded-br-[95px]"
              style={{
                backgroundImage: 'linear-gradient(90deg, #520614 0%, #9E182B 58%, #6B0D1D 100%)',
                boxShadow: '6px 0 18px rgba(0,0,0,0.55)',
                borderRight: '2px solid rgba(232,198,118,0.65)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 w-16 h-[290px] z-30 rounded-bl-[95px]"
              style={{
                backgroundImage: 'linear-gradient(270deg, #520614 0%, #9E182B 58%, #6B0D1D 100%)',
                boxShadow: '-6px 0 18px rgba(0,0,0,0.55)',
                borderLeft: '2px solid rgba(232,198,118,0.65)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-6 left-12 z-30 flex flex-col items-center"
            >
              <span className="w-px h-7 bg-[#E8C675]/80" />
              <span className="w-4 h-6 rounded-full border border-[#FCEAC0] bg-gradient-to-b from-[#FFF3C4] via-[#F2B84B] to-[#A65A16] shadow-[0_0_20px_rgba(246,198,88,0.95)]" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-6 right-12 z-30 flex flex-col items-center"
            >
              <span className="w-px h-7 bg-[#E8C675]/80" />
              <span className="w-4 h-6 rounded-full border border-[#FCEAC0] bg-gradient-to-b from-[#FFF3C4] via-[#F2B84B] to-[#A65A16] shadow-[0_0_20px_rgba(246,198,88,0.95)]" />
            </div>

            {/* Royal Illuminated Invitation Plaque Inside the Palace */}
            <div
              className="absolute inset-x-6 bottom-12 z-10 rounded-2xl border border-[#DFB958]/70 bg-[#071F1A]/85 backdrop-blur-md px-5 py-5 text-center transition-all duration-700"
              style={{
                transform: doorsOpen ? 'translate3d(0, 0, 30px) scale(1.03)' : 'translate3d(0, 20px, -20px) scale(0.92)',
                opacity: doorsOpen ? 1 : 0.2,
              }}
            >
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#F4D98D]">
                {isHi ? 'पधारो म्हारे देश' : 'WELCOME TO THE ROYAL CELEBRATION'}
              </p>
              <p
                className="text-3xl font-semibold text-[#FAF3E6] mt-1"
                style={{ fontFamily: displayFont }}
              >
                {groom} &amp; {bride}
              </p>
            </div>

            {/* LEFT 3D CARVED EMERALD & GOLD PALACE DOOR */}
            <div
              className="absolute inset-y-0 left-0 w-1/2 origin-left border-r-2 border-[#DFB958] flex flex-col items-end justify-center pr-3.5"
              style={{
                zIndex: 25,
                transition: 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: doorsOpen ? 'rotateY(-112deg)' : 'rotateY(0deg)',
                backgroundImage:
                  'linear-gradient(155deg, #103F36 0%, #0A2923 52%, #061A16 100%)',
                boxShadow: 'inset -12px 0 24px rgba(0,0,0,0.55)',
              }}
            >
              <div className="absolute inset-3.5 rounded-tl-[175px] border border-[#DFB958]/55 pointer-events-none" />
              <div className="absolute inset-6 rounded-tl-[160px] border border-[#DFB958]/30 pointer-events-none" />
              {/* Carved Brass Studs */}
              <div className="absolute top-24 left-8 grid grid-cols-2 gap-4 opacity-60 pointer-events-none">
                <span className="w-2 h-2 rounded-full bg-[#F5DE98]" />
                <span className="w-2 h-2 rounded-full bg-[#F5DE98]" />
                <span className="w-2 h-2 rounded-full bg-[#F5DE98]" />
                <span className="w-2 h-2 rounded-full bg-[#F5DE98]" />
              </div>
              {/* Ornate Royal Crimson & Brass Door Handle */}
              <div className="relative z-10 w-4 h-16 rounded-full border-2 border-[#F5DE98] bg-gradient-to-b from-[#9E1D32] to-[#5E0B1A] shadow-lg" />
            </div>

            {/* RIGHT 3D CARVED EMERALD & GOLD PALACE DOOR */}
            <div
              className="absolute inset-y-0 right-0 w-1/2 origin-right border-l-2 border-[#DFB958] flex flex-col items-start justify-center pl-3.5"
              style={{
                zIndex: 25,
                transition: 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: doorsOpen ? 'rotateY(112deg)' : 'rotateY(0deg)',
                backgroundImage:
                  'linear-gradient(205deg, #103F36 0%, #0A2923 52%, #061A16 100%)',
                boxShadow: 'inset 12px 0 24px rgba(0,0,0,0.55)',
              }}
            >
              <div className="absolute inset-3.5 rounded-tr-[175px] border border-[#DFB958]/55 pointer-events-none" />
              <div className="absolute inset-6 rounded-tr-[160px] border border-[#DFB958]/30 pointer-events-none" />
              <div className="absolute top-24 right-8 grid grid-cols-2 gap-4 opacity-60 pointer-events-none">
                <span className="w-2 h-2 rounded-full bg-[#F5DE98]" />
                <span className="w-2 h-2 rounded-full bg-[#F5DE98]" />
                <span className="w-2 h-2 rounded-full bg-[#F5DE98]" />
                <span className="w-2 h-2 rounded-full bg-[#F5DE98]" />
              </div>
              <div className="relative z-10 w-4 h-16 rounded-full border-2 border-[#F5DE98] bg-gradient-to-b from-[#9E1D32] to-[#5E0B1A] shadow-lg" />
            </div>

            {/* CENTRAL ROYAL SEAL MEDALLION OVER CLOSED DOORS */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none transition-all duration-500"
              style={{
                zIndex: 35,
                opacity: sealUnlocked ? 0 : 1,
                transform: sealUnlocked ? 'scale(1.18)' : 'scale(1)',
              }}
            >
              <div className="rounded-3xl bg-[#071D18]/92 border border-[#DFB958]/75 px-6 py-7 shadow-[0_20px_50px_rgba(0,0,0,0.7)] space-y-2.5 max-w-[300px] backdrop-blur-sm">
                {showGaneshVandana ? (
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#F5DE98] ws-font-hi">
                    ॥ श्री गणेशाय नमः ॥
                  </p>
                ) : null}
                <div className="w-16 h-16 mx-auto rounded-full border-2 border-[#F5DE98] flex items-center justify-center bg-gradient-to-br from-[#8B1A2B] to-[#4A0914] shadow-[0_0_24px_rgba(223,185,88,0.45)]">
                  <span
                    className="text-base font-bold text-[#F9E8B8]"
                    style={{ fontFamily: displayFont }}
                  >
                    {monogram}
                  </span>
                </div>
                <Wedding3DText
                  as="h1"
                  text={`${groom} & ${bride}`}
                  config={textStyle}
                  templateSlug={templateSlug}
                  baseFontSizePx={34}
                  className="font-semibold leading-tight"
                />
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#E9D29A]/85">{longDate}</p>
                <div
                  className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] text-[#071B17] shadow-lg"
                  style={{
                    backgroundImage: 'linear-gradient(135deg, #FCEAC0 0%, #D9B056 100%)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isHi ? 'शाही द्वार खोलें' : 'Enter The Palace'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * TEMPLATE 4 — MODERN MINIMAL 3D GATEFOLD CARD OPENING
 * Levitating architectural cotton-paper stationery with realistic bevel shadow.
 * Tap unfolds dual gatefold panels in 3D to unveil crisp Swiss-editorial typography.
 */
export function ModernMinimal3DCardOpening({
  groom,
  bride,
  monogram,
  longDate,
  dateParts,
  venueCity,
  displayFont,
  isHi,
  textStyle,
  templateSlug = 'modern-minimal-wedding',
  guestPlaque,
  stage,
  onTriggerOpen,
}: CinemaOpeningCommonProps) {
  const isUnfolding = stage >= 2;
  const isExiting = stage >= 3;

  return (
    <div
      className="relative min-h-[600px] sm:min-h-[680px] flex flex-col items-center justify-center p-6 sm:p-10 overflow-hidden select-none"
      style={{
        backgroundColor: '#EDE7DF',
        backgroundImage:
          'radial-gradient(ellipse at 25% 18%, rgba(255,255,255,0.9) 0%, transparent 55%), linear-gradient(135deg, #F4F0EA 0%, #E7E0D5 100%)',
      }}
    >
      {/* Architectural raking sunlight diagonal shadow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-[460px] h-[680px] opacity-30 rotate-[22deg]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.7) 0px, rgba(255,255,255,0.7) 42px, transparent 42px, transparent 96px)',
        }}
      />

      <div className="relative z-20 w-full max-w-md text-center space-y-6">
        {guestPlaque}

        <div className="space-y-1 transition-opacity duration-500" style={{ opacity: isExiting ? 0 : 1 }}>
          <p className="text-[10px] uppercase tracking-[0.38em] text-[#7A7168] font-medium">
            {isHi ? 'मॉडर्न एडिटोरियल आमंत्रण' : 'EDITION NO. 01 · WEDDING INVITATION'}
          </p>
        </div>

        {/* LEVITATING 3D COTTON GATEFOLD CARD */}
        <Cinema3DStage maxTilt={5} disabled={stage > 0}>
          <div
            onClick={onTriggerOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTriggerOpen();
              }
            }}
            aria-label="Tap to unfold the Modern Minimal 3D Wedding Card"
            className={`relative mx-auto w-full max-w-[336px] h-[412px] cursor-pointer ws-preserve-3d ${
              stage === 0 ? 'ws-3d-card-float' : ''
            }`}
            style={{
              transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1), opacity 550ms ease',
              transform: isExiting
                ? 'scale(1.12) translate3d(0, -14px, 60px)'
                : stage >= 1
                  ? 'scale(1.04)'
                  : undefined,
              opacity: isExiting ? 0 : 1,
            }}
          >
            {/* Sculptural Floating Studio Shadow */}
            <div
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[82%] h-8 rounded-full blur-2xl pointer-events-none"
              style={{ backgroundColor: 'rgba(28, 24, 20, 0.24)' }}
            />

            {/* Realistic 3-Card Stacked Physical Paper Deck Underneath */}
            <div
              className="absolute inset-0 bg-[#D7CFC4] border border-[#C2B8AA] shadow-md pointer-events-none"
              style={{ transform: 'translate3d(-12px, 14px, -22px) rotateZ(-3.2deg)' }}
            />
            <div
              className="absolute inset-0 bg-[#E5DED4] border border-[#CFC6B8] shadow-lg pointer-events-none"
              style={{ transform: 'translate3d(11px, 10px, -14px) rotateZ(2.6deg)' }}
            />
            <div
              className="absolute inset-0 bg-[#EFE9E1] border border-[#D8D0C4] shadow-md pointer-events-none"
              style={{ transform: 'translate3d(5px, 6px, -6px)' }}
            />

            {/* INTERIOR EDITORIAL TYPOGRAPHY SHEET */}
            <div className="absolute inset-0 bg-[#FFFFFF] border border-[#D4CCC1] p-8 flex flex-col items-center justify-between text-center shadow-2xl">
              <div className="w-full flex items-center justify-between text-[9px] uppercase tracking-[0.3em] text-[#8E8478]">
                <span>{dateParts.day}.{dateParts.month.slice(0, 3)}</span>
                <span>{dateParts.year}</span>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] uppercase tracking-[0.34em] text-[#8E8478]">
                  {isHi ? 'शुभ विवाह' : 'THE WEDDING OF'}
                </p>
                <Wedding3DText
                  as="h2"
                  text={`${groom} & ${bride}`}
                  config={textStyle}
                  templateSlug={templateSlug}
                  baseFontSizePx={36}
                  className="font-light tracking-tight leading-[1.06]"
                />
                <RoyalOrnamentDivider variant="editorial-rule" color="#171717" className="pt-2" />
              </div>

              <div className="space-y-1 text-[11px] text-[#665F58]">
                <p className="font-medium text-[#171717]">{longDate}</p>
                <p>{venueCity}</p>
                {/* Signature Interlocking Twin Gold Wedding Rings Motif */}
                <svg viewBox="0 0 88 32" className="w-16 h-6 mx-auto pt-1" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="wsRingGold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFF0B8" />
                      <stop offset="50%" stopColor="#C89B3C" />
                      <stop offset="100%" stopColor="#8A6118" />
                    </linearGradient>
                  </defs>
                  <ellipse cx="34" cy="17" rx="14" ry="10" stroke="url(#wsRingGold)" strokeWidth="3" />
                  <ellipse cx="54" cy="17" rx="14" ry="10" stroke="url(#wsRingGold)" strokeWidth="3" />
                </svg>
              </div>
            </div>

            {/* LEFT 3D GATEFOLD LINEN PANEL */}
            <div
              className="absolute inset-y-0 left-0 w-1/2 origin-left bg-[#FAF8F5] border border-[#D8D0C5] border-r-[#E5DFD6] flex flex-col justify-between p-4"
              style={{
                zIndex: 20,
                transition: 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: isUnfolding ? 'rotateY(-152deg)' : 'rotateY(0deg)',
                boxShadow: 'inset -6px 0 12px rgba(0,0,0,0.03)',
              }}
            >
              <span className="text-[9px] uppercase tracking-[0.28em] text-[#9A9085] text-left">
                {dateParts.day} {dateParts.month.slice(0, 3)}
              </span>
              <span
                className="text-right pr-2 text-2xl font-light text-[#171717] tracking-widest"
                style={{ fontFamily: displayFont }}
              >
                {groom.charAt(0).toUpperCase()}
              </span>
              <span className="text-[9px] uppercase tracking-[0.28em] text-[#9A9085] text-left">
                VOL. I
              </span>
            </div>

            {/* RIGHT 3D GATEFOLD LINEN PANEL */}
            <div
              className="absolute inset-y-0 right-0 w-1/2 origin-right bg-[#FAF8F5] border border-[#D8D0C5] border-l-[#E5DFD6] flex flex-col justify-between p-4"
              style={{
                zIndex: 20,
                transition: 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: isUnfolding ? 'rotateY(152deg)' : 'rotateY(0deg)',
                boxShadow: 'inset 6px 0 12px rgba(0,0,0,0.03)',
              }}
            >
              <span className="text-[9px] uppercase tracking-[0.28em] text-[#9A9085] text-right">
                {dateParts.year}
              </span>
              <span
                className="text-left pl-2 text-2xl font-light text-[#171717] tracking-widest"
                style={{ fontFamily: displayFont }}
              >
                {bride.charAt(0).toUpperCase()}
              </span>
              <span className="text-[9px] uppercase tracking-[0.28em] text-[#9A9085] text-right">
                INVITE
              </span>
            </div>

            {/* BLIND-DEBOSSED CENTER SEAL */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-400"
              style={{
                zIndex: 30,
                opacity: stage >= 1 ? 0 : 1,
                transform: stage >= 1 ? 'translate(-50%, -50%) scale(1.25)' : 'translate(-50%, -50%) scale(1)',
              }}
            >
              <div className="w-[72px] h-[72px] rounded-full bg-[#FFFFFF] border border-[#171717]/25 shadow-[0_10px_28px_rgba(23,23,23,0.14)] flex flex-col items-center justify-center">
                <span className="text-xs font-semibold tracking-[0.14em] text-[#171717]">{monogram}</span>
                <span className="text-[8px] uppercase tracking-[0.2em] text-[#8E8478] mt-0.5">OPEN</span>
              </div>
            </div>
          </div>
        </Cinema3DStage>

        <div style={{ opacity: stage >= 1 ? 0 : 1 }} className="transition-opacity duration-400">
          <button
            type="button"
            onClick={onTriggerOpen}
            className="inline-flex items-center justify-center gap-2 px-9 py-3.5 bg-[#171717] text-[#FAF8F5] text-[11px] font-medium uppercase tracking-[0.28em] hover:bg-[#2E2A26] transition-colors cursor-pointer min-h-[46px]"
          >
            <span>{isHi ? 'निमंत्रण खोलें' : 'Unfold Invitation'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * TEMPLATE 5 — CINEMATIC STORY 3D FILM OPENING
 * Dark widescreen cinema cover with Ken Burns portrait, drifting anamorphic golden light beam,
 * floating cinema bokeh particles, and 3D obsidian & gold-foil keepsake premiere card.
 */
export function CinematicStory3DFilmOpening({
  groom,
  bride,
  longDate,
  venueCity,
  couplePhoto,
  galleryPhotos,
  displayFont,
  isHi,
  textStyle,
  templateSlug = 'cinematic-story-wedding',
  guestPlaque,
  stage,
  onTriggerOpen,
}: CinemaOpeningCommonProps) {
  const isDollying = stage >= 1;
  const isUnveiling = stage >= 2;
  const isExiting = stage >= 3;
  const stripFrames = [
    galleryPhotos?.[0]?.url || couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMaroonCouple,
    galleryPhotos?.[1]?.url || INTERACTIVE_WEBSITE_MEDIA.luxuryPalaceArchway,
    galleryPhotos?.[2]?.url || INTERACTIVE_WEBSITE_MEDIA.luxuryMinimalCouple,
  ];

  return (
    <div className="relative min-h-[620px] sm:min-h-[710px] flex flex-col items-center justify-center p-5 sm:p-10 overflow-hidden select-none bg-[#070609]">
      {/* Full-bleed backlit cinema photography with slow Ken Burns motion + camera dolly */}
      <img
        src={couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMaroonCouple}
        alt={`${groom} & ${bride}`}
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-out ${
          stage === 0 ? 'ws-ken-burns' : ''
        }`}
        style={{
          transform: isExiting
            ? 'scale(1.24)'
            : isDollying
              ? 'scale(1.12)'
              : undefined,
          opacity: isExiting ? 0.15 : 0.48,
        }}
      />

      {/* Dramatic film vignette */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 42%, rgba(212,175,55,0.14) 0%, rgba(10,8,12,0.72) 55%, rgba(6,5,8,0.97) 100%)',
        }}
      />

      {/* Drifting Anamorphic Golden Light Beam */}
      <div
        className="pointer-events-none absolute -inset-x-24 top-1/4 h-44 blur-3xl ws-cinema-beam"
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent 0%, rgba(236,198,110,0.42) 50%, transparent 100%)',
        }}
      />

      {/* Cinema Letterbox Top & Bottom Curtain Bars (Part on tap) */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 h-10 bg-black/90 border-b border-[#D4AF37]/25 z-30 transition-transform duration-700"
        style={{ transform: isUnveiling ? 'translateY(-100%)' : 'translateY(0)' }}
      />
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 h-10 bg-black/90 border-t border-[#D4AF37]/25 z-30 transition-transform duration-700"
        style={{ transform: isUnveiling ? 'translateY(100%)' : 'translateY(0)' }}
      />

      <AmbientParticleLayer theme="cinema-bokeh" dense />

      <div className="relative z-20 w-full max-w-md text-center space-y-5">
        {guestPlaque}

        {/* 3D FLOATING OBSIDIAN & LIQUID-GOLD FILM KEEPSAKE */}
        <Cinema3DStage maxTilt={6} disabled={stage > 0}>
          <div
            onClick={onTriggerOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTriggerOpen();
              }
            }}
            aria-label="Begin Our Cinematic Wedding Film"
            className={`relative mx-auto rounded-3xl border border-[#D4AF37]/50 bg-[#0D0A10]/78 backdrop-blur-md px-7 py-10 shadow-[0_32px_80px_rgba(0,0,0,0.85)] cursor-pointer overflow-hidden ws-gold-sheen ${
              stage === 0 ? 'ws-3d-card-float' : ''
            }`}
            style={{
              transition: 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease',
              transform: isExiting
                ? 'scale(1.18) rotateX(14deg) translate3d(0, -20px, 80px)'
                : isUnveiling
                  ? 'scale(1.06) rotateX(6deg)'
                  : undefined,
              opacity: isExiting ? 0 : 1,
            }}
          >
            {/* Gold film viewfinder corner brackets */}
            <span className="absolute top-4 left-4 w-4 h-4 border-t border-l border-[#D4AF37]/75" />
            <span className="absolute top-4 right-4 w-4 h-4 border-t border-r border-[#D4AF37]/75" />
            <span className="absolute bottom-4 left-4 w-4 h-4 border-b border-l border-[#D4AF37]/75" />
            <span className="absolute bottom-4 right-4 w-4 h-4 border-b border-r border-[#D4AF37]/75" />

            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.34em] text-[#E6C574]">
              <Film className="w-3.5 h-3.5" />
              <span>{isHi ? 'हमारी प्रेम कहानी · विशेष प्रस्तुति' : 'FEATURE PRESENTATION · 2027'}</span>
            </div>

            <Wedding3DText
              as="h1"
              text={`${groom} & ${bride}`}
              config={textStyle}
              templateSlug={templateSlug}
              baseFontSizePx={46}
              className="mt-4 font-semibold leading-[1.06]"
            />

            <RoyalOrnamentDivider variant="film-slate" color="#D4AF37" className="my-5" />

            <p className="text-[11px] tracking-[0.26em] uppercase text-[#EFE2C6]/85">
              {longDate}
            </p>
            <p className="text-[11px] text-[#D4AF37]/80 mt-1">{venueCity}</p>

            {/* Signature 3-Frame Golden 35mm Cinema Filmstrip */}
            <div className="mt-4 px-2 py-1.5 rounded-lg border border-[#D4AF37]/45 bg-black/70">
              <div className="grid grid-cols-3 gap-1.5">
                {stripFrames.map((src, idx) => (
                  <div key={idx} className="h-12 rounded-sm overflow-hidden border border-[#D4AF37]/40">
                    <img
                      src={src}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-5">
              <span
                className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.22em] text-[#0B090D] shadow-[0_12px_36px_rgba(212,175,55,0.45)] transition-transform hover:scale-105"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #FCEAC0 0%, #D9B056 55%, #B58229 100%)',
                }}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isHi ? 'हमारी कहानी शुरू करें' : 'Begin Our Story'}</span>
              </span>
            </div>
          </div>
        </Cinema3DStage>
      </div>
    </div>
  );
}

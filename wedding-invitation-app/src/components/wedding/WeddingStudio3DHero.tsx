import React, { useCallback, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Play,
  RotateCcw,
  Sparkles,
  TvMinimalPlay,
} from 'lucide-react';
import { WEDDING_MEDIA } from '../../data/weddingSeed.ts';
import { Reveal } from './Reveal.tsx';

interface WeddingStudio3DHeroProps {
  templateCount: number;
  startingPriceInr: number;
  currencySymbol: string;
  headline?: string;
  subheadline?: string;
  onExploreDesigns: () => void;
  onCreateInvitation: () => void;
  onWatchDemo: () => void;
  onQuickPreviewFeatured: () => void;
}

const PETALS = [
  { id: 'p1', left: '7%', top: '14%', delay: '0s', size: 16, variant: 'a' as const },
  { id: 'p2', left: '84%', top: '10%', delay: '2.4s', size: 18, variant: 'b' as const },
  { id: 'p3', left: '61%', top: '18%', delay: '4.8s', size: 14, variant: 'a' as const },
  { id: 'p4', left: '24%', top: '26%', delay: '6.2s', size: 13, variant: 'b' as const },
  { id: 'p5', left: '90%', top: '34%', delay: '3.1s', size: 15, variant: 'a' as const },
];

const GOLD_DUST = [
  { id: 'd1', left: '14%', top: '22%', delay: '0.4s', size: 4 },
  { id: 'd2', left: '46%', top: '14%', delay: '1.8s', size: 3 },
  { id: 'd3', left: '72%', top: '28%', delay: '2.9s', size: 5 },
  { id: 'd4', left: '54%', top: '76%', delay: '1.1s', size: 4 },
  { id: 'd5', left: '88%', top: '62%', delay: '3.7s', size: 3 },
  { id: 'd6', left: '34%', top: '82%', delay: '4.4s', size: 4 },
];

export function WeddingStudio3DHero({
  templateCount,
  startingPriceInr,
  currencySymbol,
  headline = 'Your Wedding. Your Story. Beautifully Invited.',
  subheadline = 'Create a beautiful digital wedding invitation that your loved ones will remember.',
  onExploreDesigns,
  onCreateInvitation,
  onWatchDemo,
  onQuickPreviewFeatured,
}: WeddingStudio3DHeroProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 4, ry: -7, px: 0, py: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [envelopeUnsealed, setEnvelopeUnsealed] = useState(false);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 12).toFixed(2)),
      ry: Number((nx * 14).toFixed(2)),
      px: Number((nx * 16).toFixed(1)),
      py: Number((ny * 12).toFixed(1)),
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setIsHovering(false);
    setTilt({ rx: 4, ry: -7, px: 0, py: 0 });
  }, []);

  const hasDefaultHeadline =
    headline.trim().toLowerCase() === 'your wedding. your story. beautifully invited.';

  return (
    <section
      className="relative overflow-hidden text-[#FAF7F2]"
      style={{
        backgroundColor: '#21131B',
        backgroundImage:
          'radial-gradient(circle at 18% 18%, rgba(198,161,91,0.22) 0%, transparent 46%), radial-gradient(circle at 82% 24%, rgba(216,166,161,0.16) 0%, transparent 48%), radial-gradient(circle at 52% 92%, rgba(74,23,38,0.52) 0%, transparent 52%), linear-gradient(155deg, #21131B 0%, #2E1520 50%, #190E14 100%)',
      }}
    >
      {/* Subtle architectural hairline frame */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-6 rounded-[28px] border border-[#C6A15B]/15"
        aria-hidden="true"
      />

      {/* Atmospheric Rose Petals & Gold Bokeh (GPU compositor-only, reduced-motion safe) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PETALS.map((petal) => (
          <svg
            key={petal.id}
            viewBox="0 0 24 24"
            width={petal.size}
            height={petal.size}
            className={`absolute ${petal.variant === 'a' ? 'ws-petal-a' : 'ws-petal-b'}`}
            style={{ left: petal.left, top: petal.top, animationDelay: petal.delay }}
            fill="none"
          >
            <path
              d="M12 2C16.5 4.8 20 9.6 18.2 15.2C16.5 20.2 11.4 22 8.2 19.6C4.4 16.8 5.4 9.5 12 2Z"
              fill="#D8A6A1"
              fillOpacity="0.45"
            />
          </svg>
        ))}

        {GOLD_DUST.map((dust) => (
          <span
            key={dust.id}
            className="ws-gold-dust absolute rounded-full"
            style={{
              left: dust.left,
              top: dust.top,
              width: `${dust.size}px`,
              height: `${dust.size}px`,
              backgroundColor: '#E9D9B8',
              boxShadow: '0 0 12px 2px rgba(198, 161, 91, 0.55)',
              animationDelay: dust.delay,
            }}
          />
        ))}
      </div>

      {/* Main Hero Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-22 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT: Editorial Typography & 3 Conversion CTAs */}
          <Reveal
            variant="fade-in-up"
            threshold={0}
            rootMargin="0px"
            durationMs={620}
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
              HK Computers · Luxury Digital Wedding Studio
            </p>

            <h1
              className="ws-font-editorial font-semibold tracking-tight text-[#FAF7F2] text-balance"
              style={{
                fontSize: 'clamp(2.45rem, 4.9vw, 4.35rem)',
                lineHeight: 1.05,
              }}
            >
              {hasDefaultHeadline ? (
                <>
                  Your Wedding.
                  <br />
                  Your Story.{' '}
                  <span className="italic font-normal text-[#E9D9B8]">Beautifully Invited.</span>
                </>
              ) : (
                headline
              )}
            </h1>

            <p className="text-sm sm:text-base text-[#E9D9B8]/86 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              {subheadline}
            </p>

            <p className="text-xs sm:text-sm text-[#E9D9B8]/68 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Live countdowns, multi-day event timelines, Google Maps directions, interactive
              opening animations, instant WhatsApp sharing, print-ready QR codes, and real-time
              guest RSVPs — crafted for Hindu, Muslim, and Christian weddings.
            </p>

            {/* Primary, Secondary, and Third CTAs */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
              <button
                type="button"
                onClick={onCreateInvitation}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider text-[#21131B] transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer min-h-[48px] shadow-xl"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
                }}
              >
                <span>Create Your Invitation</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreDesigns}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#FAF7F2] border border-[#C6A15B]/50 hover:border-[#E9D9B8] hover:bg-white/5 transition-colors cursor-pointer min-h-[48px]"
              >
                <span>Explore Designs</span>
              </button>

              <button
                type="button"
                onClick={onWatchDemo}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#E9D9B8] bg-white/8 hover:bg-white/14 border border-white/15 transition-colors cursor-pointer min-h-[48px]"
              >
                <TvMinimalPlay className="w-4 h-4 text-[#C6A15B]" />
                <span>Watch Demo</span>
              </button>
            </div>

            {/* Quiet unboxed editorial studio facts — no fake counters */}
            <div className="pt-5 border-t border-[#C6A15B]/20 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-[#E9D9B8]/78">
              <span>
                <strong className="text-[#FAF7F2] font-semibold">{templateCount} Distinct</strong>{' '}
                Cultural Suites
              </span>
              <span aria-hidden="true" className="text-[#C6A15B]">
                ·
              </span>
              <span>
                <strong className="text-[#FAF7F2] font-semibold">9 Animated</strong> Openings
              </span>
              <span aria-hidden="true" className="text-[#C6A15B]">
                ·
              </span>
              <span>
                From{' '}
                <strong className="text-[#FAF7F2] font-semibold font-mono tabular-nums">
                  {currencySymbol}
                  {startingPriceInr}
                </strong>
              </span>
            </div>
          </Reveal>

          {/* RIGHT: Interactive 3D Floating Layered Wedding Invitation Suite with Animated Envelope Opening */}
          <div
            ref={stageRef}
            onPointerEnter={() => setIsHovering(true)}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="lg:col-span-6 ws-perspective flex items-center justify-center py-4 sm:py-6"
          >
            <Reveal
              variant="float-entrance"
              delayMs={120}
              threshold={0}
              rootMargin="0px"
              durationMs={760}
              className="relative w-full max-w-[436px]"
            >
              <div className="relative w-full ws-hero-float">
                {/* Soft warm halo depth-of-field backdrop */}
                <div
                  className="pointer-events-none absolute -inset-8 rounded-full blur-3xl opacity-45"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle, rgba(198,161,91,0.55) 0%, rgba(216,166,161,0.22) 55%, transparent 75%)',
                  }}
                  aria-hidden="true"
                />

                {/* 3D Rotating Card Assembly */}
                <div
                  className="relative ws-preserve-3d transition-transform duration-300 ease-out"
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    transitionDuration: isHovering ? '140ms' : '550ms',
                  }}
                >
                  {/* LAYER 0 (Back Depth): Sculpted Deep Burgundy Luxury Envelope Backing */}
                  <div
                    className="absolute inset-0 rounded-[28px] border border-[#C6A15B]/35 shadow-2xl"
                    style={{
                      transform: 'translate3d(-18px, 22px, -42px) rotateZ(-4.5deg)',
                      backgroundImage:
                        'linear-gradient(145deg, #4A1726 0%, #2A101A 60%, #1B0D14 100%)',
                    }}
                    aria-hidden="true"
                  >
                    <div className="absolute inset-3 rounded-[22px] border border-[#C6A15B]/25" />
                  </div>

                  {/* LAYER 1 (Mid Depth): Main Floating Arched Wedding Invitation Card */}
                  <div
                    className="relative rounded-[28px] overflow-hidden border border-[#C6A15B]/55 shadow-[0_32px_70px_-15px_rgba(0,0,0,0.68)] ws-preserve-3d"
                    style={{
                      backgroundColor: '#FAF7F2',
                      color: '#241B19',
                    }}
                  >
                    {/* Animated Interactive Envelope Flap Overlay (unseals smoothly when clicked) */}
                    <div
                      className={`ws-open-flap absolute inset-x-0 top-0 z-20 origin-top ${
                        envelopeUnsealed ? 'pointer-events-none' : ''
                      }`}
                      style={{
                        height: '58%',
                        transform: envelopeUnsealed ? 'rotateX(-165deg)' : 'rotateX(0deg)',
                        opacity: envelopeUnsealed ? 0 : 1,
                        backgroundImage:
                          'linear-gradient(160deg, #4A1726 0%, #2D101B 68%, #21131B 100%)',
                        clipPath: 'polygon(0 0, 100% 0, 100% 62%, 50% 100%, 0 62%)',
                        boxShadow: '0 14px 32px rgba(0,0,0,0.4)',
                      }}
                    >
                      <div className="h-full flex flex-col items-center justify-center pb-8 px-6 text-center">
                        <p className="text-[10px] uppercase tracking-[0.3em] text-[#E9D9B8]/85">
                          Interactive Sample Suite
                        </p>
                        <p className="ws-font-editorial text-2xl text-[#FAF7F2] mt-1">
                          Aarav &amp; Ananya
                        </p>
                        <button
                          type="button"
                          onClick={() => setEnvelopeUnsealed(true)}
                          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#21131B] shadow-xl cursor-pointer transition-transform hover:scale-105 active:scale-95"
                          style={{
                            backgroundImage: 'linear-gradient(135deg, #F3E5C8 0%, #C6A15B 100%)',
                          }}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Tap Wax Seal to Open</span>
                        </button>
                      </div>
                    </div>

                    {/* Top Editorial Photographic Arch */}
                    <div className="relative h-60 sm:h-64 overflow-hidden">
                      <img
                        src={WEDDING_MEDIA.palaceArch}
                        alt="Royal Udaipur Palace Wedding Invitation Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 ease-out scale-105"
                        style={{
                          transform: `translate3d(${tilt.px * -0.45}px, ${tilt.py * -0.45}px, 0) scale(1.07)`,
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundImage:
                            'linear-gradient(180deg, rgba(33,19,27,0.36) 0%, rgba(33,19,27,0.12) 45%, rgba(250,247,242,1) 100%)',
                        }}
                      />

                      {/* Subtle Gold Filigree Arch Frame */}
                      <svg
                        viewBox="0 0 360 120"
                        className="absolute top-3 inset-x-4 w-[calc(100%-2rem)] h-auto pointer-events-none"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M14 112 V56 C14 26 95 10 180 6 C265 10 346 26 346 56 V112"
                          stroke="#E9D9B8"
                          strokeWidth="1.2"
                          strokeOpacity="0.85"
                        />
                      </svg>

                      {/* Floating Crest Monogram */}
                      <div
                        className="absolute top-5 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full border border-[#E9D9B8]/80 flex items-center justify-center shadow-lg"
                        style={{
                          backgroundColor: 'rgba(33,19,27,0.72)',
                          backdropFilter: 'blur(6px)',
                          transform: 'translate3d(-50%, 0, 32px)',
                        }}
                      >
                        <span className="ws-font-royal text-xs tracking-wider text-[#E9D9B8] font-semibold">
                          A&amp;A
                        </span>
                      </div>

                      {envelopeUnsealed ? (
                        <button
                          type="button"
                          onClick={() => setEnvelopeUnsealed(false)}
                          className="absolute top-4 right-4 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#21131B]/75 text-[#E9D9B8] border border-[#C6A15B]/40 hover:bg-[#21131B] cursor-pointer"
                          title="Replay Envelope Opening"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Replay</span>
                        </button>
                      ) : null}
                    </div>

                    {/* Card Typography Body */}
                    <div
                      className="relative px-6 sm:px-8 pb-7 pt-2 text-center space-y-2.5 transition-all duration-500"
                      style={{
                        transform: envelopeUnsealed ? 'translate3d(0, -4px, 26px)' : 'translateZ(26px)',
                      }}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9A6B2F]">
                        ॥ श्री गणेशाय नमः ॥
                      </p>

                      <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold text-[#241B19] leading-tight">
                        Aarav <span className="italic font-normal text-[#C6A15B]">&amp;</span> Ananya
                      </h2>

                      <div className="flex items-center justify-center gap-3 py-1" aria-hidden="true">
                        <span className="h-px w-10 bg-[#C6A15B]/55" />
                        <span className="w-1.5 h-1.5 rotate-45 bg-[#C6A15B]" />
                        <span className="h-px w-10 bg-[#C6A15B]/55" />
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#241B19]/75 font-medium">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#C6A15B]" />
                          <span>14 February 2027</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#C6A15B]" />
                          <span>The Royal Garden, Ujjain</span>
                        </span>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={onQuickPreviewFeatured}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-[#FAF7F2] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer min-h-[40px]"
                          style={{ backgroundColor: '#21131B' }}
                        >
                          <Play className="w-3.5 h-3.5 text-[#C6A15B] fill-[#C6A15B]" />
                          <span>Open Full Live Preview</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* LAYER 2 (Foreground Floating Detail): Gold Wax Seal Emblem */}
                  <button
                    type="button"
                    onClick={() => setEnvelopeUnsealed((prev) => !prev)}
                    aria-label={envelopeUnsealed ? 'Reset invitation envelope' : 'Open invitation envelope'}
                    className="hidden sm:flex absolute -right-5 top-16 w-16 h-16 rounded-full items-center justify-center shadow-2xl border border-[#FAF7F2]/40 cursor-pointer transition-transform hover:scale-105"
                    style={{
                      transform: 'translate3d(0, 0, 52px)',
                      backgroundImage:
                        'radial-gradient(circle at 30% 30%, #F3E5C8 0%, #C6A15B 55%, #8D6B32 100%)',
                    }}
                  >
                    <div className="w-12 h-12 rounded-full border border-[#21131B]/30 flex flex-col items-center justify-center text-[#21131B]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span className="ws-font-royal text-[8px] font-bold tracking-widest mt-0.5">
                        {envelopeUnsealed ? 'OPEN' : 'SEAL'}
                      </span>
                    </div>
                  </button>

                  {/* LAYER 3 (Foreground Floating Detail): Glassmorphic Event Ribbon */}
                  <div
                    className="hidden sm:flex absolute -left-7 bottom-12 rounded-2xl px-4 py-3 border border-[#E9D9B8]/35 shadow-2xl items-center gap-3 pointer-events-none"
                    style={{
                      transform: 'translate3d(0, 0, 44px)',
                      backgroundColor: 'rgba(33, 19, 27, 0.88)',
                      backdropFilter: 'blur(12px)',
                    }}
                    aria-hidden="true"
                  >
                    <div className="text-left">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A15B]">
                        Sample Celebration Suite
                      </p>
                      <p className="text-xs font-medium text-[#FAF7F2] mt-0.5">
                        Haldi · Mehendi · Wedding · Reception
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

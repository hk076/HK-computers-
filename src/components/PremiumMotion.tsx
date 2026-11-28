import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Globe, Smartphone, ShieldCheck } from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import { useScrollReveal, type ScrollRevealDirection } from '../hooks/useScrollReveal.ts';

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Native IntersectionObserver hook for GPU-composited scroll reveals.
 * Delegates to the shared `useScrollReveal` hook with HK Computers (`hk-reveal`) defaults.
 */
export function useRevealOnScroll<T extends HTMLElement = HTMLDivElement>({
  threshold = 0.1,
  rootMargin = '0px 0px -48px 0px',
  once = true,
  applyAttributes = false,
}: {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  applyAttributes?: boolean;
} = {}) {
  return useScrollReveal<T>({
    theme: 'hk',
    threshold,
    rootMargin,
    once,
    applyAttributes,
  });
}

/**
 * ScrollSection — IntersectionObserver-driven fade-in & slide-up wrapper
 * designed for full-width homepage sections.
 */
export function ScrollSection({
  children,
  className = '',
  id,
  delay = 0,
  threshold = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  threshold?: number;
}) {
  const { getRevealProps } = useScrollReveal<HTMLElement>({
    theme: 'hk',
    direction: 'up',
    delayMs: Math.round(delay * 1000),
    threshold,
    rootMargin: '0px 0px -40px 0px',
  });

  return (
    <section id={id} {...getRevealProps({ className })}>
      {children}
    </section>
  );
}

/**
 * Reveal — IntersectionObserver fade-in + directional slide component.
 */
export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  className = '',
  threshold = 0.12,
}: {
  children: React.ReactNode;
  direction?: ScrollRevealDirection;
  delay?: number;
  className?: string;
  threshold?: number;
}) {
  const { getRevealProps } = useScrollReveal<HTMLDivElement>({
    theme: 'hk',
    direction,
    delayMs: Math.round(delay * 1000),
    threshold,
    rootMargin: '0px 0px -44px 0px',
  });

  return (
    <div {...getRevealProps({ className })}>
      {children}
    </div>
  );
}

const StaggerRevealContext = createContext<{ visible: boolean; stepMs: number }>({
  visible: true,
  stepMs: 65,
});

/**
 * StaggerGrid — Observes the grid container once via `useScrollReveal` and
 * cascades fade-in + slide-up transitions smoothly across StaggerItem children.
 */
export function StaggerGrid({
  children,
  className = '',
  staggerMs = 65,
}: {
  children: React.ReactNode;
  className?: string;
  staggerMs?: number;
}) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>({
    theme: 'hk',
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px',
    applyAttributes: false,
  });

  let childIndex = 0;
  const enhancedChildren = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    const currentIndex = childIndex++;
    if (child.type === StaggerItem) {
      return React.cloneElement(child as React.ReactElement<{ index?: number }>, {
        index: (child.props as { index?: number }).index ?? currentIndex,
      });
    }
    return child;
  });

  return (
    <StaggerRevealContext.Provider value={{ visible, stepMs: staggerMs }}>
      <div ref={ref} className={className}>
        {enhancedChildren}
      </div>
    </StaggerRevealContext.Provider>
  );
}

export function StaggerItem({
  children,
  className = '',
  index = 0,
}: {
  children: React.ReactNode;
  className?: string;
  index?: number;
}) {
  const { visible, stepMs } = useContext(StaggerRevealContext);
  const cappedDelay = Math.min(index, 12) * stepMs;

  return (
    <div
      data-visible={visible ? 'true' : 'false'}
      style={visible && cappedDelay > 0 ? { transitionDelay: `${cappedDelay}ms` } : undefined}
      className={`hk-stagger-item ${className}`}
    >
      {children}
    </div>
  );
}

export function AnimatedCounter({
  target,
  suffix = '',
  durationMs = 1100,
}: {
  target: number;
  suffix?: string;
  durationMs?: number;
}) {
  const { ref, visible: inView } = useRevealOnScroll<HTMLSpanElement>({
    threshold: 0.3,
    rootMargin: '0px',
  });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, durationMs]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

/**
 * Lightweight HTML5 Canvas Digital Network Particle Field
 * Runs cleanly at 60fps with minimal node count and auto-respects reduced-motion.
 */
export function TechNetworkCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let animId = 0;

    interface Node {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      orange: boolean;
    }

    let nodes: Node[] = [];

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 22 : 38;
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: i % 5 === 0 ? 2.4 : 1.5,
        orange: i % 4 === 0,
      }));
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            const alpha = (1 - dist / 135) * 0.22;
            ctx.strokeStyle =
              a.orange || b.orange
                ? `rgba(255, 122, 0, ${alpha})`
                : `rgba(148, 197, 255, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = a.orange ? 'rgba(255, 122, 0, 0.72)' : 'rgba(191, 219, 254, 0.6)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    init();
    drawFrame();

    const onResize = () => {
      init();
      if (reducedMotion) drawFrame();
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}

/**
 * Balanced Laptop + Smartphone Website Mockup Showcase for Hero
 * Zero overlap over headlines or badges across desktop and 360–414px mobile viewports.
 */
export function HeroDeviceMockups({
  imageSrc,
  lang,
}: {
  imageSrc: string;
  lang: 'en' | 'hi';
}) {
  return (
    <div className="relative w-full max-w-[580px] mx-auto py-2 sm:py-4 select-none">
      {/* Subtle Ambient Glow (clipped cleanly by parent hero overflow-hidden) */}
      <div
        aria-hidden="true"
        className="hk-glow-drift pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#FF7A00]/22 via-blue-500/14 to-transparent blur-3xl"
      />

      {/* Main Laptop Frame — reserves clean right margin on sm+ so smartphone sits beside, never over text */}
      <div className="relative z-10 sm:pr-14 pb-2 sm:pb-6">
        <div className="hk-float">
          <div className="rounded-t-2xl bg-[#07122D] p-2.5 sm:p-3 border border-white/20 shadow-[0_28px_60px_-15px_rgba(0,0,0,0.65)]">
            {/* Browser Chrome Header */}
            <div className="flex items-center justify-between px-3 py-1.5 mb-2 rounded-lg bg-white/[0.06] border border-white/10">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white/30" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-[#FF7A00]/80" />
              </div>
              <span className="font-mono text-xs text-[#CBD5E1] tracking-tight truncate px-2">
                www.hkcomputers.in
              </span>
              <Globe className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
            </div>

            {/* Laptop Viewport Image */}
            <div className="relative rounded-t-lg overflow-hidden aspect-[16/10] bg-[#0B1F4D]">
              <SafeImage
                src={imageSrc}
                alt="HK COMPUTERS multi-device responsive web architecture"
                fallbackTitle="HK COMPUTERS"
                className="w-full h-full object-cover"
                priority
              />
            </div>

            {/* Dedicated Caption Strip Below Image — Never Obstructed by Floating Smartphone */}
            <div className="rounded-b-lg bg-[#0B1F4D] border-t border-white/12 px-3.5 py-2.5 sm:pr-28 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#FF7A00] tracking-wider">HK COMPUTERS</p>
                <p className="text-sm font-bold text-white leading-snug truncate">
                  {lang === 'hi'
                    ? 'वेबसाइट, सॉफ्टवेयर और डिजिटल समाधान'
                    : 'Websites, Software & Digital Growth'}
                </p>
              </div>
              <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1] shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#FF7A00]" />
                <span>SSL · SEO</span>
              </span>
            </div>
          </div>
          {/* Metallic Laptop Base */}
          <div className="mx-auto w-[96%] h-3 rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-500 shadow-lg" />
          <div className="mx-auto w-24 h-1 rounded-b bg-slate-600/80" />
        </div>

        {/* Companion Smartphone Card — Positioned cleanly at Bottom-Right away from headline */}
        <div className="hk-float-alt hidden sm:block absolute right-0 bottom-0 z-20 w-[144px]">
          <div className="rounded-[22px] bg-[#07122D] p-1.5 border border-white/25 shadow-[0_22px_45px_-10px_rgba(0,0,0,0.75)]">
            <div className="rounded-[17px] overflow-hidden bg-gradient-to-b from-[#0B1F4D] to-[#071436] p-3 text-white space-y-2.5">
              <div className="w-10 h-1 rounded-full bg-white/25 mx-auto" />
              <div className="flex items-center justify-between text-[11px] text-[#CBD5E1]">
                <span className="font-bold text-white">HK</span>
                <span className="text-[#FF7A00] font-semibold">हिंदी / EN</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.08] border border-white/12 space-y-1">
                <Smartphone className="w-4 h-4 text-[#FF7A00]" />
                <p className="text-xs font-bold leading-tight text-white">
                  {lang === 'hi' ? 'मोबाइल-प्रथम' : 'Mobile-First'}
                </p>
                <p className="text-[11px] text-[#CBD5E1] leading-snug">
                  {lang === 'hi' ? 'तेज़ व रिस्पॉन्सिव' : 'Fast & Clean'}
                </p>
              </div>
              <div className="py-1.5 rounded-md bg-[#FF7A00] text-center text-[11px] font-bold text-white">
                {lang === 'hi' ? 'परामर्श लें' : 'Get Quote'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Signature Curved Bottom Wave with Swooping Orange Ribbon Accent (Matches HomePage.tsx)
 */
export function HeroBottomWave({
  fillClassName = 'fill-[#F4F7FC] dark:fill-[#071124]',
}: {
  fillClassName?: string;
}) {
  const gradId = React.useId();
  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-full leading-none -mt-6 sm:-mt-9 pointer-events-none"
    >
      <svg
        viewBox="0 0 1440 96"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-14 lg:h-[68px] block"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="0"
            y1="0"
            x2="1440"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FF6A13" />
            <stop offset="0.3" stopColor="#FF8A00" />
            <stop offset="0.7" stopColor="#FF8A00" />
            <stop offset="1" stopColor="#FF6A13" />
          </linearGradient>
        </defs>
        <path
          d="M0 14C190 92 430 4 720 12C1010 20 1250 92 1440 14V96H0V14Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M0 36C210 100 450 10 720 12C990 14 1230 100 1440 36V96H0V36Z"
          className={fillClassName}
        />
      </svg>
    </div>
  );
}

/**
 * Flanked Orange Eyebrow Heading Helper (Matches HomePage.tsx Section Headers)
 */
export function SectionEyebrow({
  children,
  align = 'center',
  className = '',
}: {
  children: React.ReactNode;
  align?: 'center' | 'left';
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-center gap-3 text-[#FF6A13] font-heading font-bold text-sm sm:text-[15px] ${
        align === 'center' ? 'justify-center' : 'justify-start'
      } ${className}`}
    >
      {align === 'center' && (
        <span className="w-8 sm:w-10 h-[2px] rounded-full bg-gradient-to-r from-transparent to-[#FF6A13]" />
      )}
      <span>{children}</span>
      <span className="w-8 sm:w-10 h-[2px] rounded-full bg-gradient-to-l from-transparent to-[#FF6A13]" />
    </div>
  );
}

/**
 * Consistent Deep Navy Hero Banner with Orange-Bordered Pill & Swooping Orange Wave (Matches HomePage.tsx)
 */
export function PageHeroBanner({
  breadcrumbs,
  kicker,
  title,
  accentTitle,
  description,
  children,
  maxWidth = 'max-w-[1320px]',
  compact = false,
  waveFillClassName,
}: {
  breadcrumbs: React.ReactNode;
  kicker?: string;
  title: string;
  accentTitle?: string;
  description?: string;
  children?: React.ReactNode;
  maxWidth?: string;
  compact?: boolean;
  waveFillClassName?: string;
}) {
  return (
    <section
      className="relative overflow-hidden text-white"
      style={{
        background:
          'radial-gradient(circle at 64% 38%, rgba(255,138,0,0.22) 0%, rgba(18,45,110,0.6) 36%, #0B1F4B 68%, #061335 100%)',
      }}
    >
      {/* Subtle Ambient Light Bokeh (Exact HomePage Atmosphere) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 left-[8%] w-[380px] h-[380px] rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-6 right-[14%] w-[420px] h-[300px] rounded-full opacity-28 blur-3xl"
          style={{ background: 'radial-gradient(circle, #FF7A13 0%, transparent 70%)' }}
        />
      </div>

      <div
        className={`relative z-10 ${maxWidth} mx-auto px-4 sm:px-6 lg:px-8 ${
          compact ? 'pt-7 pb-14 lg:pt-9 lg:pb-16' : 'pt-8 pb-16 lg:pt-11 lg:pb-20'
        }`}
      >
        {breadcrumbs}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="max-w-3xl mt-3"
        >
          {kicker && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#07163B]/75 border border-[#FF6A13]/85 text-[12px] sm:text-[13px] font-semibold text-white shadow-sm mb-3.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A00] shrink-0" />
              <span>{kicker}</span>
            </div>
          )}
          <h1
            className={`${
              compact
                ? 'text-2xl sm:text-3xl lg:text-[2.25rem]'
                : 'text-3xl sm:text-4xl lg:text-[2.75rem]'
            } font-heading font-extrabold tracking-tight text-white leading-[1.12]`}
          >
            {title}
            {accentTitle && (
              <>
                {' '}
                <span className="bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] bg-clip-text text-transparent">
                  {accentTitle}
                </span>
              </>
            )}
          </h1>
          {description && (
            <p className="mt-3.5 text-base sm:text-[17px] text-[#E2E8F0] leading-relaxed">
              {description}
            </p>
          )}
        </motion.div>
        {children}
      </div>

      <HeroBottomWave fillClassName={waveFillClassName} />
    </section>
  );
}

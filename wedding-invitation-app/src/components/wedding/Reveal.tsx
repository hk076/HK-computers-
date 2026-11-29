import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  ScrollRevealRootContext,
  WEDDING_MOTION_VARIANTS,
  useScrollReveal,
  type UseScrollRevealOptions,
  type WeddingMotionVariant,
  type WeddingMotionVariantSpec,
} from '../../hooks/useScrollReveal.ts';

export {
  ScrollRevealRootContext,
  WEDDING_MOTION_VARIANTS,
  useScrollReveal,
  type UseScrollRevealOptions,
  type WeddingMotionVariant,
  type WeddingMotionVariantSpec,
};

/**
 * Scroll-root provider so `useScrollReveal` / `Reveal` tracks scroll
 * intersection inside nested scrollable preview viewports (e.g. mobile/desktop
 * device frames in WeddingPreviewModal) while seamlessly defaulting to the
 * browser viewport on normal pages.
 */
export function WeddingScrollRootProvider({
  children,
  className = '',
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);

  const attachRef = useCallback((node: HTMLDivElement | null) => {
    setScrollRoot((prev) => (prev === node ? prev : node));
  }, []);

  return (
    <div ref={attachRef} className={className} style={style}>
      <ScrollRevealRootContext.Provider value={scrollRoot}>
        {children}
      </ScrollRevealRootContext.Provider>
    </div>
  );
}

/**
 * Convenience alias preconfigured with Wedding Studio (`ws-reveal`) defaults.
 */
export function useWeddingScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: Omit<UseScrollRevealOptions, 'theme'> = {}
) {
  return useScrollReveal<T>({
    theme: 'ws',
    ...options,
  });
}

type RevealTag = 'div' | 'section' | 'article' | 'header' | 'li';

export interface RevealProps {
  children: React.ReactNode;
  /** Predefined motion variant from `index.css` (`fade-in-up`, `scale-reveal`, `float-entrance`, `slide-in-left`, `slide-in-right`, `curtain-unveil`). */
  variant?: WeddingMotionVariant;
  as?: RevealTag;
  delayMs?: number;
  durationMs?: number;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
}

/**
 * Reveal — Declarative Wedding Studio scroll-reveal wrapper powered by `useScrollReveal`.
 * Automatically applies `.ws-reveal`, `data-ws-variant`, and `data-visible` styles defined in `index.css`.
 */
export function Reveal({
  children,
  variant = 'fade-in-up',
  as = 'div',
  delayMs = 0,
  durationMs,
  threshold,
  rootMargin,
  once = true,
  disabled = false,
  className = '',
  style,
  id,
}: RevealProps) {
  const { getRevealProps } = useScrollReveal<HTMLElement>({
    theme: 'ws',
    variant,
    delayMs,
    durationMs,
    threshold,
    rootMargin,
    once,
    disabled,
  });

  const Component = as as React.ElementType;

  return (
    <Component id={id} {...getRevealProps({ className, style })}>
      {children}
    </Component>
  );
}

interface RevealStaggerContextValue {
  visible: boolean;
  staggerMs: number;
  baseDelayMs: number;
  variant: WeddingMotionVariant;
  durationMs?: number;
}

const RevealStaggerContext = createContext<RevealStaggerContextValue>({
  visible: true,
  staggerMs: 80,
  baseDelayMs: 0,
  variant: 'fade-in-up',
});

export interface RevealGroupProps {
  children: React.ReactNode;
  variant?: WeddingMotionVariant;
  staggerMs?: number;
  baseDelayMs?: number;
  durationMs?: number;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * RevealGroup — Single IntersectionObserver container powered by `useScrollReveal`
 * that coordinates smooth staggered reveals across child `RevealItem` elements.
 */
export function RevealGroup({
  children,
  variant = 'fade-in-up',
  staggerMs = 80,
  baseDelayMs = 0,
  durationMs,
  threshold = 0.06,
  rootMargin = '0px 0px -28px 0px',
  once = true,
  disabled = false,
  className = '',
  style,
}: RevealGroupProps) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>({
    theme: 'ws',
    variant,
    threshold,
    rootMargin,
    once,
    disabled,
    applyAttributes: false,
  });

  const ctxValue = useMemo<RevealStaggerContextValue>(
    () => ({
      visible,
      staggerMs,
      baseDelayMs,
      variant,
      durationMs,
    }),
    [visible, staggerMs, baseDelayMs, variant, durationMs]
  );

  let autoIndex = 0;
  const indexedChildren = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    if (child.type === RevealItem) {
      const idx = autoIndex++;
      const existing = (child.props as { index?: number }).index;
      return React.cloneElement(child as React.ReactElement<{ index?: number }>, {
        index: existing ?? idx,
      });
    }
    return child;
  });

  return (
    <RevealStaggerContext.Provider value={ctxValue}>
      <div ref={ref} className={className} style={style}>
        {indexedChildren}
      </div>
    </RevealStaggerContext.Provider>
  );
}

export interface RevealItemProps {
  children: React.ReactNode;
  index?: number;
  variant?: WeddingMotionVariant;
  className?: string;
  style?: React.CSSProperties;
}

export function RevealItem({
  children,
  index = 0,
  variant,
  className = '',
  style,
}: RevealItemProps) {
  const ctx = useContext(RevealStaggerContext);
  const resolvedVariant = variant ?? ctx.variant;
  const spec = WEDDING_MOTION_VARIANTS[resolvedVariant];
  const cappedIndex = Math.min(Math.max(0, index), 10);
  const delayMs = ctx.baseDelayMs + cappedIndex * ctx.staggerMs;

  const mergedStyle = useMemo<React.CSSProperties>(() => {
    const next: React.CSSProperties = { ...(style || {}) };
    if (ctx.visible && delayMs > 0) {
      next.transitionDelay = `${Math.round(delayMs)}ms`;
    }
    const effectiveDuration = ctx.durationMs ?? spec.defaultDurationMs;
    (next as Record<string, string>)['--ws-reveal-dur'] = `${effectiveDuration}ms`;
    return next;
  }, [style, ctx.visible, ctx.durationMs, delayMs, spec.defaultDurationMs]);

  return (
    <div
      data-ws-variant={resolvedVariant}
      data-visible={ctx.visible ? 'true' : 'false'}
      style={mergedStyle}
      className={`ws-reveal ${className}`}
    >
      {children}
    </div>
  );
}

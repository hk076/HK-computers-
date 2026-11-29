import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type ScrollRevealTheme = 'ws' | 'hk';

export type ScrollRevealDirection = 'up' | 'left' | 'right' | 'none';

export type WeddingMotionVariant =
  | 'fade-in-up'
  | 'scale-reveal'
  | 'float-entrance'
  | 'slide-in-left'
  | 'slide-in-right'
  | 'curtain-unveil';

export interface WeddingMotionVariantSpec {
  id: WeddingMotionVariant;
  label: string;
  defaultDurationMs: number;
  defaultThreshold: number;
  description: string;
}

export const WEDDING_MOTION_VARIANTS: Record<WeddingMotionVariant, WeddingMotionVariantSpec> = {
  'fade-in-up': {
    id: 'fade-in-up',
    label: 'Fade In Up',
    defaultDurationMs: 680,
    defaultThreshold: 0.08,
    description: 'Editorial upward glide with soft opacity settle for headers, stories, and itineraries.',
  },
  'scale-reveal': {
    id: 'scale-reveal',
    label: 'Scale Reveal',
    defaultDurationMs: 720,
    defaultThreshold: 0.1,
    description: 'Ceremonial bloom scale for portrait arches, gallery frames, venue cards, and QR kits.',
  },
  'float-entrance': {
    id: 'float-entrance',
    label: 'Float Entrance',
    defaultDurationMs: 780,
    defaultThreshold: 0.08,
    description: 'Three-dimensional perspective lift for 3D template cards, countdowns, and showcase tiles.',
  },
  'slide-in-left': {
    id: 'slide-in-left',
    label: 'Slide In Left',
    defaultDurationMs: 700,
    defaultThreshold: 0.1,
    description: 'Gentle horizontal arrival from the left for split editorial collections.',
  },
  'slide-in-right': {
    id: 'slide-in-right',
    label: 'Slide In Right',
    defaultDurationMs: 700,
    defaultThreshold: 0.1,
    description: 'Gentle horizontal arrival from the right for alternating heritage showcases.',
  },
  'curtain-unveil': {
    id: 'curtain-unveil',
    label: 'Curtain Unveil',
    defaultDurationMs: 760,
    defaultThreshold: 0.05,
    description: 'Silk-veil subtle lift for blessings, monograms, and sacred dividers.',
  },
};

/**
 * Optional scroll-root context so `useScrollReveal` observes intersection
 * relative to nested scrollable viewports (such as mobile/desktop preview frames)
 * while defaulting to the browser viewport (`null`) on standard pages.
 */
export const ScrollRevealRootContext = createContext<Element | null>(null);

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface UseScrollRevealOptions {
  /** Selects `'ws-reveal'` (Wedding Studio) or `'hk-reveal'` (HK Computers). Defaults to `'ws'`. */
  theme?: ScrollRevealTheme;
  /** Wedding Studio motion variant (`data-ws-variant`), used when `theme === 'ws'`. */
  variant?: WeddingMotionVariant;
  /** HK Computers slide direction (`data-dir`), used when `theme === 'hk'`. */
  direction?: ScrollRevealDirection;
  /** Optional transition delay in milliseconds. */
  delayMs?: number;
  /** Optional custom transition duration in milliseconds (sets `--ws-reveal-dur` for `'ws'`). */
  durationMs?: number;
  /** IntersectionObserver threshold. Defaults to variant spec or `0.08`. */
  threshold?: number;
  /** IntersectionObserver rootMargin. Defaults to `'0px 0px -32px 0px'`. */
  rootMargin?: string;
  /** Unobserve after first intersection. Defaults to `true`. */
  once?: boolean;
  /** Skip animation and mark element visible immediately. Defaults to `false`. */
  disabled?: boolean;
  /** Explicit IntersectionObserver root element; falls back to `ScrollRevealRootContext` / viewport. */
  root?: Element | null;
  /**
   * Automatically attaches `ws-reveal` / `hk-reveal` class and `data-*` attributes
   * directly onto the ref'd DOM element. Defaults to `true`.
   * Set to `false` when using the observer only to drive child animations (e.g. stagger containers).
   */
  applyAttributes?: boolean;
}

export interface ScrollRevealDomProps {
  className: string;
  'data-visible': 'true' | 'false';
  'data-ws-variant'?: WeddingMotionVariant;
  'data-dir'?: ScrollRevealDirection;
  style?: React.CSSProperties;
}

export interface UseScrollRevealReturn<T extends HTMLElement = HTMLDivElement> {
  ref: React.RefObject<T | null>;
  visible: boolean;
  isVisible: boolean;
  revealClass: 'ws-reveal' | 'hk-reveal';
  /** Declarative class, data-attributes, and timing styles ready to spread onto JSX elements. */
  revealProps: ScrollRevealDomProps;
  /** Merges reveal class, data-attributes, and styles cleanly with extra JSX className/style props. */
  getRevealProps: (extra?: {
    className?: string;
    style?: React.CSSProperties;
  }) => ScrollRevealDomProps & { ref: React.RefObject<T | null> };
}

function shouldRevealImmediately(disabled: boolean): boolean {
  if (disabled) return true;
  if (typeof window === 'undefined') return true;
  if (typeof IntersectionObserver === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Unified IntersectionObserver scroll-reveal hook for HK Computers & Wedding Studio.
 *
 * Usage (imperative ref — class & data-attributes applied automatically):
 *   const { ref } = useScrollReveal({ theme: 'ws', variant: 'scale-reveal' });
 *   return <section ref={ref}>...</section>;
 *
 * Usage (declarative spread — merges seamlessly with dynamic className / style):
 *   const { getRevealProps } = useScrollReveal({ theme: 'ws', variant: 'float-entrance', delayMs: 80 });
 *   return <div {...getRevealProps({ className: 'rounded-2xl p-6' })}>...</div>;
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>({
  theme = 'ws',
  variant = 'fade-in-up',
  direction = 'up',
  delayMs = 0,
  durationMs,
  threshold,
  rootMargin = '0px 0px -32px 0px',
  once = true,
  disabled = false,
  root,
  applyAttributes = true,
}: UseScrollRevealOptions = {}): UseScrollRevealReturn<T> {
  const contextRoot = useContext(ScrollRevealRootContext);
  const resolvedRoot = root !== undefined ? root : contextRoot;

  const variantSpec = WEDDING_MOTION_VARIANTS[variant];
  const resolvedThreshold =
    threshold ?? (theme === 'ws' ? variantSpec.defaultThreshold : 0.1);
  const resolvedDurationMs =
    durationMs ?? (theme === 'ws' ? variantSpec.defaultDurationMs : undefined);
  const revealClass: 'ws-reveal' | 'hk-reveal' =
    theme === 'hk' ? 'hk-reveal' : 'ws-reveal';

  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState<boolean>(() =>
    shouldRevealImmediately(disabled)
  );

  // Sync DOM class, data-attributes, and timing variables directly onto the element
  // before paint so attaching `ref` alone is sufficient with zero flash.
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || !applyAttributes) return;

    const oppositeClass = revealClass === 'ws-reveal' ? 'hk-reveal' : 'ws-reveal';
    el.classList.remove(oppositeClass);
    el.classList.add(revealClass);

    el.setAttribute('data-visible', visible ? 'true' : 'false');

    if (theme === 'ws') {
      el.setAttribute('data-ws-variant', variant);
      el.removeAttribute('data-dir');
      if (resolvedDurationMs) {
        el.style.setProperty('--ws-reveal-dur', `${Math.round(resolvedDurationMs)}ms`);
      }
    } else {
      el.setAttribute('data-dir', direction);
      el.removeAttribute('data-ws-variant');
      el.style.removeProperty('--ws-reveal-dur');
    }

    if (delayMs > 0) {
      el.style.transitionDelay = `${Math.round(delayMs)}ms`;
    } else {
      el.style.removeProperty('transition-delay');
    }
  }, [
    applyAttributes,
    delayMs,
    direction,
    resolvedDurationMs,
    revealClass,
    theme,
    variant,
    visible,
  ]);

  // Observe viewport / scroll-root intersection
  useEffect(() => {
    if (shouldRevealImmediately(disabled)) {
      if (!visible) setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    if (once && visible) return;

    const effectiveMargin = resolvedRoot ? '0px 0px -16px 0px' : rootMargin;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            setVisible(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      {
        root: resolvedRoot ?? null,
        threshold: resolvedThreshold,
        rootMargin: effectiveMargin,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [disabled, once, resolvedRoot, resolvedThreshold, rootMargin, visible]);

  const revealStyle = useMemo<React.CSSProperties | undefined>(() => {
    const styleObj: React.CSSProperties = {};
    let hasEntries = false;
    if (delayMs > 0) {
      styleObj.transitionDelay = `${Math.round(delayMs)}ms`;
      hasEntries = true;
    }
    if (theme === 'ws' && resolvedDurationMs) {
      (styleObj as Record<string, string>)['--ws-reveal-dur'] = `${Math.round(
        resolvedDurationMs
      )}ms`;
      hasEntries = true;
    }
    return hasEntries ? styleObj : undefined;
  }, [delayMs, resolvedDurationMs, theme]);

  const revealProps = useMemo<ScrollRevealDomProps>(() => {
    const base: ScrollRevealDomProps = {
      className: revealClass,
      'data-visible': visible ? 'true' : 'false',
    };
    if (theme === 'ws') {
      base['data-ws-variant'] = variant;
    } else {
      base['data-dir'] = direction;
    }
    if (revealStyle) {
      base.style = revealStyle;
    }
    return base;
  }, [direction, revealClass, revealStyle, theme, variant, visible]);

  const getRevealProps = useCallback(
    (extra?: { className?: string; style?: React.CSSProperties }) => {
      const mergedClassName = extra?.className
        ? `${revealClass} ${extra.className}`
        : revealClass;
      const mergedStyle =
        extra?.style || revealStyle
          ? { ...(extra?.style || {}), ...(revealStyle || {}) }
          : undefined;

      const out: ScrollRevealDomProps & { ref: React.RefObject<T | null> } = {
        ref,
        className: mergedClassName,
        'data-visible': visible ? 'true' : 'false',
      };
      if (theme === 'ws') {
        out['data-ws-variant'] = variant;
      } else {
        out['data-dir'] = direction;
      }
      if (mergedStyle) {
        out.style = mergedStyle;
      }
      return out;
    },
    [direction, revealClass, revealStyle, theme, variant, visible]
  );

  return {
    ref,
    visible,
    isVisible: visible,
    revealClass,
    revealProps,
    getRevealProps,
  };
}

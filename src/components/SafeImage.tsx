import { useEffect, useRef, useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  /** Defer image network requests via a shared IntersectionObserver until near the viewport */
  lazyObserve?: boolean;
  /** IntersectionObserver rootMargin for preloading ahead of viewport entry */
  rootMargin?: string;
}

// Shared IntersectionObserver pool keyed by rootMargin to minimize observer overhead across grids
const observerPool = new Map<
  string,
  { observer: IntersectionObserver; callbacks: Map<Element, () => void> }
>();

function observeElementOnce(el: Element, rootMargin: string, onIntersect: () => void): () => void {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    onIntersect();
    return () => {};
  }

  let entry = observerPool.get(rootMargin);
  if (!entry) {
    const callbacks = new Map<Element, () => void>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const item of entries) {
          if (item.isIntersecting || item.intersectionRatio > 0) {
            const cb = callbacks.get(item.target);
            if (cb) {
              callbacks.delete(item.target);
              observer.unobserve(item.target);
              cb();
            }
          }
        }
      },
      { rootMargin, threshold: 0.01 }
    );
    entry = { observer, callbacks };
    observerPool.set(rootMargin, entry);
  }

  entry.callbacks.set(el, onIntersect);
  entry.observer.observe(el);

  return () => {
    const current = observerPool.get(rootMargin);
    if (!current) return;
    current.callbacks.delete(el);
    current.observer.unobserve(el);
    if (current.callbacks.size === 0) {
      current.observer.disconnect();
      observerPool.delete(rootMargin);
    }
  };
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  priority = false,
  lazyObserve = false,
  rootMargin = '200px 0px',
}: SafeImageProps) {
  const shouldObserve = lazyObserve && !priority;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(!shouldObserve);
  const [loaded, setLoaded] = useState(!shouldObserve);

  useEffect(() => {
    setFailed(false);
    if (shouldObserve) {
      setLoaded(false);
    }
  }, [src, shouldObserve]);

  useEffect(() => {
    if (!shouldObserve) {
      setShouldLoad(true);
      setLoaded(true);
      return;
    }

    if (shouldLoad) return;
    const node = containerRef.current;
    if (!node) return;

    return observeElementOnce(node, rootMargin, () => {
      setShouldLoad(true);
    });
  }, [shouldObserve, shouldLoad, rootMargin]);

  useEffect(() => {
    if (!shouldObserve || !shouldLoad) return;
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [shouldObserve, shouldLoad, src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1F4D] via-[#142D69] to-[#0B1F4D] text-white/90 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-8 h-8 text-[#FF7A00] mb-3" strokeWidth={1.75} />
        <span className="text-sm font-semibold tracking-tight max-w-[22ch]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  if (shouldObserve) {
    return (
      <div
        ref={containerRef}
        data-lazy-state={loaded ? 'loaded' : shouldLoad ? 'loading' : 'pending'}
        className="relative w-full h-full overflow-hidden bg-[#07152E]"
      >
        {!loaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#07152E] via-[#102654] to-[#07152E] animate-pulse motion-reduce:animate-none"
          />
        )}
        {shouldLoad && (
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`${className} transition-[opacity,transform] duration-500 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useSite } from '../context/SiteContext.tsx';

interface BackToTopButtonProps {
  /** Scroll distance in pixels before the button appears (defaults to 500px) */
  threshold?: number;
  className?: string;
}

const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function BackToTopButton({
  threshold = 500,
  className = '',
}: BackToTopButtonProps) {
  const { lang, path } = useSite();
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight;
      const viewHeight = window.innerHeight;
      const maxScroll = Math.max(0, docHeight - viewHeight);

      const isLongEnough = maxScroll >= threshold;
      setVisible(isLongEnough && scrollY > threshold);
      setProgress(maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [threshold, path]);

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const label = lang === 'hi' ? 'ऊपर जाएं' : 'Back to top';
  const strokeOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="hk-back-to-top"
          type="button"
          onClick={handleScrollTop}
          aria-label={label}
          title={label}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.9 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          className={`no-print group relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0B1F4D] dark:bg-[#13264A] hover:bg-[#FF7A00] dark:hover:bg-[#FF7A00] text-[#FF7A00] hover:text-white border border-white/20 dark:border-[#FF7A00]/45 hover:border-[#FF7A00] shadow-[0_12px_26px_-8px_rgba(7,21,46,0.58)] dark:shadow-[0_14px_28px_-8px_rgba(2,8,20,0.85)] flex items-center justify-center transition-colors duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A00] cursor-pointer ${className}`}
        >
          {/* Brand Orange Scroll Progress Ring */}
          <svg
            viewBox="0 0 44 44"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full -rotate-90"
          >
            <circle
              cx="22"
              cy="22"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="2.25"
            />
            <circle
              cx="22"
              cy="22"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
              className="text-[#FF7A00] group-hover:text-white transition-colors duration-200"
            />
          </svg>
          <ArrowUp
            className="relative z-10 w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:-translate-y-0.5"
            strokeWidth={2.4}
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

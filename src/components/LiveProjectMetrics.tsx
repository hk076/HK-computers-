import { useEffect, useRef, useState } from 'react';
import { Award, Briefcase, Users } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import type { PublicMetricsResponse } from '../types/cms.ts';

function useCountUp(target: number, start: boolean, durationMs = 1150): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;
    if (target <= 0) {
      setValue(0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, start, durationMs]);

  return value;
}

interface MetricCardProps {
  icon: typeof Briefcase;
  target: number;
  suffix?: string;
  label: string;
  description: string;
  animate: boolean;
  loading: boolean;
  dark: boolean;
}

function MetricCard({
  icon: Icon,
  target,
  suffix = '+',
  label,
  description,
  animate,
  loading,
  dark,
}: MetricCardProps) {
  const displayValue = useCountUp(target, animate && !loading);

  return (
    <div
      className={`print-avoid-break group rounded-[20px] p-6 sm:p-7 border transition-all duration-200 hover:-translate-y-1 ${
        dark
          ? 'bg-[#0B1F4B]/65 backdrop-blur-md border-white/25 hover:border-[#FF8A00]/80 shadow-[0_12px_28px_-10px_rgba(2,6,23,0.6)]'
          : 'bg-white dark:bg-[#0E1E3C] border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13]'
      }`}
    >
      <div className="flex items-center justify-between gap-4 mb-5">
        <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-4px_rgba(255,106,19,0.5)]">
          <Icon className="w-6 h-6" />
        </span>
      </div>

      {loading ? (
        <div
          aria-hidden="true"
          className={`h-12 w-28 rounded-lg animate-pulse motion-reduce:animate-none ${
            dark ? 'bg-white/10' : 'bg-[#EEF3F9] dark:bg-white/10'
          }`}
        />
      ) : (
        <p
          className={`font-heading text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums leading-none ${
            dark ? 'text-white' : 'text-[#0B1F4B] dark:text-white'
          }`}
        >
          <span>{displayValue.toLocaleString('en-IN')}</span>
          {suffix && <span className="text-[#FF6A13] ml-0.5">{suffix}</span>}
        </p>
      )}

      <h3
        className={`mt-3 font-heading text-lg font-extrabold leading-snug transition-colors ${
          dark
            ? 'text-white group-hover:text-[#FF8A00]'
            : 'text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13]'
        }`}
      >
        {label}
      </h3>
      <p
        className={`mt-1.5 text-sm leading-relaxed ${
          dark ? 'text-[#CBD5E1]' : 'text-[#475569] dark:text-[#CBD5E1]'
        }`}
      >
        {description}
      </p>
    </div>
  );
}

interface LiveProjectMetricsProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function LiveProjectMetrics({
  variant = 'light',
  className = '',
}: LiveProjectMetricsProps) {
  const { lang } = useSite();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<PublicMetricsResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/public/metrics', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Metrics fetch failed'))))
      .then((data: PublicMetricsResponse) => {
        if (
          typeof data?.completedProjects === 'number' &&
          typeof data?.happyClients === 'number' &&
          typeof data?.yearsOfExperience === 'number'
        ) {
          setMetrics(data);
        }
      })
      .catch(() => {
        // Silently degrade if network is unavailable
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting || entry.intersectionRatio > 0)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!loading && !metrics) {
    return null;
  }

  const dark = variant === 'dark';

  const items = [
    {
      key: 'completedProjects',
      icon: Briefcase,
      target: metrics?.completedProjects ?? 0,
      label: lang === 'hi' ? 'पूर्ण प्रोजेक्ट्स' : 'Completed Projects',
      description:
        lang === 'hi'
          ? 'वेबसाइट, सॉफ्टवेयर, मोबाइल ऐप और तकनीकी डिलीवरी का ट्रैक रिकॉर्ड।'
          : 'Websites, custom software, mobile apps, and IT deployments delivered with precision.',
    },
    {
      key: 'happyClients',
      icon: Users,
      target: metrics?.happyClients ?? 0,
      label: lang === 'hi' ? 'संतुष्ट ग्राहक' : 'Happy Clients',
      description:
        lang === 'hi'
          ? 'स्थानीय व्यवसाय, स्कूल, होटल और उद्यम जो हमारे साथ जुड़े हैं।'
          : 'Businesses, institutions, and regional entrepreneurs partnering with HK COMPUTERS.',
    },
    {
      key: 'yearsOfExperience',
      icon: Award,
      target: metrics?.yearsOfExperience ?? 0,
      label: lang === 'hi' ? 'वर्षों का अनुभव' : 'Years of Experience',
      description:
        lang === 'hi'
          ? 'वेब इंजीनियरिंग, डिजिटल ग्रोथ और हार्डवेयर IT सहायता में निरंतर अनुभव।'
          : 'Dedicated engineering experience across web development, growth, and IT support.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-label={lang === 'hi' ? 'लाइव प्रोजेक्ट मेट्रिक्स' : 'Live Project Metrics'}
      className={`${
        dark
          ? 'relative overflow-hidden bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#132F73] text-white'
          : 'bg-[#F4F7FC] dark:bg-[#071124]'
      } py-12 lg:py-16 ${className}`}
    >
      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-9">
          <div className="inline-flex items-center gap-3 text-[#FF6A13] font-heading font-bold text-sm sm:text-[15px]">
            <span className="w-8 sm:w-10 h-[2px] rounded-full bg-gradient-to-r from-transparent to-[#FF6A13]" />
            <span>{lang === 'hi' ? 'हमारा प्रभाव और अनुभव' : 'Delivery Track Record'}</span>
            <span className="w-8 sm:w-10 h-[2px] rounded-full bg-gradient-to-l from-transparent to-[#FF6A13]" />
          </div>
          <h2
            className={`mt-1.5 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-[#0B1F4B] dark:text-white'
            }`}
          >
            {lang === 'hi' ? (
              <>
                विश्वास और परिणामों का <span className="text-[#FF6A13]">जीवंत प्रमाण</span>
              </>
            ) : (
              <>
                Built on Consistent Delivery &amp;{' '}
                <span className="text-[#FF6A13]">Long-Term Trust</span>
              </>
            )}
          </h2>
          <p
            className={`mt-2 text-sm sm:text-[15px] ${
              dark ? 'text-[#CBD5E1]' : 'text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            {lang === 'hi'
              ? 'हमारे लाइव प्रोजेक्ट और क्लाइंट रिकॉर्ड से सीधे अपडेट होने वाले आंकड़े।'
              : 'Live counts synced directly with our studio project and client delivery records.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item) => (
            <MetricCard
              key={item.key}
              icon={item.icon}
              target={item.target}
              label={item.label}
              description={item.description}
              animate={inView}
              loading={loading}
              dark={dark}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

import React, { useId, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { useToast } from './DesignSystem.tsx';

interface NewsletterSubscriptionProps {
  variant?: 'footer' | 'card';
  sourcePage?: string;
  className?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterSubscription({
  variant = 'card',
  sourcePage,
  className = '',
}: NewsletterSubscriptionProps) {
  const { lang, path } = useSite();
  const { pushToast } = useToast();
  const inputId = useId();
  const errorId = useId();
  const hintId = useId();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'subscribed' | 'already'>('idle');
  const [confirmedEmail, setConfirmedEmail] = useState('');

  const resolvedSource = sourcePage || path || '/';

  const validateEmail = (value: string): string => {
    const cleaned = value.trim().toLowerCase();
    if (!cleaned) {
      return lang === 'hi'
        ? 'कृपया अपना ईमेल पता दर्ज करें।'
        : 'Please enter your email address.';
    }
    if (cleaned.length > 160 || !EMAIL_PATTERN.test(cleaned)) {
      return lang === 'hi'
        ? 'कृपया एक मान्य ईमेल पता दर्ज करें (जैसे name@example.com)।'
        : 'Please enter a valid email address (e.g., name@example.com).';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    const validationError = validateEmail(cleaned);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleaned,
          sourcePage: resolvedSource,
          lang,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          data.error ||
            (lang === 'hi'
              ? 'सदस्यता दर्ज नहीं हो सकी। कृपया पुनः प्रयास करें।'
              : 'Could not complete subscription. Please try again.')
        );
      } else {
        const nextStatus = data.alreadySubscribed ? 'already' : 'subscribed';
        setStatus(nextStatus);
        setConfirmedEmail(cleaned);
        setEmail('');
        pushToast(
          nextStatus === 'already'
            ? lang === 'hi'
              ? 'यह ईमेल पहले से ही हमारे न्यूज़लेटर से जुड़ा है।'
              : 'This email is already subscribed to HK COMPUTERS updates.'
            : lang === 'hi'
            ? 'धन्यवाद! आप HK COMPUTERS न्यूज़लेटर से जुड़ गए हैं।'
            : 'Thank you! You are subscribed to HK COMPUTERS updates.',
          'success'
        );
      }
    } catch {
      setError(
        lang === 'hi'
          ? 'नेटवर्क त्रुटि। कृपया कुछ देर बाद पुनः प्रयास करें।'
          : 'Connection error. Please try again shortly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStatus('idle');
    setConfirmedEmail('');
    setError('');
  };

  if (variant === 'footer') {
    return (
      <section
        aria-label={lang === 'hi' ? 'न्यूज़लेटर सदस्यता' : 'Newsletter subscription'}
        className={`no-print rounded-2xl bg-white/[0.06] border border-white/14 p-5 sm:p-6 lg:p-7 ${className}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          {/* Left copy matching V3 Contact icon language */}
          <div className="lg:col-span-6 flex items-start gap-4">
            <span className="w-11 h-11 rounded-full bg-[#FF7A00] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-4px_rgba(255,122,0,0.48)]">
              <Mail className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-base sm:text-lg font-extrabold text-white leading-snug">
                {lang === 'hi'
                  ? 'उपयोगी तकनीकी और बिज़नेस टिप्स पाएं'
                  : 'Get Practical Tech & Business Updates'}
              </h3>
              <p className="mt-1 text-sm text-[#CBD5E1] leading-relaxed">
                {lang === 'hi'
                  ? 'वेबसाइट, लोकल SEO, डेटा सुरक्षा और नए गाइड सीधे अपने ईमेल पर पाएं — कोई स्पैम नहीं।'
                  : 'Occasional guides on websites, SEO, and IT care delivered to your inbox—zero spam.'}
              </p>
            </div>
          </div>

          {/* Right single-row input + orange CTA */}
          <div className="lg:col-span-6">
            {status !== 'idle' ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-xl bg-[#15803D]/20 border border-[#4ADE80]/35 text-sm text-white"
              >
                <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5 sm:mt-0" />
                  <span className="leading-snug">
                    {status === 'already'
                      ? lang === 'hi'
                        ? `${confirmedEmail} पहले से ही हमारे न्यूज़लेटर में पंजीकृत है।`
                        : `${confirmedEmail} is already subscribed to our newsletter.`
                      : lang === 'hi'
                      ? 'धन्यवाद! आपकी न्यूज़लेटर सदस्यता सफलतापूर्वक दर्ज हो गई है।'
                      : 'Subscribed! Thank you for joining HK COMPUTERS updates.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-bold text-[#FDBA74] hover:text-white underline underline-offset-2 shrink-0 self-start sm:self-center cursor-pointer"
                >
                  {lang === 'hi' ? 'अन्य ईमेल जोड़ें' : 'Add another'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor={inputId} className="sr-only">
                    {lang === 'hi' ? 'ईमेल पता' : 'Email Address'}
                  </label>
                  <input
                    id={inputId}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    placeholder={
                      lang === 'hi' ? 'आपका ईमेल पता (name@example.com)' : 'Enter your email address'
                    }
                    className={`flex-1 min-w-0 min-h-[46px] px-4 rounded-xl text-sm bg-white/10 text-white placeholder:text-[#CBD5E1]/85 border outline-none transition-colors ${
                      error
                        ? 'border-[#FCA5A5] ring-2 ring-[#FCA5A5]/25'
                        : 'border-white/22 focus:border-[#FF7A00] focus:bg-white/14'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="hk-btn-primary min-h-[46px] px-5 py-3 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? lang === 'hi'
                          ? 'जुड़ रहे हैं...'
                          : 'Subscribing...'
                        : lang === 'hi'
                        ? 'सब्सक्राइब करें'
                        : 'Subscribe'}
                    </span>
                    {!submitting && <ArrowRight className="w-4 h-4 shrink-0" />}
                  </button>
                </div>
                {error && (
                  <p
                    id={errorId}
                    role="alert"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#FCA5A5] font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Blog List & Blog Detail Variant — Matches HomePage rounded-[20px] White Card seamlessly
  return (
    <section
      aria-label={lang === 'hi' ? 'न्यूज़लेटर सदस्यता' : 'Newsletter subscription'}
      className={`no-print bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 sm:p-8 ${className}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: Solid Orange Gradient Circular Icon + Unboxed Kicker + Clear Copy */}
        <div className="lg:col-span-6 flex items-start gap-4">
          <span className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-4px_rgba(255,106,19,0.55)]">
            <Mail className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#FF6A13]">
              {lang === 'hi' ? 'न्यूज़लेटर' : 'Newsletter'}
            </p>
            <h2 className="mt-1 font-heading text-xl sm:text-2xl font-extrabold text-[#0B1F4B] dark:text-white leading-snug">
              {lang === 'hi'
                ? 'नए तकनीकी लेख और बिज़नेस टिप्स ईमेल पर पाएं'
                : 'Get New Tech Guides & Updates by Email'}
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {lang === 'hi'
                ? 'वेबसाइट, SEO, लैपटॉप मेंटेनेंस और डेटा सुरक्षा से जुड़े उपयोगी लेख पढ़ें — जब भी नया गाइड प्रकाशित हो।'
                : 'Receive practical guides on web design, SEO, laptop care, and data safety whenever we publish.'}
            </p>
          </div>
        </div>

        {/* Right: Clean Contact-Matched Input + Validation + Confirmation */}
        <div className="lg:col-span-6">
          {status !== 'idle' ? (
            <div
              role="status"
              aria-live="polite"
              className="p-5 rounded-xl bg-[#F0FDF4] dark:bg-[#13264A] border border-[#BBF7D0] dark:border-white/15 space-y-2"
            >
              <div className="flex items-center gap-2 text-[#15803D] dark:text-[#4ADE80] font-bold text-sm sm:text-base">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  {status === 'already'
                    ? lang === 'hi'
                      ? 'यह ईमेल पहले से ही सब्सक्राइब है'
                      : 'Already Subscribed'
                    : lang === 'hi'
                    ? 'सदस्यता सफलतापूर्वक दर्ज हो गई!'
                    : 'Subscription Confirmed!'}
                </span>
              </div>
              <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                {status === 'already'
                  ? lang === 'hi'
                    ? `${confirmedEmail} पहले से ही HK COMPUTERS के न्यूज़लेटर में जुड़ा हुआ है।`
                    : `${confirmedEmail} is already on the HK COMPUTERS newsletter list.`
                  : lang === 'hi'
                  ? `धन्यवाद! हमारे नए लेख और उपयोगी गाइड ${confirmedEmail} पर भेजे जाएंगे।`
                  : `Thank you! We will send new articles and practical IT guides to ${confirmedEmail}.`}
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-[#0B1F4D] dark:text-white hover:text-[#FF7A00] underline underline-offset-2 cursor-pointer"
              >
                {lang === 'hi' ? 'दूसरा ईमेल पता जोड़ें' : 'Subscribe another email'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
              <label
                htmlFor={inputId}
                className="block text-sm font-bold text-[#0B1F4D] dark:text-[#F1F5F9]"
              >
                {lang === 'hi' ? 'आपका ईमेल पता' : 'Email Address'}
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id={inputId}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? errorId : hintId}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={lang === 'hi' ? 'name@example.com' : 'you@example.com'}
                  className={`flex-1 min-w-0 min-h-[48px] px-4 rounded-xl border bg-[#F8FAFC] dark:bg-[#0A1730] text-sm text-[#0B1F4D] dark:text-white placeholder:text-[#64748B] focus:outline-none transition-colors ${
                    error
                      ? 'border-[#DC2626] focus:border-[#DC2626]'
                      : 'border-[#CBD5E1] dark:border-white/18 focus:border-[#FF7A00]'
                  }`}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="hk-btn-primary min-h-[48px] px-6 py-3 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {submitting
                      ? lang === 'hi'
                        ? 'जुड़ रहे हैं...'
                        : 'Subscribing...'
                      : lang === 'hi'
                      ? 'सब्सक्राइब करें'
                      : 'Subscribe'}
                  </span>
                  {!submitting && <ArrowRight className="w-4 h-4 shrink-0" />}
                </button>
              </div>
              {error ? (
                <p
                  id={errorId}
                  role="alert"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#DC2626] dark:text-[#FCA5A5] font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </p>
              ) : (
                <p id={hintId} className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {lang === 'hi'
                    ? 'हम स्पैम नहीं भेजते और आपका ईमेल किसी के साथ साझा नहीं करते।'
                    : 'No spam—unsubscribe anytime. Your email is never shared.'}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

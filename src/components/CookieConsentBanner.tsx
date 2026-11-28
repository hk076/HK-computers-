import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t } from '../data/translations.ts';

const STORAGE_KEY = 'hk_cookie_consent_v1';

export interface CookieConsentPreference {
  essential: true;
  analytics: boolean;
  preferences: boolean;
  choice: 'accepted' | 'essential' | 'custom';
  decidedAt: string;
}

export function readCookieConsent(): CookieConsentPreference | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentPreference>;
    if (
      parsed &&
      parsed.essential === true &&
      typeof parsed.analytics === 'boolean' &&
      typeof parsed.preferences === 'boolean' &&
      (parsed.choice === 'accepted' || parsed.choice === 'essential' || parsed.choice === 'custom')
    ) {
      return parsed as CookieConsentPreference;
    }
    return null;
  } catch {
    return null;
  }
}

function saveCookieConsent(pref: CookieConsentPreference): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pref));
  } catch {
    // Ignore storage quota / private mode restrictions gracefully
  }
}

interface CookieConsentBannerProps {
  /** External trigger counter allowing footer "Cookie Settings" to reopen preferences */
  reopenSignal?: number;
  /** Notifies parent layout when banner visibility changes so mobile floating controls never overlap */
  onVisibilityChange?: (visible: boolean) => void;
}

export function CookieConsentBanner({
  reopenSignal = 0,
  onVisibilityChange,
}: CookieConsentBannerProps) {
  const { lang, navigate } = useSite();
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [preferencesEnabled, setPreferencesEnabled] = useState(true);

  // Show only once on initial visit if no preference is stored in localStorage
  useEffect(() => {
    const existing = readCookieConsent();
    if (existing) {
      setAnalyticsEnabled(existing.analytics);
      setPreferencesEnabled(existing.preferences);
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, []);

  // Allow explicit reopen via footer Cookie Settings link
  useEffect(() => {
    if (reopenSignal <= 0) return;
    const existing = readCookieConsent();
    if (existing) {
      setAnalyticsEnabled(existing.analytics);
      setPreferencesEnabled(existing.preferences);
    }
    setShowCustomize(true);
    setVisible(true);
  }, [reopenSignal]);

  useEffect(() => {
    onVisibilityChange?.(visible);
  }, [visible, onVisibilityChange]);

  const commitPreference = (
    choice: CookieConsentPreference['choice'],
    analytics: boolean,
    preferences: boolean
  ) => {
    saveCookieConsent({
      essential: true,
      analytics,
      preferences,
      choice,
      decidedAt: new Date().toISOString(),
    });
    setAnalyticsEnabled(analytics);
    setPreferencesEnabled(preferences);
    setShowCustomize(false);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          role="dialog"
          aria-live="polite"
          aria-label={lang === 'hi' ? 'कुकी सहमति सूचना' : 'Cookie consent notice'}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="no-print fixed bottom-4 inset-x-3 sm:inset-x-auto md:bottom-6 sm:left-6 sm:w-[430px] z-40"
        >
          <div className="rounded-2xl bg-white dark:bg-[#0E1E3C] border border-[#0B1F4D]/15 dark:border-white/15 border-t-[3px] border-t-[#0B1F4D] dark:border-t-[#FF7A00] shadow-[0_22px_50px_-14px_rgba(7,21,46,0.3)] dark:shadow-[0_26px_56px_-14px_rgba(2,6,23,0.82)] overflow-hidden">
            <div className="p-5">
              {/* Header Row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#0B1F4D] dark:bg-[#FF7A00]/18 text-[#FF7A00] flex items-center justify-center shrink-0">
                    <Cookie className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-extrabold text-[#0B1F4D] dark:text-white leading-snug">
                      {lang === 'hi' ? 'कुकी और गोपनीयता विकल्प' : 'Cookie & Privacy Notice'}
                    </h2>
                    <p className="text-xs font-semibold text-[#5B6B82] dark:text-[#CBD5E1]">
                      HK COMPUTERS
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => commitPreference('essential', false, true)}
                  aria-label={
                    lang === 'hi'
                      ? 'केवल आवश्यक कुकीज़ के साथ बंद करें'
                      : 'Dismiss and keep essential cookies only'
                  }
                  className="p-1.5 rounded-lg text-[#5B6B82] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white hover:bg-[#F7F9FC] dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Description */}
              <p className="mt-3 text-sm text-[#5B6B82] dark:text-[#CBD5E1] leading-relaxed">
                {lang === 'hi' ? (
                  <>
                    हम भाषा पसंद याद रखने और वेबसाइट अनुभव बेहतर बनाने के लिए आवश्यक कुकीज़ का उपयोग करते हैं। अधिक जानकारी के लिए हमारी{' '}
                    <a
                      href="/privacy-policy"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/privacy-policy');
                      }}
                      className="font-semibold text-[#0B1F4D] dark:text-white underline decoration-[#FF7A00]/70 underline-offset-2 hover:text-[#FF7A00] transition-colors"
                    >
                      {t(UI_TEXT.common.privacyPolicy, lang)}
                    </a>{' '}
                    देखें।
                  </>
                ) : (
                  <>
                    We use essential cookies to remember your language preference and deliver a fast, reliable browsing experience. Read our{' '}
                    <a
                      href="/privacy-policy"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/privacy-policy');
                      }}
                      className="font-semibold text-[#0B1F4D] dark:text-white underline decoration-[#FF7A00]/70 underline-offset-2 hover:text-[#FF7A00] transition-colors"
                    >
                      {t(UI_TEXT.common.privacyPolicy, lang)}
                    </a>{' '}
                    for details.
                  </>
                )}
              </p>

              {/* Expandable Granular Preferences */}
              <AnimatePresence initial={false}>
                {showCustomize && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-[#E5EAF2] dark:border-white/12 space-y-3">
                      <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#F7F9FC] dark:bg-[#0A1730] border border-[#E5EAF2] dark:border-white/12">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0B1F4D] dark:text-white flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-[#FF7A00] shrink-0" />
                            <span>
                              {lang === 'hi' ? 'आवश्यक कुकीज़' : 'Essential Cookies'}
                            </span>
                          </p>
                          <p className="mt-0.5 text-sm text-[#5B6B82] dark:text-[#CBD5E1] leading-snug">
                            {lang === 'hi'
                              ? 'सुरक्षा, नेविगेशन और फॉर्म कार्यक्षमता के लिए अनिवार्य।'
                              : 'Required for core site security, routing, and forms.'}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#0B1F4D] dark:text-white bg-white dark:bg-[#13264A] border border-[#E5EAF2] dark:border-white/14 px-2.5 py-1 rounded-md shrink-0">
                          {lang === 'hi' ? 'सदैव चालू' : 'Always On'}
                        </span>
                      </div>

                      <label className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white dark:bg-[#0A1730] border border-[#E5EAF2] dark:border-white/12 hover:border-[#0B1F4D]/25 dark:hover:border-[#FF7A00]/45 cursor-pointer transition-colors">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0B1F4D] dark:text-white">
                            {lang === 'hi' ? 'भाषा व अनुभव प्राथमिकता' : 'Language & Preferences'}
                          </p>
                          <p className="mt-0.5 text-sm text-[#5B6B82] dark:text-[#CBD5E1] leading-snug">
                            {lang === 'hi'
                              ? 'आपकी English / हिंदी भाषा पसंद सुरक्षित रखता है।'
                              : 'Remembers your English / Hindi language selection.'}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={preferencesEnabled}
                          onChange={(e) => setPreferencesEnabled(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-[#FF7A00] rounded cursor-pointer shrink-0"
                        />
                      </label>

                      <label className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white dark:bg-[#0A1730] border border-[#E5EAF2] dark:border-white/12 hover:border-[#0B1F4D]/25 dark:hover:border-[#FF7A00]/45 cursor-pointer transition-colors">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0B1F4D] dark:text-white">
                            {lang === 'hi' ? 'प्रदर्शन एनालिटिक्स' : 'Performance Analytics'}
                          </p>
                          <p className="mt-0.5 text-sm text-[#5B6B82] dark:text-[#CBD5E1] leading-snug">
                            {lang === 'hi'
                              ? 'पेज गति और उपयोगिता सुधारने में मदद करता है।'
                              : 'Helps us understand page speed and improve usability.'}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={analyticsEnabled}
                          onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-[#FF7A00] rounded cursor-pointer shrink-0"
                        />
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Actions */}
              <div className="mt-4 pt-3.5 border-t border-[#E5EAF2] dark:border-white/12 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCustomize((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B6B82] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#FF7A00]" />
                  <span>
                    {showCustomize
                      ? lang === 'hi'
                        ? 'विकल्प छुपाएं'
                        : 'Hide Options'
                      : lang === 'hi'
                      ? 'पसंद चुनें'
                      : 'Customize'}
                  </span>
                </button>

                <div className="flex items-center gap-2 ml-auto">
                  {showCustomize ? (
                    <button
                      type="button"
                      onClick={() =>
                        commitPreference('custom', analyticsEnabled, preferencesEnabled)
                      }
                      className="px-4 py-2 rounded-lg bg-[#0B1F4D] dark:bg-[#FF7A00] hover:bg-[#07152E] dark:hover:bg-[#E56C00] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {lang === 'hi' ? 'पसंद सहेजें' : 'Save Preferences'}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => commitPreference('essential', false, true)}
                        className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#13264A] border border-[#0B1F4D]/20 dark:border-white/16 hover:border-[#0B1F4D]/45 dark:hover:border-[#FF7A00]/60 hover:bg-[#F7F9FC] dark:hover:bg-[#19305C] text-[#0B1F4D] dark:text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        {lang === 'hi' ? 'केवल आवश्यक' : 'Essential Only'}
                      </button>
                      <button
                        type="button"
                        onClick={() => commitPreference('accepted', true, true)}
                        className="px-4 py-2 rounded-lg bg-[#0B1F4D] dark:bg-[#FF7A00] hover:bg-[#07152E] dark:hover:bg-[#E56C00] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                      >
                        {lang === 'hi' ? 'सभी स्वीकारें' : 'Accept All'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

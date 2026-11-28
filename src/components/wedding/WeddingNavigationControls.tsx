import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext.tsx';
import { wt, type StudioUiLang } from '../../data/weddingI18n.ts';

export interface WeddingBreadcrumbItem {
  label: string;
  onClick?: () => void;
  active?: boolean;
}

interface WeddingLanguageSwitcherProps {
  /** 'site' syncs with global SiteContext lang; 'controlled' uses value/onChange (e.g. inside an invitation) */
  mode?: 'site' | 'controlled';
  value?: 'en' | 'hi' | 'bilingual';
  onChange?: (next: 'en' | 'hi' | 'bilingual') => void;
  showBilingual?: boolean;
  tone?: 'dark' | 'light';
  dark?: boolean;
  compact?: boolean;
}

/**
 * Prominent 🇮🇳 हिंदी | ENGLISH language switcher for Wedding Studio UI & Invitations.
 */
export function WeddingLanguageSwitcher({
  mode = 'site',
  value,
  onChange,
  showBilingual = false,
  tone,
  dark,
  compact = false,
}: WeddingLanguageSwitcherProps) {
  const resolvedTone: 'dark' | 'light' = tone ?? (dark === false ? 'light' : 'dark');
  const { lang, setLang } = useSite();
  const activeVal: 'en' | 'hi' | 'bilingual' =
    mode === 'controlled' ? value || 'en' : lang === 'hi' ? 'hi' : 'en';

  const handleSelect = (next: 'en' | 'hi' | 'bilingual') => {
    if (mode === 'controlled') {
      onChange?.(next);
    } else {
      setLang(next === 'hi' ? 'hi' : 'en');
    }
  };

  const containerCls =
    resolvedTone === 'dark'
      ? 'bg-[#2A1722] border border-[#C6A15B]/45 text-[#E9D9B8]'
      : 'bg-[#F4EEE4] dark:bg-white/10 border border-[#C6A15B]/45 text-[#241B19] dark:text-[#E9D9B8]';

  const activeCls = 'bg-[#C6A15B] text-[#21131B] shadow-sm font-bold';
  const inactiveCls =
    resolvedTone === 'dark'
      ? 'text-[#E9D9B8]/85 hover:text-white'
      : 'text-[#241B19]/75 dark:text-[#E9D9B8]/80 hover:text-[#241B19] dark:hover:text-white';

  const padCls = compact ? 'px-2.5 py-1 text-[11px] min-h-[34px]' : 'px-3 py-1.5 text-xs min-h-[38px]';

  return (
    <div
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-full shrink-0 ${containerCls}`}
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => handleSelect('hi')}
        aria-pressed={activeVal === 'hi'}
        className={`inline-flex items-center gap-1 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ws-font-hi ${padCls} ${
          activeVal === 'hi' ? activeCls : inactiveCls
        }`}
      >
        <span aria-hidden="true">🇮🇳</span>
        <span>हिंदी</span>
      </button>
      <span
        className={`text-[10px] select-none px-0.5 ${
          resolvedTone === 'dark' ? 'text-[#C6A15B]/50' : 'text-[#9A6B2F]/40'
        }`}
        aria-hidden="true"
      >
        |
      </span>
      <button
        type="button"
        onClick={() => handleSelect('en')}
        aria-pressed={activeVal === 'en'}
        className={`inline-flex items-center rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ${padCls} ${
          activeVal === 'en' ? activeCls : inactiveCls
        }`}
      >
        ENGLISH
      </button>
      {showBilingual ? (
        <>
          <span
            className={`text-[10px] select-none px-0.5 ${
              resolvedTone === 'dark' ? 'text-[#C6A15B]/50' : 'text-[#9A6B2F]/40'
            }`}
            aria-hidden="true"
          >
            |
          </span>
          <button
            type="button"
            onClick={() => handleSelect('bilingual')}
            aria-pressed={activeVal === 'bilingual'}
            className={`inline-flex items-center rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ${padCls} ${
              activeVal === 'bilingual' ? activeCls : inactiveCls
            }`}
          >
            हिंदी + EN
          </button>
        </>
      ) : null}
    </div>
  );
}

interface WeddingBackBarProps {
  onBack: () => void;
  backLabel?: string;
  breadcrumbs?: WeddingBreadcrumbItem[];
  tone?: 'dark' | 'light';
  dark?: boolean;
  rightSlot?: React.ReactNode;
  showLangSwitcher?: boolean;
  className?: string;
}

/**
 * Consistent, premium Back button + breadcrumb navigation bar across all
 * Wedding Studio stages (Select Template -> Customize -> Preview -> Package -> Checkout -> Guest Dashboard).
 */
export function WeddingBackBar({
  onBack,
  backLabel,
  breadcrumbs = [],
  tone,
  dark,
  rightSlot,
  showLangSwitcher = true,
  className = '',
}: WeddingBackBarProps) {
  const resolvedTone: 'dark' | 'light' = tone ?? (dark === false ? 'light' : 'dark');
  const { lang } = useSite();
  const uiLang: StudioUiLang = lang === 'hi' ? 'hi' : 'en';
  const resolvedLabel = backLabel || wt('back', uiLang);

  const btnCls =
    resolvedTone === 'dark'
      ? 'bg-white/10 hover:bg-[#C6A15B] text-[#FAF7F2] hover:text-[#21131B] border border-[#C6A15B]/40'
      : 'bg-white dark:bg-[#21131B] hover:bg-[#21131B] hover:text-[#FAF7F2] dark:hover:bg-[#C6A15B] dark:hover:text-[#21131B] text-[#241B19] dark:text-[#FAF7F2] border border-[#C6A15B]/45 shadow-xs';

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2.5 ${className}`}
      role="region"
      aria-label="Step navigation"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onBack}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 ${btnCls}`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{resolvedLabel}</span>
        </button>

        {breadcrumbs.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="hidden sm:flex items-center gap-1 text-xs min-w-0 overflow-x-auto"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 ? (
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 ${
                        resolvedTone === 'dark' ? 'text-[#C6A15B]/55' : 'text-[#9A6B2F]/50'
                      }`}
                    />
                  ) : null}
                  {crumb.onClick && !isLast ? (
                    <button
                      type="button"
                      onClick={crumb.onClick}
                      className={`cursor-pointer whitespace-nowrap hover:underline ${
                        resolvedTone === 'dark'
                          ? 'text-[#E9D9B8]/75 hover:text-[#FAF7F2]'
                          : 'text-[#241B19]/65 dark:text-[#E9D9B8]/70 hover:text-[#241B19] dark:hover:text-white'
                      }`}
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span
                      className={`whitespace-nowrap truncate ${
                        crumb.active || isLast
                          ? resolvedTone === 'dark'
                            ? 'text-[#E9D9B8] font-semibold'
                            : 'text-[#4A1726] dark:text-[#E9D9B8] font-semibold'
                          : resolvedTone === 'dark'
                            ? 'text-[#E9D9B8]/65'
                            : 'text-[#241B19]/60 dark:text-[#E9D9B8]/65'
                      }`}
                    >
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        ) : null}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {rightSlot}
        {showLangSwitcher ? <WeddingLanguageSwitcher tone={resolvedTone} compact /> : null}
      </div>
    </div>
  );
}

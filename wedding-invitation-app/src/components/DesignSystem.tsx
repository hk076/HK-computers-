import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Info,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

/* ==========================================================================
   1. BUTTONS (Primary, Secondary, Outline, Ghost, WhatsApp, Danger, Icon)
   ========================================================================== */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'whatsapp'
  | 'danger'
  | 'glass';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon';

const BTN_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'hk-btn-primary text-white font-semibold',
  secondary: 'hk-btn-navy text-white font-semibold',
  outline:
    'bg-white dark:bg-[#0E1E3C] border border-[#CBD5E1] dark:border-white/20 hover:border-[#0B1F4D] hover:bg-[#F8FAFC] dark:hover:border-[#FF7A00] dark:hover:bg-[#13264A] active:translate-y-px text-[#0B1F4D] dark:text-white font-semibold',
  ghost:
    'bg-transparent hover:bg-[#F1F5F9] dark:hover:bg-white/10 active:bg-[#E2E8F0] text-[#0F172A] dark:text-[#F1F5F9] font-semibold',
  whatsapp:
    'bg-[#15803D] hover:bg-[#166534] active:bg-[#14532D] active:translate-y-px text-white font-semibold shadow-xs',
  danger:
    'bg-[#FEF2F2] dark:bg-[#DC2626]/15 hover:bg-[#DC2626] text-[#DC2626] dark:text-[#FCA5A5] hover:text-white border border-[#DC2626]/25 dark:border-[#DC2626]/40 font-semibold',
  glass:
    'bg-white/10 hover:bg-white/18 active:bg-white/22 border border-white/25 text-white font-semibold',
};

const BTN_SIZES: Record<ButtonSize, string> = {
  xs: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'px-4 py-2 text-xs rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-lg gap-2 min-h-[40px]',
  lg: 'px-6 py-3 text-sm rounded-lg gap-2 min-h-[46px]',
  icon: 'p-2 rounded-lg',
};

export interface DSButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}: DSButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${BTN_VARIANTS[variant]} ${BTN_SIZES[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}

/* ==========================================================================
   2. CARDS (White, Dark, Gradient, Bento, Interactive, Glass, Statistics)
   ========================================================================== */
export type CardVariant =
  | 'white'
  | 'dark'
  | 'gradient'
  | 'bento'
  | 'interactive'
  | 'glass'
  | 'stat';

const CARD_VARIANTS: Record<CardVariant, string> = {
  white: 'bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/12 rounded-xl',
  dark: 'bg-[#0B1F4D] text-white border border-white/12 rounded-xl',
  gradient: 'bg-[#0B1F4D] text-white border border-white/12 rounded-xl',
  bento: 'hk-card-glow bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/12 rounded-xl',
  interactive:
    'hk-card-glow bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/12 rounded-xl cursor-pointer',
  glass: 'hk-glass-dark text-white rounded-xl',
  stat: 'bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/12 rounded-xl p-5',
};

export function Card({
  variant = 'white',
  className = '',
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { variant?: CardVariant }) {
  return (
    <div className={`${CARD_VARIANTS[variant]} ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  accent = 'navy',
}: {
  label: string;
  value: React.ReactNode;
  sublabel?: string;
  icon?: React.ReactNode;
  accent?: 'navy' | 'orange' | 'success';
}) {
  const iconTone =
    accent === 'orange'
      ? 'bg-[#FF7A00]/10 dark:bg-[#FF7A00]/18 text-[#FF7A00]'
      : accent === 'success'
      ? 'bg-[#F0FDF4] dark:bg-[#15803D]/20 text-[#15803D] dark:text-[#4ADE80]'
      : 'bg-[#0B1F4D]/7 dark:bg-white/10 text-[#0B1F4D] dark:text-white';

  return (
    <Card variant="stat" className="flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-[#5B6B82] dark:text-[#CBD5E1]">{label}</p>
        {icon && (
          <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 font-mono text-2xl sm:text-3xl font-extrabold text-[#0B1F4D] dark:text-white tabular-nums tracking-tight">
        {value}
      </p>
      {sublabel && <p className="mt-1.5 text-xs text-[#5B6B82] dark:text-[#CBD5E1] tabular-nums">{sublabel}</p>}
    </Card>
  );
}

/* ==========================================================================
   3. SECTION HEADING
   ========================================================================== */
export function SectionHeading({
  kicker,
  title,
  description,
  action,
  light = false,
  align = 'left',
  className = '',
}: {
  kicker?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  light?: boolean;
  align?: 'left' | 'center';
  className?: string;
}) {
  if (align === 'center') {
    return (
      <div className={`max-w-2xl mx-auto text-center ${className}`}>
        {kicker && (
          <p className="text-sm font-bold tracking-wide text-[#FF7A00] mb-2.5">{kicker}</p>
        )}
        <h2
          className={`text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold tracking-tight leading-[1.15] ${
            light ? 'text-white' : 'text-[#0B1F4D] dark:text-white'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-3.5 text-base leading-relaxed ${
              light ? 'text-[#CBD5E1]' : 'text-[#5B6B82] dark:text-[#CBD5E1]'
            }`}
          >
            {description}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-6 ${className}`}
    >
      <div className="max-w-2xl">
        {kicker && (
          <p className="text-sm font-bold tracking-wide text-[#FF7A00] mb-2.5">{kicker}</p>
        )}
        <h2
          className={`text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold tracking-tight leading-[1.15] ${
            light ? 'text-white' : 'text-[#0B1F4D] dark:text-white'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-3.5 text-base leading-relaxed ${
              light ? 'text-[#CBD5E1]' : 'text-[#5B6B82] dark:text-[#CBD5E1]'
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ==========================================================================
   4. FORM CONTROLS & VALIDATION STATES
   ========================================================================== */
export function FormField({
  label,
  hint,
  error,
  children,
}: {
  label?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-bold text-[#111D35] dark:text-[#F1F5F9]">{label}</label>}
      {children}
      {error ? (
        <p className="text-sm font-medium text-[#DC2626] dark:text-[#FCA5A5] flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-sm text-[#5B6B82] dark:text-[#CBD5E1]">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`hk-input px-3.5 py-2.5 text-sm ${className}`} {...props} />;
}

export function Textarea({
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`hk-input px-3.5 py-2.5 text-sm ${className}`} {...props} />;
}

export function Select({
  className = '',
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`hk-input px-3.5 py-2.5 text-sm bg-white dark:bg-[#0E1E3C] ${className}`} {...props}>
      {children}
    </select>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder = 'Search...',
  dark = false,
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search
        className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
          dark ? 'text-[#CBD5E1]' : 'text-[#5B6B82]'
        }`}
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={
          dark
            ? 'w-full h-12 pl-10 pr-4 text-sm bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-[#CBD5E1] focus:bg-white/15 focus:border-[#FF7A00] focus:outline-none transition-colors'
            : 'hk-input h-12 pl-10 pr-4 text-sm rounded-xl'
        }
      />
    </div>
  );
}

export function StatusBanner({
  tone,
  title,
  message,
  action,
}: {
  tone: 'success' | 'error' | 'info';
  title?: string;
  message: string;
  action?: React.ReactNode;
}) {
  const styles =
    tone === 'success'
      ? 'bg-[#ECFDF5] dark:bg-[#15803D]/20 border-[#15803D]/25 dark:border-[#4ADE80]/30 text-[#14532D] dark:text-[#DCFCE7]'
      : tone === 'error'
      ? 'bg-[#FEF2F2] dark:bg-[#DC2626]/18 border-[#DC2626]/25 dark:border-[#F87171]/35 text-[#991B1B] dark:text-[#FECACA]'
      : 'bg-[#F7F9FC] dark:bg-[#0E1E3C] border-[#E2E8F0] dark:border-white/14 text-[#0B1F4D] dark:text-white';

  const Icon = tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info;
  const iconColor =
    tone === 'success'
      ? 'text-[#15803D] dark:text-[#4ADE80]'
      : tone === 'error'
      ? 'text-[#DC2626] dark:text-[#FCA5A5]'
      : 'text-[#FF7A00]';

  return (
    <div className={`p-4 rounded-xl border flex items-start justify-between gap-3 ${styles}`}>
      <div className="flex items-start gap-2.5">
        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
        <div className="text-sm leading-relaxed">
          {title && <p className="font-bold mb-0.5">{title}</p>}
          <p>{message}</p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ==========================================================================
   5. INTERACTIVE CONTROLS (Tabs, Pagination, Accordion, Modal, Tooltip)
   ========================================================================== */
export function Tabs({
  items,
  active,
  onChange,
  dark = false,
}: {
  items: { value: string; label: string }[];
  active: string;
  onChange: (value: string) => void;
  dark?: boolean;
}) {
  return (
    <div
      className={`flex flex-wrap items-center gap-1 p-1 min-h-12 rounded-xl w-fit ${
        dark
          ? 'hk-glass-dark'
          : 'bg-[#F7F9FC] dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/14'
      }`}
    >
      {items.map((item) => {
        const isActive = item.value === active;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={`h-9 px-3.5 text-sm font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer inline-flex items-center ${
              isActive
                ? dark
                  ? 'bg-[#FF7A00] text-white'
                  : 'bg-[#0B1F4D] dark:bg-[#FF7A00] text-white'
                : dark
                ? 'text-[#CBD5E1] hover:text-white hover:bg-white/10'
                : 'text-[#5B6B82] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white hover:bg-white dark:hover:bg-[#13264A]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={page === n ? 'page' : undefined}
          className={`w-10 h-10 rounded-lg text-sm font-bold tabular-nums transition-colors cursor-pointer ${
            page === n
              ? 'bg-[#0B1F4D] dark:bg-[#FF7A00] text-white'
              : 'bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/14 text-[#0B1F4D] dark:text-white hover:border-[#FF7A00]'
          }`}
        >
          {n}
        </button>
      ))}
    </nav>
  );
}

export function Accordion({
  items,
  defaultOpenId = '',
}: {
  items: { id: string; category?: string; title: string; content: string }[];
  defaultOpenId?: string;
}) {
  const [openId, setOpenId] = useState(defaultOpenId);
  return (
    <div className="divide-y divide-[#E2E8F0] dark:divide-white/12 border border-[#E2E8F0] dark:border-white/12 bg-white dark:bg-[#0E1E3C] rounded-xl px-6">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-5">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? '' : item.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div>
                {item.category && (
                  <p className="text-sm text-[#FF7A00] font-semibold mb-1">{item.category}</p>
                )}
                <h3 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">{item.title}</h3>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-[#FF7A00] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <p className="mt-3 text-sm sm:text-base text-[#5B6B82] dark:text-[#CBD5E1] leading-relaxed">
                    {item.content}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#07152E]/60 backdrop-blur-xs"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#0E1E3C] rounded-xl border border-[#E2E8F0] dark:border-white/14 shadow-[var(--hk-shadow-ambient)] overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-white/12 flex items-center justify-between gap-4">
              <h3 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#5B6B82] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white hover:bg-[#F7F9FC] dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-6 py-5 space-y-3">
              {description && <p className="text-sm text-[#5B6B82] dark:text-[#CBD5E1] leading-relaxed">{description}</p>}
              {children}
            </div>
            {footer && (
              <div className="px-6 py-4 bg-[#F7F9FC] dark:bg-[#0A1730] border-t border-[#E2E8F0] dark:border-white/12 flex items-center justify-end gap-2.5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Tooltip({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <span className="relative group inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-[#07152E] text-white text-[11px] font-medium whitespace-nowrap shadow-lg z-40 border border-white/12"
      >
        {label}
      </span>
    </span>
  );
}

/* ==========================================================================
   6. LOADER, EMPTY STATE & ERROR STATE
   ========================================================================== */
export function Loader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#5B6B82] dark:text-[#CBD5E1]">
      <Loader2 className="w-7 h-7 text-[#FF7A00] animate-spin" />
      <p className="text-xs font-semibold">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Card variant="white" className="p-10 text-center space-y-3">
      {icon && (
        <div className="w-12 h-12 rounded-xl bg-[#F7F9FC] dark:bg-[#13264A] text-[#FF7A00] flex items-center justify-center mx-auto">
          {icon}
        </div>
      )}
      <h3 className="text-base font-extrabold text-[#0B1F4D] dark:text-white">{title}</h3>
      <p className="text-sm text-[#5B6B82] dark:text-[#CBD5E1] max-w-md mx-auto leading-relaxed">{description}</p>
      {action && <div className="pt-2 flex justify-center gap-3">{action}</div>}
    </Card>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="p-6 rounded-xl bg-[#FEF2F2] dark:bg-[#DC2626]/18 border border-[#DC2626]/25 dark:border-[#F87171]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#DC2626] dark:text-[#FCA5A5] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-[#991B1B] dark:text-[#FECACA]">{title}</p>
          <p className="text-xs text-[#991B1B]/80 dark:text-[#FECACA]/85 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

/* ==========================================================================
   7. TOAST NOTIFICATION SYSTEM
   ========================================================================== */
interface ToastEntry {
  id: string;
  tone: 'success' | 'error' | 'info';
  message: string;
}

const ToastContext = createContext<{
  pushToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}>({
  pushToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const pushToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, tone, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const toastContextValue = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={toastContextValue}>
      {children}
      <div
        aria-live="polite"
        className="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-[var(--hk-shadow-floating)] border text-xs font-semibold ${
                toast.tone === 'success'
                  ? 'bg-[#07152E] text-white border-[#16A34A]/40'
                  : toast.tone === 'error'
                  ? 'bg-[#991B1B] text-white border-[#DC2626]'
                  : 'bg-[#0B1F4D] text-white border-white/15'
              }`}
            >
              <span className="flex items-center gap-2">
                {toast.tone === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                ) : toast.tone === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-white shrink-0" />
                ) : (
                  <Info className="w-4 h-4 text-[#FF7A00] shrink-0" />
                )}
                <span>{toast.message}</span>
              </span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== toast.id))}
                className="text-white/65 hover:text-white cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

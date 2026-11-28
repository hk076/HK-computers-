import React from 'react';
import {
  Check,
  Copy,
  FileText,
  Film,
  Image as ImageIcon,
  MessageSquareHeart,
  Phone,
  QrCode,
  RotateCcw,
  Send,
  Share2,
} from 'lucide-react';
import type {
  PublicPersonalizedGuest,
  WeddingEvent,
  WeddingGuestMessage,
  WeddingInvitation,
  WeddingStoryMilestone,
  WeddingTemplate,
} from '../../../types/wedding.ts';
import type { InvitationContentStrings } from '../../../data/weddingI18n.ts';

export type CinemaSkin =
  | 'maroon-stationery'
  | 'floral-editorial'
  | 'palace-scroll'
  | 'minimal-studio'
  | 'cinema-pass';

export interface WeddingCinemaWebsiteProps {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  visibleEvents: WeddingEvent[];
  storyMilestones: WeddingStoryMilestone[];
  personalizedGuest?: PublicPersonalizedGuest | null;
  greetingPrimary?: string | null;
  greetingSecondary?: string | null;
  locale: 'en' | 'hi' | 'bilingual';
  setLocale: (next: 'en' | 'hi' | 'bilingual') => void;
  isHi: boolean;
  isBilingual: boolean;
  strings: InvitationContentStrings;
  displayFont: string;
  groom: string;
  bride: string;
  monogram: string;
  longDate: string;
  dateParts: { day: string; month: string; year: string };
  invitationCopy: string;
  safeMapHref: string;
  primary: string;
  secondary: string;
  instantReveal: boolean;
  compact: boolean;
  musicStartTrigger: number;
  onReplayOpening: () => void;
  countdown: { days: number; hours: number; minutes: number; seconds: number; passed: boolean };
  qrDataUrl: string;
  waShareHref: string;
  copied: boolean;
  onCopyLink: () => void;
  onDownloadQr: () => void;
  onExportPng: () => void;
  onExportPdf: () => void;
  onExportVideo?: () => void;
  exportingPng: boolean;
  exportingPdf: boolean;
  showCountdown: boolean;
  showMaps: boolean;
  showGallery: boolean;
  showRsvp: boolean;
  showWishes: boolean;
  showQr: boolean;
  onLightbox: (img: { url: string; caption: string } | null) => void;
  rsvpState: {
    name: string;
    setName: (v: string) => void;
    phone: string;
    setPhone: (v: string) => void;
    count: number;
    setCount: (v: number) => void;
    attendance: 'attending' | 'not_attending' | 'maybe';
    setAttendance: (v: 'attending' | 'not_attending' | 'maybe') => void;
    note: string;
    setNote: (v: string) => void;
    submitting: boolean;
    feedback: { ok: boolean; text: string } | null;
    onSubmit: (e: React.FormEvent) => void;
  };
  wishState: {
    wishes: WeddingGuestMessage[];
    name: string;
    setName: (v: string) => void;
    text: string;
    setText: (v: string) => void;
    submitting: boolean;
    feedback: { ok: boolean; text: string } | null;
    onSubmit: (e: React.FormEvent) => void;
  };
}

export function formatCinemaDate(iso: string, hi: boolean): string {
  if (!iso) return hi ? 'तिथि शीघ्र घोषित' : 'Date to be announced';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function CinemaTopBar({
  props,
  skin,
}: {
  props: WeddingCinemaWebsiteProps;
  skin: CinemaSkin;
}) {
  const isDark = skin === 'palace-scroll' || skin === 'cinema-pass' || skin === 'maroon-stationery';
  const accent =
    skin === 'minimal-studio'
      ? '#171717'
      : skin === 'floral-editorial'
        ? '#8B4A58'
        : '#D4AF37';
  const barBg =
    skin === 'maroon-stationery'
      ? 'rgba(42, 5, 16, 0.88)'
      : skin === 'palace-scroll'
        ? 'rgba(6, 24, 20, 0.88)'
        : skin === 'cinema-pass'
          ? 'rgba(10, 8, 12, 0.88)'
          : skin === 'minimal-studio'
            ? 'rgba(255, 255, 255, 0.92)'
            : 'rgba(252, 248, 242, 0.9)';
  const borderCol =
    skin === 'minimal-studio'
      ? 'rgba(23,23,23,0.12)'
      : skin === 'floral-editorial'
        ? 'rgba(200,169,110,0.4)'
        : 'rgba(212,175,55,0.34)';

  return (
    <div
      className="sticky top-0 z-30 px-3.5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b backdrop-blur-md"
      style={{ backgroundColor: barBg, borderColor: borderCol }}
    >
      <div className="flex items-center gap-2.5">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold"
          style={{
            borderColor: borderCol,
            color: isDark ? '#F5DE98' : accent,
            fontFamily: props.displayFont,
          }}
        >
          <span>{props.monogram}</span>
        </span>
        <button
          type="button"
          onClick={props.onReplayOpening}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold cursor-pointer min-h-[34px] transition-opacity hover:opacity-80"
          style={{
            borderColor: borderCol,
            color: isDark ? '#F5E8CE' : '#2D2522',
          }}
          title="Replay 3D opening animation"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{props.isHi ? '3D पुनः देखें' : 'Replay 3D'}</span>
        </button>
      </div>

      <div
        className="inline-flex items-center p-0.5 rounded-full border text-[11px] font-semibold"
        style={{
          borderColor: borderCol,
          backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
        }}
      >
        {(
          [
            ['en', 'EN'],
            ['hi', 'हिंदी'],
            ['bilingual', 'EN+हिं'],
          ] as const
        ).map(([code, label]) => {
          const active = props.locale === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => props.setLocale(code)}
              className="px-2.5 py-1 rounded-full transition-colors cursor-pointer min-h-[28px]"
              style={
                active
                  ? {
                      backgroundColor: accent,
                      color: isDark ? '#1A0B0E' : '#FFFFFF',
                    }
                  : { color: isDark ? 'rgba(245,232,206,0.75)' : 'rgba(45,37,34,0.68)' }
              }
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CinemaPersonalizedBanner({
  props,
  skin,
}: {
  props: WeddingCinemaWebsiteProps;
  skin: CinemaSkin;
}) {
  if (!props.personalizedGuest || !props.greetingPrimary) return null;
  const isDark = skin === 'palace-scroll' || skin === 'cinema-pass' || skin === 'maroon-stationery';
  return (
    <div className="px-4 sm:px-8 pt-6 relative z-20">
      <div
        className={`max-w-xl mx-auto px-6 py-4 text-center border backdrop-blur-md shadow-lg ${
          skin === 'minimal-studio' ? 'rounded-none' : 'rounded-2xl'
        }`}
        style={{
          backgroundColor: isDark ? 'rgba(18,12,16,0.72)' : 'rgba(255,255,255,0.88)',
          borderColor: skin === 'minimal-studio' ? '#171717' : 'rgba(212,175,55,0.65)',
          color: isDark ? '#FAF3E6' : '#241B19',
        }}
      >
        <p
          className="text-[10px] font-bold uppercase tracking-[0.28em]"
          style={{ color: skin === 'minimal-studio' ? '#737373' : '#D4AF37' }}
        >
          {props.strings.guestWelcomeEyebrow}
        </p>
        <p className="text-xl sm:text-2xl font-semibold mt-1 ws-font-hi">{props.greetingPrimary}</p>
        {props.greetingSecondary ? (
          <p className="text-xs opacity-80 mt-0.5">{props.greetingSecondary}</p>
        ) : null}
      </div>
    </div>
  );
}

export function CinemaRsvpAndWishes({
  props,
  skin,
}: {
  props: WeddingCinemaWebsiteProps;
  skin: CinemaSkin;
}) {
  const { rsvpState, wishState, isHi, displayFont, showRsvp, showWishes } = props;
  if (!showRsvp && !showWishes) return null;

  const isDark = skin === 'palace-scroll' || skin === 'cinema-pass';
  const isMinimal = skin === 'minimal-studio';
  const accent =
    skin === 'maroon-stationery'
      ? '#5C0F24'
      : skin === 'floral-editorial'
        ? '#8B4A58'
        : skin === 'minimal-studio'
          ? '#171717'
          : '#D4AF37';

  const cardClass =
    skin === 'maroon-stationery'
      ? 'ws-paper-cotton rounded-[28px] border-2 border-[#C89B3C] text-[#2B1117] shadow-[0_28px_60px_-20px_rgba(32,3,11,0.55)]'
      : skin === 'floral-editorial'
        ? 'bg-white/92 backdrop-blur-md rounded-[32px] border border-[#DFB4B0]/70 text-[#2D2522] shadow-[0_24px_60px_-24px_rgba(139,74,88,0.22)]'
        : skin === 'palace-scroll'
          ? 'bg-[#0A2923]/92 backdrop-blur-md rounded-t-[48px] rounded-b-2xl border-2 border-[#DFB958]/70 text-[#FAF3E6] shadow-[0_28px_70px_rgba(0,0,0,0.6)]'
          : skin === 'minimal-studio'
            ? 'bg-[#FFFFFF] rounded-none border border-[#171717]/20 text-[#171717]'
            : 'bg-[#120F16]/90 backdrop-blur-md rounded-3xl border border-[#D4AF37]/45 text-[#F5EFE6] shadow-[0_30px_70px_rgba(0,0,0,0.75)]';

  const inputClass = isMinimal
    ? 'w-full px-0 py-2.5 border-0 border-b border-[#171717]/25 focus:border-[#171717] text-xs sm:text-sm bg-transparent outline-none min-h-[42px]'
    : `w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm min-h-[44px] outline-none ${
        isDark
          ? 'bg-black/25 border-[#D4AF37]/35 text-[#FAF3E6] placeholder:text-[#E8CFA0]/45'
          : 'bg-white/80 border-[#C8A252]/40 text-[#241B19] placeholder:text-[#241B19]/45'
      }`;

  return (
    <div className="space-y-8">
      {showRsvp ? (
        <form onSubmit={rsvpState.onSubmit} className={`${cardClass} p-6 sm:p-10 space-y-5 relative overflow-hidden`}>
          <div className="text-center space-y-1.5">
            <p
              className="text-[10px] font-bold uppercase tracking-[0.32em]"
              style={{ color: isDark ? '#E8C872' : accent }}
            >
              {isHi ? 'कृपया उपस्थिति की पुष्टि करें' : 'KINDLY RESPOND · RSVP'}
            </p>
            <h3 className="text-2xl sm:text-4xl font-semibold" style={{ fontFamily: displayFont }}>
              {isHi ? 'उत्सव में आपकी उपस्थिति' : 'Reserve Your Presence'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={rsvpState.name}
              onChange={(e) => rsvpState.setName(e.target.value)}
              placeholder={isHi ? 'आपका शुभ नाम *' : 'Your Full Name *'}
              className={inputClass}
            />
            <input
              type="tel"
              value={rsvpState.phone}
              onChange={(e) => rsvpState.setPhone(e.target.value)}
              placeholder={isHi ? 'मोबाइल / व्हाट्सएप नंबर' : 'WhatsApp / Mobile Number'}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['attending', isHi ? 'सपरिवार आएंगे' : 'Joyfully Attending'],
                ['maybe', isHi ? 'संभावित' : 'Maybe'],
                ['not_attending', isHi ? 'शुभकामनाएँ' : 'Unable To Attend'],
              ] as const
            ).map(([val, lbl]) => {
              const active = rsvpState.attendance === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => rsvpState.setAttendance(val)}
                  className={`px-2 py-2.5 border text-[11px] font-semibold cursor-pointer min-h-[42px] transition-all ${
                    isMinimal ? 'rounded-none' : 'rounded-xl'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: accent,
                          borderColor: accent,
                          color: isDark ? '#140C0E' : '#FFFFFF',
                        }
                      : {
                          borderColor: isDark ? 'rgba(212,175,55,0.32)' : 'rgba(45,37,34,0.18)',
                          color: isDark ? '#FAF3E6' : '#241B19',
                        }
                  }
                >
                  {lbl}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] opacity-70 mb-1">
                {isHi ? 'सदस्य संख्या' : 'Guests'}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={rsvpState.count}
                onChange={(e) => rsvpState.setCount(Number(e.target.value) || 1)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-[0.2em] opacity-70 mb-1">
                {isHi ? 'आशीर्वाद या संदेश' : 'Blessing or Note'}
              </label>
              <input
                type="text"
                value={rsvpState.note}
                onChange={(e) => rsvpState.setNote(e.target.value)}
                placeholder={isHi ? 'वर-वधू के लिए मंगलकामनाएँ...' : 'Warm wishes for Aarav & Meera...'}
                className={inputClass}
              />
            </div>
          </div>

          {rsvpState.feedback ? (
            <p
              className="text-xs font-semibold text-center py-2.5 px-4 rounded-xl"
              style={{
                backgroundColor: rsvpState.feedback.ok
                  ? 'rgba(22,163,74,0.16)'
                  : 'rgba(225,29,72,0.16)',
                color: rsvpState.feedback.ok ? (isDark ? '#86EFAC' : '#166534') : '#E11D48',
              }}
            >
              {rsvpState.feedback.text}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={rsvpState.submitting}
            className={`w-full inline-flex items-center justify-center gap-2 py-3.5 text-xs font-bold uppercase tracking-[0.22em] cursor-pointer min-h-[48px] disabled:opacity-60 transition-transform hover:brightness-105 ${
              isMinimal ? 'rounded-none' : 'rounded-full'
            }`}
            style={{
              backgroundColor: accent,
              color: isDark ? '#140C0E' : '#FFFFFF',
            }}
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {rsvpState.submitting
                ? isHi
                  ? 'भेजा जा रहा है...'
                  : 'Sending...'
                : isHi
                  ? 'उपस्थिति दर्ज करें (RSVP)'
                  : 'Confirm Attendance'}
            </span>
          </button>
        </form>
      ) : null}

      {showWishes ? (
        <div className="space-y-4">
          <form onSubmit={wishState.onSubmit} className={`${cardClass} p-5 sm:p-6 space-y-3`}>
            <p
              className="text-xs font-semibold flex items-center gap-2"
              style={{ color: isDark ? '#E8C872' : accent }}
            >
              <MessageSquareHeart className="w-4 h-4" />
              <span>{isHi ? 'वर-वधू के लिए आशीर्वाद संदेश' : 'Blessings Wall'}</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={wishState.name}
                onChange={(e) => wishState.setName(e.target.value)}
                placeholder={isHi ? 'आपका नाम' : 'Your Name'}
                className={inputClass}
              />
              <input
                type="text"
                value={wishState.text}
                onChange={(e) => wishState.setText(e.target.value)}
                placeholder={isHi ? 'शुभकामना संदेश लिखें...' : 'Write a heartfelt blessing...'}
                className={`sm:col-span-2 ${inputClass}`}
              />
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              {wishState.feedback ? (
                <span className="text-[11px] font-medium" style={{ color: isDark ? '#E8C872' : accent }}>
                  {wishState.feedback.text}
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={wishState.submitting}
                className={`px-5 py-2 text-xs font-semibold cursor-pointer min-h-[38px] ${
                  isMinimal ? 'rounded-none' : 'rounded-full'
                }`}
                style={{
                  backgroundColor: accent,
                  color: isDark ? '#140C0E' : '#FFFFFF',
                }}
              >
                {isHi ? 'आशीर्वाद भेजें' : 'Post Blessing'}
              </button>
            </div>
          </form>

          {wishState.wishes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {wishState.wishes.slice(0, 4).map((w) => (
                <div key={w.id} className={`${cardClass} p-4 space-y-1.5`}>
                  <p className="text-xs sm:text-sm leading-relaxed italic opacity-90">
                    &ldquo;{w.message}&rdquo;
                  </p>
                  <p
                    className="text-[11px] font-semibold"
                    style={{ color: isDark ? '#E8C872' : accent }}
                  >
                    — {w.guestName}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function CinemaShareFooter({
  props,
  skin,
}: {
  props: WeddingCinemaWebsiteProps;
  skin: CinemaSkin;
}) {
  const isDark = skin === 'maroon-stationery' || skin === 'palace-scroll' || skin === 'cinema-pass';
  const isMinimal = skin === 'minimal-studio';
  const borderCol = isMinimal
    ? 'rgba(23,23,23,0.14)'
    : isDark
      ? 'rgba(212,175,55,0.28)'
      : 'rgba(200,169,110,0.38)';
  const textCol = isDark ? '#FAF3E6' : '#241B19';

  return (
    <footer
      className="px-5 sm:px-10 pt-10 pb-20 border-t text-center space-y-6"
      style={{ borderColor: borderCol, color: textCol }}
    >
      {props.showQr && props.qrDataUrl ? (
        <div className="inline-flex flex-col items-center gap-2 p-4 rounded-2xl bg-white text-[#241B19] border border-[#C8A252]/45 shadow-md">
          <img src={props.qrDataUrl} alt="Wedding Invitation QR Code" className="w-28 h-28" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6B1226]">
            {props.isHi ? 'स्कैन कर निमंत्रण खोलें' : 'Scan To Open Invitation'}
          </span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <a
          href={props.waShareHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#16A34A] text-white text-xs font-semibold min-h-[42px] ${
            isMinimal ? 'rounded-none' : 'rounded-full'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{props.isHi ? 'WhatsApp पर भेजें' : 'Share On WhatsApp'}</span>
        </a>
        <button
          type="button"
          onClick={props.onCopyLink}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 border text-xs font-semibold cursor-pointer min-h-[42px] ${
            isMinimal ? 'rounded-none' : 'rounded-full'
          }`}
          style={{ borderColor: borderCol, color: textCol }}
        >
          {props.copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{props.copied ? 'Link Copied' : 'Copy Link'}</span>
        </button>
        {props.qrDataUrl ? (
          <button
            type="button"
            onClick={props.onDownloadQr}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 border text-xs font-semibold cursor-pointer min-h-[42px] ${
              isMinimal ? 'rounded-none' : 'rounded-full'
            }`}
            style={{ borderColor: borderCol, color: textCol }}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR PNG</span>
          </button>
        ) : null}
        <button
          type="button"
          disabled={props.exportingPng}
          onClick={props.onExportPng}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 border text-xs font-semibold cursor-pointer min-h-[42px] disabled:opacity-60 ${
            isMinimal ? 'rounded-none' : 'rounded-full'
          }`}
          style={{ borderColor: borderCol, color: textCol }}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{props.exportingPng ? 'Creating...' : 'Save Card PNG'}</span>
        </button>
        <button
          type="button"
          disabled={props.exportingPdf}
          onClick={props.onExportPdf}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 border text-xs font-semibold cursor-pointer min-h-[42px] disabled:opacity-60 ${
            isMinimal ? 'rounded-none' : 'rounded-full'
          }`}
          style={{ borderColor: borderCol, color: textCol }}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{props.exportingPdf ? 'Building...' : 'PDF Booklet'}</span>
        </button>
        {props.onExportVideo ? (
          <button
            type="button"
            onClick={props.onExportVideo}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 border text-xs font-semibold cursor-pointer min-h-[42px] ${
              isMinimal ? 'rounded-none' : 'rounded-full'
            }`}
            style={{ borderColor: borderCol, color: textCol }}
          >
            <Film className="w-3.5 h-3.5" />
            <span>{props.isHi ? 'एनिमेटेड वीडियो' : 'Animated Video'}</span>
          </button>
        ) : null}
      </div>

      {props.invitation.whatsappNumber ? (
        <p className="text-[11px] opacity-70 flex items-center justify-center gap-1.5">
          <Phone className="w-3 h-3" />
          <span>Family RSVP Desk: {props.invitation.whatsappNumber}</span>
        </p>
      ) : null}
    </footer>
  );
}

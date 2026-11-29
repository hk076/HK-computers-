import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  MessageSquareHeart,
  Send,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  PublicPersonalizedGuest,
  WeddingGuestMessage,
  WeddingInvitation,
  WeddingTemplate,
} from '../../types/wedding.ts';
import { compileTemplateCodeDocument } from '../../utils/templateCodeEngine.ts';
import type { ExportStudioTab } from './WeddingExportStudioModal.tsx';

export interface CustomCodeTemplateRendererProps {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  personalizedGuest?: PublicPersonalizedGuest | null;
  previewMode?: boolean;
  compact?: boolean;
  canonicalUrl: string;
  qrDataUrl?: string;
  waShareHref: string;
  copied: boolean;
  onCopyLink: () => void;
  onOpenExportStudio: (tab: ExportStudioTab) => void;
  showRsvp: boolean;
  showWishes: boolean;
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

/**
 * Secure Sandboxed Runtime for Admin Template Code Studio Templates.
 * Executes published HTML/CSS/JS inside `<iframe sandbox="allow-scripts">` (NO `allow-same-origin`)
 * so custom animations, 3D envelopes, audio scenes, and typography run smoothly while remaining
 * completely isolated from parent auth cookies, storage, and DOM.
 */
export function CustomCodeTemplateRenderer({
  invitation,
  template,
  personalizedGuest = null,
  previewMode = false,
  compact = false,
  canonicalUrl,
  qrDataUrl,
  waShareHref,
  copied,
  onCopyLink,
  onOpenExportStudio,
  showRsvp,
  showWishes,
  rsvpState,
  wishState,
}: CustomCodeTemplateRendererProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [frameHeight, setFrameHeight] = useState(compact ? 680 : 940);

  const publishedCode = template.publishedCode;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const compiledSrcDoc = useMemo(() => {
    if (!publishedCode) return '';
    return compileTemplateCodeDocument(publishedCode.files, publishedCode.assets || [], {
      invitation,
      template,
      assetBaseUrl: origin,
      staticExportMode: false,
      mode: 'website',
      qrDataUrl,
    });
  }, [publishedCode, invitation, template, origin, qrDataUrl]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) return;
      const data = event.data;
      if (
        data &&
        typeof data === 'object' &&
        (data.source === 'hk-code-studio-runtime' || data.source === 'hk-code-studio-preview')
      ) {
        if (data.type === 'resize' && typeof data.height === 'number' && data.height > 320) {
          setFrameHeight(Math.min(5400, Math.max(compact ? 620 : 760, Math.ceil(data.height) + 24)));
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [compact]);

  if (!publishedCode) {
    return null;
  }

  return (
    <div className="w-full space-y-6 bg-[#0E070B] text-[#FAF5EC]">
      {/* Sandboxed Code Studio Invitation Runtime */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-[#C6A15B]/30 bg-[#0B0609] shadow-2xl">
        <iframe
          ref={iframeRef}
          title={`${invitation.groomName} & ${invitation.brideName} Wedding Invitation`}
          srcDoc={compiledSrcDoc}
          sandbox="allow-scripts"
          className="w-full border-0 block transition-[height] duration-300"
          style={{ height: `${frameHeight}px`, minHeight: compact ? '600px' : '760px' }}
        />
      </div>

      {/* Unified Export, Share & Print Action Bar */}
      <div className="mx-auto max-w-3xl px-4">
        <div className="rounded-2xl border border-[#C6A15B]/30 bg-[#180D14]/95 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#E6C574]">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="font-semibold">
              {template.name} · v{publishedCode.versionNumber}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenExportStudio('png')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#C6A15B]/20 border border-[#C6A15B]/45 text-[#FCE8B2] hover:bg-[#C6A15B]/30 text-xs font-semibold cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Download PNG / JPG</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenExportStudio('pdf')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-[#F6DF98] to-[#C89B3C] text-[#210A10] text-xs font-bold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Print-Ready PDF</span>
            </button>
            <button
              type="button"
              onClick={onCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-[#FAF5EC] hover:bg-white/10 text-xs font-medium cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
            <a
              href={waShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Live Persisted RSVP & Blessings Wall (Outside Sandbox so Database Submissions Stay Secure) */}
      {!compact && (showRsvp || showWishes) ? (
        <div className="mx-auto max-w-3xl px-4 pb-10 grid grid-cols-1 md:grid-cols-2 gap-5">
          {showRsvp ? (
            <form
              onSubmit={rsvpState.onSubmit}
              className="rounded-2xl border border-[#C6A15B]/30 bg-[#170D13] p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-[#E6C574]">
                <Users className="w-4 h-4" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Confirm Attendance (RSVP)</h3>
              </div>
              <input
                type="text"
                required
                value={rsvpState.name}
                onChange={(e) => rsvpState.setName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  value={rsvpState.phone}
                  onChange={(e) => rsvpState.setPhone(e.target.value)}
                  placeholder="Phone (Optional)"
                  className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={rsvpState.count}
                  onChange={(e) => rsvpState.setCount(Number(e.target.value) || 1)}
                  className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>
              <select
                value={rsvpState.attendance}
                onChange={(e) =>
                  rsvpState.setAttendance(e.target.value as 'attending' | 'not_attending' | 'maybe')
                }
                className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
              >
                <option value="attending">Joyfully Attending</option>
                <option value="maybe">Tentative / Maybe</option>
                <option value="not_attending">Regretfully Unable to Attend</option>
              </select>
              <textarea
                rows={2}
                value={rsvpState.note}
                onChange={(e) => rsvpState.setNote(e.target.value)}
                placeholder="Message for the family (optional)"
                className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                disabled={rsvpState.submitting}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#F6DF98] to-[#C89B3C] text-[#210A10] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{rsvpState.submitting ? 'Sending...' : 'Submit RSVP'}</span>
              </button>
              {rsvpState.feedback ? (
                <p
                  className={`text-xs ${
                    rsvpState.feedback.ok ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {rsvpState.feedback.text}
                </p>
              ) : null}
            </form>
          ) : null}

          {showWishes ? (
            <div className="rounded-2xl border border-[#C6A15B]/30 bg-[#170D13] p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#E6C574]">
                <MessageSquareHeart className="w-4 h-4" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Wedding Blessings</h3>
              </div>
              <form onSubmit={wishState.onSubmit} className="space-y-2.5">
                <input
                  type="text"
                  required
                  value={wishState.name}
                  onChange={(e) => wishState.setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={2}
                  required
                  value={wishState.text}
                  onChange={(e) => wishState.setText(e.target.value)}
                  placeholder="Write your blessings for the couple..."
                  className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={wishState.submitting}
                  className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-[#C6A15B]/40 text-[#FCE8B2] text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {wishState.submitting ? 'Posting...' : 'Post Blessing'}
                </button>
                {wishState.feedback ? (
                  <p
                    className={`text-xs ${
                      wishState.feedback.ok ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {wishState.feedback.text}
                  </p>
                ) : null}
              </form>
              {wishState.wishes.length > 0 ? (
                <div className="max-h-40 overflow-y-auto space-y-2 pt-2 border-t border-white/10">
                  {wishState.wishes.slice(0, 6).map((w) => (
                    <div key={w.id} className="rounded-lg bg-black/30 p-2.5 text-xs">
                      <p className="font-semibold text-[#F6DF98]">{w.guestName}</p>
                      <p className="text-white/80 mt-0.5">{w.message}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {previewMode && compact ? (
        <div className="px-4 pb-4 flex items-center justify-center">
          <button
            type="button"
            onClick={() => onOpenExportStudio('png')}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E6C574] hover:underline cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Test High-Res PNG / JPG / PDF Export</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

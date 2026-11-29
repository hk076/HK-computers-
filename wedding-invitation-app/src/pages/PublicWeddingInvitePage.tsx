import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarX2, Heart, Loader2, Share2, ShieldAlert } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import type { PublicWeddingInvitePayload, WeddingGuestMessage } from '../types/wedding.ts';
import { WeddingInvitationRenderer } from '../components/wedding/WeddingInvitationRenderer.tsx';
import { WeddingLanguageSwitcher } from '../components/wedding/WeddingNavigationControls.tsx';
import { resolveInvitationLocale, wt } from '../data/weddingI18n.ts';
import { isInteractiveWebsiteTemplate } from '../data/interactiveTemplatesData.ts';

export function PublicWeddingInvitePage({ slug }: { slug: string }) {
  const { navigate, search, lang } = useSite();
  const uiLang = lang === 'hi' ? 'hi' : 'en';
  const [data, setData] = useState<PublicWeddingInvitePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteLocale, setInviteLocale] = useState<'en' | 'hi' | 'bilingual'>('en');

  const guestToken = useMemo(() => {
    const queryStr = search || (typeof window !== 'undefined' ? window.location.search : '');
    const params = new URLSearchParams(queryStr);
    return (params.get('guest') || '').trim();
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const qs = guestToken ? `?guest=${encodeURIComponent(guestToken)}` : '';
    fetch(`/api/wedding/invite/${encodeURIComponent(slug)}${qs}`)
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json.error || 'Invitation not found.');
        }
        return json as PublicWeddingInvitePayload;
      })
      .then((payload) => {
        if (!active) return;
        setData(payload);
        const preferredLang =
          payload.personalizedGuest?.language ||
          (payload.invitation.bilingualEnabled ? 'Hinglish' : payload.invitation.language);
        setInviteLocale(resolveInvitationLocale(preferredLang));
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, guestToken]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#07152F] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-8 h-8 animate-spin text-[#C6A15B]" />
        <p className="text-sm font-semibold text-[#241B19] dark:text-[#FAF7F2] ws-font-hi">
          {uiLang === 'hi' ? 'विवाह निमंत्रण खुल रहा है...' : 'Opening Wedding Invitation...'}
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#07152F] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/35 p-8 text-center space-y-4 shadow-lg">
          <Heart className="w-10 h-10 mx-auto text-[#C6A15B]" />
          <h1 className="ws-font-editorial text-2xl font-semibold text-[#241B19] dark:text-[#FAF7F2]">
            {uiLang === 'hi' ? 'निमंत्रण उपलब्ध नहीं है' : 'Wedding Invitation Unavailable'}
          </h1>
          <p className="text-sm text-[#241B19]/70 dark:text-[#E9D9B8]/75">
            {error || 'This invitation link is either invalid or awaiting publication.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/wedding-invitations')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-bold cursor-pointer min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{wt('backToStudio', uiLang)}</span>
          </button>
        </div>
      </div>
    );
  }

  if (data.expired) {
    const waNum = (data.whatsappSupport || '+917400740765').replace(/\D/g, '');
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#07152F] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/35 p-8 text-center space-y-4 shadow-lg">
          <CalendarX2 className="w-10 h-10 mx-auto text-amber-600" />
          <h1 className="ws-font-editorial text-2xl font-semibold text-[#241B19] dark:text-[#FAF7F2]">
            {uiLang === 'hi' ? 'निमंत्रण की वैधता समाप्त हो गई है' : 'Invitation Hosting Period Ended'}
          </h1>
          <p className="text-sm text-[#241B19]/75 dark:text-[#E9D9B8]/80">
            The digital wedding invitation for{' '}
            <strong>
              {data.invitation.groomName} &amp; {data.invitation.brideName}
            </strong>{' '}
            has reached the end of its scheduled hosting period.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <a
              href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                `Hello HK COMPUTERS, please renew hosting for invitation /w/${data.invitation.slug}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#16A34A] text-white text-xs font-bold min-h-[44px]"
            >
              <Share2 className="w-4 h-4" />
              <span>Request Renewal on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => navigate('/wedding-invitations')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#C6A15B]/45 text-xs font-bold text-[#241B19] dark:text-[#FAF7F2] cursor-pointer min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{wt('backToStudio', uiLang)}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmitRsvp = async (payload: {
    guestName: string;
    guestPhone?: string;
    guestCount: number;
    attendance: 'attending' | 'not_attending' | 'maybe';
    selectedEvents?: string[];
    customAnswers?: Record<string, string>;
    message: string;
    websiteTrap?: string;
    guestToken?: string;
  }) => {
    const res = await fetch(`/api/wedding/invite/${encodeURIComponent(slug)}/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        guestToken: payload.guestToken || data.personalizedGuest?.token || guestToken || undefined,
      }),
    });
    const json = await res.json().catch(() => ({}));
    return res.ok ? { ok: true } : { ok: false, error: json.error || 'Could not submit RSVP.' };
  };

  const handleSubmitWish = async (payload: {
    guestName: string;
    message: string;
    websiteTrap?: string;
  }): Promise<{ ok: boolean; error?: string; item?: WeddingGuestMessage }> => {
    const res = await fetch(`/api/wedding/invite/${encodeURIComponent(slug)}/wishes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    return res.ok
      ? { ok: true, item: json.item }
      : { ok: false, error: json.error || 'Could not post wish.' };
  };

  const canonicalGuestUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/w/${encodeURIComponent(data.invitation.slug)}${
          data.personalizedGuest?.token ? `?guest=${encodeURIComponent(data.personalizedGuest.token)}` : ''
        }`
      : undefined;

  const isCinemaTemplate = isInteractiveWebsiteTemplate(data.template.slug);

  return (
    <div
      className={`min-h-screen ${
        isCinemaTemplate
          ? 'bg-[#120A0E] py-0 sm:py-6 px-0 sm:px-4'
          : 'bg-[#F2EFEA] dark:bg-[#0D080B] py-3 sm:py-8 px-2 sm:px-4'
      }`}
    >
      <div className={`${isCinemaTemplate ? 'max-w-4xl' : 'max-w-3xl'} mx-auto space-y-2.5 sm:space-y-3`}>
        {/* Top Utility Strip: Back (for demo) + Prominent Hindi/English Invitation Switcher */}
        <div
          className={`${
            isCinemaTemplate ? 'rounded-none sm:rounded-2xl' : 'rounded-2xl'
          } bg-[#21131B] text-[#FAF7F2] border border-[#C6A15B]/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {data.invitation.isDemo ? (
              <button
                type="button"
                onClick={() => navigate('/wedding-invitations')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#C6A15B] hover:text-[#21131B] text-xs font-semibold cursor-pointer min-h-[36px] whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{wt('back', uiLang)}</span>
              </button>
            ) : null}
            <span className="text-xs text-[#E9D9B8]/85 truncate ws-font-hi">
              {data.personalizedGuest
                ? inviteLocale === 'hi'
                  ? `विशेष निमंत्रण · ${data.personalizedGuest.displayName}`
                  : `Personal Invitation · ${data.personalizedGuest.displayName}`
                : `${data.invitation.groomName} & ${data.invitation.brideName}`}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <WeddingLanguageSwitcher
              mode="controlled"
              value={inviteLocale}
              onChange={setInviteLocale}
              showBilingual
              tone="dark"
              compact
            />
            {data.invitation.isDemo ? (
              <button
                type="button"
                onClick={() =>
                  navigate(`/wedding-invitations/builder?template=${encodeURIComponent(data.template.slug)}`)
                }
                className="px-3.5 py-1.5 rounded-full text-xs font-bold text-[#21131B] cursor-pointer min-h-[36px] whitespace-nowrap"
                style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
              >
                {wt('customizeThisDesign', uiLang)}
              </button>
            ) : null}
          </div>
        </div>

        {data.guestTokenInvalid ? (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-400/50 px-4 py-2.5 flex items-center gap-2 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              {inviteLocale === 'hi'
                ? 'यह व्यक्तिगत लिंक अब सक्रिय नहीं है। आप सामान्य विवाह निमंत्रण देख रहे हैं।'
                : 'This personal guest link is no longer active. Showing the standard wedding invitation.'}
            </span>
          </div>
        ) : null}

        <WeddingInvitationRenderer
          invitation={data.invitation}
          template={data.template}
          pkg={data.pkg}
          guestMessages={data.guestMessages}
          personalizedGuest={data.personalizedGuest || null}
          displayLocale={inviteLocale}
          onChangeDisplayLocale={setInviteLocale}
          shareUrl={canonicalGuestUrl}
          previewMode={false}
          onSubmitRsvp={handleSubmitRsvp}
          onSubmitWish={handleSubmitWish}
        />
      </div>
    </div>
  );
}

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  KeyRound,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Send,
  Share2,
  ShieldOff,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext.tsx';
import type {
  PublicPersonalizedGuest,
  WeddingGreetingStyle,
  WeddingGuest,
  WeddingGuestCategory,
  WeddingGuestInvitationStatus,
  WeddingGuestManagementSettings,
  WeddingInvitation,
  WeddingLanguage,
  WeddingReminder,
  WeddingReminderType,
  WeddingTemplate,
} from '../../types/wedding.ts';
import {
  buildWhatsAppShareUrl,
  DEFAULT_WHATSAPP_INVITE_EN,
  DEFAULT_WHATSAPP_INVITE_HI,
  DEFAULT_WHATSAPP_REMINDER_EN,
  DEFAULT_WHATSAPP_REMINDER_HI,
  GUEST_CATEGORY_LABELS,
  GUEST_STATUS_LABELS,
  interpolateGuestMessage,
  normalizeIndianPhone,
  REMINDER_TYPE_LABELS,
  resolveInvitationLocale,
  wt,
} from '../../data/weddingI18n.ts';
import { WeddingInvitationRenderer } from './WeddingInvitationRenderer.tsx';
import { WeddingBackBar } from './WeddingNavigationControls.tsx';

export interface InvitationEligibilityInfo {
  eligible: boolean;
  remindersEnabled?: boolean;
  remindersEligible?: boolean;
  packageName: string;
  reason?: string;
}

interface WeddingGuestManagerProps {
  mode: 'guests' | 'reminders';
  invitations: WeddingInvitation[];
  selectedInvitationId: string;
  onSelectInvitation: (id: string) => void;
  templates: WeddingTemplate[];
  eligibilityByInvitation: Record<string, InvitationEligibilityInfo>;
  guestConfig: WeddingGuestManagementSettings;
  customerFetch: (url: string, options?: RequestInit) => Promise<Response>;
  onBack: () => void;
  onOpenRsvpTab: () => void;
  onNavigateToBuilder: (invitationId?: string) => void;
  onDataChanged?: () => void;
}

interface GuestWithMeta extends WeddingGuest {
  token?: string | null;
  tokenRevoked?: boolean;
  openCount?: number;
  lastOpenedAt?: string;
}

const EMPTY_GUEST_FORM = {
  guestName: '',
  familyName: '',
  whatsappNumber: '',
  address: '',
  category: 'family' as WeddingGuestCategory,
  language: 'Hindi' as WeddingLanguage,
  greetingStyle: 'royal_hindi' as WeddingGreetingStyle,
  selectedEventIds: [] as string[],
  notes: '',
};

function getReminderIsoString(r: Pick<WeddingReminder, 'reminderDate' | 'reminderTime'>): string {
  const datePart = r.reminderDate || new Date().toISOString().slice(0, 10);
  const timePart = r.reminderTime && /^\d{2}:\d{2}/.test(r.reminderTime) ? r.reminderTime.slice(0, 5) : '11:00';
  return `${datePart}T${timePart}:00`;
}

function getReminderTimestamp(r: Pick<WeddingReminder, 'reminderDate' | 'reminderTime'>): number {
  return new Date(getReminderIsoString(r)).getTime();
}

function formatReminderShort(r: Pick<WeddingReminder, 'reminderDate' | 'reminderTime'>): string {
  const d = new Date(getReminderIsoString(r));
  if (Number.isNaN(d.getTime())) return `${r.reminderDate} ${r.reminderTime || ''}`.trim();
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function splitDateTimeLocal(dtLocal: string): { reminderDate: string; reminderTime: string } {
  const [datePart, timePart] = (dtLocal || '').split('T');
  const fallbackDate = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
  return {
    reminderDate: /^\d{4}-\d{2}-\d{2}$/.test(datePart || '') ? datePart : fallbackDate,
    reminderTime: timePart && /^\d{2}:\d{2}/.test(timePart) ? timePart.slice(0, 5) : '11:00',
  };
}

function getDefaultReminderDateTime(): string {
  const d = new Date(Date.now() + 24 * 3600 * 1000);
  d.setHours(11, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function WeddingGuestManager({
  mode,
  invitations,
  selectedInvitationId,
  onSelectInvitation,
  templates,
  eligibilityByInvitation,
  guestConfig,
  customerFetch,
  onBack,
  onOpenRsvpTab,
  onNavigateToBuilder,
  onDataChanged,
}: WeddingGuestManagerProps) {
  const { lang } = useSite();
  const uiLang: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en';

  const activeInvitation = useMemo(
    () => invitations.find((i) => i.id === selectedInvitationId) || invitations[0] || null,
    [invitations, selectedInvitationId]
  );

  const activeTemplate = useMemo(() => {
    if (!activeInvitation) return templates[0];
    return (
      templates.find(
        (t) => t.id === activeInvitation.templateId || t.slug === activeInvitation.templateSlug
      ) || templates[0]
    );
  }, [activeInvitation, templates]);

  const eligibility = activeInvitation
    ? eligibilityByInvitation[activeInvitation.id] || {
        eligible: false,
        remindersEnabled: false,
        packageName: 'Starter',
      }
    : { eligible: false, remindersEnabled: false, packageName: 'Starter' };
  const canUseReminders = Boolean(eligibility.remindersEnabled ?? eligibility.remindersEligible);

  const [guests, setGuests] = useState<GuestWithMeta[]>([]);
  const [reminders, setReminders] = useState<WeddingReminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);

  // Filters & Multi-select
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | WeddingGuestCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | WeddingGuestInvitationStatus>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Reminders Sub-tab
  const [reminderBucket, setReminderBucket] = useState<'today' | 'upcoming' | 'overdue' | 'completed'>('today');

  // Add / Edit Guest Modal
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [guestForm, setGuestForm] = useState(EMPTY_GUEST_FORM);

  // WhatsApp Single Composer Modal
  const [waModalGuest, setWaModalGuest] = useState<GuestWithMeta | null>(null);
  const [waMode, setWaMode] = useState<'invite' | 'reminder'>('invite');
  const [waLang, setWaLang] = useState<'hi' | 'en'>(uiLang);
  const [waMessage, setWaMessage] = useState('');
  const [waOpened, setWaOpened] = useState(false);
  const [waReminderId, setWaReminderId] = useState<string | null>(null);

  // Controlled Batch Stepper (Send Invitations OR Bulk Reminders)
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchType, setBatchType] = useState<'invite' | 'reminder'>('invite');
  const [batchGuests, setBatchGuests] = useState<GuestWithMeta[]>([]);
  const [batchIndex, setBatchIndex] = useState(0);
  const [batchLang, setBatchLang] = useState<'hi' | 'en'>(uiLang);
  const [batchTemplate, setBatchTemplate] = useState('');
  const [batchScheduledAt, setBatchScheduledAt] = useState(getDefaultReminderDateTime);
  const [batchReminderType, setBatchReminderType] = useState<WeddingReminderType>('rsvp_followup');
  const [batchReminderNote, setBatchReminderNote] = useState('');
  const [batchTasksCreated, setBatchTasksCreated] = useState(false);

  // Add / Edit Reminder Modal
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [editingReminderId, setEditingReminderId] = useState<string | null>(null);
  const [reminderForm, setReminderForm] = useState({
    guestId: '',
    type: 'rsvp_followup' as WeddingReminderType,
    scheduledAt: getDefaultReminderDateTime(),
    messageText: '',
    notes: '',
  });

  // Preview Personalized Card & Guest QR Modal
  const [previewGuest, setPreviewGuest] = useState<GuestWithMeta | null>(null);
  const [qrGuest, setQrGuest] = useState<{ guest: GuestWithMeta; qrUrl: string; link: string } | null>(null);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  const loadGuests = useCallback(async () => {
    if (!activeInvitation || !eligibility.eligible) {
      setGuests([]);
      setReminders([]);
      return;
    }
    setLoading(true);
    try {
      const res = await customerFetch(
        `/api/wedding/invitations/${encodeURIComponent(activeInvitation.id)}/guests`
      );
      if (res.ok) {
        const json = await res.json();
        setGuests(Array.isArray(json.guests) ? json.guests : []);
        setReminders(Array.isArray(json.reminders) ? json.reminders : []);
      } else {
        const err = await res.json().catch(() => ({}));
        setBanner({ ok: false, text: err.error || 'Could not load guests.' });
      }
    } finally {
      setLoading(false);
    }
  }, [activeInvitation, eligibility.eligible, customerFetch]);

  useEffect(() => {
    loadGuests();
    setSelectedIds([]);
  }, [loadGuests]);

  const coupleName = activeInvitation
    ? `${activeInvitation.groomName} & ${activeInvitation.brideName}`
    : '';

  const getGuestLink = useCallback(
    (g: GuestWithMeta) => {
      if (!activeInvitation || !g.token) return '';
      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://hkcomputers.in';
      return `${origin}/w/${encodeURIComponent(activeInvitation.slug)}?guest=${encodeURIComponent(g.token)}`;
    },
    [activeInvitation]
  );

  const filteredGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guests.filter((g) => {
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && g.invitationStatus !== statusFilter) return false;
      if (q) {
        const hay = `${g.guestName} ${g.familyName || ''} ${g.whatsappNumber} ${g.address || ''} ${g.category} ${g.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [guests, categoryFilter, statusFilter, searchQuery]);

  const guestMap = useMemo(() => {
    const map = new Map<string, GuestWithMeta>();
    guests.forEach((g) => map.set(g.id, g));
    return map;
  }, [guests]);

  const reminderBuckets = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const endOfToday = startOfToday + 86400000 - 1;

    const today: WeddingReminder[] = [];
    const upcoming: WeddingReminder[] = [];
    const overdue: WeddingReminder[] = [];
    const completed: WeddingReminder[] = [];

    reminders.forEach((r) => {
      if (r.status === 'completed' || r.status === 'cancelled') {
        completed.push(r);
        return;
      }
      const ts = getReminderTimestamp(r);
      if (Number.isNaN(ts)) {
        upcoming.push(r);
      } else if (ts < startOfToday) {
        overdue.push(r);
      } else if (ts <= endOfToday) {
        today.push(r);
      } else {
        upcoming.push(r);
      }
    });

    const sortByDate = (a: WeddingReminder, b: WeddingReminder) =>
      getReminderTimestamp(a) - getReminderTimestamp(b);

    return {
      today: today.sort(sortByDate),
      upcoming: upcoming.sort(sortByDate),
      overdue: overdue.sort(sortByDate),
      completed: completed.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    };
  }, [reminders]);

  const dueCount = reminderBuckets.overdue.length + reminderBuckets.today.length;

  const getNextReminderForGuest = (guestId: string): WeddingReminder | undefined => {
    return reminders
      .filter((r) => r.guestId === guestId && r.status === 'pending')
      .sort((a, b) => getReminderTimestamp(a) - getReminderTimestamp(b))[0];
  };

  // Actions
  const openAddGuest = () => {
    setEditingGuestId(null);
    setGuestForm({
      ...EMPTY_GUEST_FORM,
      language: activeInvitation?.bilingualEnabled
        ? 'Hinglish'
        : activeInvitation?.language || 'Hindi',
      greetingStyle: activeInvitation?.greetingStyle || 'royal_hindi',
    });
    setGuestModalOpen(true);
  };

  const openEditGuest = (g: GuestWithMeta) => {
    setEditingGuestId(g.id);
    setGuestForm({
      guestName: g.guestName,
      familyName: g.familyName || '',
      whatsappNumber: g.whatsappNumber,
      address: g.address || '',
      category: g.category,
      language: g.language || 'Hindi',
      greetingStyle: g.greetingStyle || 'royal_hindi',
      selectedEventIds: g.selectedEventIds || [],
      notes: g.notes || '',
    });
    setGuestModalOpen(true);
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInvitation) return;
    const phoneCheck = normalizeIndianPhone(guestForm.whatsappNumber);
    if (!phoneCheck) {
      setBanner({
        ok: false,
        text:
          uiLang === 'hi'
            ? 'कृपया सही 10-अंकीय भारतीय WhatsApp नंबर दर्ज करें (उदा. +91 9876543210)।'
            : 'Please enter a valid 10-digit Indian WhatsApp number (e.g. +91 9876543210).',
      });
      return;
    }

    setBusy(true);
    setBanner(null);
    try {
      const payload = {
        guestName: guestForm.guestName.trim(),
        familyName: guestForm.familyName.trim() || undefined,
        whatsappNumber: phoneCheck.display,
        address: guestForm.address.trim() || undefined,
        category: guestForm.category,
        language: guestForm.language,
        greetingStyle: guestForm.greetingStyle,
        selectedEventIds: guestForm.selectedEventIds,
        notes: guestForm.notes.trim() || undefined,
      };
      const url = editingGuestId
        ? `/api/wedding/guests/${encodeURIComponent(editingGuestId)}`
        : `/api/wedding/invitations/${encodeURIComponent(activeInvitation.id)}/guests`;
      const method = editingGuestId ? 'PUT' : 'POST';
      const res = await customerFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBanner({ ok: false, text: json.error || 'Could not save guest.' });
        return;
      }
      setGuestModalOpen(false);
      setBanner({
        ok: true,
        text: editingGuestId
          ? uiLang === 'hi'
            ? 'अतिथि विवरण अपडेट हो गया।'
            : 'Guest details updated.'
          : uiLang === 'hi'
            ? 'नया अतिथि और व्यक्तिगत निमंत्रण लिंक तैयार हो गया।'
            : 'Guest added with a secure personalized invitation link.',
      });
      await loadGuests();
      onDataChanged?.();
    } finally {
      setBusy(false);
    }
  };

  const handleQuickStatusChange = async (
    guestId: string,
    patch: Partial<Pick<WeddingGuest, 'invitationStatus' | 'rsvpStatus'>>
  ) => {
    setBusy(true);
    try {
      const res = await customerFetch(`/api/wedding/guests/${encodeURIComponent(guestId)}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        await loadGuests();
        onDataChanged?.();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGuest = async (g: GuestWithMeta) => {
    setBusy(true);
    try {
      const res = await customerFetch(`/api/wedding/guests/${encodeURIComponent(g.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setBanner({ ok: true, text: `Removed ${g.guestName} from guest list.` });
        await loadGuests();
        onDataChanged?.();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleTokenAction = async (g: GuestWithMeta, action: 'rotate' | 'revoke') => {
    setBusy(true);
    try {
      const res = await customerFetch(`/api/wedding/guests/${encodeURIComponent(g.id)}/token`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        setBanner({
          ok: true,
          text:
            action === 'rotate'
              ? `Generated a fresh private invitation link for ${g.guestName}.`
              : `Revoked previous personalized link for ${g.guestName}.`,
        });
        await loadGuests();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyGuestLink = async (g: GuestWithMeta) => {
    const link = getGuestLink(g);
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedGuestId(g.id);
      window.setTimeout(() => setCopiedGuestId(null), 2000);
    } catch {
      setCopiedGuestId(null);
    }
  };

  const handleOpenGuestQr = async (g: GuestWithMeta) => {
    const link = getGuestLink(g);
    if (!link) return;
    const qrUrl = await QRCode.toDataURL(link, {
      width: 400,
      margin: 2,
      color: { dark: '#4A1726', light: '#FAF7F2' },
    });
    setQrGuest({ guest: g, qrUrl, link });
  };

  const openWhatsAppComposer = (
    g: GuestWithMeta,
    kind: 'invite' | 'reminder',
    linkedReminderId?: string
  ) => {
    const preferredLang: 'hi' | 'en' = g.language === 'English' ? 'en' : 'hi';
    const tpl =
      kind === 'invite'
        ? preferredLang === 'hi'
          ? guestConfig.defaultWhatsappMessageHi || DEFAULT_WHATSAPP_INVITE_HI
          : guestConfig.defaultWhatsappMessageEn || DEFAULT_WHATSAPP_INVITE_EN
        : preferredLang === 'hi'
          ? guestConfig.defaultReminderMessageHi || DEFAULT_WHATSAPP_REMINDER_HI
          : guestConfig.defaultReminderMessageEn || DEFAULT_WHATSAPP_REMINDER_EN;

    const msg = interpolateGuestMessage(tpl, {
      guestName: g.guestName,
      familyName: g.familyName,
      invitationLink: getGuestLink(g),
      coupleName,
      weddingDate: activeInvitation?.weddingDate || '',
      weddingVenue: activeInvitation?.weddingVenue || '',
    });

    setWaMode(kind);
    setWaLang(preferredLang);
    setWaMessage(msg);
    setWaOpened(false);
    setWaReminderId(linkedReminderId || null);
    setWaModalGuest(g);
  };

  const switchWhatsAppComposerLang = (nextLang: 'hi' | 'en') => {
    if (!waModalGuest) return;
    setWaLang(nextLang);
    const tpl =
      waMode === 'invite'
        ? nextLang === 'hi'
          ? guestConfig.defaultWhatsappMessageHi || DEFAULT_WHATSAPP_INVITE_HI
          : guestConfig.defaultWhatsappMessageEn || DEFAULT_WHATSAPP_INVITE_EN
        : nextLang === 'hi'
          ? guestConfig.defaultReminderMessageHi || DEFAULT_WHATSAPP_REMINDER_HI
          : guestConfig.defaultReminderMessageEn || DEFAULT_WHATSAPP_REMINDER_EN;
    setWaMessage(
      interpolateGuestMessage(tpl, {
        guestName: waModalGuest.guestName,
        familyName: waModalGuest.familyName,
        invitationLink: getGuestLink(waModalGuest),
        coupleName,
        weddingDate: activeInvitation?.weddingDate || '',
        weddingVenue: activeInvitation?.weddingVenue || '',
      })
    );
  };

  const handleMarkWhatsAppSent = async () => {
    if (!waModalGuest) return;
    setBusy(true);
    try {
      if (waReminderId) {
        await customerFetch(`/api/wedding/reminders/${encodeURIComponent(waReminderId)}`, {
          method: 'PUT',
          body: JSON.stringify({ status: 'completed' }),
        });
      }
      await customerFetch(`/api/wedding/guests/${encodeURIComponent(waModalGuest.id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          invitationStatus:
            waModalGuest.invitationStatus === 'confirmed' ||
            waModalGuest.invitationStatus === 'rsvp_received'
              ? waModalGuest.invitationStatus
              : 'sent',
        }),
      });
      setWaModalGuest(null);
      setBanner({
        ok: true,
        text:
          uiLang === 'hi'
            ? `${waModalGuest.guestName} के लिए निमंत्रण 'भेजा गया' चिह्नित किया गया।`
            : `Marked invitation sent for ${waModalGuest.guestName}.`,
      });
      await loadGuests();
      onDataChanged?.();
    } finally {
      setBusy(false);
    }
  };

  // Batch Send / Bulk Reminders Stepper
  const openBatchFlow = (kind: 'invite' | 'reminder') => {
    const chosen =
      selectedIds.length > 0
        ? guests.filter((g) => selectedIds.includes(g.id))
        : kind === 'invite'
          ? guests.filter((g) => g.invitationStatus === 'not_sent' || g.invitationStatus === 'ready')
          : guests.filter((g) => g.rsvpStatus === 'pending');

    if (chosen.length === 0) {
      setBanner({
        ok: false,
        text:
          kind === 'invite'
            ? uiLang === 'hi'
              ? 'भेजने के लिए कम से कम एक अतिथि चुनें या नया अतिथि जोड़ें।'
              : 'Select at least one guest (or add guests) to start sending invitations.'
            : uiLang === 'hi'
              ? 'रिमाइंडर के लिए कोई लंबित अतिथि नहीं मिला। सूची से अतिथि चुनें।'
              : 'No pending guests matched. Select guests from the list to schedule reminders.',
      });
      return;
    }
    const defaultLang: 'hi' | 'en' = uiLang;
    const tpl =
      kind === 'invite'
        ? defaultLang === 'hi'
          ? guestConfig.defaultWhatsappMessageHi || DEFAULT_WHATSAPP_INVITE_HI
          : guestConfig.defaultWhatsappMessageEn || DEFAULT_WHATSAPP_INVITE_EN
        : defaultLang === 'hi'
          ? guestConfig.defaultReminderMessageHi || DEFAULT_WHATSAPP_REMINDER_HI
          : guestConfig.defaultReminderMessageEn || DEFAULT_WHATSAPP_REMINDER_EN;

    setBatchType(kind);
    setBatchGuests(chosen);
    setBatchIndex(0);
    setBatchLang(defaultLang);
    setBatchTemplate(tpl);
    setBatchScheduledAt(getDefaultReminderDateTime());
    setBatchReminderType(kind === 'reminder' ? 'rsvp_followup' : 'invitation_followup');
    setBatchReminderNote('');
    setBatchTasksCreated(false);
    setBatchOpen(true);
  };

  const handleCreateBulkReminders = async () => {
    if (!activeInvitation || batchGuests.length === 0) return;
    setBusy(true);
    try {
      const { reminderDate, reminderTime } = splitDateTimeLocal(batchScheduledAt);
      const res = await customerFetch(
        `/api/wedding/invitations/${encodeURIComponent(activeInvitation.id)}/reminders`,
        {
          method: 'POST',
          body: JSON.stringify({
            guestIds: batchGuests.map((g) => g.id),
            reminderType: batchReminderType,
            reminderDate,
            reminderTime,
            message: batchTemplate,
            notes: batchReminderNote.trim(),
          }),
        }
      );
      if (res.ok) {
        setBatchTasksCreated(true);
        setBanner({
          ok: true,
          text:
            uiLang === 'hi'
              ? `${batchGuests.length} अतिथियों के लिए रिमाइंडर कार्य बनाए गए। अब आप नीचे एक-एक करके WhatsApp भेज सकते हैं।`
              : `Created ${batchGuests.length} reminder tasks. You can now step through sending via WhatsApp below.`,
        });
        await loadGuests();
        onDataChanged?.();
      } else {
        const err = await res.json().catch(() => ({}));
        setBanner({ ok: false, text: err.error || 'Could not create bulk reminders.' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleBatchMarkSentAndNext = async (g: GuestWithMeta) => {
    setBusy(true);
    try {
      await customerFetch(`/api/wedding/guests/${encodeURIComponent(g.id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          invitationStatus:
            g.invitationStatus === 'confirmed' || g.invitationStatus === 'rsvp_received'
              ? g.invitationStatus
              : 'sent',
          sentAt: new Date().toISOString(),
        }),
      });
      await loadGuests();
      onDataChanged?.();
      if (batchIndex + 1 < batchGuests.length) {
        setBatchIndex((i) => i + 1);
      } else {
        setBatchOpen(false);
        setBanner({
          ok: true,
          text:
            uiLang === 'hi'
              ? 'चयनित सभी अतिथियों के साथ WhatsApp साझाकरण पूर्ण हुआ।'
              : 'Finished stepping through all selected guests.',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  // Single Reminder CRUD
  const openAddReminderModal = (guestId?: string) => {
    const targetGuest = guests.find((g) => g.id === guestId) || guests[0];
    setEditingReminderId(null);
    setReminderForm({
      guestId: targetGuest?.id || '',
      type: 'rsvp_followup',
      scheduledAt: getDefaultReminderDateTime(),
      messageText:
        uiLang === 'hi'
          ? guestConfig.defaultReminderMessageHi || DEFAULT_WHATSAPP_REMINDER_HI
          : guestConfig.defaultReminderMessageEn || DEFAULT_WHATSAPP_REMINDER_EN,
      notes: '',
    });
    setReminderModalOpen(true);
  };

  const openEditReminderModal = (rem: WeddingReminder) => {
    const localDt = `${rem.reminderDate}T${(rem.reminderTime || '11:00').slice(0, 5)}`;
    setEditingReminderId(rem.id);
    setReminderForm({
      guestId: rem.guestId,
      type: rem.reminderType,
      scheduledAt: localDt,
      messageText: rem.message || '',
      notes: rem.notes || '',
    });
    setReminderModalOpen(true);
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInvitation || !reminderForm.guestId) return;
    setBusy(true);
    try {
      const { reminderDate, reminderTime } = splitDateTimeLocal(reminderForm.scheduledAt);
      const url = editingReminderId
        ? `/api/wedding/reminders/${encodeURIComponent(editingReminderId)}`
        : `/api/wedding/invitations/${encodeURIComponent(activeInvitation.id)}/reminders`;
      const method = editingReminderId ? 'PUT' : 'POST';
      const res = await customerFetch(url, {
        method,
        body: JSON.stringify({
          guestId: reminderForm.guestId,
          reminderType: reminderForm.type,
          reminderDate,
          reminderTime,
          message: reminderForm.messageText.trim(),
          notes: reminderForm.notes.trim(),
          status: 'pending',
        }),
      });
      if (res.ok) {
        setReminderModalOpen(false);
        setBanner({
          ok: true,
          text: editingReminderId ? 'Reminder rescheduled & saved.' : 'Reminder added to your schedule.',
        });
        await loadGuests();
        onDataChanged?.();
      } else {
        const err = await res.json().catch(() => ({}));
        setBanner({ ok: false, text: err.error || 'Could not save reminder.' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleMarkReminderStatus = async (remId: string, status: 'completed' | 'pending') => {
    setBusy(true);
    try {
      const res = await customerFetch(`/api/wedding/reminders/${encodeURIComponent(remId)}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await loadGuests();
        onDataChanged?.();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReminder = async (remId: string) => {
    setBusy(true);
    try {
      const res = await customerFetch(`/api/wedding/reminders/${encodeURIComponent(remId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await loadGuests();
        onDataChanged?.();
      }
    } finally {
      setBusy(false);
    }
  };

  // CSV Import & Export
  const handleCsvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeInvitation) return;
    setBusy(true);
    setBanner(null);
    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) {
        setBanner({ ok: false, text: 'CSV file is empty.' });
        return;
      }
      const parseLine = (line: string): string[] => {
        const cells: string[] = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i += 1) {
          const ch = line[i];
          if (ch === '"' && line[i + 1] === '"') {
            cur += '"';
            i += 1;
          } else if (ch === '"') {
            inQuotes = !inQuotes;
          } else if (ch === ',' && !inQuotes) {
            cells.push(cur.trim());
            cur = '';
          } else {
            cur += ch;
          }
        }
        cells.push(cur.trim());
        return cells;
      };

      const firstCells = parseLine(lines[0]).map((c) => c.toLowerCase());
      const hasHeader =
        firstCells.some((c) => c.includes('name')) || firstCells.some((c) => c.includes('phone'));
      const dataLines = hasHeader ? lines.slice(1) : lines;

      const rows = dataLines.map((line) => {
        const cols = parseLine(line);
        const rawLang = (cols[5] || '').toLowerCase();
        const language: WeddingLanguage =
          rawLang === 'en' || rawLang === 'english'
            ? 'English'
            : rawLang === 'bilingual' || rawLang === 'hinglish'
              ? 'Hinglish'
              : 'Hindi';
        return {
          guestName: cols[0] || '',
          whatsappNumber: cols[1] || '',
          category: (cols[2] || 'family').toLowerCase(),
          address: cols[3] || '',
          familyName: cols[4] || '',
          language,
          notes: cols[6] || '',
        };
      });

      const res = await customerFetch(
        `/api/wedding/invitations/${encodeURIComponent(activeInvitation.id)}/guests/import-csv`,
        {
          method: 'POST',
          body: JSON.stringify({ rows }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBanner({ ok: false, text: json.error || 'CSV import failed.' });
        return;
      }
      setBanner({
        ok: true,
        text: `Imported ${json.importedCount || 0} guests${
          json.skippedCount ? ` (${json.skippedCount} skipped due to invalid phone/name)` : ''
        }.`,
      });
      await loadGuests();
      onDataChanged?.();
    } finally {
      setBusy(false);
    }
  };

  const handleExportGuestsCsv = () => {
    const safeCell = (raw: unknown): string => {
      const str = String(raw ?? '').replace(/\r?\n/g, ' ');
      const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };
    const headers = [
      'Guest Name',
      'Family Name',
      'WhatsApp Number',
      'Category',
      'Address',
      'Invitation Status',
      'RSVP Status',
      'Sent Date',
      'Personalized Link',
      'Notes',
    ];
    const rows = filteredGuests.map((g) => [
      g.guestName,
      g.familyName || '',
      g.whatsappNumber,
      g.category,
      g.address || '',
      g.invitationStatus,
      g.rsvpStatus,
      g.sentAt ? g.sentAt.slice(0, 10) : '',
      getGuestLink(g),
      g.notes || '',
    ]);
    const csv = [
      headers.map(safeCell).join(','),
      ...rows.map((r) => r.map(safeCell).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wedding-guests-${activeInvitation?.slug || 'list'}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const toggleSelectGuest = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAllFiltered = () => {
    if (selectedIds.length === filteredGuests.length && filteredGuests.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredGuests.map((g) => g.id));
    }
  };

  if (!activeInvitation) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-10 text-center space-y-4">
        <Users className="w-10 h-10 mx-auto text-[#C6A15B]" />
        <h2 className="ws-font-editorial text-2xl font-semibold">
          {wt('guestsTitle', uiLang)}
        </h2>
        <p className="text-xs opacity-75">
          Create a Royal or Luxury wedding invitation first to manage personalized guest cards and reminders.
        </p>
        <button
          type="button"
          onClick={() => onNavigateToBuilder()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[#21131B] text-xs font-bold cursor-pointer"
          style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
        >
          <Plus className="w-4 h-4" />
          <span>{wt('createNewInvitation', uiLang)}</span>
        </button>
      </div>
    );
  }

  const activeRemindersList = reminderBuckets[reminderBucket];

  return (
    <div className={`space-y-5 ${uiLang === 'hi' ? 'ws-font-hi' : ''}`}>
      {/* Consistent Back Bar + Breadcrumb */}
      <div className="rounded-2xl overflow-hidden border border-[#C6A15B]/25">
        <WeddingBackBar
          onBack={onBack}
          backLabel={wt('backToDashboard', uiLang)}
          breadcrumbs={[
            { label: wt('navStudio', uiLang), onClick: onBack },
            { label: wt('navDashboard', uiLang), onClick: onBack },
            { label: mode === 'guests' ? wt('guestsTitle', uiLang) : wt('remindersTitle', uiLang) },
          ]}
          rightSlot={
            invitations.length > 1 ? (
              <select
                value={activeInvitation.id}
                onChange={(e) => onSelectInvitation(e.target.value)}
                aria-label="Select Wedding Invitation"
                className="px-3 py-1.5 rounded-full border border-[#C6A15B]/45 bg-white dark:bg-[#170E13] text-xs font-semibold min-h-[36px]"
              >
                {invitations.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.groomName} &amp; {inv.brideName} (/w/{inv.slug})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs font-semibold text-[#9A6B2F] dark:text-[#C6A15B]">
                {activeInvitation.groomName} &amp; {activeInvitation.brideName}
              </span>
            )
          }
        />
      </div>

      {/* Status Banner */}
      {banner ? (
        <div
          className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium border flex items-center justify-between gap-3 ${
            banner.ok
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-500/30'
              : 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-500/30'
          }`}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            {wt('close', uiLang)}
          </button>
        </div>
      ) : null}

      {/* Package Eligibility Guard */}
      {!guestConfig.personalizedInvitesEnabled ? (
        <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/35 p-8 text-center space-y-3">
          <AlertTriangle className="w-9 h-9 mx-auto text-amber-500" />
          <h3 className="ws-font-editorial text-2xl font-semibold">
            Personalized Guest Invitations Currently Paused
          </h3>
          <p className="text-xs opacity-75 max-w-md mx-auto">
            This feature is temporarily disabled in studio settings. Contact HK COMPUTERS support for assistance.
          </p>
        </div>
      ) : !eligibility.eligible ? (
        <div className="rounded-3xl bg-gradient-to-br from-[#21131B] to-[#3A1625] text-[#FAF7F2] border border-[#C6A15B]/50 p-7 sm:p-9 space-y-4 shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
                <Crown className="w-4 h-4" />
                <span>Royal &amp; Luxury Feature</span>
              </p>
              <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold">
                {wt('guestsLockedTitle', uiLang)}
              </h2>
              <p className="text-xs sm:text-sm text-[#E9D9B8]/85 leading-relaxed">
                {wt('guestsLockedDesc', uiLang)}
              </p>
              <p className="text-xs text-[#C6A15B]">
                Current package for <strong>{coupleName}</strong>: <strong>{eligibility.packageName}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToBuilder(activeInvitation.id)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[#21131B] text-xs font-bold cursor-pointer min-h-[46px]"
              style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
            >
              <Crown className="w-4 h-4" />
              <span>{wt('upgradeToRoyal', uiLang)}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Due Reminders Alert Strip */}
          {dueCount > 0 ? (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200">
                <Bell className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
                <span>
                  {uiLang === 'hi'
                    ? `आज और लंबित रिमाइंडर: ${dueCount} अतिथियों को फ़ॉलो-अप भेजना बाकी है।`
                    : `${dueCount} due reminder${dueCount > 1 ? 's' : ''} (${reminderBuckets.overdue.length} overdue, ${reminderBuckets.today.length} today) ready for WhatsApp follow-up.`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setReminderBucket(reminderBuckets.overdue.length > 0 ? 'overdue' : 'today')}
                className="px-3.5 py-1.5 rounded-full bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] text-xs font-semibold cursor-pointer"
              >
                {wt('remindersTitle', uiLang)}
              </button>
            </div>
          ) : null}

          {/* Primary Action Bar */}
          <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A6B2F] dark:text-[#C6A15B]">
                  {eligibility.packageName} · {guests.length} Guests · {reminders.filter((r) => r.status === 'pending').length} Pending Reminders
                </p>
                <h2 className="ws-font-editorial text-2xl font-semibold">
                  {mode === 'guests' ? wt('guestsTitle', uiLang) : wt('remindersTitle', uiLang)}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={openAddGuest}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[#21131B] text-xs font-bold cursor-pointer min-h-[42px]"
                  style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>{wt('addGuest', uiLang)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openBatchFlow('invite')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer min-h-[42px]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {wt('sendInvitations', uiLang)}
                    {selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
                  </span>
                </button>
                {canUseReminders && guestConfig.reminderSystemEnabled ? (
                  <button
                    type="button"
                    onClick={() =>
                      selectedIds.length > 0 || guestConfig.bulkRemindersEnabled
                        ? openBatchFlow('reminder')
                        : openAddReminderModal()
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#21131B] dark:bg-[#FAF7F2] text-[#FAF7F2] dark:text-[#21131B] text-xs font-bold cursor-pointer min-h-[42px]"
                  >
                    <Bell className="w-3.5 h-3.5 text-[#C6A15B]" />
                    <span>
                      {wt('remindGuests', uiLang)}
                      {selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
                    </span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onOpenRsvpTab}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#C6A15B]/45 text-xs font-semibold hover:bg-[#C6A15B]/10 cursor-pointer min-h-[42px]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A15B]" />
                  <span>{wt('viewRsvp', uiLang)}</span>
                </button>
              </div>
            </div>

            {mode === 'guests' ? (
              <>
                {/* Search, Filter & CSV Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-[#C6A15B]/15">
                  <div className="sm:col-span-4 relative">
                    <Search className="w-3.5 h-3.5 text-[#C6A15B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        uiLang === 'hi'
                          ? 'अतिथि का नाम, नंबर या पता खोजें...'
                          : 'Search guest name, WhatsApp number, address...'
                      }
                      className="hk-input pl-9 pr-3 py-2 text-xs min-h-[40px]"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value as 'all' | WeddingGuestCategory)}
                    className="sm:col-span-2 hk-input px-3 py-2 text-xs min-h-[40px]"
                  >
                    <option value="all">{uiLang === 'hi' ? 'सभी श्रेणियां' : 'All Categories'}</option>
                    {(Object.keys(GUEST_CATEGORY_LABELS) as WeddingGuestCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {GUEST_CATEGORY_LABELS[cat][uiLang]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as 'all' | WeddingGuestInvitationStatus)
                    }
                    className="sm:col-span-3 hk-input px-3 py-2 text-xs min-h-[40px]"
                  >
                    <option value="all">{uiLang === 'hi' ? 'सभी स्थितियां' : 'All Statuses'}</option>
                    {(Object.keys(GUEST_STATUS_LABELS) as WeddingGuestInvitationStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {GUEST_STATUS_LABELS[st][uiLang]}
                      </option>
                    ))}
                  </select>
                  <div className="sm:col-span-3 flex items-center gap-1.5 justify-end">
                    <input
                      ref={csvInputRef}
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => csvInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#C6A15B]/35 text-xs font-semibold hover:bg-[#C6A15B]/10 cursor-pointer min-h-[40px]"
                      title="CSV Columns: Name, WhatsApp Phone, Category, Address, Display Name, Language (hi/en/bilingual), Notes"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#C6A15B]" />
                      <span>{wt('importCsv', uiLang)}</span>
                    </button>
                    <button
                      type="button"
                      disabled={filteredGuests.length === 0}
                      onClick={handleExportGuestsCsv}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#C6A15B]/35 text-xs font-semibold hover:bg-[#C6A15B]/10 cursor-pointer min-h-[40px] disabled:opacity-40"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[#C6A15B]" />
                      <span>{wt('exportCsv', uiLang)}</span>
                    </button>
                  </div>
                </div>

                {/* Quick Selection Helper Row */}
                {guests.length > 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIds(
                            guests.filter((g) => g.rsvpStatus === 'pending').map((g) => g.id)
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-[#C6A15B]/35 font-semibold hover:bg-[#C6A15B]/10 cursor-pointer"
                      >
                        {uiLang === 'hi' ? 'RSVP लंबित चुनें' : 'Select Non-Responders'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIds(
                            guests
                              .filter((g) => g.invitationStatus === 'not_sent' || g.invitationStatus === 'ready')
                              .map((g) => g.id)
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-[#C6A15B]/35 font-semibold hover:bg-[#C6A15B]/10 cursor-pointer"
                      >
                        {uiLang === 'hi' ? 'न भेजे गए चुनें' : 'Select Not Sent'}
                      </button>
                      {selectedIds.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setSelectedIds([])}
                          className="text-rose-500 underline font-semibold cursor-pointer"
                        >
                          Clear ({selectedIds.length})
                        </button>
                      ) : null}
                    </div>
                    <p className="opacity-65">
                      CSV format: <code className="font-mono">Name, Phone, Category, Address, DisplayName</code>
                    </p>
                  </div>
                ) : null}
              </>
            ) : null}
          </div>

          {/* ================================================================
              VIEW A: GUEST LIST (DESKTOP TABLE + MOBILE CARDS)
             ================================================================ */}
          {mode === 'guests' ? (
            loading ? (
              <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-10 text-center text-xs opacity-70">
                <RefreshCw className="w-5 h-5 mx-auto animate-spin text-[#C6A15B] mb-2" />
                Loading personalized guest list...
              </div>
            ) : filteredGuests.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-10 text-center space-y-3">
                <Users className="w-10 h-10 mx-auto text-[#C6A15B]" />
                <h3 className="ws-font-editorial text-2xl font-semibold">
                  {guests.length === 0
                    ? uiLang === 'hi'
                      ? 'अभी कोई अतिथि नहीं जोड़ा गया है'
                      : 'No Personalized Guests Added Yet'
                    : 'No Guests Match Your Filter'}
                </h3>
                <p className="text-xs opacity-70 max-w-md mx-auto">
                  {uiLang === 'hi'
                    ? 'अतिथि का नाम और WhatsApp नंबर जोड़ें — प्रत्येक अतिथि के लिए उनका नाम लिखा हुआ सुरक्षित निमंत्रण कार्ड लिंक अपने आप बन जाएगा।'
                    : 'Add guests individually or import via CSV. Each guest automatically receives a unique secure link displaying their personalized name on the wedding card.'}
                </p>
                <button
                  type="button"
                  onClick={openAddGuest}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[#21131B] text-xs font-bold cursor-pointer"
                  style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>{wt('addGuest', uiLang)}</span>
                </button>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden lg:block rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-[#FAF7F2] dark:bg-white/5 border-b border-[#C6A15B]/20 uppercase text-[10px] tracking-wider">
                          <th className="py-3 px-3 w-8">
                            <input
                              type="checkbox"
                              checked={
                                filteredGuests.length > 0 &&
                                selectedIds.length === filteredGuests.length
                              }
                              onChange={toggleSelectAllFiltered}
                              aria-label="Select all guests"
                            />
                          </th>
                          <th className="py-3 px-3">Guest Name</th>
                          <th className="py-3 px-3">WhatsApp</th>
                          <th className="py-3 px-3">Category</th>
                          <th className="py-3 px-3">Invitation Link</th>
                          <th className="py-3 px-3">Status</th>
                          <th className="py-3 px-3">Sent / RSVP</th>
                          <th className="py-3 px-3">Next Reminder</th>
                          <th className="py-3 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#C6A15B]/15">
                        {filteredGuests.map((g) => {
                          const nextRem = getNextReminderForGuest(g.id);
                          return (
                            <tr key={g.id} className="hover:bg-[#FAF7F2]/60 dark:hover:bg-white/5">
                              <td className="py-3 px-3">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(g.id)}
                                  onChange={() => toggleSelectGuest(g.id)}
                                  aria-label={`Select ${g.guestName}`}
                                />
                              </td>
                              <td className="py-3 px-3">
                                <p className="font-bold text-sm">{g.guestName}</p>
                                {g.familyName ? (
                                  <p className="text-[11px] opacity-65">{g.familyName}</p>
                                ) : null}
                                {g.address ? (
                                  <p className="text-[10px] opacity-55 truncate max-w-[180px]">
                                    {g.address}
                                  </p>
                                ) : null}
                              </td>
                              <td className="py-3 px-3 font-mono text-[11px]">{g.whatsappNumber}</td>
                              <td className="py-3 px-3">
                                <span className="px-2 py-0.5 rounded-md bg-[#C6A15B]/15 text-[#9A6B2F] dark:text-[#E9D9B8] font-semibold text-[10px]">
                                  {GUEST_CATEGORY_LABELS[g.category]?.[uiLang] || g.category}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                {g.token && !g.tokenRevoked ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleCopyGuestLink(g)}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#C6A15B]/35 hover:bg-[#C6A15B]/10 font-semibold cursor-pointer"
                                    >
                                      {copiedGuestId === g.id ? (
                                        <Check className="w-3 h-3 text-emerald-500" />
                                      ) : (
                                        <Copy className="w-3 h-3 text-[#C6A15B]" />
                                      )}
                                      <span>{copiedGuestId === g.id ? 'Copied' : 'Copy'}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setPreviewGuest(g)}
                                      className="p-1.5 rounded-lg border border-[#C6A15B]/30 hover:bg-[#C6A15B]/10 cursor-pointer"
                                      title="Preview Personalized Card"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-[#C6A15B]" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenGuestQr(g)}
                                      className="p-1.5 rounded-lg border border-[#C6A15B]/30 hover:bg-[#C6A15B]/10 cursor-pointer"
                                      title="Guest QR Code"
                                    >
                                      <QrCode className="w-3.5 h-3.5 text-[#C6A15B]" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleTokenAction(g, 'rotate')}
                                      className="p-1.5 rounded-lg border border-[#C6A15B]/30 hover:bg-[#C6A15B]/10 cursor-pointer"
                                      title="Regenerate Secure Link"
                                    >
                                      <KeyRound className="w-3.5 h-3.5 text-[#C6A15B]" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleTokenAction(g, 'revoke')}
                                      className="p-1.5 rounded-lg border border-rose-300/50 hover:bg-rose-500/10 text-rose-500 cursor-pointer"
                                      title="Revoke Link"
                                    >
                                      <ShieldOff className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleTokenAction(g, 'rotate')}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-100 text-amber-900 font-semibold cursor-pointer"
                                  >
                                    <KeyRound className="w-3 h-3" />
                                    <span>Revoked · Restore</span>
                                  </button>
                                )}
                                {typeof g.openCount === 'number' && g.openCount > 0 ? (
                                  <p className="text-[10px] opacity-60 mt-1">
                                    Opened {g.openCount}x
                                  </p>
                                ) : null}
                              </td>
                              <td className="py-3 px-3">
                                <select
                                  value={g.invitationStatus}
                                  onChange={(e) =>
                                    handleQuickStatusChange(g.id, {
                                      invitationStatus: e.target
                                        .value as WeddingGuestInvitationStatus,
                                    })
                                  }
                                  className="px-2 py-1 rounded-lg border border-[#C6A15B]/35 bg-[#FAF7F2] dark:bg-[#170E13] text-[11px] font-semibold"
                                >
                                  {(
                                    Object.keys(
                                      GUEST_STATUS_LABELS
                                    ) as WeddingGuestInvitationStatus[]
                                  ).map((st) => (
                                    <option key={st} value={st}>
                                      {GUEST_STATUS_LABELS[st][uiLang]}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-3 px-3">
                                <p className="text-[11px] font-mono opacity-75">
                                  {g.sentAt ? g.sentAt.slice(0, 10) : 'Not sent'}
                                </p>
                                <p
                                  className={`text-[11px] font-bold capitalize ${
                                    g.rsvpStatus === 'confirmed'
                                      ? 'text-emerald-600'
                                      : g.rsvpStatus === 'declined'
                                        ? 'text-rose-500'
                                        : g.rsvpStatus === 'maybe'
                                          ? 'text-amber-600'
                                          : 'opacity-55'
                                  }`}
                                >
                                  RSVP: {g.rsvpStatus.replace('_', ' ')}
                                </p>
                              </td>
                              <td className="py-3 px-3 text-[11px]">
                                {nextRem ? (
                                  <div>
                                    <p className="font-mono font-semibold">
                                      {formatReminderShort(nextRem)}
                                    </p>
                                    <p className="text-[10px] opacity-65">
                                      {REMINDER_TYPE_LABELS[nextRem.reminderType]?.[uiLang]}
                                    </p>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openAddReminderModal(g.id)}
                                    className="text-[11px] text-[#9A6B2F] dark:text-[#C6A15B] hover:underline font-semibold cursor-pointer"
                                  >
                                    + Add Reminder
                                  </button>
                                )}
                              </td>
                              <td className="py-3 px-3 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={!g.token || g.tokenRevoked}
                                    onClick={() => openWhatsAppComposer(g, 'invite')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-semibold cursor-pointer disabled:opacity-40"
                                  >
                                    <Share2 className="w-3 h-3" />
                                    <span>WhatsApp</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditGuest(g)}
                                    className="p-1.5 rounded-lg border border-[#C6A15B]/30 hover:bg-[#C6A15B]/10 cursor-pointer"
                                    title="Edit Guest"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteGuest(g)}
                                    className="p-1.5 rounded-lg border border-rose-300/40 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                                    title="Delete Guest"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Guest Cards */}
                <div className="lg:hidden space-y-3">
                  {filteredGuests.map((g) => {
                    const nextRem = getNextReminderForGuest(g.id);
                    return (
                      <div
                        key={g.id}
                        className="rounded-2xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                              type="checkbox"
                              className="mt-1"
                              checked={selectedIds.includes(g.id)}
                              onChange={() => toggleSelectGuest(g.id)}
                            />
                            <div>
                              <p className="font-bold text-sm">{g.guestName}</p>
                              <p className="text-xs font-mono opacity-75">{g.whatsappNumber}</p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                <span className="px-2 py-0.5 rounded bg-[#C6A15B]/15 text-[#9A6B2F] dark:text-[#E9D9B8] text-[10px] font-semibold">
                                  {GUEST_CATEGORY_LABELS[g.category]?.[uiLang]}
                                </span>
                                <span className="text-[10px] font-bold capitalize opacity-75">
                                  RSVP: {g.rsvpStatus.replace('_', ' ')}
                                </span>
                              </div>
                            </div>
                          </label>
                          <select
                            value={g.invitationStatus}
                            onChange={(e) =>
                              handleQuickStatusChange(g.id, {
                                invitationStatus: e.target.value as WeddingGuestInvitationStatus,
                              })
                            }
                            className="px-2 py-1 rounded-lg border border-[#C6A15B]/35 bg-[#FAF7F2] dark:bg-[#170E13] text-[11px] font-semibold"
                          >
                            {(Object.keys(GUEST_STATUS_LABELS) as WeddingGuestInvitationStatus[]).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {GUEST_STATUS_LABELS[st][uiLang]}
                                </option>
                              )
                            )}
                          </select>
                        </div>

                        {nextRem ? (
                          <p className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              Reminder: {formatReminderShort(nextRem)} (
                              {REMINDER_TYPE_LABELS[nextRem.reminderType]?.[uiLang]})
                            </span>
                          </p>
                        ) : null}

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#C6A15B]/15">
                          <button
                            type="button"
                            disabled={!g.token || g.tokenRevoked}
                            onClick={() => openWhatsAppComposer(g, 'invite')}
                            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#15803D] text-white text-xs font-bold cursor-pointer min-h-[42px] disabled:opacity-40"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>WhatsApp Invite</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewGuest(g)}
                            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#C6A15B]/40 text-xs font-semibold cursor-pointer min-h-[42px]"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#C6A15B]" />
                            <span>Preview Card</span>
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <button
                            type="button"
                            onClick={() => handleCopyGuestLink(g)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#C6A15B]/30 font-semibold cursor-pointer"
                          >
                            <Copy className="w-3 h-3 text-[#C6A15B]" />
                            <span>{copiedGuestId === g.id ? 'Copied' : 'Copy Link'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenGuestQr(g)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#C6A15B]/30 font-semibold cursor-pointer"
                          >
                            <QrCode className="w-3 h-3 text-[#C6A15B]" />
                            <span>QR</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openAddReminderModal(g.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#C6A15B]/30 font-semibold cursor-pointer"
                          >
                            <Bell className="w-3 h-3 text-[#C6A15B]" />
                            <span>Remind</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditGuest(g)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#C6A15B]/30 font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteGuest(g)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-300/40 text-rose-500 font-semibold cursor-pointer ml-auto"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )
          ) : (
            /* ================================================================
               VIEW B: GUEST REMINDERS DASHBOARD
               ================================================================ */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ['today', wt('remindersToday', uiLang), reminderBuckets.today.length],
                      ['overdue', wt('remindersOverdue', uiLang), reminderBuckets.overdue.length],
                      ['upcoming', wt('remindersUpcoming', uiLang), reminderBuckets.upcoming.length],
                      ['completed', wt('remindersCompleted', uiLang), reminderBuckets.completed.length],
                    ] as const
                  ).map(([bKey, label, count]) => (
                    <button
                      key={bKey}
                      type="button"
                      onClick={() => setReminderBucket(bKey)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer min-h-[40px] ${
                        reminderBucket === bKey
                          ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                          : 'bg-white dark:bg-[#21131B] border border-[#C6A15B]/30'
                      }`}
                    >
                      <span>{label}</span>
                      <span className="font-mono text-[11px] opacity-80">({count})</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={guests.length === 0}
                  onClick={() => openAddReminderModal()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#C6A15B]/45 text-xs font-semibold hover:bg-[#C6A15B]/10 cursor-pointer min-h-[40px] disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C6A15B]" />
                  <span>Schedule Single Reminder</span>
                </button>
              </div>

              {activeRemindersList.length === 0 ? (
                <div className="rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-10 text-center space-y-2">
                  <Bell className="w-9 h-9 mx-auto text-[#C6A15B]" />
                  <p className="ws-font-editorial text-xl font-semibold">
                    No reminders in this view
                  </p>
                  <p className="text-xs opacity-70">
                    Use &ldquo;{wt('remindGuests', uiLang)}&rdquo; to schedule follow-ups for guests who haven&apos;t responded yet.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeRemindersList.map((rem) => {
                    const g = guestMap.get(rem.guestId);
                    return (
                      <div
                        key={rem.id}
                        className="rounded-2xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold text-sm">{g?.guestName || 'Guest'}</p>
                            <p className="text-xs font-mono opacity-70">{g?.whatsappNumber || '—'}</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-[#C6A15B]/15 text-[#9A6B2F] dark:text-[#E9D9B8] text-[10px] font-bold">
                            {REMINDER_TYPE_LABELS[rem.reminderType]?.[uiLang] || rem.reminderType}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs opacity-80">
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Calendar className="w-3.5 h-3.5 text-[#C6A15B]" />
                            {formatReminderShort(rem)}
                          </span>
                          {g ? (
                            <span>
                              Status: <strong>{GUEST_STATUS_LABELS[g.invitationStatus]?.[uiLang]}</strong>
                            </span>
                          ) : null}
                        </div>
                        {rem.notes ? <p className="text-xs opacity-75">{rem.notes}</p> : null}

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#C6A15B]/15">
                          {g && rem.status !== 'completed' ? (
                            <button
                              type="button"
                              onClick={() => openWhatsAppComposer(g, 'reminder', rem.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold cursor-pointer"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>{wt('openWhatsApp', uiLang)}</span>
                            </button>
                          ) : null}
                          {rem.status !== 'completed' ? (
                            <button
                              type="button"
                              onClick={() => handleMarkReminderStatus(rem.id, 'completed')}
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#C6A15B]/35 text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                              <span>{wt('markCompleted', uiLang)}</span>
                            </button>
                          ) : (
                            <span className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Completed
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditReminderModal(rem)}
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[#C6A15B]/30 text-xs font-semibold cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5 text-[#C6A15B]" />
                            <span>{wt('reschedule', uiLang)}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReminder(rem.id)}
                            className="p-2 rounded-xl border border-rose-300/40 text-rose-500 cursor-pointer ml-auto"
                            aria-label="Delete reminder"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ====================================================================
          MODAL 1: ADD / EDIT PERSONALIZED GUEST
         ==================================================================== */}
      {guestModalOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setGuestModalOpen(false)}
        >
          <div
            className="max-w-lg w-full max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/40 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="ws-font-editorial text-2xl font-semibold">
                {editingGuestId
                  ? uiLang === 'hi'
                    ? 'अतिथि विवरण संपादित करें'
                    : 'Edit Guest Details'
                  : wt('addGuest', uiLang)}
              </h3>
              <button
                type="button"
                onClick={() => setGuestModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveGuest} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Guest Name (Shown on Card) *</label>
                  <input
                    type="text"
                    required
                    value={guestForm.guestName}
                    onChange={(e) => setGuestForm({ ...guestForm, guestName: e.target.value })}
                    placeholder="e.g. रमेश शर्मा / Ramesh Sharma"
                    className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Family / Subtitle (Optional)</label>
                  <input
                    type="text"
                    value={guestForm.familyName}
                    onChange={(e) => setGuestForm({ ...guestForm, familyName: e.target.value })}
                    placeholder="e.g. शर्मा परिवार / With Family"
                    className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">WhatsApp Mobile (+91) *</label>
                  <input
                    type="tel"
                    required
                    value={guestForm.whatsappNumber}
                    onChange={(e) => setGuestForm({ ...guestForm, whatsappNumber: e.target.value })}
                    placeholder="+91 9876543210"
                    className="hk-input px-3 py-2.5 text-xs font-mono min-h-[42px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select
                    value={guestForm.category}
                    onChange={(e) =>
                      setGuestForm({ ...guestForm, category: e.target.value as WeddingGuestCategory })
                    }
                    className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                  >
                    {(Object.keys(GUEST_CATEGORY_LABELS) as WeddingGuestCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {GUEST_CATEGORY_LABELS[cat][uiLang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Invitation Language</label>
                  <select
                    value={guestForm.language}
                    onChange={(e) =>
                      setGuestForm({
                        ...guestForm,
                        language: e.target.value as WeddingLanguage,
                      })
                    }
                    className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                  >
                    <option value="Hindi">🇮🇳 हिंदी (Hindi)</option>
                    <option value="English">English</option>
                    <option value="Hinglish">हिंदी + English (Bilingual)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Greeting Style</label>
                  <select
                    value={guestForm.greetingStyle}
                    onChange={(e) =>
                      setGuestForm({
                        ...guestForm,
                        greetingStyle: e.target.value as WeddingGreetingStyle,
                      })
                    }
                    className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                  >
                    <option value="royal_hindi">आदरणीय श्री ... जी (Royal Hindi)</option>
                    <option value="warm_english">Dear ... (Warm English)</option>
                    <option value="bilingual_grand">Bilingual Grand</option>
                    <option value="minimal_editorial">Minimal Editorial</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Address (Private — Never Shown on Card)</label>
                <input
                  type="text"
                  value={guestForm.address}
                  onChange={(e) => setGuestForm({ ...guestForm, address: e.target.value })}
                  placeholder="Optional city or residential address"
                  className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                />
              </div>

              {activeInvitation.events.length > 0 ? (
                <div>
                  <label className="block font-semibold mb-1">
                    Invited Ceremonies (Leave unchecked for all events)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {activeInvitation.events.map((ev) => {
                      const active = guestForm.selectedEventIds.includes(ev.id);
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() =>
                            setGuestForm((prev) => ({
                              ...prev,
                              selectedEventIds: active
                                ? prev.selectedEventIds.filter((x) => x !== ev.id)
                                : [...prev.selectedEventIds, ev.id],
                            }))
                          }
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                            active
                              ? 'bg-[#21131B] text-[#FAF7F2] border-[#21131B] dark:bg-[#C6A15B] dark:text-[#21131B]'
                              : 'border-[#C6A15B]/35'
                          }`}
                        >
                          {ev.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div>
                <label className="block font-semibold mb-1">Private Host Notes</label>
                <input
                  type="text"
                  value={guestForm.notes}
                  onChange={(e) => setGuestForm({ ...guestForm, notes: e.target.value })}
                  placeholder="VIP seating, travel arrival, family relation..."
                  className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGuestModalOpen(false)}
                  className="px-4 py-2.5 rounded-full border border-[#C6A15B]/35 font-semibold cursor-pointer"
                >
                  {wt('close', uiLang)}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-full text-[#21131B] font-bold cursor-pointer"
                  style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
                >
                  {busy ? 'Saving...' : editingGuestId ? 'Update Guest' : 'Save & Generate Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 2: WHATSAPP PERSONALIZED SHARE COMPOSER (USER-CONFIRMED)
         ==================================================================== */}
      {waModalGuest ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setWaModalGuest(null)}
        >
          <div
            className="max-w-lg w-full rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/40 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9A6B2F] dark:text-[#C6A15B] font-bold">
                  {waMode === 'invite' ? 'Personalized WhatsApp Invitation' : 'WhatsApp Guest Reminder'}
                </p>
                <h3 className="ws-font-editorial text-2xl font-semibold">
                  {waModalGuest.guestName}
                </h3>
                <p className="text-xs font-mono opacity-70">{waModalGuest.whatsappNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => setWaModalGuest(null)}
                className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => switchWhatsAppComposerLang('hi')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  waLang === 'hi'
                    ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                    : 'border border-[#C6A15B]/35'
                }`}
              >
                🇮🇳 हिंदी संदेश
              </button>
              <button
                type="button"
                onClick={() => switchWhatsAppComposerLang('en')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  waLang === 'en'
                    ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                    : 'border border-[#C6A15B]/35'
                }`}
              >
                English Message
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Editable Message (Includes Secure Personalized Link)
              </label>
              <textarea
                rows={7}
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
                className="hk-input p-3 text-xs leading-relaxed"
              />
            </div>

            <p className="text-[11px] opacity-75 bg-[#FAF7F2] dark:bg-[#170E13] rounded-xl p-3 border border-[#C6A15B]/20">
              {wt('whatsappConfirmNote', uiLang)}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <a
                href={buildWhatsAppShareUrl(waModalGuest.whatsappNumber, waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWaOpened(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold min-h-[44px]"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{wt('openWhatsApp', uiLang)}</span>
              </a>

              <button
                type="button"
                disabled={busy}
                onClick={handleMarkWhatsAppSent}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[#21131B] text-xs font-bold cursor-pointer min-h-[44px]"
                style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
              >
                <Check className="w-4 h-4" />
                <span>{waOpened ? wt('markSent', uiLang) : 'Mark as Sent (Manual)'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 3: CONTROLLED BULK SEND / BULK REMINDER STEPPER
         ==================================================================== */}
      {batchOpen && batchGuests.length > 0 ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setBatchOpen(false)}
        >
          <div
            className="max-w-xl w-full max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/45 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A6B2F] dark:text-[#C6A15B]">
                  {batchType === 'invite'
                    ? `Send Personalized Invitations · ${batchIndex + 1} of ${batchGuests.length}`
                    : `Bulk Reminder Workflow · ${batchGuests.length} Guests`}
                </p>
                <h3 className="ws-font-editorial text-2xl font-semibold">
                  {batchGuests[batchIndex]?.guestName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBatchOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {batchType === 'reminder' && !batchTasksCreated ? (
              <div className="space-y-3 text-xs border-b border-[#C6A15B]/20 pb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Reminder Category</label>
                    <select
                      value={batchReminderType}
                      onChange={(e) => setBatchReminderType(e.target.value as WeddingReminderType)}
                      className="hk-input px-3 py-2 text-xs min-h-[40px]"
                    >
                      {(Object.keys(REMINDER_TYPE_LABELS) as WeddingReminderType[]).map((rt) => (
                        <option key={rt} value={rt}>
                          {REMINDER_TYPE_LABELS[rt][uiLang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Reminder Date &amp; Time</label>
                    <input
                      type="datetime-local"
                      value={batchScheduledAt}
                      onChange={(e) => setBatchScheduledAt(e.target.value)}
                      className="hk-input px-3 py-2 text-xs min-h-[40px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Internal Note (Optional)</label>
                  <input
                    type="text"
                    value={batchReminderNote}
                    onChange={(e) => setBatchReminderNote(e.target.value)}
                    placeholder="e.g. Follow up with relatives before dinner headcount"
                    className="hk-input px-3 py-2 text-xs min-h-[40px]"
                  />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCreateBulkReminders}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-bold cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Schedule {batchGuests.length} Reminder Tasks</span>
                </button>
              </div>
            ) : null}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBatchLang('hi');
                  setBatchTemplate(
                    batchType === 'invite'
                      ? guestConfig.defaultWhatsappMessageHi || DEFAULT_WHATSAPP_INVITE_HI
                      : guestConfig.defaultReminderMessageHi || DEFAULT_WHATSAPP_REMINDER_HI
                  );
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  batchLang === 'hi'
                    ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                    : 'border border-[#C6A15B]/35'
                }`}
              >
                🇮🇳 हिंदी
              </button>
              <button
                type="button"
                onClick={() => {
                  setBatchLang('en');
                  setBatchTemplate(
                    batchType === 'invite'
                      ? guestConfig.defaultWhatsappMessageEn || DEFAULT_WHATSAPP_INVITE_EN
                      : guestConfig.defaultReminderMessageEn || DEFAULT_WHATSAPP_REMINDER_EN
                  );
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  batchLang === 'en'
                    ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                    : 'border border-[#C6A15B]/35'
                }`}
              >
                English
              </button>
            </div>

            {(() => {
              const cur = batchGuests[batchIndex];
              if (!cur) return null;
              const previewMsg = interpolateGuestMessage(batchTemplate, {
                guestName: cur.guestName,
                familyName: cur.familyName,
                invitationLink: getGuestLink(cur),
                coupleName,
                weddingDate: activeInvitation.weddingDate,
                weddingVenue: activeInvitation.weddingVenue,
              });
              return (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#170E13] border border-[#C6A15B]/25 p-3.5 text-xs whitespace-pre-wrap leading-relaxed">
                    {previewMsg}
                  </div>
                  <p className="text-[11px] opacity-70">{wt('whatsappConfirmNote', uiLang)}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={buildWhatsAppShareUrl(cur.whatsappNumber, previewMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#15803D] text-white text-xs font-bold min-h-[44px]"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open WhatsApp for {cur.guestName}</span>
                    </a>
                    <div className="flex items-center gap-2">
                      {batchIndex + 1 < batchGuests.length ? (
                        <button
                          type="button"
                          onClick={() => setBatchIndex((i) => i + 1)}
                          className="px-3.5 py-2 rounded-full border border-[#C6A15B]/35 text-xs font-semibold cursor-pointer"
                        >
                          Skip
                        </button>
                      ) : null}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleBatchMarkSentAndNext(cur)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[#21131B] text-xs font-bold cursor-pointer min-h-[44px]"
                        style={{
                          backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
                        }}
                      >
                        <Check className="w-4 h-4" />
                        <span>
                          {batchIndex + 1 < batchGuests.length ? 'Mark Sent & Next' : 'Mark Sent & Finish'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 4: ADD / RESCHEDULE SINGLE REMINDER
         ==================================================================== */}
      {reminderModalOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setReminderModalOpen(false)}
        >
          <div
            className="max-w-md w-full rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/40 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="ws-font-editorial text-2xl font-semibold">
                {editingReminderId ? 'Reschedule Reminder' : 'Schedule Guest Reminder'}
              </h3>
              <button
                type="button"
                onClick={() => setReminderModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveReminder} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Guest *</label>
                <select
                  required
                  disabled={Boolean(editingReminderId)}
                  value={reminderForm.guestId}
                  onChange={(e) => setReminderForm({ ...reminderForm, guestId: e.target.value })}
                  className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                >
                  {guests.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.guestName} ({g.whatsappNumber})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Reminder Type</label>
                  <select
                    value={reminderForm.type}
                    onChange={(e) =>
                      setReminderForm({
                        ...reminderForm,
                        type: e.target.value as WeddingReminderType,
                      })
                    }
                    className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                  >
                    {(Object.keys(REMINDER_TYPE_LABELS) as WeddingReminderType[]).map((rt) => (
                      <option key={rt} value={rt}>
                        {REMINDER_TYPE_LABELS[rt][uiLang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Date &amp; Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={reminderForm.scheduledAt}
                    onChange={(e) =>
                      setReminderForm({ ...reminderForm, scheduledAt: e.target.value })
                    }
                    className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Notes</label>
                <input
                  type="text"
                  value={reminderForm.notes}
                  onChange={(e) => setReminderForm({ ...reminderForm, notes: e.target.value })}
                  placeholder="Optional reminder note..."
                  className="hk-input px-3 py-2.5 text-xs min-h-[42px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReminderModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#C6A15B]/35 font-semibold cursor-pointer"
                >
                  {wt('close', uiLang)}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-full text-[#21131B] font-bold cursor-pointer"
                  style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
                >
                  {busy ? 'Saving...' : 'Save Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 5: PERSONALIZED CARD LIVE PREVIEW
         ==================================================================== */}
      {previewGuest && activeTemplate ? (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3"
          onClick={() => setPreviewGuest(null)}
        >
          <div
            className="max-w-3xl w-full max-h-[92vh] bg-[#FAF7F2] dark:bg-[#170E13] rounded-3xl overflow-hidden flex flex-col border border-[#C6A15B]/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#21131B] text-[#FAF7F2] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A15B]">
                  Personalized Card Preview
                </p>
                <p className="text-xs font-semibold truncate">
                  For {previewGuest.guestName} ({previewGuest.language})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewGuest(null)}
                className="p-1.5 rounded-full bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <WeddingInvitationRenderer
                invitation={activeInvitation}
                template={activeTemplate}
                personalizedGuest={
                  {
                    displayName: previewGuest.guestName,
                    familyName: previewGuest.familyName,
                    greetingStyle: previewGuest.greetingStyle || 'royal_hindi',
                    language: previewGuest.language,
                    selectedEventIds: previewGuest.selectedEventIds,
                    rsvpStatus: previewGuest.rsvpStatus,
                    token: previewGuest.token || 'preview',
                  } satisfies PublicPersonalizedGuest
                }
                displayLocale={resolveInvitationLocale(previewGuest.language)}
                previewMode={false}
                showOpeningInPreview={true}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 6: PERSONALIZED GUEST QR CODE
         ==================================================================== */}
      {qrGuest ? (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setQrGuest(null)}
        >
          <div
            className="max-w-sm w-full rounded-3xl bg-white dark:bg-[#21131B] border border-[#C6A15B]/40 p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="ws-font-editorial text-xl font-semibold">
                QR for {qrGuest.guest.guestName}
              </h3>
              <button
                type="button"
                onClick={() => setQrGuest(null)}
                className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={qrGuest.qrUrl}
              alt={`Personalized QR for ${qrGuest.guest.guestName}`}
              className="w-56 h-56 mx-auto rounded-2xl border-2 border-[#C6A15B]/45 bg-[#FAF7F2] p-2"
            />
            <p className="text-[11px] font-mono opacity-75 break-all">{qrGuest.link}</p>
            <button
              type="button"
              onClick={() => {
                const a = document.createElement('a');
                a.href = qrGuest.qrUrl;
                a.download = `${activeInvitation.slug}-${qrGuest.guest.guestName.replace(/\s+/g, '-')}-qr.png`;
                document.body.appendChild(a);
                a.click();
                a.remove();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-[#21131B] text-xs font-bold cursor-pointer min-h-[44px]"
              style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
            >
              <Download className="w-4 h-4" />
              <span>Download Guest QR PNG</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

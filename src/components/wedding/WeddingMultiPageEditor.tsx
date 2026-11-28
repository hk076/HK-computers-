import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Layers,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  WeddingCardBorderStyle,
  WeddingCardPage,
  WeddingCardPageType,
  WeddingCardPaperTexture,
  WeddingDisplayMode,
  WeddingHindiHeadingPresetId,
  WeddingInvitation,
  WeddingTemplate,
  WeddingTraditionalMotif,
} from '../../types/wedding.ts';
import {
  HINDI_HEADING_TYPOGRAPHY_PRESETS,
  createDefaultPagesForLocalTemplate,
  getIndianLocalCardDesign,
} from '../../data/indianLocalCardTemplates.ts';
import { AuthenticIndianCardPage } from './AuthenticIndianCardPage.tsx';

interface WeddingMultiPageEditorProps {
  draft: WeddingInvitation;
  template: WeddingTemplate;
  onUpdateDraft: (patch: Partial<WeddingInvitation>) => void;
  onUploadImage?: (file: File | undefined, slot: string, onUrl: (url: string) => void) => void;
  uploadingSlot?: string | null;
}

const PAGE_TYPE_OPTIONS: Array<{ type: WeddingCardPageType; labelEn: string; labelHi: string }> = [
  { type: 'cover', labelEn: 'Front Cover', labelHi: 'शुभारंभ आवरण' },
  { type: 'ganesh', labelEn: 'Ganesh Invocation', labelHi: 'श्री गणेश वंदना' },
  { type: 'couple', labelEn: 'Bride & Groom Details', labelHi: 'वर-वधू परिचय' },
  { type: 'events', labelEn: 'Wedding Events Overview', labelHi: 'मांगलिक कार्यक्रम' },
  { type: 'haldi', labelEn: 'Haldi', labelHi: 'हल्दी रस्म' },
  { type: 'mehendi', labelEn: 'Mehendi & Sangeet', labelHi: 'मेहंदी एवं संगीत' },
  { type: 'baraat', labelEn: 'Baraat', labelHi: 'बारात स्वागत' },
  { type: 'ceremony', labelEn: 'Wedding Ceremony', labelHi: 'पाणिग्रहण संस्कार' },
  { type: 'preetibhoj', labelEn: 'Preetibhoj', labelHi: 'प्रीतिभोज' },
  { type: 'family', labelEn: 'Family Invitation', labelHi: 'सपरिवार निमंत्रण' },
  { type: 'venue', labelEn: 'Venue & Map', labelHi: 'विवाह स्थल व मार्ग' },
  { type: 'closing', labelEn: 'Closing Blessing', labelHi: 'समापन एवं आभार' },
  { type: 'custom', labelEn: 'Custom Page', labelHi: 'कस्टम पृष्ठ' },
];

const BORDER_OPTIONS: Array<{ id: WeddingCardBorderStyle; label: string }> = [
  { id: 'double_gold_foil', label: 'Double Gold Foil' },
  { id: 'mughal_jharokha', label: 'Mughal Jharokha' },
  { id: 'printing_press_double', label: 'Printing Press Double' },
  { id: 'floral_botanical', label: 'Floral Botanical' },
  { id: 'lotus_embossed', label: 'Lotus Embossed' },
  { id: 'mandap_temple', label: 'Mandap Temple' },
  { id: 'minimal_hairline', label: 'Minimal Hairline' },
];

const PAPER_TEXTURE_OPTIONS: Array<{ id: WeddingCardPaperTexture; label: string }> = [
  { id: 'obsidian_velvet', label: 'Obsidian Black Velvet' },
  { id: 'maroon_brocade', label: 'Royal Maroon Brocade' },
  { id: 'handmade_cream', label: 'Handmade Cream Paper' },
  { id: 'vermilion_silk', label: 'Sindoor Red Silk' },
  { id: 'ivory_linen', label: 'Cream Ivory Linen' },
  { id: 'press_cotton', label: 'Local Press Cotton' },
  { id: 'royal_parchment', label: 'Royal Gold Parchment' },
];

const CARD_COLOR_PRESETS = [
  { label: 'Black & Gold', bg: '#0D0B0C', text: '#F7E7C4', accent: '#E6C26B', texture: 'obsidian_velvet' as WeddingCardPaperTexture },
  { label: 'Royal Maroon', bg: '#5C0D1D', text: '#FFF7EA', accent: '#EAC46E', texture: 'maroon_brocade' as WeddingCardPaperTexture },
  { label: 'Cream Ivory', bg: '#F9F3E4', text: '#3D1A12', accent: '#A97820', texture: 'handmade_cream' as WeddingCardPaperTexture },
  { label: 'Sindoor Red', bg: '#991119', text: '#FFF8E8', accent: '#F3D078', texture: 'vermilion_silk' as WeddingCardPaperTexture },
  { label: 'Press Parchment', bg: '#FBF3DF', text: '#7F1215', accent: '#B77B1B', texture: 'press_cotton' as WeddingCardPaperTexture },
];

export function WeddingMultiPageEditor({
  draft,
  template,
  onUpdateDraft,
  onUploadImage,
  uploadingSlot,
}: WeddingMultiPageEditorProps) {
  const spec = getIndianLocalCardDesign(template.slug);

  const pages = useMemo<WeddingCardPage[]>(() => {
    if (Array.isArray(draft.customPages) && draft.customPages.length > 0) {
      return draft.customPages;
    }
    return createDefaultPagesForLocalTemplate(template.slug, draft);
  }, [draft, template.slug]);

  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [newPageType, setNewPageType] = useState<WeddingCardPageType>('custom');

  const safeIdx = Math.min(selectedPageIdx, Math.max(0, pages.length - 1));
  const activePage = pages[safeIdx] || pages[0];

  const commitPages = (nextPages: WeddingCardPage[]) => {
    const normalized = nextPages.map((pg, idx) => ({
      ...pg,
      pageNumber: idx + 1,
    }));
    onUpdateDraft({ customPages: normalized });
  };

  const handleUpdatePage = (patch: Partial<WeddingCardPage>) => {
    const next = pages.map((pg, idx) => (idx === safeIdx ? { ...pg, ...patch } : pg));
    commitPages(next);
  };

  const handleAddPage = () => {
    const meta = PAGE_TYPE_OPTIONS.find((p) => p.type === newPageType) || PAGE_TYPE_OPTIONS[PAGE_TYPE_OPTIONS.length - 1];
    const nextPage: WeddingCardPage = {
      id: `pg-custom-${Date.now().toString(36)}`,
      pageNumber: pages.length + 1,
      type: newPageType,
      title: meta.labelEn,
      titleHi: meta.labelHi,
      heading: meta.labelHi,
      subtitle: '॥ श्री गणेशाय नमः ॥',
      body: 'सपरिवार पधारकर हमारे इस पावन विवाह उत्सव की शोभा बढ़ाएँ।',
      footerNote: `${draft.groomName} संग ${draft.brideName}`,
      backgroundColor: activePage?.backgroundColor || spec.cardBg,
      textColor: activePage?.textColor || spec.textPrimary,
      accentColor: activePage?.accentColor || spec.accentGold,
      borderStyle: activePage?.borderStyle || draft.cardBorderStyle || spec.borderStyle,
      paperTexture: activePage?.paperTexture || draft.cardPaperTexture || spec.paperTexture,
      motif: 'ganesh',
      enabled: true,
    };
    const next = [...pages, nextPage];
    commitPages(next);
    setSelectedPageIdx(next.length - 1);
  };

  const handleDuplicatePage = (idx: number) => {
    const src = pages[idx];
    if (!src) return;
    const copy: WeddingCardPage = {
      ...src,
      id: `pg-copy-${Date.now().toString(36)}`,
      title: `${src.title} (Copy)`,
      titleHi: src.titleHi ? `${src.titleHi} (प्रति)` : undefined,
    };
    const next = [...pages.slice(0, idx + 1), copy, ...pages.slice(idx + 1)];
    commitPages(next);
    setSelectedPageIdx(idx + 1);
  };

  const handleDeletePage = (idx: number) => {
    if (pages.length <= 1) return;
    const next = pages.filter((_, i) => i !== idx);
    commitPages(next);
    setSelectedPageIdx(Math.max(0, Math.min(idx, next.length - 1)));
  };

  const handleMovePage = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= pages.length) return;
    const next = [...pages];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    commitPages(next);
    setSelectedPageIdx(target);
  };

  const handleResetDefaultDeck = () => {
    const fresh = createDefaultPagesForLocalTemplate(template.slug, draft);
    commitPages(fresh);
    setSelectedPageIdx(0);
  };

  return (
    <div className="rounded-2xl border border-[#C6A15B]/45 p-4 sm:p-5 space-y-5 bg-[#FAF7F2] dark:bg-[#170E13]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold flex items-center gap-1.5 text-[#7B1120] dark:text-[#E9D9B8]">
            <Layers className="w-4 h-4 text-[#C6A15B]" />
            <span>Multi-Page Indian Printed Card &amp; Booklet Editor ({pages.length} Pages)</span>
          </p>
          <p className="text-[11px] opacity-70 mt-0.5">
            Add, delete, duplicate, reorder, and style every physical card page—reflected identically in 3D Preview, PNG &amp; Multi-Page Print PDF.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetDefaultDeck}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C6A15B]/40 bg-white dark:bg-[#21131B] text-[11px] font-semibold cursor-pointer hover:border-[#C6A15B]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#C6A15B]" />
          <span>Reset Template Pages</span>
        </button>
      </div>

      {/* Global Card Display Mode, Cardstock Border & Hindi Heading Preset */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl border border-[#C6A15B]/30 bg-white/80 dark:bg-[#21131B]/60">
        <div>
          <label className="block text-[11px] font-semibold mb-1.5">Default View Mode</label>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ['digital', 'Digital 3D', Sparkles],
                ['print', 'Print Card', Printer],
              ] as const
            ).map(([mode, lbl, Icon]) => {
              const active = (draft.defaultDisplayMode || 'digital') === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateDraft({ defaultDisplayMode: mode as WeddingDisplayMode })}
                  className={`inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    active
                      ? 'bg-[#21131B] text-[#FAF7F2] border-[#C6A15B]'
                      : 'border-[#C6A15B]/30 bg-white dark:bg-[#170E13]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#C6A15B]" />
                  <span>{lbl}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold mb-1.5">Card Border Ornament</label>
          <select
            value={draft.cardBorderStyle || spec.borderStyle}
            onChange={(e) =>
              onUpdateDraft({ cardBorderStyle: e.target.value as WeddingCardBorderStyle })
            }
            className="hk-input px-2.5 py-2 text-xs min-h-[38px]"
          >
            {BORDER_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold mb-1.5">Hindi Heading Preset (शीर्षक)</label>
          <select
            value={draft.hindiHeadingPreset || spec.defaultHeadingPreset}
            onChange={(e) => {
              const presetId = e.target.value as WeddingHindiHeadingPresetId;
              const found = HINDI_HEADING_TYPOGRAPHY_PRESETS.find((p) => p.id === presetId);
              onUpdateDraft({ hindiHeadingPreset: presetId });
              if (found && pages[0]?.type === 'cover') {
                const next = pages.map((pg, i) =>
                  i === 0 ? { ...pg, heading: found.hindi, subtitle: found.subline } : pg
                );
                commitPages(next);
              }
            }}
            className="hk-input px-2.5 py-2 text-xs min-h-[38px] ws-font-hi"
          >
            {HINDI_HEADING_TYPOGRAPHY_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.hindi} ({p.english})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Page Strip + Add Page Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider opacity-75">
            Pages ({pages.length}) — Click a Page to Edit
          </p>
          <div className="flex items-center gap-1.5">
            <select
              value={newPageType}
              onChange={(e) => setNewPageType(e.target.value as WeddingCardPageType)}
              className="hk-input px-2 py-1 text-[11px] min-h-[32px] max-w-[160px]"
            >
              {PAGE_TYPE_OPTIONS.map((opt) => (
                <option key={opt.type} value={opt.type}>
                  {opt.labelHi} · {opt.labelEn}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddPage}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#7B1120] text-white text-[11px] font-semibold cursor-pointer hover:bg-[#5E0D18]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Page</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {pages.map((pg, idx) => {
            const active = idx === safeIdx;
            return (
              <div
                key={pg.id}
                className={`inline-flex items-center rounded-xl border text-[11px] font-semibold overflow-hidden ${
                  active
                    ? 'border-[#C6A15B] bg-[#21131B] text-[#FAF7F2] shadow-sm'
                    : 'border-[#C6A15B]/30 bg-white dark:bg-[#21131B]/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedPageIdx(idx)}
                  className="px-2.5 py-1.5 cursor-pointer ws-font-hi"
                >
                  {idx + 1}. {pg.titleHi || pg.title}
                </button>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMovePage(idx, -1)}
                  className="px-1 py-1.5 opacity-70 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                  title="Move page earlier"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === pages.length - 1}
                  onClick={() => handleMovePage(idx, 1)}
                  className="px-1 py-1.5 opacity-70 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                  title="Move page later"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicatePage(idx)}
                  className="px-1 py-1.5 opacity-70 hover:opacity-100 cursor-pointer"
                  title="Duplicate page"
                >
                  <Copy className="w-3 h-3" />
                </button>
                {pages.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => handleDeletePage(idx)}
                    className="px-1.5 py-1.5 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    title="Delete page"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Page Editor + Live Mini-Preview */}
      {activePage ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-1">
          <div className="lg:col-span-7 space-y-3 rounded-xl border border-[#C6A15B]/30 p-3.5 bg-white/85 dark:bg-[#21131B]/65">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#7B1120] dark:text-[#E9D9B8]">
                Editing Page {safeIdx + 1}: {activePage.titleHi || activePage.title}
              </p>
              <select
                value={activePage.type}
                onChange={(e) => handleUpdatePage({ type: e.target.value as WeddingCardPageType })}
                className="hk-input px-2 py-1 text-[11px] max-w-[160px]"
              >
                {PAGE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.type} value={opt.type}>
                    Type: {opt.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-semibold mb-1">Page Title (Hindi)</label>
                <input
                  type="text"
                  value={activePage.titleHi || ''}
                  onChange={(e) => handleUpdatePage({ titleHi: e.target.value })}
                  className="hk-input px-2.5 py-1.5 text-xs ws-font-hi"
                  placeholder="उदा. श्री गणेश वंदना"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold mb-1">Page Heading</label>
                <input
                  type="text"
                  value={activePage.heading || ''}
                  onChange={(e) => handleUpdatePage({ heading: e.target.value })}
                  className="hk-input px-2.5 py-1.5 text-xs ws-font-hi"
                  placeholder="शुभ विवाह"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold mb-1">Subtitle / Shloka</label>
              <input
                type="text"
                value={activePage.subtitle || ''}
                onChange={(e) => handleUpdatePage({ subtitle: e.target.value })}
                className="hk-input px-2.5 py-1.5 text-xs ws-font-hi"
                placeholder="॥ श्री गणेशाय नमः ॥"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold mb-1">Page Body Content</label>
              <textarea
                rows={3}
                value={activePage.body || ''}
                onChange={(e) => handleUpdatePage({ body: e.target.value })}
                className="hk-input px-2.5 py-1.5 text-xs ws-font-hi"
                placeholder="Write invitation text, ceremony details, or blessing..."
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold mb-1">Footer Note</label>
              <input
                type="text"
                value={activePage.footerNote || ''}
                onChange={(e) => handleUpdatePage({ footerNote: e.target.value })}
                className="hk-input px-2.5 py-1.5 text-xs ws-font-hi"
                placeholder="Venue, time, or family signature..."
              />
            </div>

            {/* Quick Cardstock Swatches */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-semibold">Page Cardstock Style Presets</label>
              <div className="flex flex-wrap gap-1.5">
                {CARD_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      handleUpdatePage({
                        backgroundColor: preset.bg,
                        textColor: preset.text,
                        accentColor: preset.accent,
                        paperTexture: preset.texture,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#C6A15B]/35 text-[10px] font-semibold cursor-pointer bg-white dark:bg-[#170E13]"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/20"
                      style={{ backgroundColor: preset.bg }}
                    />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Paper Texture, Border & Custom Colors */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="space-y-1">
                <span className="block text-[10px] font-semibold">Page Bg</span>
                <input
                  type="color"
                  value={activePage.backgroundColor || spec.cardBg}
                  onChange={(e) => handleUpdatePage({ backgroundColor: e.target.value })}
                  className="w-full h-8 rounded-lg cursor-pointer border border-[#C6A15B]/40"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[10px] font-semibold">Text Ink</span>
                <input
                  type="color"
                  value={activePage.textColor || spec.textPrimary}
                  onChange={(e) => handleUpdatePage({ textColor: e.target.value })}
                  className="w-full h-8 rounded-lg cursor-pointer border border-[#C6A15B]/40"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[10px] font-semibold">Gold Accent</span>
                <input
                  type="color"
                  value={activePage.accentColor || spec.accentGold}
                  onChange={(e) => handleUpdatePage({ accentColor: e.target.value })}
                  className="w-full h-8 rounded-lg cursor-pointer border border-[#C6A15B]/40"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[10px] font-semibold">Motif</span>
                <select
                  value={activePage.motif || 'ganesh'}
                  onChange={(e) =>
                    handleUpdatePage({ motif: e.target.value as WeddingTraditionalMotif | 'none' })
                  }
                  className="hk-input px-1.5 py-1 text-[11px] h-8"
                >
                  <option value="ganesh">Ganesh</option>
                  <option value="kalash">Kalash</option>
                  <option value="peacock">Peacock</option>
                  <option value="shehnai">Shehnai</option>
                  <option value="mandala">Mandala</option>
                  <option value="floral_toran">Floral Toran</option>
                  <option value="couple_illustration">Couple Art</option>
                  <option value="none">None</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold mb-1">Page Paper Texture</label>
                <select
                  value={activePage.paperTexture || draft.cardPaperTexture || spec.paperTexture}
                  onChange={(e) =>
                    handleUpdatePage({ paperTexture: e.target.value as WeddingCardPaperTexture })
                  }
                  className="hk-input px-2 py-1.5 text-[11px]"
                >
                  {PAPER_TEXTURE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold mb-1">Page Border Style</label>
                <select
                  value={activePage.borderStyle || draft.cardBorderStyle || spec.borderStyle}
                  onChange={(e) =>
                    handleUpdatePage({ borderStyle: e.target.value as WeddingCardBorderStyle })
                  }
                  className="hk-input px-2 py-1.5 text-[11px]"
                >
                  {BORDER_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Per-Page Artwork/Photo Upload */}
            {onUploadImage ? (
              <div className="flex items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C6A15B]/45 text-[11px] font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#C6A15B]" />
                  <span>
                    {uploadingSlot === activePage.id
                      ? 'Uploading...'
                      : activePage.imageUrl
                        ? 'Change Page Artwork / Photo'
                        : 'Upload Custom Page Artwork'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) =>
                      onUploadImage(e.target.files?.[0], activePage.id, (url) =>
                        handleUpdatePage({ imageUrl: url })
                      )
                    }
                  />
                </label>
                {activePage.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => handleUpdatePage({ imageUrl: '' })}
                    className="text-[11px] text-rose-600 font-semibold cursor-pointer"
                  >
                    Clear Image
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Live WYSIWYG Physical Page Preview */}
          <div className="lg:col-span-5 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 text-center">
              Live Page {safeIdx + 1} Proof (Exact PNG/PDF Look)
            </p>
            <div className="max-w-[300px] mx-auto rounded-xl overflow-hidden shadow-lg border border-[#C6A15B]/50">
              <AuthenticIndianCardPage
                page={activePage}
                pageIndex={safeIdx}
                totalPages={pages.length}
                invitation={draft}
                template={template}
                events={draft.events}
                compact
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

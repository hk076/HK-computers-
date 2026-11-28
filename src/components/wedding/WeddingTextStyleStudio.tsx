import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  RotateCcw,
  Sparkles,
  Type,
} from 'lucide-react';
import type {
  WeddingHindiHeadingPresetId,
  WeddingTemplateSlug,
  WeddingTextAnimation,
  WeddingTextEffect3D,
  WeddingTextFinish,
  WeddingTextStyleConfig,
} from '../../types/wedding.ts';
import {
  ENGLISH_WEDDING_FONTS,
  HINDI_WEDDING_FONTS,
  WEDDING_TEXT_PRESETS,
  resolveWeddingTextStyle,
} from '../../data/weddingTextEngine.ts';
import { HINDI_HEADING_TYPOGRAPHY_PRESETS } from '../../data/indianLocalCardTemplates.ts';
import { Wedding3DText } from './Wedding3DText.tsx';

interface WeddingTextStyleStudioProps {
  value?: WeddingTextStyleConfig;
  templateSlug?: WeddingTemplateSlug | string;
  groomName: string;
  brideName: string;
  hindiHeadingPreset?: WeddingHindiHeadingPresetId;
  onChangeHindiHeadingPreset?: (next: WeddingHindiHeadingPresetId) => void;
  onChange: (next: WeddingTextStyleConfig) => void;
}

const FINISH_OPTIONS: Array<{ id: WeddingTextFinish; label: string; swatch: string }> = [
  { id: 'gold_foil', label: 'Gold Foil', swatch: 'linear-gradient(135deg,#9C6E1E,#FFF0C2,#D4A642)' },
  { id: 'silver_foil', label: 'Silver Foil', swatch: 'linear-gradient(135deg,#7A8698,#FFFFFF,#B8C4D4)' },
  { id: 'copper_foil', label: 'Copper Foil', swatch: 'linear-gradient(135deg,#7D3B22,#FCE0CE,#C9764E)' },
  { id: 'gradient', label: 'Gradient', swatch: 'linear-gradient(135deg,#8B1A3A,#D4AF37)' },
  { id: 'solid', label: 'Solid Ink', swatch: '#2D1A1E' },
];

const EFFECT_3D_OPTIONS: Array<{ id: WeddingTextEffect3D; label: string }> = [
  { id: 'extruded_3d', label: '3D Extruded' },
  { id: 'emboss', label: 'Embossed' },
  { id: 'engraved', label: 'Engraved' },
  { id: 'double_shadow', label: 'Double Shadow' },
  { id: 'glow', label: 'Radiant Glow' },
  { id: 'outline', label: 'Crisp Outline' },
  { id: 'none', label: 'Clean Flat' },
];

const ANIMATION_OPTIONS: Array<{ id: WeddingTextAnimation; label: string }> = [
  { id: 'shimmer', label: 'Gold Shimmer' },
  { id: 'light_sweep', label: 'Light Sweep' },
  { id: 'float', label: 'Gentle Float' },
  { id: 'fade', label: 'Fade Entrance' },
  { id: 'reveal', label: 'Silk Reveal' },
  { id: 'slide', label: 'Slide Up' },
  { id: 'typewriter', label: 'Typewriter' },
  { id: 'letter_by_letter', label: 'Letter-by-Letter' },
  { id: 'none', label: 'Static (None)' },
];

export function WeddingTextStyleStudio({
  value,
  templateSlug,
  groomName,
  brideName,
  hindiHeadingPreset,
  onChangeHindiHeadingPreset,
  onChange,
}: WeddingTextStyleStudioProps) {
  const [previewLang, setPreviewLang] = useState<'en' | 'hi'>(
    templateSlug?.startsWith('local-') ? 'hi' : 'en'
  );
  const [animReplayKey, setAnimReplayKey] = useState(0);

  const resolved = resolveWeddingTextStyle({ textStyle: value }, templateSlug);
  const currentPreset =
    WEDDING_TEXT_PRESETS.find((p) => p.id === resolved.presetId) || WEDDING_TEXT_PRESETS[0];
  const activeHindiHeading =
    HINDI_HEADING_TYPOGRAPHY_PRESETS.find((p) => p.id === hindiHeadingPreset) ||
    HINDI_HEADING_TYPOGRAPHY_PRESETS[0];

  const update = (patch: Partial<WeddingTextStyleConfig>) => {
    onChange({
      ...resolved,
      ...patch,
    });
  };

  const sampleText =
    previewLang === 'hi'
      ? `${activeHindiHeading.hindi} · ${groomName || 'आरव'} संग ${brideName || 'मीरा'}`
      : `${groomName || 'Aarav'} & ${brideName || 'Meera'}`;

  return (
    <div className="rounded-2xl border border-[#C6A15B]/45 p-4 sm:p-5 space-y-5 bg-[#FAF7F2] dark:bg-[#170E13]">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold flex items-center gap-1.5 text-[#7B1120] dark:text-[#E9D9B8]">
            <Type className="w-4 h-4 text-[#C6A15B]" />
            <span>3D Text Design Studio (10 Editable Presets · Hindi &amp; English)</span>
          </p>
          <p className="text-[11px] opacity-70 mt-0.5">
            Every style applies simultaneously to your live 3D website, PNG card, and print-ready PDF.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPreviewLang((l) => (l === 'en' ? 'hi' : 'en'))}
            className="px-2.5 py-1 rounded-full border border-[#C6A15B]/45 bg-white dark:bg-[#21131B] text-[10px] font-bold cursor-pointer"
          >
            {previewLang === 'en' ? 'Preview: English' : 'प्रीव्यू: हिंदी'}
          </button>
          <button
            type="button"
            onClick={() => setAnimReplayKey((k) => k + 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#C6A15B]/45 bg-white dark:bg-[#21131B] text-[10px] font-bold cursor-pointer"
            title="Replay text animation"
          >
            <RotateCcw className="w-3 h-3 text-[#C6A15B]" />
            <span>Replay</span>
          </button>
        </div>
      </div>

      {/* LIVE 3D TYPOGRAPHY PREVIEW STAGE */}
      <div
        className="relative rounded-2xl border border-[#C6A15B]/55 px-6 py-7 overflow-hidden shadow-inner flex flex-col items-center justify-center min-h-[128px]"
        style={{ backgroundColor: currentPreset.previewBg }}
      >
        <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#C6A15B]/30" />
        <div key={animReplayKey} className="relative z-10 w-full">
          <Wedding3DText
            text={sampleText}
            config={resolved}
            templateSlug={templateSlug}
            as="div"
            className="text-3xl sm:text-4xl font-semibold"
            isHi={previewLang === 'hi'}
          />
        </div>
        <p className="relative z-10 mt-2 text-[10px] uppercase tracking-[0.22em] opacity-70 text-[#D4AF37]">
          {currentPreset.name} · {resolved.finish.replace('_', ' ')} · {resolved.effect3d.replace('_', ' ')}
        </p>
      </div>

      {/* 10 READY-MADE EDITABLE PRESETS */}
      <div className="space-y-2">
        <label className="block text-[11px] font-bold uppercase tracking-[0.14em] opacity-80">
          10 Ready-Made Presets (Click to Apply, Customize Freely Below)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {WEDDING_TEXT_PRESETS.map((preset) => {
            const active = resolved.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onChange({ ...preset.config });
                  setAnimReplayKey((k) => k + 1);
                }}
                className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#C6A15B] ring-1 ring-[#C6A15B] bg-[#21131B] text-[#FAF7F2] shadow'
                    : 'border-[#C6A15B]/25 bg-white dark:bg-[#21131B]/60 hover:border-[#C6A15B]'
                }`}
              >
                <div
                  className="h-6 rounded-md mb-1.5 flex items-center justify-center border border-[#C6A15B]/30 text-xs font-bold"
                  style={{
                    backgroundColor: preset.previewBg,
                    color: preset.config.color,
                    fontFamily: preset.config.fontFamilyEn,
                  }}
                >
                  Aa · अ
                </div>
                <p className="text-[11px] font-semibold leading-tight truncate">{preset.name}</p>
                <p className={`text-[9px] ws-font-hi truncate ${active ? 'text-[#E9D9B8]' : 'opacity-65'}`}>
                  {preset.nameHi}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* HINDI WEDDING HEADING PRESETS & INDIAN INK QUICK SWATCHES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        {onChangeHindiHeadingPreset ? (
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold">
              Hindi Heading Presets (पारंपरिक विवाह शीर्षक)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {HINDI_HEADING_TYPOGRAPHY_PRESETS.map((hp) => {
                const active = (hindiHeadingPreset || 'shubh-vivah') === hp.id;
                return (
                  <button
                    key={hp.id}
                    type="button"
                    onClick={() => {
                      onChangeHindiHeadingPreset(hp.id);
                      setPreviewLang('hi');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold ws-font-hi cursor-pointer transition-all ${
                      active
                        ? 'border-[#C6A15B] bg-[#21131B] text-[#F5D680]'
                        : 'border-[#C6A15B]/30 bg-white dark:bg-[#21131B]/60'
                    }`}
                  >
                    {hp.hindi}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold">
            Quick Indian Card Text Colors (Maroon · White · Cream · Gold · Silver)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { label: 'Gold Foil', finish: 'gold_foil' as WeddingTextFinish, color: '#E5BE5C', swatch: 'linear-gradient(135deg,#9C6E1E,#FFF0C2)' },
                { label: 'Silver Foil', finish: 'silver_foil' as WeddingTextFinish, color: '#DCE3EC', swatch: 'linear-gradient(135deg,#7A8698,#FFFFFF)' },
                { label: 'Maroon Ink', finish: 'solid' as WeddingTextFinish, color: '#7B1120', swatch: '#7B1120' },
                { label: 'Cream Ivory', finish: 'solid' as WeddingTextFinish, color: '#FAF0D7', swatch: '#FAF0D7' },
                { label: 'Pure White', finish: 'solid' as WeddingTextFinish, color: '#FFFFFF', swatch: '#FFFFFF' },
                { label: 'Gold-Crimson', finish: 'gradient' as WeddingTextFinish, color: '#991B1B', swatch: 'linear-gradient(135deg,#991B1B,#E5BE5C)' },
              ] as const
            ).map((sw) => (
              <button
                key={sw.label}
                type="button"
                onClick={() =>
                  update({
                    finish: sw.finish,
                    color: sw.color,
                    ...(sw.finish === 'gradient' ? { gradientTo: '#E5BE5C' } : {}),
                  })
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#C6A15B]/35 bg-white dark:bg-[#21131B]/60 text-[11px] font-semibold cursor-pointer hover:border-[#C6A15B]"
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/25 shrink-0"
                  style={{ background: sw.swatch }}
                />
                <span>{sw.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* METALLIC FOIL & MATERIAL FINISH + 3D SURFACE EFFECT */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold">Metallic Foil / Color Finish</label>
          <div className="flex flex-wrap gap-1.5">
            {FINISH_OPTIONS.map((opt) => {
              const active = resolved.finish === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update({ finish: opt.id })}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-all ${
                    active
                      ? 'border-[#C6A15B] bg-[#21131B] text-[#FAF7F2]'
                      : 'border-[#C6A15B]/30 bg-white dark:bg-[#21131B]/60'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/60 shrink-0"
                    style={{ background: opt.swatch }}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold">3D Surface &amp; Shadow Effect</label>
          <div className="flex flex-wrap gap-1.5">
            {EFFECT_3D_OPTIONS.map((opt) => {
              const active = resolved.effect3d === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update({ effect3d: opt.id })}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-all ${
                    active
                      ? 'border-[#C6A15B] bg-[#21131B] text-[#FAF7F2]'
                      : 'border-[#C6A15B]/30 bg-white dark:bg-[#21131B]/60'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* FONT FAMILIES (ENGLISH + HINDI) + TEXT ANIMATION */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold mb-1">English Font Family</label>
          <select
            value={resolved.fontFamilyEn}
            onChange={(e) => update({ fontFamilyEn: e.target.value })}
            className="hk-input px-2.5 py-2 text-xs min-h-[40px]"
          >
            {ENGLISH_WEDDING_FONTS.map((f) => (
              <option key={f.id} value={f.cssFamily}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold mb-1">Hindi Font Family (हिंदी फॉन्ट)</label>
          <select
            value={resolved.fontFamilyHi}
            onChange={(e) => update({ fontFamilyHi: e.target.value })}
            className="hk-input px-2.5 py-2 text-xs min-h-[40px] ws-font-hi"
          >
            {HINDI_WEDDING_FONTS.map((f) => (
              <option key={f.id} value={f.cssFamily}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold mb-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#C6A15B]" />
            <span>Text Animation</span>
          </label>
          <select
            value={resolved.animation}
            onChange={(e) => {
              update({ animation: e.target.value as WeddingTextAnimation });
              setAnimReplayKey((k) => k + 1);
            }}
            className="hk-input px-2.5 py-2 text-xs min-h-[40px]"
          >
            {ANIMATION_OPTIONS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* COLOR PICKERS + ALIGNMENT */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
        <label className="block space-y-1">
          <span className="block text-[10px] font-semibold">Text Color</span>
          <input
            type="color"
            value={resolved.color}
            onChange={(e) => update({ color: e.target.value })}
            className="w-full h-9 rounded-lg cursor-pointer border border-[#C6A15B]/40"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-[10px] font-semibold">Gradient End</span>
          <input
            type="color"
            value={resolved.gradientTo}
            onChange={(e) => update({ gradientTo: e.target.value })}
            className="w-full h-9 rounded-lg cursor-pointer border border-[#C6A15B]/40"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-[10px] font-semibold">Glow Color</span>
          <input
            type="color"
            value={resolved.glowColor}
            onChange={(e) => update({ glowColor: e.target.value })}
            className="w-full h-9 rounded-lg cursor-pointer border border-[#C6A15B]/40"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-[10px] font-semibold">Outline Color</span>
          <input
            type="color"
            value={resolved.outlineColor}
            onChange={(e) => update({ outlineColor: e.target.value })}
            className="w-full h-9 rounded-lg cursor-pointer border border-[#C6A15B]/40"
          />
        </label>
        <div className="space-y-1">
          <span className="block text-[10px] font-semibold">Alignment</span>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                ['left', AlignLeft],
                ['center', AlignCenter],
                ['right', AlignRight],
              ] as const
            ).map(([alignVal, Icon]) => (
              <button
                key={alignVal}
                type="button"
                onClick={() => update({ align: alignVal })}
                className={`h-9 rounded-lg border flex items-center justify-center cursor-pointer ${
                  resolved.align === alignVal
                    ? 'border-[#C6A15B] bg-[#21131B] text-[#FAF7F2]'
                    : 'border-[#C6A15B]/30 bg-white dark:bg-[#21131B]/60'
                }`}
                aria-label={`Align ${alignVal}`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PRECISION SLIDERS (Size, 3D Extrusion Depth, Shadow/Glow, Letter Spacing, Line Height, Rotation, Opacity) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-3 pt-1">
        <label className="space-y-1">
          <div className="flex justify-between text-[10px] font-semibold">
            <span>Font Size Scale</span>
            <span className="font-mono">{Math.round(resolved.fontSizeScale * 100)}%</span>
          </div>
          <input
            type="range"
            min={80}
            max={135}
            value={Math.round(resolved.fontSizeScale * 100)}
            onChange={(e) => update({ fontSizeScale: Number(e.target.value) / 100 })}
            className="w-full accent-[#C6A15B]"
          />
        </label>

        <label className="space-y-1">
          <div className="flex justify-between text-[10px] font-semibold">
            <span>3D Extrusion Depth</span>
            <span className="font-mono">{resolved.extrusionDepth}px</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={resolved.extrusionDepth}
            onChange={(e) => update({ extrusionDepth: Number(e.target.value) })}
            className="w-full accent-[#C6A15B]"
          />
        </label>

        <label className="space-y-1">
          <div className="flex justify-between text-[10px] font-semibold">
            <span>Shadow / Glow Intensity</span>
            <span className="font-mono">{resolved.shadowIntensity}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={resolved.shadowIntensity}
            onChange={(e) => update({ shadowIntensity: Number(e.target.value) })}
            className="w-full accent-[#C6A15B]"
          />
        </label>

        <label className="space-y-1">
          <div className="flex justify-between text-[10px] font-semibold">
            <span>Letter Spacing</span>
            <span className="font-mono">{resolved.letterSpacingEm.toFixed(2)}em</span>
          </div>
          <input
            type="range"
            min={-2}
            max={18}
            value={Math.round(resolved.letterSpacingEm * 100)}
            onChange={(e) => update({ letterSpacingEm: Number(e.target.value) / 100 })}
            className="w-full accent-[#C6A15B]"
          />
        </label>

        <label className="space-y-1">
          <div className="flex justify-between text-[10px] font-semibold">
            <span>Line Height</span>
            <span className="font-mono">{resolved.lineHeight.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={95}
            max={155}
            value={Math.round(resolved.lineHeight * 100)}
            onChange={(e) => update({ lineHeight: Number(e.target.value) / 100 })}
            className="w-full accent-[#C6A15B]"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <div className="flex justify-between text-[10px] font-semibold">
              <span>Tilt</span>
              <span className="font-mono">{resolved.rotationDeg}°</span>
            </div>
            <input
              type="range"
              min={-6}
              max={6}
              value={resolved.rotationDeg}
              onChange={(e) => update({ rotationDeg: Number(e.target.value) })}
              className="w-full accent-[#C6A15B]"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-[10px] font-semibold">
              <span>Opacity</span>
              <span className="font-mono">{Math.round(resolved.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={65}
              max={100}
              value={Math.round(resolved.opacity * 100)}
              onChange={(e) => update({ opacity: Number(e.target.value) / 100 })}
              className="w-full accent-[#C6A15B]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

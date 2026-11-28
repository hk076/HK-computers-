import type React from 'react';
import type {
  WeddingInvitation,
  WeddingTemplateSlug,
  WeddingTextAnimation,
  WeddingTextEffect3D,
  WeddingTextFinish,
  WeddingTextPresetId,
  WeddingTextStyleConfig,
} from '../types/wedding.ts';

export interface WeddingFontOption {
  id: string;
  label: string;
  sample: string;
  cssFamily: string;
  script: 'en' | 'hi';
}

export const ENGLISH_WEDDING_FONTS: WeddingFontOption[] = [
  {
    id: 'playfair',
    label: 'Playfair Display (Royal Editorial)',
    sample: 'Aarav & Meera',
    cssFamily: '"Playfair Display", Georgia, serif',
    script: 'en',
  },
  {
    id: 'cinzel',
    label: 'Cinzel (Palace Engraved)',
    sample: 'AARAV & MEERA',
    cssFamily: '"Cinzel", Georgia, serif',
    script: 'en',
  },
  {
    id: 'cormorant',
    label: 'Cormorant Garamond (Luxury Serif)',
    sample: 'Aarav & Meera',
    cssFamily: '"Cormorant Garamond", Georgia, serif',
    script: 'en',
  },
  {
    id: 'great-vibes',
    label: 'Great Vibes (Romantic Calligraphy)',
    sample: 'Aarav & Meera',
    cssFamily: '"Great Vibes", "Cormorant Garamond", cursive',
    script: 'en',
  },
  {
    id: 'dm-sans',
    label: 'DM Sans (Modern Architectural)',
    sample: 'AARAV & MEERA',
    cssFamily: '"DM Sans", "Inter", sans-serif',
    script: 'en',
  },
];

export const HINDI_WEDDING_FONTS: WeddingFontOption[] = [
  {
    id: 'rozha-one',
    label: 'Rozha One (शाही विवाह डिस्प्ले)',
    sample: 'शुभ विवाह · आरव संग मीरा',
    cssFamily: '"Rozha One", "Noto Serif Devanagari", serif',
    script: 'hi',
  },
  {
    id: 'yatra-one',
    label: 'Yatra One (पारंपरिक कैलीग्राफी)',
    sample: 'श्री गणेशाय नमः',
    cssFamily: '"Yatra One", "Noto Serif Devanagari", serif',
    script: 'hi',
  },
  {
    id: 'tiro-hindi',
    label: 'Tiro Devanagari (क्लासिक पत्रिका)',
    sample: 'सादर आमंत्रण',
    cssFamily: '"Tiro Devanagari Hindi", "Noto Serif Devanagari", serif',
    script: 'hi',
  },
  {
    id: 'noto-serif-dev',
    label: 'Noto Serif Devanagari (सुरुचिपूर्ण हिंदी)',
    sample: 'परिणय उत्सव',
    cssFamily: '"Noto Serif Devanagari", "Noto Sans Devanagari", serif',
    script: 'hi',
  },
  {
    id: 'kalam',
    label: 'Kalam (हस्तलिखित स्नेहिल शैली)',
    sample: 'स्नेह निमंत्रण',
    cssFamily: '"Kalam", "Noto Sans Devanagari", cursive',
    script: 'hi',
  },
  {
    id: 'noto-sans-dev',
    label: 'Noto Sans Devanagari (आधुनिक स्पष्ट)',
    sample: 'शुभ विवाह',
    cssFamily: '"Noto Sans Devanagari", sans-serif',
    script: 'hi',
  },
];

export interface WeddingTextPreset {
  id: WeddingTextPresetId;
  name: string;
  nameHi: string;
  tagline: string;
  previewBg: string;
  config: Required<WeddingTextStyleConfig>;
}

export const WEDDING_TEXT_PRESETS: WeddingTextPreset[] = [
  {
    id: 'royal-gold-3d',
    name: 'Royal Gold 3D',
    nameHi: 'रॉयल गोल्ड 3D',
    tagline: '24K metallic gold foil with subtle sculpted 3D depth',
    previewBg: '#3A0716',
    config: {
      presetId: 'royal-gold-3d',
      fontFamilyEn: '"Playfair Display", Georgia, serif',
      fontFamilyHi: '"Rozha One", "Noto Serif Devanagari", serif',
      fontSizeScale: 1,
      color: '#E5BE5C',
      gradientTo: '#FFF0C2',
      finish: 'gold_foil',
      effect3d: 'extruded_3d',
      extrusionDepth: 3,
      shadowIntensity: 68,
      glowColor: '#F3D27A',
      outlineColor: '#5B3909',
      letterSpacingEm: 0.02,
      lineHeight: 1.08,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'shimmer',
    },
  },
  {
    id: 'classic-maroon',
    name: 'Classic Maroon',
    nameHi: 'क्लासिक मैरून',
    tagline: 'Deep velvet burgundy with crisp gold double-shadow',
    previewBg: '#F8F2E8',
    config: {
      presetId: 'classic-maroon',
      fontFamilyEn: '"Playfair Display", Georgia, serif',
      fontFamilyHi: '"Tiro Devanagari Hindi", "Noto Serif Devanagari", serif',
      fontSizeScale: 1,
      color: '#6A1025',
      gradientTo: '#9E1F3B',
      finish: 'gradient',
      effect3d: 'double_shadow',
      extrusionDepth: 2,
      shadowIntensity: 48,
      glowColor: '#D4AF37',
      outlineColor: '#D4AF37',
      letterSpacingEm: 0.01,
      lineHeight: 1.1,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'fade',
    },
  },
  {
    id: 'ivory-engraved',
    name: 'Ivory Engraved',
    nameHi: 'आइवरी नक्काशी',
    tagline: 'Letterpress blind-engraved luxury cotton finish',
    previewBg: '#F6EFE6',
    config: {
      presetId: 'ivory-engraved',
      fontFamilyEn: '"Cormorant Garamond", Georgia, serif',
      fontFamilyHi: '"Noto Serif Devanagari", serif',
      fontSizeScale: 1,
      color: '#47362E',
      gradientTo: '#8C6B58',
      finish: 'solid',
      effect3d: 'engraved',
      extrusionDepth: 2,
      shadowIntensity: 55,
      glowColor: '#FFFDF8',
      outlineColor: '#C8A96E',
      letterSpacingEm: 0.03,
      lineHeight: 1.1,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'reveal',
    },
  },
  {
    id: 'metallic-silver',
    name: 'Metallic Silver',
    nameHi: 'मेटैलिक सिल्वर',
    tagline: 'Brushed platinum-silver foil with cool specular sweep',
    previewBg: '#12151E',
    config: {
      presetId: 'metallic-silver',
      fontFamilyEn: '"Cinzel", Georgia, serif',
      fontFamilyHi: '"Noto Serif Devanagari", serif',
      fontSizeScale: 0.96,
      color: '#DCE3EC',
      gradientTo: '#FFFFFF',
      finish: 'silver_foil',
      effect3d: 'emboss',
      extrusionDepth: 2,
      shadowIntensity: 62,
      glowColor: '#CFE2FF',
      outlineColor: '#4B5563',
      letterSpacingEm: 0.05,
      lineHeight: 1.12,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'light_sweep',
    },
  },
  {
    id: 'copper-royal',
    name: 'Copper Royal',
    nameHi: 'कॉपर रॉयल',
    tagline: 'Rose-copper antique metallic foil with warm glow',
    previewBg: '#1E1114',
    config: {
      presetId: 'copper-royal',
      fontFamilyEn: '"Cinzel", Georgia, serif',
      fontFamilyHi: '"Rozha One", "Noto Serif Devanagari", serif',
      fontSizeScale: 0.98,
      color: '#D88D66',
      gradientTo: '#F9D6BF',
      finish: 'copper_foil',
      effect3d: 'extruded_3d',
      extrusionDepth: 3,
      shadowIntensity: 64,
      glowColor: '#E59B72',
      outlineColor: '#5A2C1B',
      letterSpacingEm: 0.03,
      lineHeight: 1.1,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'shimmer',
    },
  },
  {
    id: 'floral-romantic',
    name: 'Floral Romantic',
    nameHi: 'फ्लोरल रोमांटिक',
    tagline: 'Rose-blush calligraphy with gentle floating emboss',
    previewBg: '#FAF5EE',
    config: {
      presetId: 'floral-romantic',
      fontFamilyEn: '"Great Vibes", "Cormorant Garamond", cursive',
      fontFamilyHi: '"Kalam", "Noto Serif Devanagari", cursive',
      fontSizeScale: 1.12,
      color: '#8B3E52',
      gradientTo: '#C89B6E',
      finish: 'gradient',
      effect3d: 'emboss',
      extrusionDepth: 2,
      shadowIntensity: 42,
      glowColor: '#F3D2D8',
      outlineColor: '#D6A4A4',
      letterSpacingEm: 0.01,
      lineHeight: 1.16,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'float',
    },
  },
  {
    id: 'elegant-hindi',
    name: 'Elegant Hindi',
    nameHi: 'सुरुचिपूर्ण हिंदी',
    tagline: 'Refined royal Devanagari calligraphy in kumkum & gold',
    previewBg: '#FDF6E8',
    config: {
      presetId: 'elegant-hindi',
      fontFamilyEn: '"Playfair Display", Georgia, serif',
      fontFamilyHi: '"Yatra One", "Rozha One", serif',
      fontSizeScale: 1.04,
      color: '#8A1624',
      gradientTo: '#C98A2B',
      finish: 'gradient',
      effect3d: 'emboss',
      extrusionDepth: 2,
      shadowIntensity: 45,
      glowColor: '#E8C675',
      outlineColor: '#C89B3C',
      letterSpacingEm: 0.01,
      lineHeight: 1.18,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'slide',
    },
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    nameHi: 'मॉडर्न मिनिमल',
    tagline: 'Architectural Vogue typography with whisper-soft depth',
    previewBg: '#FFFFFF',
    config: {
      presetId: 'modern-minimal',
      fontFamilyEn: '"Cormorant Garamond", Georgia, serif',
      fontFamilyHi: '"Noto Sans Devanagari", sans-serif',
      fontSizeScale: 1,
      color: '#171717',
      gradientTo: '#5C554E',
      finish: 'solid',
      effect3d: 'none',
      extrusionDepth: 1,
      shadowIntensity: 20,
      glowColor: '#C8A96E',
      outlineColor: '#171717',
      letterSpacingEm: 0.04,
      lineHeight: 1.04,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'reveal',
    },
  },
  {
    id: 'cinematic-glow',
    name: 'Cinematic Glow',
    nameHi: 'सिनेमैटिक ग्लो',
    tagline: 'Starlight amber foil with radiant film-title halo',
    previewBg: '#09070B',
    config: {
      presetId: 'cinematic-glow',
      fontFamilyEn: '"Playfair Display", Georgia, serif',
      fontFamilyHi: '"Rozha One", "Noto Serif Devanagari", serif',
      fontSizeScale: 1.04,
      color: '#F3D88C',
      gradientTo: '#FFFFFF',
      finish: 'gold_foil',
      effect3d: 'glow',
      extrusionDepth: 2,
      shadowIntensity: 78,
      glowColor: '#E5B94E',
      outlineColor: '#8B621B',
      letterSpacingEm: 0.03,
      lineHeight: 1.06,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'letter_by_letter',
    },
  },
  {
    id: 'traditional-wedding',
    name: 'Traditional Wedding Typography',
    nameHi: 'पारंपरिक विवाह अक्षरांकन',
    tagline: 'Heritage Indian wedding card lettering with crisp outline',
    previewBg: '#4E0B1A',
    config: {
      presetId: 'traditional-wedding',
      fontFamilyEn: '"Cinzel", Georgia, serif',
      fontFamilyHi: '"Yatra One", "Tiro Devanagari Hindi", serif',
      fontSizeScale: 1.02,
      color: '#F8DF98',
      gradientTo: '#D49A3A',
      finish: 'gold_foil',
      effect3d: 'outline',
      extrusionDepth: 2,
      shadowIntensity: 60,
      glowColor: '#D4AF37',
      outlineColor: '#3B0812',
      letterSpacingEm: 0.02,
      lineHeight: 1.12,
      align: 'center',
      rotationDeg: 0,
      opacity: 1,
      animation: 'fade',
    },
  },
];

export function getDefaultPresetForTemplate(slug?: WeddingTemplateSlug | string): WeddingTextPresetId {
  switch (slug) {
    case 'royal-maroon-envelope':
      return 'royal-gold-3d';
    case 'floral-ivory-luxury':
      return 'floral-romantic';
    case 'royal-palace-wedding':
      return 'traditional-wedding';
    case 'modern-minimal-wedding':
      return 'modern-minimal';
    case 'cinematic-story-wedding':
      return 'cinematic-glow';
    case 'shubh-vivah-patrika':
    case 'rajwadi-kankotri':
    case 'malwi-mangal-patrika':
      return 'elegant-hindi';
    default:
      return 'royal-gold-3d';
  }
}

export function resolveWeddingTextStyle(
  invitation: Partial<WeddingInvitation> | undefined,
  templateSlug?: WeddingTemplateSlug | string
): Required<WeddingTextStyleConfig> {
  const defaultPresetId = getDefaultPresetForTemplate(templateSlug || invitation?.templateSlug);
  const chosenPresetId = invitation?.textStyle?.presetId || defaultPresetId;
  const preset =
    WEDDING_TEXT_PRESETS.find((p) => p.id === chosenPresetId) || WEDDING_TEXT_PRESETS[0];
  const overrides = invitation?.textStyle || {};

  return {
    presetId: preset.id,
    fontFamilyEn: overrides.fontFamilyEn || preset.config.fontFamilyEn,
    fontFamilyHi: overrides.fontFamilyHi || preset.config.fontFamilyHi,
    fontSizeScale: clampNumber(overrides.fontSizeScale ?? preset.config.fontSizeScale, 0.8, 1.35),
    color: overrides.color || preset.config.color,
    gradientTo: overrides.gradientTo || preset.config.gradientTo,
    finish: (overrides.finish || preset.config.finish) as WeddingTextFinish,
    effect3d: (overrides.effect3d || preset.config.effect3d) as WeddingTextEffect3D,
    extrusionDepth: clampNumber(overrides.extrusionDepth ?? preset.config.extrusionDepth, 1, 5),
    shadowIntensity: clampNumber(overrides.shadowIntensity ?? preset.config.shadowIntensity, 0, 100),
    glowColor: overrides.glowColor || preset.config.glowColor,
    outlineColor: overrides.outlineColor || preset.config.outlineColor,
    letterSpacingEm: clampNumber(overrides.letterSpacingEm ?? preset.config.letterSpacingEm, -0.02, 0.2),
    lineHeight: clampNumber(overrides.lineHeight ?? preset.config.lineHeight, 0.95, 1.6),
    align: overrides.align || preset.config.align,
    rotationDeg: clampNumber(overrides.rotationDeg ?? preset.config.rotationDeg, -6, 6),
    opacity: clampNumber(overrides.opacity ?? preset.config.opacity, 0.65, 1),
    animation: (overrides.animation || preset.config.animation) as WeddingTextAnimation,
  };
}

function clampNumber(val: number, min: number, max: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Computes crisp, readable CSS styles & class names for the unified 3D Text Design Engine.
 * Works identically in browser preview, html-to-image PNG capture, and PDF rasterization.
 */
export function buildWedding3DTextStyles(
  config: Required<WeddingTextStyleConfig>,
  options: {
    textSample?: string;
    isHi?: boolean;
    staticMode?: boolean;
    fallbackFont?: string;
  } = {}
): {
  style: React.CSSProperties;
  wrapperStyle: React.CSSProperties;
  className: string;
  isGradientFill: boolean;
} {
  const useHindiFont =
    Boolean(options.isHi) || (options.textSample ? containsDevanagari(options.textSample) : false);
  const fontFamily = useHindiFont
    ? `${config.fontFamilyHi}, ${config.fontFamilyEn}, serif`
    : `${config.fontFamilyEn}, ${config.fontFamilyHi}, ${options.fallbackFont || 'serif'}`;

  const intensity = config.shadowIntensity / 100;
  const depth = Math.round(config.extrusionDepth);

  // 1. Material / Metallic Foil Fill
  let backgroundImage: string | undefined;
  let isGradientFill = false;

  if (config.finish === 'gold_foil') {
    isGradientFill = true;
    backgroundImage =
      'linear-gradient(118deg, #9C6E1E 0%, #F4DC9A 26%, #D4A642 50%, #FFF4CD 72%, #9B6C1D 100%)';
  } else if (config.finish === 'silver_foil') {
    isGradientFill = true;
    backgroundImage =
      'linear-gradient(118deg, #7A8698 0%, #EFF4FA 28%, #B8C4D4 52%, #FFFFFF 74%, #6D798B 100%)';
  } else if (config.finish === 'copper_foil') {
    isGradientFill = true;
    backgroundImage =
      'linear-gradient(118deg, #7D3B22 0%, #F1B392 28%, #C9764E 52%, #FCE0CE 74%, #7A381F 100%)';
  } else if (config.finish === 'gradient') {
    isGradientFill = true;
    backgroundImage = `linear-gradient(125deg, ${config.color} 0%, ${config.gradientTo} 100%)`;
  }

  // 2. 3D Surface Effect (textShadow vs filter drop-shadow when background-clip: text is active!)
  // NOTE: text-shadow renders BEHIND background-clip:text in CSS, so for metallic gradient fills
  // we apply drop-shadow filters on the wrapper for crisp extrusion/glow while keeping solid fills native!
  const textShadows: string[] = [];
  const dropFilters: string[] = [];

  if (config.effect3d === 'extruded_3d') {
    const stepColor = config.finish === 'silver_foil'
      ? 'rgba(30, 41, 59, 0.72)'
      : config.finish === 'copper_foil'
        ? 'rgba(72, 26, 12, 0.76)'
        : 'rgba(62, 34, 6, 0.76)';
    if (isGradientFill) {
      for (let i = 1; i <= Math.min(depth, 4); i += 1) {
        dropFilters.push(`drop-shadow(0px ${i}px 0px ${stepColor})`);
      }
      dropFilters.push(
        `drop-shadow(0px ${depth + 5}px ${Math.round(12 * intensity + 4)}px rgba(0,0,0,${(
          0.45 * intensity +
          0.18
        ).toFixed(2)}))`
      );
    } else {
      for (let i = 1; i <= Math.min(depth, 4); i += 1) {
        textShadows.push(`0px ${i}px 0px ${stepColor}`);
      }
      textShadows.push(
        `0px ${depth + 4}px ${Math.round(14 * intensity + 4)}px rgba(0,0,0,${(
          0.42 * intensity +
          0.14
        ).toFixed(2)})`
      );
    }
  } else if (config.effect3d === 'emboss') {
    if (isGradientFill) {
      dropFilters.push('drop-shadow(0px -1px 0px rgba(255,255,255,0.42))');
      dropFilters.push(
        `drop-shadow(0px 2px ${Math.round(4 * intensity + 2)}px rgba(0,0,0,${(
          0.42 * intensity +
          0.16
        ).toFixed(2)}))`
      );
    } else {
      textShadows.push('0px -1px 0px rgba(255,255,255,0.55)');
      textShadows.push(
        `0px 2px ${Math.round(5 * intensity + 2)}px rgba(0,0,0,${(
          0.35 * intensity +
          0.16
        ).toFixed(2)})`
      );
    }
  } else if (config.effect3d === 'engraved') {
    if (isGradientFill) {
      dropFilters.push('drop-shadow(0px 1px 0px rgba(255,255,255,0.5))');
      dropFilters.push('drop-shadow(0px -1px 1px rgba(0,0,0,0.45))');
    } else {
      textShadows.push('0px 1px 0px rgba(255,255,255,0.72)');
      textShadows.push('0px -1px 1px rgba(0,0,0,0.34)');
    }
  } else if (config.effect3d === 'double_shadow') {
    const s1 = `2px 2px 0px ${config.glowColor}88`;
    const s2 = `4px 5px ${Math.round(12 * intensity + 4)}px rgba(0,0,0,${(
      0.38 * intensity +
      0.16
    ).toFixed(2)})`;
    if (isGradientFill) {
      dropFilters.push(`drop-shadow(${s1})`, `drop-shadow(${s2})`);
    } else {
      textShadows.push(s1, s2);
    }
  } else if (config.effect3d === 'glow') {
    const radius = Math.round(16 * intensity + 6);
    if (isGradientFill) {
      dropFilters.push(`drop-shadow(0px 0px ${radius}px ${config.glowColor}CC)`);
      dropFilters.push(`drop-shadow(0px 3px 10px rgba(0,0,0,0.45))`);
    } else {
      textShadows.push(`0px 0px ${radius}px ${config.glowColor}CC`);
      textShadows.push('0px 2px 8px rgba(0,0,0,0.35)');
    }
  } else if (config.effect3d === 'outline') {
    const oc = config.outlineColor || '#3B0812';
    if (isGradientFill) {
      dropFilters.push(`drop-shadow(1px 0 0 ${oc})`);
      dropFilters.push(`drop-shadow(-1px 0 0 ${oc})`);
      dropFilters.push(`drop-shadow(0 1px 0 ${oc})`);
      dropFilters.push(`drop-shadow(0 -1px 0 ${oc})`);
      dropFilters.push('drop-shadow(0 4px 10px rgba(0,0,0,0.38))');
    } else {
      textShadows.push(
        `1px 0 0 ${oc}`,
        `-1px 0 0 ${oc}`,
        `0 1px 0 ${oc}`,
        `0 -1px 0 ${oc}`,
        '0 4px 10px rgba(0,0,0,0.32)'
      );
    }
  } else if (intensity > 0.1) {
    const soft = `0px 3px ${Math.round(10 * intensity + 2)}px rgba(0,0,0,${(
      0.28 * intensity
    ).toFixed(2)})`;
    if (isGradientFill) {
      dropFilters.push(`drop-shadow(${soft})`);
    } else {
      textShadows.push(soft);
    }
  }

  // 3. Animation class (skipped in staticMode for crisp PNG/PDF capture)
  let animClass = '';
  if (!options.staticMode) {
    if (config.animation === 'shimmer' && isGradientFill) animClass = 'ws-txt-anim-shimmer';
    else if (config.animation === 'light_sweep' && isGradientFill) animClass = 'ws-txt-anim-light-sweep';
    else if (config.animation === 'float') animClass = 'ws-txt-anim-float';
    else if (config.animation === 'fade') animClass = 'ws-txt-anim-fade';
    else if (config.animation === 'reveal') animClass = 'ws-txt-anim-reveal';
    else if (config.animation === 'slide') animClass = 'ws-txt-anim-slide';
  }

  const style: React.CSSProperties = {
    fontFamily,
    letterSpacing: `${config.letterSpacingEm}em`,
    lineHeight: config.lineHeight,
    textAlign: config.align,
    opacity: config.opacity,
    ...(isGradientFill
      ? {
          backgroundImage,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          WebkitTextFillColor: 'transparent',
        }
      : {
          color: config.color,
        }),
    ...(textShadows.length > 0 ? { textShadow: textShadows.join(', ') } : {}),
  };

  const wrapperStyle: React.CSSProperties = {
    textAlign: config.align,
    transform: config.rotationDeg !== 0 ? `rotate(${config.rotationDeg}deg)` : undefined,
    filter: dropFilters.length > 0 ? dropFilters.join(' ') : undefined,
  };

  return {
    style,
    wrapperStyle,
    className: animClass,
    isGradientFill,
  };
}

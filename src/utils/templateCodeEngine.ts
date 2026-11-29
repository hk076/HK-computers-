import type {
  WeddingInvitation,
  WeddingTemplate,
  WeddingTemplateAudioSceneConfig,
  WeddingTemplateCodeAsset,
  WeddingTemplateCodeFiles,
  WeddingTemplateCodeType,
  WeddingTemplateCustomizableSchema,
} from '../types/wedding.ts';
import { resolveWeddingMusicPreset } from '../data/interactiveTemplatesData.ts';

export const DEFAULT_CUSTOMIZABLE_SCHEMA: WeddingTemplateCustomizableSchema = {
  bride_name: true,
  groom_name: true,
  wedding_date: true,
  wedding_time: true,
  venue: true,
  venue_city: true,
  family_details: true,
  events: true,
  photos: true,
  music: true,
  text_color: true,
  font_style: true,
  animations: true,
  rsvp: true,
  qr_code: true,
};

export interface ParsedTemplateJsonConfig {
  name?: string;
  slug?: string;
  templateType?: WeddingTemplateCodeType;
  category?: WeddingTemplate['category'];
  tier?: WeddingTemplate['tier'];
  primaryColor?: string;
  secondaryColor?: string;
  canvasColor?: string;
  textColor?: string;
  dimensions?: {
    widthPx?: number;
    heightPx?: number;
    pdfPageSize?: 'a4' | 'a5' | 'card_5x7';
    orientation?: 'portrait' | 'landscape';
    dpi?: number;
  };
  customizable?: Partial<WeddingTemplateCustomizableSchema>;
  audio?: {
    enabled?: boolean;
    allowCustomerOverride?: boolean;
    defaultTrackId?: string;
    defaultAudioUrl?: string;
    volume?: number;
    loop?: boolean;
    fadeInMs?: number;
    fadeOutMs?: number;
    startAtSec?: number;
    scenes?: WeddingTemplateAudioSceneConfig[];
  };
  fonts?: {
    englishHeading?: string;
    hindiHeading?: string;
    body?: string;
  };
  export?: {
    preserve3dShadows?: boolean;
    freezeAnimationsOnPrint?: boolean;
    multiPageSelector?: string;
  };
}

export interface CodeDiagnostic {
  id: string;
  level: 'error' | 'warning' | 'info';
  file: keyof WeddingTemplateCodeFiles;
  message: string;
  line?: number;
}

export interface LineDiffEntry {
  type: 'same' | 'added' | 'removed';
  leftLine?: number;
  rightLine?: number;
  text: string;
}

export type CodeStudioFileKey = keyof WeddingTemplateCodeFiles;

export const CODE_STUDIO_FILE_META: Record<
  CodeStudioFileKey,
  { filename: string; language: 'html' | 'css' | 'javascript' | 'json' | 'svg'; description: string }
> = {
  indexHtml: {
    filename: 'index.html',
    language: 'html',
    description: 'Invitation markup, 3D layers, tokens & print pages',
  },
  stylesCss: {
    filename: 'styles.css',
    language: 'css',
    description: '3D transforms, typography, gold foil, print layout',
  },
  animationsCss: {
    filename: 'animations.css',
    language: 'css',
    description: 'Keyframes for envelope open, shimmer, petals & reveals',
  },
  scriptJs: {
    filename: 'script.js',
    language: 'javascript',
    description: 'Interactive 3D triggers, countdown, parallax & audio scenes',
  },
  templateJson: {
    filename: 'template.json',
    language: 'json',
    description: 'Template metadata, customizable schema, audio & print DPI',
  },
  ornamentsSvg: {
    filename: 'ornaments.svg',
    language: 'svg',
    description: 'Reusable inline SVG symbols (Ganesh, corners, dividers)',
  },
};

export interface CodeSnippetItem {
  id: string;
  label: string;
  file: CodeStudioFileKey;
  code: string;
}

export const CODE_STUDIO_SNIPPETS: CodeSnippetItem[] = [
  {
    id: 'gold-3d-text',
    label: '3D Gold Foil Heading',
    file: 'stylesCss',
    code: `
.hk-gold-3d-title {
  background: linear-gradient(120deg, #fff6d1 0%, #f1cb6c 34%, #b98225 65%, #ffeaa0 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 2px 0 rgba(70, 34, 8, 0.85)) drop-shadow(0 8px 18px rgba(0, 0, 0, 0.48));
  letter-spacing: 0.04em;
}
`,
  },
  {
    id: 'hindi-calligraphy',
    label: 'Hindi Embossed Heading',
    file: 'stylesCss',
    code: `
.hk-hindi-emboss {
  font-family: 'Rozha One', 'Yatra One', 'Noto Serif Devanagari', serif;
  color: #f6df98;
  text-shadow: 0 1px 0 #7b4e12, 0 2px 0 #5b3609, 0 6px 16px rgba(0, 0, 0, 0.55);
}
`,
  },
  {
    id: 'print-page-block',
    label: 'Add Print Page Section',
    file: 'indexHtml',
    code: `
<section class="card-page" data-print-page="custom" data-scene="events">
  <div class="card-frame">
    <svg class="corner tl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
    <svg class="corner tr" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
    <p class="eyebrow">॥ शुभ कार्यक्रम ॥</p>
    <h2 class="hk-gold-3d-title">Wedding Celebrations</h2>
    <div class="events-grid">{{events_html}}</div>
  </div>
</section>
`,
  },
  {
    id: 'scene-audio-trigger',
    label: 'Scene Audio Transition (3s Fade)',
    file: 'scriptJs',
    code: `
if (window.HKWeddingAudio) {
  window.HKWeddingAudio.playScene('card_reveal', { fadeInMs: 3000 });
}
`,
  },
  {
    id: 'floating-petals-anim',
    label: '3D Floating Rose Petals CSS',
    file: 'animationsCss',
    code: `
@keyframes hkPetalFloat3D {
  0% { transform: translate3d(0, -12%, 0) rotateX(0deg) rotateZ(0deg); opacity: 0; }
  15% { opacity: 0.85; }
  85% { opacity: 0.8; }
  100% { transform: translate3d(28px, 110vh, 40px) rotateX(240deg) rotateZ(180deg); opacity: 0; }
}
.petal-3d {
  animation: hkPetalFloat3D 11s ease-in-out infinite;
  transform-style: preserve-3d;
}
`,
  },
];

const DEFAULT_ORNAMENTS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">
  <symbol id="hk-ganesh-emblem" viewBox="0 0 120 120">
    <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3" opacity="0.7"/>
    <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <path d="M60 22 C48 24, 44 36, 52 44 C40 46, 36 60, 46 69 C52 74, 62 72, 66 79 C69 85, 62 92, 54 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <path d="M44 35 C34 38, 32 50, 42 54 M76 35 C86 38, 88 50, 78 54" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="60" cy="30" r="3.5" fill="currentColor"/>
    <path d="M40 96 Q60 105 80 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </symbol>
  <symbol id="hk-corner-filigree" viewBox="0 0 80 80">
    <path d="M6 74 L6 12 Q6 6 12 6 L74 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M14 64 L14 18 Q14 14 18 14 L64 14" fill="none" stroke="currentColor" stroke-width="1.1" opacity="0.75"/>
    <path d="M14 14 C26 14 34 22 34 34 C22 34 14 26 14 14 Z" fill="currentColor" opacity="0.28"/>
    <circle cx="24" cy="24" r="3" fill="currentColor"/>
  </symbol>
  <symbol id="hk-royal-divider" viewBox="0 0 260 24">
    <line x1="8" y1="12" x2="104" y2="12" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
    <polygon points="130,3 142,12 130,21 118,12" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="130" cy="12" r="3.2" fill="currentColor"/>
    <circle cx="109" cy="12" r="2" fill="currentColor" opacity="0.75"/>
    <circle cx="151" cy="12" r="2" fill="currentColor" opacity="0.75"/>
    <line x1="156" y1="12" x2="252" y2="12" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
  </symbol>
</svg>`;

export function inferTemplateCodeType(template?: Partial<WeddingTemplate>): WeddingTemplateCodeType {
  if (template?.templateType) return template.templateType;
  if (template?.collection === 'indian_local_print') return 'printable_pdf';
  if (template?.collection === 'interactive_website') return 'digital_website';
  if (template?.defaultBookletMode) return 'hybrid_qr';
  return 'digital_website';
}

export function generateStarterCodeFiles(
  template: Partial<WeddingTemplate>,
  explicitType?: WeddingTemplateCodeType
): WeddingTemplateCodeFiles {
  const codeType = explicitType || inferTemplateCodeType(template);
  const name = template.name || 'Royal Maroon 3D Studio';
  const slug = template.slug || 'royal-maroon-studio';
  const primary = template.primaryColor || '#5E0E1F';
  const secondary = template.secondaryColor || '#DFB958';
  const canvas = template.canvasColor || (codeType === 'printable_pdf' ? '#FAF3E4' : '#18060B');
  const text = template.textColor || (codeType === 'printable_pdf' ? '#2A1412' : '#FAF3E6');
  const musicPreset = resolveWeddingMusicPreset(undefined, slug);
  const isLightPrint = codeType === 'printable_pdf' || codeType === 'png_jpg_card';

  const templateJsonObj: ParsedTemplateJsonConfig = {
    name,
    slug,
    templateType: codeType,
    category: template.category || 'hindu',
    tier: template.tier || 'royal',
    primaryColor: primary,
    secondaryColor: secondary,
    canvasColor: canvas,
    textColor: text,
    dimensions: {
      widthPx: codeType === 'png_jpg_card' ? 1080 : 900,
      heightPx: codeType === 'png_jpg_card' ? 1350 : 1260,
      pdfPageSize: codeType === 'printable_pdf' ? 'a5' : 'a4',
      orientation: 'portrait',
      dpi: 300,
    },
    customizable: {
      bride_name: true,
      groom_name: true,
      wedding_date: true,
      wedding_time: true,
      venue: true,
      venue_city: true,
      family_details: true,
      events: true,
      photos: true,
      music: true,
      text_color: true,
      font_style: true,
      animations: codeType === 'digital_website' || codeType === 'hybrid_qr',
      rsvp: codeType !== 'png_jpg_card',
      qr_code: true,
    },
    audio: {
      enabled: true,
      allowCustomerOverride: true,
      defaultTrackId: musicPreset.id,
      defaultAudioUrl: musicPreset.audioUrl,
      volume: 0.65,
      loop: true,
      fadeInMs: 3000,
      fadeOutMs: 450,
      startAtSec: 0,
      scenes: [
        {
          scene: 'opening',
          trackId: musicPreset.id,
          audioUrl: musicPreset.audioUrl,
          volume: 0.65,
          loop: true,
          fadeInMs: 3000,
          fadeOutMs: 450,
          startAtSec: 0,
        },
        {
          scene: 'card_reveal',
          trackId: musicPreset.id,
          audioUrl: musicPreset.audioUrl,
          volume: 0.72,
          loop: true,
          fadeInMs: 2400,
          fadeOutMs: 450,
          startAtSec: 0,
        },
      ],
    },
    fonts: {
      englishHeading: "'Playfair Display', Georgia, serif",
      hindiHeading: "'Rozha One', 'Noto Serif Devanagari', serif",
      body: "'Plus Jakarta Sans', 'Noto Serif Devanagari', sans-serif",
    },
    export: {
      preserve3dShadows: true,
      freezeAnimationsOnPrint: true,
      multiPageSelector: '[data-print-page]',
    },
  };

  const indexHtml =
    codeType === 'printable_pdf' || codeType === 'png_jpg_card'
      ? `<!-- ${name} (${codeType === 'printable_pdf' ? 'Multi-Page Print PDF' : 'High-Res PNG / JPG Front & Back'}) -->
<main class="print-deck" id="hk-root">
  <!-- PAGE 1: FRONT COVER -->
  <section class="card-page cover-page" data-print-page="1" data-scene="opening">
    <div class="card-frame">
      <svg class="corner tl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner tr" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner bl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner br" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>

      <header class="sacred-top">
        <p class="shloka">{{ganesh_vandana}}</p>
        <svg class="ganesh-mark" viewBox="0 0 120 120"><use href="#hk-ganesh-emblem"></use></svg>
      </header>

      <div class="hero-center">
        <p class="eyebrow">॥ शुभ विवाह निमंत्रण ॥</p>
        <h1 class="couple-title hk-gold-3d-title">{{groom_name}}</h1>
        <span class="ampersand">संग · &amp;</span>
        <h1 class="couple-title hk-gold-3d-title">{{bride_name}}</h1>
        <svg class="divider-svg" viewBox="0 0 260 24"><use href="#hk-royal-divider"></use></svg>
        <p class="invite-copy">{{family_message}}</p>
      </div>

      <footer class="date-plaque">
        <div class="date-line">{{wedding_date}} · {{wedding_time}}</div>
        <div class="venue-line">{{wedding_venue}}, {{venue_city}}</div>
      </footer>
    </div>
  </section>

  <!-- PAGE 2: EVENTS & FAMILY DETAILS (BACK / INSIDE SHEET) -->
  <section class="card-page inner-page" data-print-page="2" data-scene="events">
    <div class="card-frame">
      <svg class="corner tl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner tr" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner bl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner br" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>

      <header class="inner-header">
        <p class="eyebrow">॥ मांगलिक कार्यक्रम ॥</p>
        <h2 class="section-heading hk-gold-3d-title">Wedding Events &amp; Family</h2>
        <svg class="divider-svg" viewBox="0 0 260 24"><use href="#hk-royal-divider"></use></svg>
      </header>

      <div class="events-grid">{{events_html}}</div>

      <div class="family-box">
        <div>
          <span class="label">वर पक्ष · Groom Family</span>
          <p>{{groom_parents}}</p>
        </div>
        <div>
          <span class="label">वधू पक्ष · Bride Family</span>
          <p>{{bride_parents}}</p>
        </div>
      </div>

      <footer class="qr-footer">
        <img class="qr-thumb" src="{{qr_code_url}}" alt="Digital Invite QR Code" />
        <div class="qr-meta">
          <strong>Scan for Digital 3D Invite &amp; Google Maps</strong>
          <span>{{closing_blessing}}</span>
        </div>
      </footer>
    </div>
  </section>
</main>`
      : `<!-- ${name} (${codeType === 'hybrid_qr' ? 'Hybrid Physical + QR Digital 3D Invite' : 'Interactive 3D Digital Wedding Website'}) -->
<main class="wedding-stage" id="hk-root">
  <!-- Interactive 3D Envelope Curtain (Hidden automatically in static PNG/PDF print export) -->
  <section class="envelope-stage" id="envelopeStage" data-scene="opening">
    <div class="ambient-glow"></div>
    <div class="envelope-3d" id="envelope3D" role="button" tabindex="0" aria-label="Open wedding invitation">
      <div class="envelope-back"></div>
      <div class="envelope-card-peek">
        <p class="peek-kicker">{{blessing_text}}</p>
        <h2 class="hk-gold-3d-title">{{groom_name}} &amp; {{bride_name}}</h2>
      </div>
      <div class="envelope-pocket"></div>
      <div class="envelope-flap"></div>
      <div class="wax-seal" id="openTrigger">
        <span>OPEN</span>
      </div>
    </div>
    <p class="tap-hint">Tap the royal wax seal to open invitation with music</p>
  </section>

  <!-- PAGE 1: ROYAL 3D INVITATION COVER -->
  <section class="card-page cover-page" data-print-page="1" data-scene="card_reveal">
    <div class="card-frame">
      <svg class="corner tl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner tr" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner bl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner br" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>

      <header class="sacred-top">
        <p class="shloka">{{ganesh_vandana}}</p>
        <svg class="ganesh-mark" viewBox="0 0 120 120"><use href="#hk-ganesh-emblem"></use></svg>
      </header>

      <div class="portrait-medallion">
        <img src="{{couple_photo}}" alt="{{groom_name}} and {{bride_name}}" />
      </div>

      <div class="hero-center">
        <p class="eyebrow">{{wedding_title}}</p>
        <h1 class="couple-title hk-gold-3d-title">{{groom_name}}</h1>
        <span class="ampersand">&amp;</span>
        <h1 class="couple-title hk-gold-3d-title">{{bride_name}}</h1>
        <svg class="divider-svg" viewBox="0 0 260 24"><use href="#hk-royal-divider"></use></svg>
        <p class="invite-copy">{{family_message}}</p>
      </div>

      <div class="countdown-strip" id="hkCountdown" data-wedding-date="{{wedding_date_iso}}">
        <div class="cd-cell"><strong data-cd="days">00</strong><span>Days</span></div>
        <div class="cd-cell"><strong data-cd="hours">00</strong><span>Hours</span></div>
        <div class="cd-cell"><strong data-cd="mins">00</strong><span>Mins</span></div>
        <div class="cd-cell"><strong data-cd="secs">00</strong><span>Secs</span></div>
      </div>

      <footer class="date-plaque">
        <div class="date-line">{{wedding_date}} · {{wedding_time}}</div>
        <div class="venue-line">{{wedding_venue}}, {{venue_city}}</div>
      </footer>
    </div>
  </section>

  <!-- PAGE 2: EVENTS, FAMILY & HYBRID QR PASS -->
  <section class="card-page inner-page" data-print-page="2" data-scene="events">
    <div class="card-frame">
      <svg class="corner tl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner tr" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner bl" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>
      <svg class="corner br" viewBox="0 0 80 80"><use href="#hk-corner-filigree"></use></svg>

      <header class="inner-header">
        <p class="eyebrow">॥ मांगलिक कार्यक्रम एवं परिवार ॥</p>
        <h2 class="section-heading hk-gold-3d-title">Celebration Schedule</h2>
        <svg class="divider-svg" viewBox="0 0 260 24"><use href="#hk-royal-divider"></use></svg>
      </header>

      <div class="events-grid">{{events_html}}</div>

      <div class="family-box">
        <div>
          <span class="label">Groom's Family</span>
          <p>{{groom_parents}}</p>
        </div>
        <div>
          <span class="label">Bride's Family</span>
          <p>{{bride_parents}}</p>
        </div>
      </div>

      <footer class="qr-footer">
        <img class="qr-thumb" src="{{qr_code_url}}" alt="Digital Invite QR Code" />
        <div class="qr-meta">
          <strong>Hybrid QR Pass · Live Maps &amp; RSVP</strong>
          <span>{{closing_blessing}}</span>
        </div>
      </footer>
    </div>
  </section>

  <!-- Floating Scene Audio Toggle (Autoplay-safe, 3-second fade-in) -->
  <button type="button" class="audio-fab" id="hkAudioToggle" data-export-skip="true">
    <span class="eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    <span id="hkAudioLabel">Play Music</span>
  </button>
</main>`;

  const stylesCss = `:root {
  --primary: ${primary};
  --gold: ${secondary};
  --canvas: ${canvas};
  --ink: ${text};
  --font-en: 'Playfair Display', Georgia, serif;
  --font-hi: 'Rozha One', 'Noto Serif Devanagari', serif;
  --font-body: 'Plus Jakarta Sans', 'Noto Serif Devanagari', sans-serif;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  min-height: 100vh;
  background: ${
    isLightPrint
      ? `radial-gradient(circle at 50% 0%, #fffdf8 0%, var(--canvas) 100%)`
      : `radial-gradient(circle at 50% 10%, ${primary} 0%, #14050A 68%, #090306 100%)`
  };
  color: var(--ink);
  font-family: var(--font-body);
  -webkit-font-smoothing: antialiased;
  padding: 24px 16px 64px;
}

.wedding-stage, .print-deck {
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
  perspective: 1400px;
}

/* 3D Interactive Envelope Stage */
.envelope-stage {
  position: relative;
  min-height: 440px;
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
  padding: 36px 20px;
  background: radial-gradient(circle at 50% 35%, rgba(223, 185, 88, 0.16), rgba(16, 4, 8, 0.92));
  border: 1px solid rgba(223, 185, 88, 0.4);
  overflow: hidden;
  transition: opacity 650ms ease, transform 650ms ease;
}
.envelope-stage.is-opened {
  opacity: 0;
  pointer-events: none;
  max-height: 0;
  min-height: 0;
  padding: 0;
  margin: 0;
  border: 0;
}

.envelope-3d {
  position: relative;
  width: min(360px, 88vw);
  height: 230px;
  transform-style: preserve-3d;
  cursor: pointer;
  transition: transform 600ms cubic-bezier(0.22, 1, 0.36, 1);
}
.envelope-3d:hover { transform: rotateX(6deg) rotateY(-5deg) translateY(-4px); }
.envelope-back {
  position: absolute;
  inset: 0;
  border-radius: 14px;
  background: linear-gradient(145deg, var(--primary), #2A0610);
  border: 1.5px solid var(--gold);
  box-shadow: 0 28px 50px rgba(0, 0, 0, 0.65);
}
.envelope-card-peek {
  position: absolute;
  left: 16px;
  right: 16px;
  top: 24px;
  bottom: 18px;
  border-radius: 10px;
  background: linear-gradient(160deg, #fff9ec, #f4e3c0);
  color: #361017;
  border: 1px solid var(--gold);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 16px;
  transition: transform 750ms cubic-bezier(0.22, 1, 0.36, 1);
}
.envelope-3d.opening .envelope-card-peek {
  transform: translateY(-95px) translateZ(26px) scale(1.04);
}
.envelope-pocket {
  position: absolute;
  inset: 0;
  border-radius: 14px;
  background: linear-gradient(180deg, transparent 42%, var(--primary) 43%, #330815 100%);
  border-bottom: 1.5px solid var(--gold);
}
.envelope-flap {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 125px;
  background: linear-gradient(180deg, #74152B, var(--primary));
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  transform-origin: top center;
  transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
  border-top: 1.5px solid var(--gold);
}
.envelope-3d.opening .envelope-flap { transform: rotateX(-165deg); }
.wax-seal {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -44%) translateZ(20px);
  width: 68px;
  height: 68px;
  border-radius: 999px;
  background: radial-gradient(circle at 30% 30%, #fff0b6, #d4a138 58%, #8f6214 100%);
  color: #2c0b12;
  font-weight: 800;
  font-size: 11px;
  letter-spacing: 0.2em;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.55), inset 0 1px 2px rgba(255, 255, 255, 0.7);
}
.tap-hint { font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--gold); }

/* 3D Luxury Card Pages (Website + Exact Print PDF/PNG Match) */
.card-page {
  position: relative;
  width: 100%;
  min-height: 980px;
  border-radius: 18px;
  padding: 26px;
  background: ${
    isLightPrint
      ? `linear-gradient(160deg, #fffdf7 0%, var(--canvas) 100%)`
      : `radial-gradient(circle at 50% 18%, rgba(128, 22, 46, 0.65), rgba(22, 6, 11, 0.96) 72%)`
  };
  border: 2px solid var(--gold);
  box-shadow: 0 28px 65px rgba(0, 0, 0, ${isLightPrint ? '0.16' : '0.62'});
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.card-frame {
  position: relative;
  flex: 1;
  border: 1.5px solid rgba(223, 185, 88, 0.65);
  border-radius: 12px;
  padding: 40px 32px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  text-align: center;
  gap: 20px;
}

.corner { position: absolute; width: 58px; height: 58px; color: var(--gold); pointer-events: none; }
.corner.tl { top: 8px; left: 8px; }
.corner.tr { top: 8px; right: 8px; transform: scaleX(-1); }
.corner.bl { bottom: 8px; left: 8px; transform: scaleY(-1); }
.corner.br { bottom: 8px; right: 8px; transform: scale(-1, -1); }

.sacred-top { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.shloka { font-family: var(--font-hi); font-size: 13px; color: var(--gold); letter-spacing: 0.04em; max-width: 480px; }
.ganesh-mark { width: 64px; height: 64px; color: var(--gold); }

.portrait-medallion {
  width: 142px;
  height: 142px;
  border-radius: 999px;
  padding: 5px;
  background: linear-gradient(135deg, #fff2bf, var(--gold), #8e6116);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.45);
}
.portrait-medallion img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 999px;
  display: block;
}

.eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--gold);
}

.hk-gold-3d-title {
  font-family: var(--font-en);
  background: linear-gradient(125deg, ${
    isLightPrint ? '#7F1D1D 0%, #B45309 48%, #7F1D1D 100%' : '#FFF6D4 0%, #F1CA69 36%, #BA8222 68%, #FFF0B8 100%'
  });
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 2px 0 rgba(55, 22, 8, ${isLightPrint ? '0.2' : '0.8'})) drop-shadow(0 8px 18px rgba(0, 0, 0, ${isLightPrint ? '0.12' : '0.45'}));
}

.couple-title { font-size: clamp(32px, 5vw, 52px); line-height: 1.12; font-weight: 700; }
.section-heading { font-size: clamp(24px, 3.6vw, 36px); line-height: 1.2; font-weight: 700; }
.ampersand { font-family: var(--font-en); font-style: italic; font-size: 20px; color: var(--gold); }
.divider-svg { width: 220px; height: 22px; color: var(--gold); margin: 4px auto; }
.invite-copy { max-width: 520px; font-size: 14px; line-height: 1.7; opacity: 0.9; }

.countdown-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(64px, 1fr));
  gap: 10px;
  width: 100%;
  max-width: 380px;
}
.cd-cell {
  border: 1px solid rgba(223, 185, 88, 0.45);
  border-radius: 12px;
  padding: 10px 8px;
  background: rgba(223, 185, 88, 0.08);
}
.cd-cell strong { display: block; font-size: 22px; color: var(--gold); font-variant-numeric: tabular-nums; }
.cd-cell span { font-size: 10px; text-transform: uppercase; letter-spacing: 0.14em; opacity: 0.8; }

.date-plaque {
  width: 100%;
  border-top: 1px solid rgba(223, 185, 88, 0.45);
  padding-top: 16px;
}
.date-line { font-family: var(--font-en); font-size: 18px; font-weight: 700; color: var(--gold); }
.venue-line { font-size: 13px; margin-top: 4px; opacity: 0.88; }

.events-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  text-align: left;
}
.hk-event-card {
  border: 1px solid rgba(223, 185, 88, 0.45);
  border-radius: 12px;
  padding: 14px;
  background: ${isLightPrint ? 'rgba(127, 29, 29, 0.04)' : 'rgba(255, 255, 255, 0.04)'};
}
.hk-event-card h4 { font-size: 15px; color: var(--gold); margin-bottom: 4px; }
.hk-event-card p { font-size: 12px; opacity: 0.85; line-height: 1.5; }

.family-box {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  border-top: 1px solid rgba(223, 185, 88, 0.35);
  border-bottom: 1px solid rgba(223, 185, 88, 0.35);
  padding: 16px 0;
}
.family-box .label { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.16em; color: var(--gold); margin-bottom: 4px; }
.family-box p { font-size: 13px; line-height: 1.55; }

.qr-footer {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  text-align: left;
}
.qr-thumb {
  width: 78px;
  height: 78px;
  border-radius: 10px;
  background: #ffffff;
  padding: 5px;
  border: 1.5px solid var(--gold);
  object-fit: contain;
}
.qr-meta strong { display: block; font-size: 13px; color: var(--gold); }
.qr-meta span { display: block; font-size: 11px; opacity: 0.82; margin-top: 3px; max-width: 340px; }

.audio-fab {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid var(--gold);
  background: rgba(20, 7, 12, 0.92);
  color: #faf3e6;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);
}
.eq-bars { display: inline-flex; align-items: flex-end; gap: 2px; height: 14px; }
.eq-bars i { width: 2.5px; height: 100%; background: var(--gold); border-radius: 99px; transform: scaleY(0.3); transform-origin: bottom; }
.audio-fab.is-playing .eq-bars i { animation: hkEqBounce 0.8s ease-in-out infinite; }
.audio-fab.is-playing .eq-bars i:nth-child(2) { animation-delay: 0.15s; }
.audio-fab.is-playing .eq-bars i:nth-child(3) { animation-delay: 0.3s; }
.audio-fab.is-playing .eq-bars i:nth-child(4) { animation-delay: 0.45s; }

/* Static Print / PNG / PDF Exact-Match Frame Mode */
.hk-export-static body, body.hk-export-static { padding: 0 !important; background: transparent !important; }
body.hk-export-static .envelope-stage,
body.hk-export-static .audio-fab,
body.hk-export-static [data-export-skip="true"] { display: none !important; }
body.hk-export-static * { animation: none !important; transition: none !important; }

@media (max-width: 600px) {
  .card-frame { padding: 26px 18px; }
  .events-grid, .family-box { grid-template-columns: 1fr; }
}
`;

  const animationsCss = `@keyframes hkGoldShimmer {
  0%, 100% { filter: drop-shadow(0 2px 0 rgba(55, 22, 8, 0.75)) brightness(1); }
  50% { filter: drop-shadow(0 4px 14px rgba(223, 185, 88, 0.55)) brightness(1.12); }
}

@keyframes hkSealPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(223, 185, 88, 0.45), 0 10px 24px rgba(0,0,0,0.55); }
  50% { box-shadow: 0 0 0 12px rgba(223, 185, 88, 0), 0 10px 28px rgba(0,0,0,0.65); }
}

@keyframes hkEqBounce {
  0%, 100% { transform: scaleY(0.28); }
  50% { transform: scaleY(1); }
}

.wax-seal { animation: hkSealPulse 2.6s ease-in-out infinite; }
.hk-gold-3d-title { animation: hkGoldShimmer 4.5s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .wax-seal, .hk-gold-3d-title, .audio-fab .eq-bars i { animation: none !important; }
}
`;

  const scriptJs = `// HK COMPUTERS Template Runtime Script
(function () {
  var env = document.getElementById('envelope3D');
  var stage = document.getElementById('envelopeStage');
  var audioBtn = document.getElementById('hkAudioToggle');
  var audioLabel = document.getElementById('hkAudioLabel');

  function syncAudioBtn(isPlaying) {
    if (!audioBtn || !audioLabel) return;
    audioBtn.classList.toggle('is-playing', Boolean(isPlaying));
    audioLabel.textContent = isPlaying ? 'Pause Music' : 'Play Music';
  }

  if (env && stage) {
    var openInvite = function () {
      env.classList.add('opening');
      if (window.HKWeddingAudio) {
        window.HKWeddingAudio.playScene('opening', { fadeInMs: 3000 });
        syncAudioBtn(true);
      }
      setTimeout(function () {
        stage.classList.add('is-opened');
        if (window.HKWeddingAudio) {
          window.HKWeddingAudio.playScene('card_reveal', { fadeInMs: 1800 });
        }
      }, 900);
    };
    env.addEventListener('click', openInvite);
    env.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openInvite();
      }
    });
  }

  if (audioBtn) {
    audioBtn.addEventListener('click', function () {
      if (!window.HKWeddingAudio) return;
      var playing = window.HKWeddingAudio.toggle();
      syncAudioBtn(playing);
    });
  }

  // Live Wedding Countdown
  var cd = document.getElementById('hkCountdown');
  if (cd) {
    var iso = cd.getAttribute('data-wedding-date') || '2027-02-14';
    var target = new Date(iso + 'T18:00:00').getTime();
    var tick = function () {
      var diff = Math.max(0, target - Date.now());
      var setVal = function (k, v) {
        var el = cd.querySelector('[data-cd="' + k + '"]');
        if (el) el.textContent = String(v).padStart(2, '0');
      };
      setVal('days', Math.floor(diff / 86400000));
      setVal('hours', Math.floor((diff % 86400000) / 3600000));
      setVal('mins', Math.floor((diff % 3600000) / 60000));
      setVal('secs', Math.floor((diff % 60000) / 1000));
    };
    tick();
    setInterval(tick, 1000);
  }
})();
`;

  return {
    indexHtml,
    stylesCss,
    animationsCss,
    scriptJs,
    templateJson: JSON.stringify(templateJsonObj, null, 2),
    ornamentsSvg: DEFAULT_ORNAMENTS_SVG,
  };
}

export function parseTemplateJsonSafe(raw: string): {
  config: ParsedTemplateJsonConfig | null;
  error?: string;
} {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { config: null, error: 'template.json root must be a JSON object.' };
    }
    return { config: parsed as ParsedTemplateJsonConfig };
  } catch (err) {
    return {
      config: null,
      error: err instanceof Error ? err.message : 'Invalid JSON syntax in template.json.',
    };
  }
}

export function extractCustomizableSchema(
  templateJson: string
): WeddingTemplateCustomizableSchema {
  const { config } = parseTemplateJsonSafe(templateJson);
  return {
    ...DEFAULT_CUSTOMIZABLE_SCHEMA,
    ...(config?.customizable || {}),
  };
}

function escapeHtmlText(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatReadableDate(iso: string, isHi: boolean): string {
  if (!iso) return isHi ? 'शुभ तिथि' : 'Date To Be Announced';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function buildEventsHtml(inv: WeddingInvitation): string {
  const list = [...(inv.events || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  if (list.length === 0) {
    return `<div class="hk-event-card"><h4>Wedding Ceremony</h4><p>${escapeHtmlText(inv.weddingDate)} · ${escapeHtmlText(inv.weddingTime)}<br/>${escapeHtmlText(inv.weddingVenue)}</p></div>`;
  }
  return list
    .map(
      (ev) =>
        `<article class="hk-event-card"><h4>${escapeHtmlText(ev.name)}</h4><p>${escapeHtmlText(ev.date)}${ev.time ? ` · ${escapeHtmlText(ev.time)}` : ''}<br/>${escapeHtmlText(ev.venue || inv.weddingVenue)}</p></article>`
    )
    .join('\n');
}

function buildGalleryHtml(inv: WeddingInvitation): string {
  const photos = (inv.galleryPhotos || []).slice(0, 8);
  if (photos.length === 0) return '';
  return photos
    .map(
      (p) =>
        `<figure class="hk-gallery-item"><img src="${escapeHtmlText(p.url)}" alt="${escapeHtmlText(p.caption || 'Wedding Photo')}" />${p.caption ? `<figcaption>${escapeHtmlText(p.caption)}</figcaption>` : ''}</figure>`
    )
    .join('\n');
}

export function resolveTemplateTokens(
  source: string,
  invitation: WeddingInvitation,
  assets: WeddingTemplateCodeAsset[],
  qrDataUrl?: string,
  template?: Partial<WeddingTemplate>
): string {
  const isHi = invitation.language === 'Hindi' || invitation.language === 'Hinglish';
  const assetByName = new Map<string, string>();
  for (const a of assets) {
    assetByName.set(a.name.toLowerCase(), a.url);
    assetByName.set(`${a.folder}/${a.name}`.toLowerCase(), a.url);
  }

  const fallbackQr =
    qrDataUrl ||
    'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" fill="#fff"/><rect x="12" y="12" width="32" height="32" fill="#180c10"/><rect x="76" y="12" width="32" height="32" fill="#180c10"/><rect x="12" y="76" width="32" height="32" fill="#180c10"/><rect x="54" y="54" width="14" height="14" fill="#b98225"/><rect x="76" y="76" width="32" height="32" fill="#180c10"/></svg>'
      );

  const tokenMap: Record<string, string> = {
    groom_name: escapeHtmlText(invitation.groomName || 'Aarav Sharma'),
    bride_name: escapeHtmlText(invitation.brideName || 'Meera Verma'),
    wedding_title: escapeHtmlText(invitation.weddingTitle || 'Royal Wedding Invitation'),
    blessing_text: escapeHtmlText(template?.blessingText || '॥ श्री गणेशाय नमः ॥'),
    ganesh_vandana: escapeHtmlText(
      invitation.ganeshVandana || '॥ श्री गणेशाय नमः ॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ'
    ),
    closing_blessing: escapeHtmlText(
      invitation.closingBlessing || 'आपकी स्नेहमयी उपस्थिति हमारी खुशियाँ दोगुनी करेगी।'
    ),
    wedding_date: escapeHtmlText(formatReadableDate(invitation.weddingDate, isHi)),
    wedding_date_iso: escapeHtmlText(invitation.weddingDate || '2027-02-14'),
    wedding_time: escapeHtmlText(invitation.weddingTime || '7:00 PM'),
    wedding_venue: escapeHtmlText(invitation.weddingVenue || 'Royal Heritage Palace'),
    venue_city: escapeHtmlText(invitation.venueCity || 'Ujjain, Madhya Pradesh'),
    groom_parents: escapeHtmlText(invitation.groomParents || 'Shri Rajesh & Smt. Sunita Sharma'),
    bride_parents: escapeHtmlText(invitation.brideParents || 'Shri Mahesh & Smt. Kavita Verma'),
    family_message: escapeHtmlText(
      (isHi ? invitation.invitationMessageHi : invitation.invitationMessageEn) ||
        invitation.familyMessage ||
        'Together with our families, we joyfully invite you to celebrate our wedding.'
    ),
    couple_photo: escapeHtmlText(
      invitation.couplePhoto ||
        template?.thumbnailUrl ||
        '/src/assets/images/indian_local_maroon_floral_cover_1795842394250.jpg'
    ),
    groom_photo: escapeHtmlText(invitation.groomPhoto || invitation.couplePhoto || ''),
    bride_photo: escapeHtmlText(invitation.bridePhoto || invitation.couplePhoto || ''),
    theme_color: escapeHtmlText(invitation.themeColor || template?.primaryColor || '#5E0E1F'),
    qr_code_url: escapeHtmlText(fallbackQr),
    events_html: buildEventsHtml(invitation),
    gallery_html: buildGalleryHtml(invitation),
  };

  // Replace {{asset:filename}} or {{asset:folder/filename}}
  let out = source.replace(/\{\{\s*asset:([^}]+)\s*\}\}/gi, (_match, rawName: string) => {
    const key = rawName.trim().toLowerCase();
    return escapeHtmlText(assetByName.get(key) || '');
  });

  // Replace standard {{token}} placeholders
  out = out.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (match, key: string) => {
    const lower = key.toLowerCase();
    return lower in tokenMap ? tokenMap[lower] : match;
  });

  return out;
}

export interface CompileTemplateOptions {
  invitation: WeddingInvitation;
  template?: Partial<WeddingTemplate>;
  qrDataUrl?: string;
  mode?: 'website' | 'animation' | 'pdf_preview' | 'png_preview' | 'music_test';
  staticExportMode?: boolean;
  /** Origin base URL so relative /uploads/ and /assets/ paths resolve cleanly inside sandboxed srcDoc iframes */
  assetBaseUrl?: string;
}

function absolutizeRelativePaths(text: string, baseUrl: string): string {
  if (!baseUrl) return text;
  const cleanBase = baseUrl.replace(/\/$/, '');
  return text.replace(
    /(["'(])(\/(?:uploads|assets|src\/assets)\/[^"')\s]+)/g,
    `$1${cleanBase}$2`
  );
}

/**
 * Compiles a Template Code Studio project into a self-contained HTML5 document for:
 * 1) Sandboxed Live Preview (Desktop / Tablet / Mobile / Animation / PDF / PNG / Music Test)
 * 2) Public Customer Rendering
 * 3) Exact-Match Static Print Capture (PNG / JPG / Multi-Page PDF)
 */
export function compileTemplateCodeDocument(
  files: WeddingTemplateCodeFiles,
  assets: WeddingTemplateCodeAsset[],
  options: CompileTemplateOptions
): string {
  const {
    invitation,
    template,
    qrDataUrl,
    mode = 'website',
    staticExportMode = false,
    assetBaseUrl = typeof window !== 'undefined' ? window.location.origin : '',
  } = options;

  const { config } = parseTemplateJsonSafe(files.templateJson);
  const resolvedHtml = absolutizeRelativePaths(
    resolveTemplateTokens(files.indexHtml || '', invitation, assets, qrDataUrl, template),
    assetBaseUrl
  );
  const resolvedCss = absolutizeRelativePaths(
    resolveTemplateTokens(files.stylesCss || '', invitation, assets, qrDataUrl, template),
    assetBaseUrl
  );
  const resolvedAnimCss = absolutizeRelativePaths(
    resolveTemplateTokens(files.animationsCss || '', invitation, assets, qrDataUrl, template),
    assetBaseUrl
  );
  const resolvedOrnaments = files.ornamentsSvg || '';

  // Uploaded font assets -> automatic @font-face declarations
  const fontFaceCss = assets
    .filter((a) => a.folder === 'fonts')
    .map((f) => {
      const familyName = f.name.replace(/\.[^.]+$/, '').replace(/["'\\]/g, '');
      const absUrl = absolutizeRelativePaths(`"${f.url}"`, assetBaseUrl);
      return `@font-face { font-family: "${familyName}"; src: url(${absUrl}); font-display: swap; }`;
    })
    .join('\n');

  // Resolve effective audio configuration (allowing customer override when permitted by template.json)
  const audioCfg = config?.audio || {};
  const allowOverride = audioCfg.allowCustomerOverride !== false;
  const effectiveAudioUrl =
    allowOverride && invitation.musicUrl
      ? invitation.musicUrl
      : allowOverride && invitation.musicTrack
        ? resolveWeddingMusicPreset(invitation.musicTrack, template?.slug).audioUrl
        : audioCfg.defaultAudioUrl ||
          resolveWeddingMusicPreset(audioCfg.defaultTrackId, template?.slug).audioUrl;

  const absDefaultAudio = absolutizeRelativePaths(effectiveAudioUrl, assetBaseUrl);
  const scenesPayload = (audioCfg.scenes || []).map((s) => ({
    ...s,
    audioUrl: absolutizeRelativePaths(
      s.audioUrl || resolveWeddingMusicPreset(s.trackId, template?.slug).audioUrl,
      assetBaseUrl
    ),
  }));

  const runtimeAudioPayload = JSON.stringify({
    enabled: audioCfg.enabled !== false && invitation.musicEnabled !== false,
    defaultAudioUrl: absDefaultAudio,
    volume:
      allowOverride && typeof invitation.musicVolume === 'number'
        ? invitation.musicVolume
        : audioCfg.volume ?? 0.65,
    loop: audioCfg.loop !== false,
    fadeInMs: audioCfg.fadeInMs ?? 3000,
    fadeOutMs: audioCfg.fadeOutMs ?? 450,
    startAtSec:
      allowOverride && typeof invitation.musicStartSec === 'number'
        ? invitation.musicStartSec
        : audioCfg.startAtSec ?? 0,
    scenes: scenesPayload,
  }).replace(/<\/script>/gi, '<\\/script>');

  const isPrintPreviewMode = mode === 'pdf_preview' || mode === 'png_preview' || staticExportMode;
  const bodyClass = isPrintPreviewMode ? 'hk-export-static' : `hk-mode-${mode}`;

  // Built-in Scene Audio Runtime + Safe Console/Error Bridge for Admin Bottom Console
  const bridgeScript = staticExportMode
    ? ''
    : `<script>
(function() {
  function postDiag(level, message) {
    try {
      window.parent && window.parent.postMessage({ source: 'hk-code-studio-preview', level: level, message: String(message) }, '*');
    } catch (e) {}
  }
  window.addEventListener('error', function(ev) {
    postDiag('error', (ev.message || 'Runtime error') + (ev.lineno ? ' (line ' + ev.lineno + ')' : ''));
  });
  window.addEventListener('unhandledrejection', function(ev) {
    postDiag('error', 'Unhandled promise rejection: ' + (ev.reason && ev.reason.message ? ev.reason.message : ev.reason));
  });
  var origLog = console.log;
  var origWarn = console.warn;
  var origErr = console.error;
  console.log = function() { postDiag('info', Array.prototype.slice.call(arguments).join(' ')); origLog && origLog.apply(console, arguments); };
  console.warn = function() { postDiag('warning', Array.prototype.slice.call(arguments).join(' ')); origWarn && origWarn.apply(console, arguments); };
  console.error = function() { postDiag('error', Array.prototype.slice.call(arguments).join(' ')); origErr && origErr.apply(console, arguments); };

  // Built-in HK Scene Audio Engine (supports per-scene music, loop, start offset & smooth 3s auto-fade)
  var cfg = ${runtimeAudioPayload};
  var audioEl = null;
  var fadeRaf = null;
  var activeUrl = cfg.defaultAudioUrl || '';

  function cancelFade() {
    if (fadeRaf) { cancelAnimationFrame(fadeRaf); fadeRaf = null; }
  }

  function fadeTo(targetVol, durationMs, onDone) {
    cancelFade();
    if (!audioEl) return;
    if (!durationMs || durationMs <= 0) {
      audioEl.volume = Math.max(0, Math.min(1, targetVol));
      if (onDone) onDone();
      return;
    }
    var startVol = audioEl.volume;
    var startTs = performance.now();
    function step(now) {
      var p = Math.min(1, (now - startTs) / durationMs);
      var eased = p * p * (3 - 2 * p);
      audioEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * eased));
      if (p < 1) { fadeRaf = requestAnimationFrame(step); }
      else { fadeRaf = null; if (onDone) onDone(); }
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function ensureAudio(url) {
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.preload = 'metadata';
    }
    if (url && audioEl.src !== url) {
      audioEl.src = url;
      activeUrl = url;
    }
    return audioEl;
  }

  window.HKWeddingAudio = {
    playScene: function(sceneName, opts) {
      if (!cfg.enabled) return false;
      var matched = (cfg.scenes || []).find(function(s) { return s.scene === sceneName; });
      var url = (opts && opts.audioUrl) || (matched && matched.audioUrl) || cfg.defaultAudioUrl;
      if (!url) return false;
      var vol = (opts && typeof opts.volume === 'number') ? opts.volume : (matched && typeof matched.volume === 'number' ? matched.volume : cfg.volume);
      var fadeMs = (opts && typeof opts.fadeInMs === 'number') ? opts.fadeInMs : (matched && typeof matched.fadeInMs === 'number' ? matched.fadeInMs : cfg.fadeInMs);
      var el = ensureAudio(url);
      el.loop = matched && typeof matched.loop === 'boolean' ? matched.loop : cfg.loop;
      el.volume = 0;
      var startSec = (matched && matched.startAtSec) || cfg.startAtSec || 0;
      try { if (startSec > 0 && el.readyState >= 1) el.currentTime = startSec; } catch (e) {}
      el.play().then(function() {
        fadeTo(vol, fadeMs);
        postDiag('info', 'Playing scene audio "' + sceneName + '" (fade-in ' + fadeMs + 'ms)');
      }).catch(function() {
        postDiag('warning', 'Browser autoplay blocked — tap Play Music to start audio.');
      });
      return true;
    },
    toggle: function() {
      var el = ensureAudio(activeUrl || cfg.defaultAudioUrl);
      if (!el.paused) {
        fadeTo(0, cfg.fadeOutMs || 350, function() { el.pause(); });
        return false;
      }
      el.loop = cfg.loop;
      el.volume = 0;
      el.play().then(function() { fadeTo(cfg.volume, cfg.fadeInMs || 3000); }).catch(function() {});
      return true;
    },
    stop: function() {
      if (!audioEl) return;
      fadeTo(0, cfg.fadeOutMs || 300, function() { audioEl.pause(); });
    }
  };
})();
</script>`;

  const userScript = staticExportMode
    ? ''
    : `<script>\ntry {\n${(files.scriptJs || '').replace(/<\/script>/gi, '<\\/script>')}\n} catch (e) { console.error('Template script error: ' + (e && e.message ? e.message : e)); }\n</script>`;

  return `<!DOCTYPE html>
<html lang="${invitation.language === 'Hindi' ? 'hi' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Noto+Serif+Devanagari:wght@400;600;700&family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Rozha+One&family=Tiro+Devanagari+Hindi:ital@0;1&family=Yatra+One&display=swap" rel="stylesheet" />
  <style>${fontFaceCss}\n${resolvedCss}\n${resolvedAnimCss}</style>
</head>
<body class="${bodyClass}">
  ${resolvedOrnaments}
  ${resolvedHtml}
  ${bridgeScript}
  ${userScript}
</body>
</html>`;
}

/**
 * Real-time Code Studio Validator: checks JSON schema, CSS brace balance, JS syntax,
 * HTML structure, and missing {{asset:...}} references.
 */
export function validateTemplateCodeFiles(
  files: WeddingTemplateCodeFiles,
  assets: WeddingTemplateCodeAsset[]
): CodeDiagnostic[] {
  const diags: CodeDiagnostic[] = [];

  // 1. Validate template.json
  const jsonRes = parseTemplateJsonSafe(files.templateJson || '');
  if (!jsonRes.config) {
    diags.push({
      id: 'json-syntax',
      level: 'error',
      file: 'templateJson',
      message: `Invalid template.json: ${jsonRes.error || 'Malformed JSON'}`,
    });
  } else {
    if (!jsonRes.config.name) {
      diags.push({
        id: 'json-name',
        level: 'warning',
        file: 'templateJson',
        message: 'Recommended field "name" is missing in template.json.',
      });
    }
    if (!jsonRes.config.customizable) {
      diags.push({
        id: 'json-customizable',
        level: 'warning',
        file: 'templateJson',
        message: 'No "customizable" schema defined; default customer fields will be enabled.',
      });
    }
  }

  // 2. Validate CSS brace balance (styles.css & animations.css)
  (['stylesCss', 'animationsCss'] as const).forEach((key) => {
    const css = files[key] || '';
    const opens = (css.match(/\{/g) || []).length;
    const closes = (css.match(/\}/g) || []).length;
    if (opens !== closes) {
      diags.push({
        id: `css-braces-${key}`,
        level: 'error',
        file: key,
        message: `Unbalanced CSS curly braces: ${opens} "{" vs ${closes} "}".`,
      });
    }
  });

  // 3. Validate JS syntax safely (parse only, never executes)
  if ((files.scriptJs || '').trim().length > 0) {
    try {
      // eslint-disable-next-line no-new-func
      new Function(files.scriptJs);
    } catch (err) {
      diags.push({
        id: 'js-syntax',
        level: 'error',
        file: 'scriptJs',
        message: `JavaScript syntax error: ${err instanceof Error ? err.message : 'Invalid syntax'}`,
      });
    }
  }

  // 4. Validate HTML basics & {{asset:...}} references
  const html = files.indexHtml || '';
  if (!html.trim()) {
    diags.push({
      id: 'html-empty',
      level: 'error',
      file: 'indexHtml',
      message: 'index.html is empty. Add invitation markup to render preview and exports.',
    });
  }
  if (!html.includes('data-print-page')) {
    diags.push({
      id: 'html-print-pages',
      level: 'info',
      file: 'indexHtml',
      message: 'Tip: Add data-print-page="1" on sections to enable automatic multi-page PDF printing.',
    });
  }

  const assetNames = new Set<string>();
  assets.forEach((a) => {
    assetNames.add(a.name.toLowerCase());
    assetNames.add(`${a.folder}/${a.name}`.toLowerCase());
  });
  const combined = `${files.indexHtml}\n${files.stylesCss}\n${files.templateJson}`;
  const assetMatches = combined.matchAll(/\{\{\s*asset:([^}]+)\s*\}\}/gi);
  for (const m of assetMatches) {
    const ref = (m[1] || '').trim();
    if (ref && !assetNames.has(ref.toLowerCase())) {
      diags.push({
        id: `missing-asset-${ref}`,
        level: 'warning',
        file: 'indexHtml',
        message: `Asset token "{{asset:${ref}}}" has no uploaded file yet in assets/.`,
      });
    }
  }

  // 5. Validate SVG safety
  if (/<script[\s>]/i.test(files.ornamentsSvg || '')) {
    diags.push({
      id: 'svg-script',
      level: 'error',
      file: 'ornamentsSvg',
      message: '<script> tags are not allowed inside ornaments.svg for security.',
    });
  }

  return diags;
}

/**
 * Clean line-by-line diff utility for comparing template code versions in Version History.
 */
export function computeLineDiff(beforeText: string, afterText: string): LineDiffEntry[] {
  const a = (beforeText || '').split('\n');
  const b = (afterText || '').split('\n');
  const result: LineDiffEntry[] = [];
  let i = 0;
  let j = 0;

  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      result.push({ type: 'same', leftLine: i + 1, rightLine: j + 1, text: a[i] });
      i += 1;
      j += 1;
      continue;
    }

    // Look ahead within a small window to realign shifted lines cleanly
    let foundB = -1;
    let foundA = -1;
    for (let look = 1; look <= 8; look += 1) {
      if (foundB === -1 && j + look < b.length && i < a.length && a[i] === b[j + look]) {
        foundB = j + look;
      }
      if (foundA === -1 && i + look < a.length && j < b.length && a[i + look] === b[j]) {
        foundA = i + look;
      }
    }

    if (foundB !== -1 && (foundA === -1 || foundB - j <= foundA - i)) {
      while (j < foundB) {
        result.push({ type: 'added', rightLine: j + 1, text: b[j] });
        j += 1;
      }
    } else if (foundA !== -1) {
      while (i < foundA) {
        result.push({ type: 'removed', leftLine: i + 1, text: a[i] });
        i += 1;
      }
    } else {
      if (i < a.length) {
        result.push({ type: 'removed', leftLine: i + 1, text: a[i] });
        i += 1;
      }
      if (j < b.length) {
        result.push({ type: 'added', rightLine: j + 1, text: b[j] });
        j += 1;
      }
    }
  }

  return result;
}

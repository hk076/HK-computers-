import React from 'react';
import type { WeddingTemplateSlug, WeddingTraditionalMotif } from '../../types/wedding.ts';

/**
 * Hand-crafted traditional Indian wedding card SVG motifs
 * (Ganesh Ji, Mangal Kalash, Peacock Feather, Ceremonial Shehnai,
 * Golden Mandala, Floral Toran, and Royal Couple Crest).
 */
export function TraditionalMotifArtwork({
  motif,
  accent,
  secondary,
  size = 'md',
}: {
  motif: WeddingTraditionalMotif;
  accent: string;
  secondary: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim =
    size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';

  switch (motif) {
    case 'ganesh':
      return (
        <svg viewBox="0 0 120 120" className={`${dim} mx-auto`} fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="54" stroke={secondary} strokeWidth="1.4" strokeDasharray="3 3" />
          <circle cx="60" cy="60" r="46" stroke={secondary} strokeWidth="2" fill={accent} fillOpacity="0.12" />
          {/* Lotus halo */}
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse
              key={i}
              cx="60"
              cy="17"
              rx="4"
              ry="8"
              fill={secondary}
              fillOpacity="0.28"
              transform={`rotate(${i * 30} 60 60)`}
            />
          ))}
          {/* Stylized sacred Shree Ganesh line-art */}
          {/* Crown */}
          <path d="M47 37 Q60 24 73 37 Z" fill={secondary} fillOpacity="0.88" />
          <circle cx="60" cy="27" r="2.6" fill={secondary} />
          {/* Ears */}
          <path d="M43 45 C31 43 29 60 40 65" stroke={secondary} strokeWidth="2.2" fill={secondary} fillOpacity="0.2" />
          <path d="M77 45 C89 43 91 60 80 65" stroke={secondary} strokeWidth="2.2" fill={secondary} fillOpacity="0.2" />
          {/* Head & Tilak */}
          <ellipse cx="60" cy="52" rx="16" ry="14" fill={accent} fillOpacity="0.24" stroke={secondary} strokeWidth="2" />
          <path d="M57 44 L60 49 L63 44" stroke={secondary} strokeWidth="1.6" strokeLinecap="round" />
          {/* Curved Trunk */}
          <path
            d="M60 54 C60 68 55 76 47 76 C42 76 41 71 45 69"
            stroke={secondary}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Body / Lotus Seat */}
          <path d="M44 74 C44 87 76 87 76 74" stroke={secondary} strokeWidth="2" fill={secondary} fillOpacity="0.18" />
          <path d="M36 90 Q60 82 84 90" stroke={secondary} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'kalash':
      return (
        <svg viewBox="0 0 120 120" className={`${dim} mx-auto`} fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="52" stroke={secondary} strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Mango Leaves */}
          <path d="M60 42 C46 28 32 34 38 46" fill="#2E7D32" fillOpacity="0.7" stroke={secondary} strokeWidth="1.2" />
          <path d="M60 42 C74 28 88 34 82 46" fill="#2E7D32" fillOpacity="0.7" stroke={secondary} strokeWidth="1.2" />
          <path d="M60 40 C52 22 44 22 48 38" fill="#388E3C" fillOpacity="0.75" stroke={secondary} strokeWidth="1.2" />
          <path d="M60 40 C68 22 76 22 72 38" fill="#388E3C" fillOpacity="0.75" stroke={secondary} strokeWidth="1.2" />
          {/* Sacred Coconut */}
          <ellipse cx="60" cy="36" rx="11" ry="14" fill="#8B4513" fillOpacity="0.85" stroke={secondary} strokeWidth="1.5" />
          {/* Kalash Neck & Pot */}
          <path d="M46 48 H74 L69 56 H51 Z" fill={secondary} />
          <path
            d="M49 56 C33 64 33 88 47 95 H73 C87 88 87 64 71 56 Z"
            fill={secondary}
            fillOpacity="0.88"
            stroke={accent}
            strokeWidth="1.8"
          />
          {/* Swastik emblem on Kalash */}
          <path
            d="M60 66 V84 M51 75 H69 M60 66 H67 M69 75 V82 M60 84 H53 M51 75 V68"
            stroke={accent}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <rect x="44" y="95" width="32" height="5" rx="2.5" fill={accent} />
        </svg>
      );

    case 'peacock':
      return (
        <svg viewBox="0 0 120 120" className={`${dim} mx-auto`} fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="52" stroke={secondary} strokeWidth="1.3" strokeDasharray="3 3" />
          {/* Feather plumes */}
          {[-28, -14, 0, 14, 28].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 60 98)`}>
              <path d="M60 98 Q60 62 60 22" stroke={secondary} strokeWidth="1.2" />
              <ellipse cx="60" cy="32" rx="11" ry="16" fill="#0F6B6E" fillOpacity="0.45" stroke={secondary} strokeWidth="1.2" />
              <ellipse cx="60" cy="32" rx="6.5" ry="9.5" fill={secondary} fillOpacity="0.8" />
              <circle cx="60" cy="33" r="3.8" fill="#1E3A8A" />
            </g>
          ))}
          <circle cx="60" cy="96" r="5" fill={secondary} />
        </svg>
      );

    case 'shehnai':
      return (
        <svg viewBox="0 0 120 120" className={`${dim} mx-auto`} fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="52" stroke={secondary} strokeWidth="1.4" strokeDasharray="3 3" />
          {/* Left Shehnai */}
          <g transform="rotate(-38 60 60)">
            <path d="M56 18 L64 18 L69 86 L77 100 H43 L51 86 Z" fill={secondary} fillOpacity="0.85" stroke={accent} strokeWidth="1.6" />
            <circle cx="60" cy="40" r="2" fill={accent} />
            <circle cx="60" cy="52" r="2" fill={accent} />
            <circle cx="60" cy="64" r="2" fill={accent} />
          </g>
          {/* Right Shehnai */}
          <g transform="rotate(38 60 60)">
            <path d="M56 18 L64 18 L69 86 L77 100 H43 L51 86 Z" fill={secondary} fillOpacity="0.85" stroke={accent} strokeWidth="1.6" />
            <circle cx="60" cy="40" r="2" fill={accent} />
            <circle cx="60" cy="52" r="2" fill={accent} />
            <circle cx="60" cy="64" r="2" fill={accent} />
          </g>
          {/* Center floral knot */}
          <circle cx="60" cy="58" r="8" fill={accent} stroke={secondary} strokeWidth="2" />
          <circle cx="60" cy="58" r="3" fill={secondary} />
        </svg>
      );

    case 'floral_toran':
      return (
        <svg viewBox="0 0 280 64" className="w-64 sm:w-72 h-auto mx-auto" fill="none" aria-hidden="true">
          <path d="M12 12 H268" stroke={secondary} strokeWidth="2.2" />
          {[32, 84, 140, 196, 248].map((cx, idx) => (
            <g key={cx}>
              <path
                d={`M${cx - 26} 12 Q${cx} 44 ${cx + 26} 12`}
                stroke={secondary}
                strokeWidth="2"
                fill={accent}
                fillOpacity="0.16"
              />
              {/* Hanging marigold & mango leaf */}
              <path
                d={`M${cx} 28 C${cx - 6} 40 ${cx - 4} 52 ${cx} 58 C${cx + 4} 52 ${cx + 6} 40 ${cx} 28 Z`}
                fill="#2E7D32"
                fillOpacity="0.72"
              />
              <circle cx={cx} cy="30" r="5" fill={idx % 2 === 0 ? '#E67E22' : secondary} stroke={accent} strokeWidth="1" />
            </g>
          ))}
        </svg>
      );

    case 'couple_illustration':
      return (
        <svg viewBox="0 0 140 120" className={`${dim} mx-auto`} fill="none" aria-hidden="true">
          {/* Scalloped Palace Arch */}
          <path
            d="M16 106 V42 Q40 42 50 24 Q70 10 90 24 Q100 42 124 42 V106 Z"
            fill={accent}
            fillOpacity="0.14"
            stroke={secondary}
            strokeWidth="2"
          />
          {/* Groom silhouette with turban */}
          <circle cx="52" cy="48" r="8" fill={secondary} />
          <path d="M44 45 Q52 35 60 44" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M40 94 L44 62 C44 58 60 58 60 62 L63 94 Z" fill={secondary} fillOpacity="0.88" />
          {/* Bride silhouette with dupatta & lehenga */}
          <circle cx="88" cy="50" r="7.5" fill={secondary} />
          <path d="M74 94 L82 62 C84 58 94 58 96 62 L104 94 Z" fill={accent} fillOpacity="0.82" stroke={secondary} strokeWidth="1.4" />
          {/* Floral garland between couple */}
          <path d="M58 66 Q70 76 82 66" stroke={secondary} strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="70" cy="24" r="3.5" fill={secondary} />
        </svg>
      );

    case 'mandala':
    default:
      return (
        <svg viewBox="0 0 120 120" className={`${dim} mx-auto`} fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="54" stroke={secondary} strokeWidth="1.4" strokeDasharray="3 3" />
          <circle cx="60" cy="60" r="44" stroke={secondary} strokeWidth="1.6" />
          {Array.from({ length: 16 }).map((_, i) => (
            <ellipse
              key={i}
              cx="60"
              cy="20"
              rx="4.2"
              ry="12"
              fill={i % 2 === 0 ? secondary : accent}
              fillOpacity="0.28"
              stroke={secondary}
              strokeWidth="1"
              transform={`rotate(${i * 22.5} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="18" fill={accent} fillOpacity="0.16" stroke={secondary} strokeWidth="1.6" />
          <circle cx="60" cy="60" r="7" fill={secondary} />
        </svg>
      );
  }
}

/**
 * Ornate traditional Indian wedding card corner filigree frame
 */
export function IndianCardCornerFrame({
  color,
  secondary,
}: {
  color: string;
  secondary: string;
}) {
  const corner = (
    <svg viewBox="0 0 64 64" className="w-10 h-10 sm:w-14 sm:h-14" fill="none" aria-hidden="true">
      <path d="M4 60 V14 Q4 4 14 4 H60" stroke={secondary} strokeWidth="2.4" />
      <path d="M11 54 V19 Q11 11 19 11 H54" stroke={color} strokeWidth="1.2" strokeOpacity="0.7" />
      <path d="M16 28 Q16 16 28 16" stroke={secondary} strokeWidth="1.6" />
      <circle cx="15" cy="15" r="3" fill={secondary} />
      <circle cx="28" cy="11" r="1.8" fill={secondary} />
      <circle cx="11" cy="28" r="1.8" fill={secondary} />
    </svg>
  );

  return (
    <div className="pointer-events-none absolute inset-2.5 sm:inset-4 rounded-[1.25rem]" aria-hidden="true">
      <div className="absolute top-0 left-0">{corner}</div>
      <div className="absolute top-0 right-0 -scale-x-100">{corner}</div>
      <div className="absolute bottom-0 left-0 -scale-y-100">{corner}</div>
      <div className="absolute bottom-0 right-0 -scale-x-100 -scale-y-100">{corner}</div>
    </div>
  );
}

/**
 * Hand-crafted architectural & cultural SVG ornaments so each of the 20
 * wedding templates has a distinct structural visual identity.
 */
export function WeddingTopOrnament({
  slug,
  accent,
  secondary,
  motifOverride,
}: {
  slug: WeddingTemplateSlug;
  accent: string;
  secondary: string;
  motifOverride?: WeddingTraditionalMotif;
}) {
  if (motifOverride) {
    return <TraditionalMotifArtwork motif={motifOverride} accent={accent} secondary={secondary} size="md" />;
  }

  switch (slug) {
    case 'shubh-vivah-patrika':
      return <TraditionalMotifArtwork motif="ganesh" accent={accent} secondary={secondary} size="md" />;

    case 'rajwadi-kankotri':
      return <TraditionalMotifArtwork motif="couple_illustration" accent={accent} secondary={secondary} size="md" />;

    case 'malwi-mangal-patrika':
      return <TraditionalMotifArtwork motif="kalash" accent={accent} secondary={secondary} size="md" />;

    case 'mayur-shehnai-booklet':
      return <TraditionalMotifArtwork motif="peacock" accent={accent} secondary={secondary} size="md" />;

    case 'swarna-mandala-parinay':
      return <TraditionalMotifArtwork motif="mandala" accent={accent} secondary={secondary} size="md" />;

    case 'royal-red-gold':
      return (
        <svg viewBox="0 0 320 56" className="w-64 sm:w-80 h-auto mx-auto" fill="none" aria-hidden="true">
          <path
            d="M12 48 C50 48 64 14 160 8 C256 14 270 48 308 48"
            stroke={secondary}
            strokeWidth="2"
          />
          <path
            d="M36 48 C72 44 86 22 160 16 C234 22 248 44 284 48"
            stroke={secondary}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <polygon points="160,2 167,12 160,22 153,12" fill={secondary} />
          <circle cx="112" cy="24" r="3" fill={secondary} />
          <circle cx="208" cy="24" r="3" fill={secondary} />
          <circle cx="160" cy="36" r="4" stroke={accent} strokeWidth="1.5" fill={secondary} />
        </svg>
      );

    case 'traditional-ganesh-blessings':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20 mx-auto" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="52" stroke={accent} strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="60" cy="60" r="42" stroke={secondary} strokeWidth="1.8" />
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse
              key={i}
              cx="60"
              cy="18"
              rx="4.5"
              ry="11"
              fill={i % 2 === 0 ? accent : secondary}
              fillOpacity="0.22"
              stroke={accent}
              strokeWidth="1"
              transform={`rotate(${i * 30} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="18" fill={secondary} fillOpacity="0.12" stroke={secondary} strokeWidth="1.5" />
          <text
            x="60"
            y="67"
            textAnchor="middle"
            fill={secondary}
            fontSize="22"
            fontFamily="Noto Sans Devanagari, serif"
            fontWeight="700"
          >
            ॐ
          </text>
        </svg>
      );

    case 'floral-elegance':
      return (
        <svg viewBox="0 0 260 44" className="w-56 h-auto mx-auto" fill="none" aria-hidden="true">
          <path d="M16 26 Q72 8 130 22 Q188 8 244 26" stroke={accent} strokeWidth="1.4" strokeOpacity="0.7" />
          <circle cx="130" cy="22" r="8" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.4" />
          <circle cx="130" cy="22" r="3" fill={secondary} />
          <ellipse cx="105" cy="18" rx="9" ry="4" transform="rotate(-18 105 18)" fill={secondary} fillOpacity="0.25" />
          <ellipse cx="155" cy="18" rx="9" ry="4" transform="rotate(18 155 18)" fill={secondary} fillOpacity="0.25" />
          <ellipse cx="78" cy="20" rx="7" ry="3.5" transform="rotate(-12 78 20)" fill={accent} fillOpacity="0.22" />
          <ellipse cx="182" cy="20" rx="7" ry="3.5" transform="rotate(12 182 20)" fill={accent} fillOpacity="0.22" />
        </svg>
      );

    case 'rajwada-royal-wedding':
      return (
        <svg viewBox="0 0 320 68" className="w-72 h-auto mx-auto" fill="none" aria-hidden="true">
          <path
            d="M20 60 V36 Q42 36 48 22 Q68 32 86 16 Q116 28 160 8 Q204 28 234 16 Q252 32 272 22 Q278 36 300 36 V60"
            stroke={secondary}
            strokeWidth="2"
          />
          <path
            d="M36 60 V42 Q100 32 160 20 Q220 32 284 42 V60"
            stroke={secondary}
            strokeWidth="1"
            strokeOpacity="0.55"
          />
          <circle cx="160" cy="8" r="4" fill={secondary} />
          <polygon points="160,26 168,36 160,46 152,36" stroke={secondary} strokeWidth="1.5" fill={accent} />
        </svg>
      );

    case 'emerald-nikah':
      return (
        <svg viewBox="0 0 280 64" className="w-64 h-auto mx-auto" fill="none" aria-hidden="true">
          <path
            d="M24 58 C24 30 92 26 140 8 C188 26 256 30 256 58"
            stroke={secondary}
            strokeWidth="2"
          />
          <path
            d="M44 58 C44 38 102 32 140 18 C178 32 236 38 236 58"
            stroke={secondary}
            strokeWidth="1"
            strokeOpacity="0.6"
          />
          <polygon
            points="140,26 146,35 156,35 148,41 151,51 140,45 129,51 132,41 124,35 134,35"
            fill={secondary}
            fillOpacity="0.85"
          />
        </svg>
      );

    case 'crescent-gold':
      return (
        <svg viewBox="0 0 280 74" className="w-64 h-auto mx-auto" fill="none" aria-hidden="true">
          <line x1="60" y1="0" x2="60" y2="26" stroke={secondary} strokeWidth="1.2" />
          <path d="M52 26 H68 L71 42 L60 50 L49 42 Z" stroke={secondary} strokeWidth="1.3" fill={secondary} fillOpacity="0.16" />
          <line x1="220" y1="0" x2="220" y2="26" stroke={secondary} strokeWidth="1.2" />
          <path d="M212 26 H228 L231 42 L220 50 L209 42 Z" stroke={secondary} strokeWidth="1.3" fill={secondary} fillOpacity="0.16" />
          <path
            d="M150 16 A22 22 0 1 0 150 58 A16 16 0 1 1 150 16 Z"
            fill={secondary}
          />
          <circle cx="162" cy="34" r="2.6" fill={secondary} />
          <circle cx="174" cy="24" r="1.6" fill={secondary} />
          <circle cx="106" cy="22" r="1.6" fill={secondary} />
        </svg>
      );

    case 'floral-nikah':
      return (
        <svg viewBox="0 0 240 48" className="w-56 h-auto mx-auto" fill="none" aria-hidden="true">
          <path d="M20 24 H92" stroke={secondary} strokeWidth="1.2" />
          <path d="M148 24 H220" stroke={secondary} strokeWidth="1.2" />
          <circle cx="120" cy="24" r="16" stroke={accent} strokeWidth="1.3" strokeDasharray="3 3" />
          <circle cx="120" cy="24" r="7" fill={accent} fillOpacity="0.2" stroke={secondary} strokeWidth="1.2" />
          <circle cx="102" cy="18" r="3" fill={accent} fillOpacity="0.45" />
          <circle cx="138" cy="30" r="3" fill={accent} fillOpacity="0.45" />
        </svg>
      );

    case 'arabesque-elegance':
      return (
        <svg viewBox="0 0 280 48" className="w-64 h-auto mx-auto" fill="none" aria-hidden="true">
          {[40, 90, 140, 190, 240].map((cx) => (
            <g key={cx}>
              <rect
                x={cx - 10}
                y="14"
                width="20"
                height="20"
                stroke={secondary}
                strokeWidth="1.2"
                fill={cx === 140 ? accent : 'none'}
                fillOpacity={cx === 140 ? '0.18' : '0'}
              />
              <rect
                x={cx - 10}
                y="14"
                width="20"
                height="20"
                stroke={accent}
                strokeWidth="1"
                transform={`rotate(45 ${cx} 24)`}
              />
            </g>
          ))}
        </svg>
      );

    case 'noor':
      return (
        <svg viewBox="0 0 220 42" className="w-52 h-auto mx-auto" fill="none" aria-hidden="true">
          <path d="M20 34 C60 8 160 8 200 34" stroke={secondary} strokeWidth="1.4" />
          <circle cx="110" cy="14" r="5" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1.2" />
          <line x1="110" y1="2" x2="110" y2="7" stroke={accent} strokeWidth="1.2" />
          <line x1="94" y1="8" x2="99" y2="11" stroke={accent} strokeWidth="1.2" />
          <line x1="126" y1="8" x2="121" y2="11" stroke={accent} strokeWidth="1.2" />
        </svg>
      );

    case 'ivory-garden':
      return (
        <svg viewBox="0 0 260 48" className="w-60 h-auto mx-auto" fill="none" aria-hidden="true">
          <path d="M30 28 C72 16 102 16 130 26 C158 16 188 16 230 28" stroke={accent} strokeWidth="1.4" />
          {[58, 86, 174, 202].map((x, idx) => (
            <ellipse
              key={x}
              cx={x}
              cy={idx % 2 === 0 ? 18 : 26}
              rx="8"
              ry="3.5"
              transform={`rotate(${idx < 2 ? -24 : 24} ${x} ${idx % 2 === 0 ? 18 : 26})`}
              fill={accent}
              fillOpacity="0.22"
              stroke={accent}
              strokeWidth="1"
            />
          ))}
          <circle cx="130" cy="24" r="4" fill={secondary} />
        </svg>
      );

    case 'midnight-elegance':
      return (
        <svg viewBox="0 0 240 46" className="w-56 h-auto mx-auto" fill="none" aria-hidden="true">
          <line x1="12" y1="23" x2="88" y2="23" stroke={secondary} strokeWidth="1" strokeOpacity="0.6" />
          <line x1="152" y1="23" x2="228" y2="23" stroke={secondary} strokeWidth="1" strokeOpacity="0.6" />
          <polygon points="120,6 144,23 120,40 96,23" stroke={secondary} strokeWidth="1.4" fill={accent} fillOpacity="0.5" />
          <circle cx="120" cy="23" r="3" fill={secondary} />
        </svg>
      );

    case 'white-roses':
      return (
        <svg viewBox="0 0 240 46" className="w-56 h-auto mx-auto" fill="none" aria-hidden="true">
          <path d="M24 30 C76 12 164 12 216 30" stroke={secondary} strokeWidth="1.2" />
          <circle cx="120" cy="18" r="9" stroke={secondary} strokeWidth="1.2" fill="#FFF" />
          <circle cx="120" cy="18" r="5" stroke={secondary} strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="96" cy="21" r="5" stroke={accent} strokeWidth="1" fill="#FFF" />
          <circle cx="144" cy="21" r="5" stroke={accent} strokeWidth="1" fill="#FFF" />
        </svg>
      );

    case 'beach-wedding':
      return (
        <svg viewBox="0 0 300 36" className="w-64 h-auto mx-auto" fill="none" aria-hidden="true">
          <path
            d="M8 20 Q34 8 60 20 T112 20 T164 20 T216 20 T268 20 T292 20"
            stroke={accent}
            strokeWidth="2"
            strokeOpacity="0.7"
          />
          <path
            d="M28 28 Q54 18 80 28 T132 28 T184 28 T236 28 T276 28"
            stroke={secondary}
            strokeWidth="1.3"
            strokeOpacity="0.65"
          />
        </svg>
      );

    case 'modern-vows':
    case 'minimal-modern':
    default:
      return (
        <div className="flex items-center justify-center gap-4 my-1" aria-hidden="true">
          <span className="h-px w-14" style={{ backgroundColor: secondary, opacity: 0.6 }} />
          <span className="w-2 h-2 rotate-45" style={{ backgroundColor: secondary }} />
          <span className="h-px w-14" style={{ backgroundColor: secondary, opacity: 0.6 }} />
        </div>
      );
  }
}

export function WeddingSectionDivider({ color }: { color: string }) {
  return (
    <div className="flex items-center justify-center gap-3 my-6" aria-hidden="true">
      <span className="h-px flex-1 max-w-[96px]" style={{ backgroundColor: color, opacity: 0.35 }} />
      <span className="w-1.5 h-1.5 rotate-45" style={{ backgroundColor: color, opacity: 0.7 }} />
      <span className="h-px flex-1 max-w-[96px]" style={{ backgroundColor: color, opacity: 0.35 }} />
    </div>
  );
}

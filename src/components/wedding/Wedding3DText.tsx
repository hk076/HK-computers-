import React, { useEffect, useMemo, useState } from 'react';
import type { WeddingTextStyleConfig } from '../../types/wedding.ts';
import {
  buildWedding3DTextStyles,
  containsDevanagari,
  resolveWeddingTextStyle,
} from '../../data/weddingTextEngine.ts';

export interface Wedding3DTextProps {
  text: string;
  config?: WeddingTextStyleConfig;
  templateSlug?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  baseFontSizePx?: number;
  isHi?: boolean;
  /** Disables entrance animations & renders final frame immediately (used for PNG/PDF capture). */
  staticMode?: boolean;
  fallbackFont?: string;
}

/**
 * Splits text safely for letter-by-letter animation:
 * - For Devanagari / Hindi text, splits by whole words or grapheme clusters so matras never detach.
 * - For Latin text, splits by grapheme clusters (characters).
 */
function splitGraphemeSafe(text: string): string[] {
  if (containsDevanagari(text)) {
    // Keep Hindi aksharas & matras intact by animating word-by-word with tight stagger
    return text.split(/(\s+)/).filter((part) => part.length > 0);
  }
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

/**
 * Unified 3D Wedding Typography Renderer.
 * Guarantees visual consistency across live 3D openings, all 5 interactive websites,
 * classic templates, live Builder studio preview, high-DPI PNG export, and PDF export.
 */
export function Wedding3DText({
  text,
  config,
  templateSlug,
  as: Tag = 'h1',
  className = '',
  baseFontSizePx,
  isHi = false,
  staticMode = false,
  fallbackFont,
}: Wedding3DTextProps) {
  const resolved = useMemo(
    () => resolveWeddingTextStyle(config ? { textStyle: config } : undefined, templateSlug),
    [config, templateSlug]
  );

  const computed = useMemo(
    () =>
      buildWedding3DTextStyles(resolved, {
        textSample: text,
        isHi,
        staticMode,
        fallbackFont,
      }),
    [resolved, text, isHi, staticMode, fallbackFont]
  );

  const isTypewriter = !staticMode && resolved.animation === 'typewriter';
  const isLetterByLetter = !staticMode && resolved.animation === 'letter_by_letter';

  const [typedCount, setTypedCount] = useState(() => (isTypewriter ? 0 : text.length));

  useEffect(() => {
    if (!isTypewriter) {
      setTypedCount(text.length);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedCount(text.length);
      return;
    }
    const units = splitGraphemeSafe(text);
    setTypedCount(0);
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 1;
      setTypedCount(idx);
      if (idx >= units.length) {
        window.clearInterval(interval);
      }
    }, containsDevanagari(text) ? 140 : 65);
    return () => window.clearInterval(interval);
  }, [isTypewriter, text]);

  const computedFontSize = baseFontSizePx
    ? `${Math.round(baseFontSizePx * resolved.fontSizeScale)}px`
    : resolved.fontSizeScale !== 1
      ? `${resolved.fontSizeScale}em`
      : undefined;

  const finalInnerStyle: React.CSSProperties = {
    ...computed.style,
    ...(computedFontSize ? { fontSize: computedFontSize } : {}),
  };

  const segments = useMemo(
    () => (isTypewriter || isLetterByLetter ? splitGraphemeSafe(text) : []),
    [isTypewriter, isLetterByLetter, text]
  );

  return (
    <div style={computed.wrapperStyle} className="w-full">
      <Tag
        className={`${className} ${computed.className}`}
        style={finalInnerStyle}
      >
        {isTypewriter ? (
          <>
            {segments.slice(0, typedCount).join('')}
            {typedCount < segments.length ? (
              <span
                className="inline-block w-[2px] h-[0.85em] align-middle ml-1 animate-pulse"
                style={{ backgroundColor: resolved.color }}
                aria-hidden="true"
              />
            ) : null}
          </>
        ) : isLetterByLetter ? (
          segments.map((unit, idx) =>
            unit.trim() === '' ? (
              <React.Fragment key={idx}>{unit}</React.Fragment>
            ) : (
              <span
                key={`${idx}-${unit}`}
                className="ws-txt-letter"
                style={{
                  animationDelay: `${Math.min(idx * 45, 1100)}ms`,
                  ...(computed.isGradientFill
                    ? {
                        backgroundImage: computed.style.backgroundImage,
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                        WebkitTextFillColor: 'transparent',
                      }
                    : {}),
                }}
              >
                {unit}
              </span>
            )
          )
        ) : (
          text
        )}
      </Tag>
    </div>
  );
}

import { toJpeg, toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type {
  PublicPersonalizedGuest,
  WeddingInvitation,
  WeddingTemplate,
  WeddingTemplateCodeAsset,
  WeddingTemplateCodeFiles,
} from '../types/wedding.ts';
import { resolveWeddingTextStyle } from '../data/weddingTextEngine.ts';
import { resolveWeddingMusicPreset } from '../data/interactiveTemplatesData.ts';
import { CURATED_CLOSING_BLESSINGS, CURATED_GANESH_VANDANA_SHLOKAS } from '../data/indianCardPresets.ts';
import { compileTemplateCodeDocument } from './templateCodeEngine.ts';

export type ExportPdfPageSize = 'a4' | 'a5' | 'card_5x7';
export type ExportOrientation = 'portrait' | 'landscape';
export type ExportImageFormat = 'png' | 'jpg';

async function ensureFontsAndImagesReady(node?: HTMLElement | null) {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading errors
    }
  }
  if (node) {
    const imgs = Array.from(node.querySelectorAll('img'));
    await Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete && img.naturalWidth > 0) {
              resolve();
              return;
            }
            const timer = window.setTimeout(resolve, 2500);
            img.addEventListener(
              'load',
              () => {
                window.clearTimeout(timer);
                resolve();
              },
              { once: true }
            );
            img.addEventListener(
              'error',
              () => {
                window.clearTimeout(timer);
                resolve();
              },
              { once: true }
            );
          })
      )
    );
  }
}

/**
 * Captures a real styled DOM node (preserving CSS 3D text foils, emboss/engraved shadows,
 * gradients, background photography, borders, and Hindi/English Google Fonts) at 1x/2x/3x DPI.
 */
export async function captureDomNodeToPngDataUrl(
  node: HTMLElement,
  options: {
    pixelRatio?: number;
    backgroundColor?: string;
  } = {}
): Promise<string> {
  await ensureFontsAndImagesReady(node);
  const pixelRatio = Math.max(1, Math.min(3, options.pixelRatio ?? 2));
  return await toPng(node, {
    cacheBust: true,
    pixelRatio,
    skipAutoScale: true,
    backgroundColor: options.backgroundColor,
    filter: (el) => {
      if (el instanceof HTMLElement && el.dataset?.exportSkip === 'true') {
        return false;
      }
      return true;
    },
  });
}

export async function captureDomNodeToImageDataUrl(
  node: HTMLElement,
  options: {
    format?: ExportImageFormat;
    pixelRatio?: number;
    backgroundColor?: string;
    quality?: number;
  } = {}
): Promise<string> {
  await ensureFontsAndImagesReady(node);
  const pixelRatio = Math.max(1, Math.min(3, options.pixelRatio ?? 2));
  const common = {
    cacheBust: true,
    pixelRatio,
    skipAutoScale: true,
    backgroundColor:
      options.backgroundColor || (options.format === 'jpg' ? '#1A0A0F' : undefined),
    filter: (el: HTMLElement) => {
      if (el instanceof HTMLElement && el.dataset?.exportSkip === 'true') {
        return false;
      }
      return true;
    },
  };
  if (options.format === 'jpg') {
    return await toJpeg(node, {
      ...common,
      quality: options.quality ?? 0.95,
    });
  }
  return await toPng(node, common);
}

export function triggerDataUrlDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Downloads a high-resolution PNG or JPG directly from the unified DOM export card surface.
 */
export async function downloadHighResImageFromNode(params: {
  node: HTMLElement;
  filename: string;
  format: ExportImageFormat;
  pixelRatio: 1 | 2 | 3;
  backgroundColor?: string;
}): Promise<string> {
  const dataUrl = await captureDomNodeToImageDataUrl(params.node, {
    format: params.format,
    pixelRatio: params.pixelRatio,
    backgroundColor: params.backgroundColor,
  });
  triggerDataUrlDownload(dataUrl, params.filename);
  return dataUrl;
}

/**
 * Downloads a high-resolution PNG directly from the unified DOM export card surface.
 */
export async function downloadHighResPngFromNode(params: {
  node: HTMLElement;
  filename: string;
  pixelRatio: 1 | 2 | 3;
  backgroundColor?: string;
}): Promise<string> {
  return await downloadHighResImageFromNode({ ...params, format: 'png' });
}

/**
 * Mounts compiled static HTML/CSS/SVG of a Code Studio template inside an offscreen
 * isolated container (stripping all scripts & inline event attributes for safety) so
 * html-to-image captures the exact live typography, 3D foil gradients, shadows, borders,
 * photography, SVG ornaments, and multi-page [data-print-page] blocks 1:1.
 */
async function mountIsolatedCodeTemplateForExport(params: {
  files: WeddingTemplateCodeFiles;
  assets: WeddingTemplateCodeAsset[];
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  widthPx: number;
  heightPx: number;
  qrDataUrl?: string;
  shareUrl?: string;
}): Promise<{
  host: HTMLDivElement;
  surface: HTMLDivElement;
  printPages: HTMLElement[];
  cleanup: () => void;
}> {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const compiledHtml = compileTemplateCodeDocument(params.files, params.assets, {
    invitation: params.invitation,
    template: params.template,
    assetBaseUrl: origin,
    staticExportMode: true,
    mode: 'pdf_preview',
    qrDataUrl: params.qrDataUrl,
  });

  const parser = new DOMParser();
  const parsedDoc = parser.parseFromString(compiledHtml, 'text/html');

  // Strip every <script> and inline event handler for zero-execution safe static capture
  parsedDoc.querySelectorAll('script, iframe, object, embed').forEach((el) => el.remove());
  parsedDoc.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.toLowerCase().startsWith('on')) {
        el.removeAttribute(attr.name);
      }
    });
  });

  // Load any Google Font stylesheets into parent document head once so Devanagari/Display fonts render sharply
  const linkTags = Array.from(parsedDoc.head.querySelectorAll('link[rel="stylesheet"]'));
  linkTags.forEach((lnk) => {
    const href = lnk.getAttribute('href');
    if (href && !document.head.querySelector(`link[href="${CSS.escape(href)}"]`)) {
      const injected = document.createElement('link');
      injected.rel = 'stylesheet';
      injected.href = href;
      document.head.appendChild(injected);
    }
  });

  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.position = 'fixed';
  host.style.left = '-99999px';
  host.style.top = '0px';
  host.style.width = `${params.widthPx}px`;
  host.style.pointerEvents = 'none';
  host.style.zIndex = '-1';
  host.style.opacity = '1';

  const surface = document.createElement('div');
  surface.className = 'hk-code-export-root hk-export-static';
  surface.style.width = `${params.widthPx}px`;
  surface.style.minHeight = `${params.heightPx}px`;
  surface.style.position = 'relative';
  surface.style.overflow = 'hidden';
  surface.style.background = params.template.canvasColor || '#1A0A0F';

  // Scope styles carefully to .hk-code-export-root so html/body rules apply cleanly without affecting parent page
  const styleText = Array.from(parsedDoc.head.querySelectorAll('style'))
    .map((s) => s.textContent || '')
    .join('\n')
    .replace(/(^|[}\n,])\s*(html|body)(?=[\s,{:.])/gim, '$1 .hk-code-export-root');

  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .hk-code-export-root, .hk-code-export-root * { box-sizing: border-box; }
    .hk-code-export-root * { animation: none !important; transition: none !important; }
    .hk-code-export-root [data-envelope-stage],
    .hk-code-export-root .envelope-overlay,
    .hk-code-export-root .hk-audio-bar,
    .hk-code-export-root [data-export-skip="true"] { display: none !important; }
    ${styleText}
  `;

  surface.appendChild(styleEl);

  const contentWrapper = document.createElement('div');
  contentWrapper.className = 'hk-code-export-body';
  contentWrapper.style.width = '100%';
  contentWrapper.innerHTML = parsedDoc.body.innerHTML;
  surface.appendChild(contentWrapper);

  host.appendChild(surface);
  document.body.appendChild(host);

  await ensureFontsAndImagesReady(surface);
  // Allow 1 frame for fonts & gradient clips to paint
  await new Promise((r) => window.requestAnimationFrame(() => window.requestAnimationFrame(r)));

  const printPages = Array.from(
    surface.querySelectorAll<HTMLElement>('[data-print-page]')
  );

  const cleanup = () => {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  };

  return { host, surface, printPages, cleanup };
}

/**
 * Exact-match High-Res PNG or JPG export for Admin Code Studio templates.
 */
export async function exportCodeTemplateToImage(params: {
  files: WeddingTemplateCodeFiles;
  assets: WeddingTemplateCodeAsset[];
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  format: ExportImageFormat;
  pixelRatio: 1 | 2 | 3;
  widthPx: number;
  heightPx: number;
  pageIndex?: number;
  filename: string;
  qrDataUrl?: string;
  shareUrl?: string;
}): Promise<{ dataUrl: string; pageCount: number }> {
  const mounted = await mountIsolatedCodeTemplateForExport(params);
  try {
    const pages = mounted.printPages;
    const targetNode =
      pages.length > 0 && typeof params.pageIndex === 'number'
        ? pages[Math.max(0, Math.min(params.pageIndex, pages.length - 1))]
        : pages.length === 1
          ? pages[0]
          : mounted.surface;

    // Ensure explicit capture dimensions on chosen page node
    if (targetNode !== mounted.surface) {
      targetNode.style.width = `${params.widthPx}px`;
      targetNode.style.minHeight = `${params.heightPx}px`;
    }

    const dataUrl = await captureDomNodeToImageDataUrl(targetNode, {
      format: params.format,
      pixelRatio: params.pixelRatio,
      backgroundColor: params.template.canvasColor || '#1A0A0F',
    });
    triggerDataUrlDownload(dataUrl, params.filename);
    return { dataUrl, pageCount: Math.max(1, pages.length) };
  } finally {
    mounted.cleanup();
  }
}

/**
 * Exact-match Print-Ready Multi-Page PDF export for Admin Code Studio templates.
 * Captures every [data-print-page] (or full static invitation) with 1:1 visual parity.
 */
export async function exportCodeTemplateToPdf(params: {
  files: WeddingTemplateCodeFiles;
  assets: WeddingTemplateCodeAsset[];
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  pageSize: ExportPdfPageSize;
  orientation: ExportOrientation;
  pixelRatio?: number;
  filename: string;
  qrDataUrl?: string;
  shareUrl?: string;
  singlePageIndex?: number;
}): Promise<{ pageCount: number }> {
  const widthPx = params.orientation === 'landscape' ? 1260 : 900;
  const heightPx = params.orientation === 'landscape' ? 880 : 1260;
  const mounted = await mountIsolatedCodeTemplateForExport({
    files: params.files,
    assets: params.assets,
    invitation: params.invitation,
    template: params.template,
    widthPx,
    heightPx,
    qrDataUrl: params.qrDataUrl,
    shareUrl: params.shareUrl,
  });

  try {
    let nodes: HTMLElement[] =
      mounted.printPages.length > 0 ? mounted.printPages : [mounted.surface];
    if (typeof params.singlePageIndex === 'number' && nodes.length > 1) {
      const idx = Math.max(0, Math.min(params.singlePageIndex, nodes.length - 1));
      nodes = [nodes[idx]];
    }
    nodes.forEach((n) => {
      n.style.width = `${widthPx}px`;
      n.style.minHeight = `${heightPx}px`;
    });

    await downloadPremiumPdfFromNodes({
      nodes,
      filename: params.filename,
      pageSize: params.pageSize,
      orientation: params.orientation,
      pixelRatio: params.pixelRatio ?? 2,
      backgroundColor: params.template.canvasColor || '#1A0A0F',
    });
    return { pageCount: nodes.length };
  } finally {
    mounted.cleanup();
  }
}

/**
 * Generates and downloads a Print-Ready Premium PDF directly from one or more styled
 * DOM card pages (A4, A5, or 5x7 Invitation Card in Portrait or Landscape) using high-DPI
 * rasterization so metallic gold/silver/copper foils, 3D shadows, ornaments, and Devanagari fonts
 * match the live website preview 1:1 with zero text clipping or blank pages.
 */
export async function downloadPremiumPdfFromNodes(params: {
  nodes: HTMLElement[];
  filename: string;
  pageSize: ExportPdfPageSize;
  orientation: ExportOrientation;
  pixelRatio?: number;
  backgroundColor?: string;
}): Promise<void> {
  const { nodes, filename, pageSize, orientation, pixelRatio = 2.5, backgroundColor } = params;
  if (!nodes.length) return;

  // Exact print page dimensions in millimetres
  const baseMm: [number, number] =
    pageSize === 'a4'
      ? [210, 297]
      : pageSize === 'card_5x7'
        ? [127, 177.8]
        : [148, 210]; // a5
  const [pageW, pageH] = orientation === 'landscape' ? [baseMm[1], baseMm[0]] : baseMm;

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [pageW, pageH],
    compress: true,
  });

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (i > 0) {
      pdf.addPage([pageW, pageH], orientation);
    }
    const pngDataUrl = await captureDomNodeToPngDataUrl(node, {
      pixelRatio,
      backgroundColor,
    });
    // Preserve full-bleed aspect ratio cleanly centered with safe print margin if needed
    const img = await loadImage(pngDataUrl);
    if (img) {
      const margin = 4; // 4mm safe print trim margin
      const availW = pageW - margin * 2;
      const availH = pageH - margin * 2;
      const scale = Math.min(availW / img.width, availH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const offsetX = (pageW - drawW) / 2;
      const offsetY = (pageH - drawH) / 2;
      if (backgroundColor) {
        pdf.setFillColor(backgroundColor);
        pdf.rect(0, 0, pageW, pageH, 'F');
      }
      pdf.addImage(pngDataUrl, 'PNG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
    } else {
      pdf.addImage(pngDataUrl, 'PNG', 0, 0, pageW, pageH, undefined, 'FAST');
    }
  }

  pdf.save(filename);
}

/**
 * PHASE 7 — OPTIONAL ANIMATED INVITATION VIDEO EXPORT (Browser-Native Canvas + MediaRecorder).
 * Generates a real 5-second animated wedding invitation video clip (drifting petals/gold embers,
 * shimmering metallic foil text reveal, couple names, wedding date & venue) without requiring Node.js.
 */
export async function exportAnimatedInvitationVideo(params: {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  durationMs?: number;
  onProgress?: (pct: number) => void;
}): Promise<{ ok: boolean; mimeType?: string; hasAudio?: boolean; trackTitle?: string; error?: string }> {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return {
      ok: false,
      error: 'Animated video recording is not supported on this browser. Please use High-Res PNG or PDF export.',
    };
  }

  const { invitation, template, durationMs = 4800, onProgress } = params;
  await ensureFontsAndImagesReady();

  const w = 720;
  const h = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') {
    return { ok: false, error: 'Canvas video capture is unavailable in this browser.' };
  }

  // Prepare selected wedding background music (real uploaded MP3 or custom audio) for muxing
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let audioTracks: MediaStreamTrack[] = [];
  let embeddedTrackTitle: string | undefined;

  if (invitation.musicEnabled !== false) {
    const preset = resolveWeddingMusicPreset(invitation.musicTrack, template.slug);
    const activeAudioUrl = invitation.musicUrl || preset.audioUrl;
    const candidateTitle = invitation.musicUrl
      ? invitation.musicCustomTitle || 'Custom Uploaded Track'
      : preset.label;
    if (activeAudioUrl) {
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtxCtor) {
          const resp = await fetch(activeAudioUrl);
          if (resp.ok) {
            const arrayBuf = await resp.arrayBuffer();
            const aCtx = new AudioCtxCtor();
            const decoded = await aCtx.decodeAudioData(arrayBuf.slice(0));
            const dest = aCtx.createMediaStreamDestination();
            const srcNode = aCtx.createBufferSource();
            srcNode.buffer = decoded;
            srcNode.loop = true;

            const gainNode = aCtx.createGain();
            const targetVol = Math.max(
              0.1,
              Math.min(1, typeof invitation.musicVolume === 'number' ? invitation.musicVolume : 0.65)
            );
            const durSec = durationMs / 1000;
            gainNode.gain.setValueAtTime(0.001, aCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(targetVol, aCtx.currentTime + 0.35);
            gainNode.gain.setValueAtTime(targetVol, aCtx.currentTime + Math.max(0.5, durSec - 0.65));
            gainNode.gain.linearRampToValueAtTime(0.001, aCtx.currentTime + durSec);

            srcNode.connect(gainNode);
            gainNode.connect(dest);

            const requestedOffset = Math.max(0, invitation.musicStartSec ?? 0);
            const safeOffset =
              decoded.duration > 1 ? requestedOffset % Math.max(1, decoded.duration - 0.5) : 0;

            audioCtx = aCtx;
            audioSource = srcNode;
            audioTracks = dest.stream.getAudioTracks();
            embeddedTrackTitle = candidateTitle;
            srcNode.start(0, safeOffset);
          }
        }
      } catch {
        // Fallback gracefully to silent video if browser audio decode/muxing is unavailable
        if (audioCtx) {
          audioCtx.close().catch(() => {});
          audioCtx = null;
        }
        audioSource = null;
        audioTracks = [];
      }
    }
  }

  const hasAudio = audioTracks.length > 0;
  const preferredMimes = hasAudio
    ? [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/webm',
        'video/mp4',
      ]
    : [
        'video/mp4;codecs=avc1',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
  const mimeType = preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) || '';
  if (!mimeType) {
    if (audioCtx) audioCtx.close().catch(() => {});
    return { ok: false, error: 'No supported video recording codec found in this browser.' };
  }

  const textCfg = resolveWeddingTextStyle(invitation, template.slug);
  const bgImg = await loadImage(invitation.couplePhoto || template.thumbnailUrl);
  const isHi = invitation.language === 'Hindi' || invitation.language === 'Hinglish';
  const coupleLine = isHi
    ? `${invitation.groomName || 'आरव'} संग ${invitation.brideName || 'मीरा'}`
    : `${invitation.groomName || 'Aarav'} & ${invitation.brideName || 'Meera'}`;
  const dateText = formatReadableDate(invitation.weddingDate, isHi);

  const isDarkTheme =
    template.slug === 'royal-maroon-envelope' ||
    template.slug === 'royal-palace-wedding' ||
    template.slug === 'cinematic-story-wedding' ||
    isDarkHex(template.canvasColor || '#2A0510');
  const bgHex =
    template.slug === 'royal-maroon-envelope'
      ? '#2A0510'
      : template.slug === 'royal-palace-wedding'
        ? '#061915'
        : template.slug === 'cinematic-story-wedding'
          ? '#09070B'
          : template.canvasColor || '#FAF5EE';
  const gold = template.secondaryColor || '#DFB958';

  const particles = Array.from({ length: 18 }, (_, i) => ({
    x: ((i * 89) % w),
    y: ((i * 137) % h),
    size: 5 + (i % 6) * 2,
    speed: 0.45 + (i % 5) * 0.25,
    sway: (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 6),
    phase: i * 0.7,
  }));

  const canvasStream = canvas.captureStream(30);
  const combinedStream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...audioTracks,
  ]);
  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 3_500_000,
    ...(hasAudio ? { audioBitsPerSecond: 128_000 } : {}),
  });

  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  return await new Promise((resolve) => {
    recorder.onstop = () => {
      try {
        audioSource?.stop();
      } catch {
        // ignore if already stopped
      }
      audioCtx?.close().catch(() => {});

      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(invitation.slug || 'wedding-invitation').replace(/[^a-z0-9-_]/gi, '-')}-animated.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      onProgress?.(100);
      resolve({ ok: true, mimeType, hasAudio, trackTitle: embeddedTrackTitle });
    };

    recorder.start(120);
    const startTs = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / durationMs);
      onProgress?.(Math.round(progress * 96));

      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);

      // Slow Ken Burns photography zoom
      if (bgImg) {
        ctx.save();
        ctx.globalAlpha = isDarkTheme ? 0.38 : 0.34;
        const zoom = 1.02 + progress * 0.08;
        const scale = Math.max(w / bgImg.width, h / bgImg.height) * zoom;
        const dw = bgImg.width * scale;
        const dh = bgImg.height * scale;
        ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
        ctx.restore();
      }

      // Vignette gradient
      const rad = ctx.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h * 0.5, w * 0.9);
      rad.addColorStop(0, isDarkTheme ? 'rgba(212,175,55,0.16)' : 'rgba(255,252,246,0.65)');
      rad.addColorStop(1, isDarkTheme ? 'rgba(10,3,6,0.9)' : 'rgba(245,236,224,0.88)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Animated luxury gold frame
      ctx.strokeStyle = gold;
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, w - 56, h - 56);
      ctx.lineWidth = 1;
      ctx.strokeRect(42, 42, w - 84, h - 84);

      // Drifting petals / golden light embers
      for (const p of particles) {
        const py = (p.y + elapsed * 0.06 * p.speed) % (h + 40) - 20;
        const px = p.x + Math.sin(elapsed * 0.002 + p.phase) * p.sway;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(elapsed * 0.001 + p.phase);
        ctx.fillStyle =
          template.slug === 'royal-maroon-envelope'
            ? 'rgba(185, 36, 68, 0.72)'
            : 'rgba(244, 214, 128, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Center sculpted portrait medallion
      if (bgImg) {
        const boxW = 240;
        const boxH = 290;
        const bx = (w - boxW) / 2;
        const by = 155;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 120);
        ctx.clip();
        const sc = Math.max(boxW / bgImg.width, boxH / bgImg.height);
        ctx.drawImage(
          bgImg,
          bx + (boxW - bgImg.width * sc) / 2,
          by + (boxH - bgImg.height * sc) / 2,
          bgImg.width * sc,
          bgImg.height * sc
        );
        ctx.restore();
        ctx.strokeStyle = gold;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 120);
        ctx.stroke();
      }

      // Smooth fade/slide-in 3D Shimmering Couple Names
      const textReveal = Math.min(1, Math.max(0, (progress - 0.1) / 0.28));
      const slideY = (1 - textReveal) * 26;
      ctx.save();
      ctx.globalAlpha = textReveal;
      ctx.textAlign = 'center';

      ctx.fillStyle = gold;
      ctx.font = '600 18px "DM Sans", "Noto Sans Devanagari", sans-serif';
      ctx.fillText(
        isHi ? '॥ श्री गणेशाय नमः · शुभ विवाह निमंत्रण ॥' : 'ROYAL WEDDING INVITATION',
        w / 2,
        112
      );

      // Moving metallic gold/silver/copper shimmer gradient
      const sweepX = -w + progress * w * 2.6;
      const foilGrad = ctx.createLinearGradient(sweepX, 500, sweepX + 360, 580);
      if (textCfg.finish === 'silver_foil') {
        foilGrad.addColorStop(0, '#94A3B8');
        foilGrad.addColorStop(0.5, '#FFFFFF');
        foilGrad.addColorStop(1, '#94A3B8');
      } else if (textCfg.finish === 'copper_foil') {
        foilGrad.addColorStop(0, '#9A4B2B');
        foilGrad.addColorStop(0.5, '#FCE0CE');
        foilGrad.addColorStop(1, '#B8623B');
      } else {
        foilGrad.addColorStop(0, '#B58229');
        foilGrad.addColorStop(0.5, '#FFF3C4');
        foilGrad.addColorStop(1, '#C89B3C');
      }

      ctx.font = `700 ${Math.round(54 * textCfg.fontSizeScale)}px "Playfair Display", "Rozha One", "Noto Serif Devanagari", serif`;
      // Subtle 3D extrusion shadow
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fillText(coupleLine, w / 2, 560 + slideY + 3);
      ctx.fillStyle = textCfg.finish === 'solid' ? textCfg.color : foilGrad;
      ctx.fillText(coupleLine, w / 2, 560 + slideY);

      // Date & Venue reveal
      const detailReveal = Math.min(1, Math.max(0, (progress - 0.34) / 0.25));
      ctx.globalAlpha = detailReveal;
      ctx.fillStyle = isDarkTheme ? '#FAF3E6' : '#2B1316';
      ctx.font = '600 24px "DM Sans", "Noto Sans Devanagari", sans-serif';
      ctx.fillText(dateText, w / 2, 668);
      if (invitation.weddingTime) {
        ctx.fillStyle = gold;
        ctx.font = '600 20px "DM Sans", sans-serif';
        ctx.fillText(invitation.weddingTime, w / 2, 706);
      }

      ctx.fillStyle = isDarkTheme ? 'rgba(250,243,230,0.85)' : 'rgba(43,19,22,0.82)';
      ctx.font = '500 22px "DM Sans", "Noto Sans Devanagari", sans-serif';
      drawCenteredWrappedText(
        ctx,
        `${invitation.weddingVenue}${invitation.venueCity ? `, ${invitation.venueCity}` : ''}`,
        w / 2,
        772,
        w - 140,
        34,
        3
      );

      ctx.fillStyle = gold;
      ctx.font = '500 15px "DM Sans", sans-serif';
      ctx.fillText('HK COMPUTERS Digital Wedding Studio', w / 2, h - 68);
      ctx.restore();

      if (elapsed < durationMs) {
        window.requestAnimationFrame(drawFrame);
      } else {
        recorder.stop();
      }
    };

    window.requestAnimationFrame(drawFrame);
  });
}

// ============================================================================
// ENHANCED DIRECT QUICK-DOWNLOAD HELPERS (Used when clicking one-tap buttons
// outside the Export Studio modal — also respects 3D Text Foil & Theme Visuals)
// ============================================================================

function isDarkHex(hex: string): boolean {
  const clean = (hex || '#FAF7F2').replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return [];
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawCenteredWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines?: number
): number {
  const rawLines = wrapCanvasText(ctx, text, maxWidth);
  const lines = typeof maxLines === 'number' ? rawLines.slice(0, maxLines) : rawLines;
  let y = startY;
  for (const line of lines) {
    if (line) {
      ctx.fillText(line, centerX, y);
    }
    y += lineHeight;
  }
  return y;
}

function drawStyledCanvasHeading(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontPx: number,
  invitation: WeddingInvitation,
  templateSlug: string,
  fallbackInk: string
) {
  const cfg = resolveWeddingTextStyle(invitation, templateSlug);
  const scaled = Math.round(fontPx * cfg.fontSizeScale);
  ctx.font = `700 ${scaled}px ${cfg.fontFamilyEn}, ${cfg.fontFamilyHi}, serif`;

  // 3D Extrusion / Emboss / Glow shadow pass
  if (cfg.effect3d === 'extruded_3d') {
    for (let d = Math.min(cfg.extrusionDepth, 4); d >= 1; d -= 1) {
      ctx.fillStyle = 'rgba(42, 18, 6, 0.52)';
      ctx.fillText(text, x, y + d);
    }
  } else if (cfg.effect3d === 'glow') {
    ctx.save();
    ctx.shadowColor = cfg.glowColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = cfg.color;
    ctx.fillText(text, x, y);
    ctx.restore();
  } else if (cfg.effect3d === 'emboss' || cfg.effect3d === 'double_shadow') {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillText(text, x + 2, y + 3);
  } else if (cfg.effect3d === 'outline') {
    ctx.lineWidth = 3;
    ctx.strokeStyle = cfg.outlineColor;
    ctx.strokeText(text, x, y);
  }

  // Material foil gradient or solid ink
  if (cfg.finish === 'gold_foil') {
    const g = ctx.createLinearGradient(x - 240, y - scaled, x + 240, y);
    g.addColorStop(0, '#9C6E1E');
    g.addColorStop(0.3, '#F4DC9A');
    g.addColorStop(0.55, '#D4A642');
    g.addColorStop(0.75, '#FFF4CD');
    g.addColorStop(1, '#9B6C1D');
    ctx.fillStyle = g;
  } else if (cfg.finish === 'silver_foil') {
    const g = ctx.createLinearGradient(x - 240, y - scaled, x + 240, y);
    g.addColorStop(0, '#7A8698');
    g.addColorStop(0.35, '#EFF4FA');
    g.addColorStop(0.7, '#FFFFFF');
    g.addColorStop(1, '#6D798B');
    ctx.fillStyle = g;
  } else if (cfg.finish === 'copper_foil') {
    const g = ctx.createLinearGradient(x - 240, y - scaled, x + 240, y);
    g.addColorStop(0, '#7D3B22');
    g.addColorStop(0.35, '#F1B392');
    g.addColorStop(0.75, '#FCE0CE');
    g.addColorStop(1, '#7A381F');
    ctx.fillStyle = g;
  } else if (cfg.finish === 'gradient') {
    const g = ctx.createLinearGradient(x - 220, y - scaled, x + 220, y);
    g.addColorStop(0, cfg.color);
    g.addColorStop(1, cfg.gradientTo);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = cfg.color || fallbackInk;
  }

  ctx.fillText(text, x, y);
}

function drawOrnamentalFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgColor: string,
  accent: string,
  gold: string,
  backdropImg?: HTMLImageElement | null
) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  if (backdropImg) {
    ctx.save();
    ctx.globalAlpha = isDarkHex(bgColor) ? 0.28 : 0.2;
    const sc = Math.max(w / backdropImg.width, h / backdropImg.height);
    const dw = backdropImg.width * sc;
    const dh = backdropImg.height * sc;
    ctx.drawImage(backdropImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.restore();
  }

  const grad = ctx.createRadialGradient(w / 2, h * 0.28, 40, w / 2, h * 0.45, w * 0.88);
  grad.addColorStop(0, isDarkHex(bgColor) ? 'rgba(223,185,88,0.18)' : 'rgba(255,252,246,0.72)');
  grad.addColorStop(1, isDarkHex(bgColor) ? 'rgba(10,3,6,0.88)' : 'rgba(244,235,222,0.84)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.strokeStyle = gold;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(40, 40, w - 80, h - 80);

  ctx.strokeStyle = gold;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([7, 6]);
  ctx.strokeRect(52, 52, w - 104, h - 104);
  ctx.setLineDash([]);
}

function formatReadableDate(dateStr: string, isHindi: boolean): string {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

async function generateQrImage(url: string): Promise<HTMLImageElement | null> {
  if (!url) return null;
  try {
    const dataUrl = await QRCode.toDataURL(url, {
      width: 240,
      margin: 1,
      color: { dark: '#2A1215', light: '#FFFFFF' },
    });
    return await loadImage(dataUrl);
  } catch {
    return null;
  }
}

export async function downloadShareableCardPng(params: {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  shareUrl: string;
  personalizedGuest?: PublicPersonalizedGuest | null;
}): Promise<void> {
  const { invitation, template, shareUrl, personalizedGuest } = params;
  await ensureFontsAndImagesReady();

  const w = 1080;
  const h = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg =
    template.slug === 'royal-maroon-envelope'
      ? '#2A0510'
      : template.slug === 'royal-palace-wedding'
        ? '#061915'
        : template.slug === 'cinematic-story-wedding'
          ? '#09070B'
          : template.canvasColor || '#FDF7EC';
  const dark = isDarkHex(bg);
  const accent = invitation.themeColor || template.primaryColor || '#7B1120';
  const gold = template.secondaryColor || '#C89B3C';
  const ink = dark ? '#FDF6E7' : template.textColor || '#2B1316';
  const mutedInk = dark ? 'rgba(253,246,231,0.82)' : 'rgba(43,19,22,0.74)';
  const isHindi = invitation.language === 'Hindi' || invitation.language === 'Hinglish';

  const artSrc = invitation.couplePhoto || template.artworkUrl || template.thumbnailUrl;
  const artImg = await loadImage(artSrc);

  drawOrnamentalFrame(ctx, w, h, bg, accent, gold, artImg);

  ctx.textAlign = 'center';
  ctx.fillStyle = dark ? gold : accent;
  ctx.font = '700 28px "Noto Serif Devanagari", "Playfair Display", serif';
  ctx.fillText(template.blessingText || '॥ श्री गणेशाय नमः ॥', w / 2, 134);

  let y = 172;
  if (artImg) {
    const boxW = 316;
    const boxH = 356;
    const boxX = (w - boxW) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(boxX, y, boxW, boxH, 140);
    ctx.clip();
    const scale = Math.max(boxW / artImg.width, boxH / artImg.height);
    const dw = artImg.width * scale;
    const dh = artImg.height * scale;
    ctx.drawImage(artImg, boxX + (boxW - dw) / 2, y + (boxH - dh) / 2, dw, dh);
    ctx.restore();

    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(boxX, y, boxW, boxH, 140);
    ctx.stroke();
    y += boxH + 54;
  } else {
    y += 40;
  }

  const guestAddress = personalizedGuest
    ? isHindi
      ? `श्रीमान ${personalizedGuest.displayName} जी${personalizedGuest.familyName ? ` (${personalizedGuest.familyName})` : ' एवं परिवार'}`
      : `Dear ${personalizedGuest.displayName}${personalizedGuest.familyName ? ` & ${personalizedGuest.familyName}` : ' & Family'}`
    : invitation.guestAddressLine || (isHindi ? 'सपरिवार सादर आमंत्रण' : 'Together With Their Families');

  ctx.fillStyle = dark ? 'rgba(212,168,75,0.18)' : 'rgba(123,17,32,0.07)';
  ctx.beginPath();
  ctx.roundRect(140, y - 34, w - 280, 58, 28);
  ctx.fill();
  ctx.strokeStyle = gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = dark ? '#FCE9B8' : accent;
  ctx.font = '600 24px "Noto Sans Devanagari", "DM Sans", sans-serif';
  ctx.fillText(guestAddress, w / 2, y + 4);
  y += 88;

  // 3D Styled Couple Names matching Text Style Studio!
  drawStyledCanvasHeading(
    ctx,
    `${invitation.groomName || 'Aarav'} ${isHindi ? 'संग' : '&'} ${invitation.brideName || 'Meera'}`,
    w / 2,
    y,
    66,
    invitation,
    template.slug,
    ink
  );
  y += 66;

  const msg =
    invitation.familyDetails?.familyInviteLine ||
    invitation.invitationMessageHi ||
    invitation.familyMessage ||
    'आप सपरिवार हमारे इस शुभ विवाह समारोह में सादर आमंत्रित हैं।';
  ctx.fillStyle = mutedInk;
  ctx.font = '500 24px "Noto Sans Devanagari", "DM Sans", sans-serif';
  y = drawCenteredWrappedText(ctx, msg, w / 2, y, w - 200, 36, 3);
  y += 24;

  ctx.fillStyle = dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.roundRect(104, y, w - 208, 178, 22);
  ctx.fill();
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = dark ? gold : accent;
  ctx.font = '700 28px "Noto Sans Devanagari", "DM Sans", sans-serif';
  ctx.fillText(
    `${formatReadableDate(invitation.weddingDate, isHindi)}${invitation.weddingTime ? ` · ${invitation.weddingTime}` : ''}`,
    w / 2,
    y + 58
  );

  ctx.fillStyle = ink;
  ctx.font = '600 25px "Noto Sans Devanagari", "DM Sans", sans-serif';
  drawCenteredWrappedText(
    ctx,
    `${invitation.weddingVenue}${invitation.venueCity ? `, ${invitation.venueCity}` : ''}`,
    w / 2,
    y + 108,
    w - 260,
    34,
    2
  );

  const qrImg = await generateQrImage(shareUrl);
  if (qrImg) {
    const qrSize = 152;
    const qrX = 114;
    const qrY = h - 252;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 14);
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

    ctx.textAlign = 'left';
    ctx.fillStyle = dark ? gold : accent;
    ctx.font = '700 24px "Noto Sans Devanagari", "DM Sans", sans-serif';
    ctx.fillText(
      isHindi ? 'डिजिटल विवाह पत्रिका स्कैन करें' : 'Scan for Full Digital Invitation',
      qrX + qrSize + 36,
      qrY + 46
    );
    ctx.fillStyle = mutedInk;
    ctx.font = '500 20px "Noto Sans Devanagari", "DM Sans", sans-serif';
    ctx.fillText(
      isHindi ? 'कार्यक्रम, Google Maps मार्ग व RSVP के लिए' : 'Full Schedule, Google Maps & Online RSVP',
      qrX + qrSize + 36,
      qrY + 84
    );
    ctx.textAlign = 'center';
  }

  ctx.fillStyle = mutedInk;
  ctx.font = '500 16px "DM Sans", sans-serif';
  ctx.fillText('HK COMPUTERS Digital Wedding Studio', w / 2, h - 68);

  triggerDataUrlDownload(
    canvas.toDataURL('image/png', 1.0),
    `${(invitation.slug || 'wedding-patrika').replace(/[^a-z0-9-_]/gi, '-')}-card.png`
  );
}

export async function downloadPrintableBookletPdf(params: {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  shareUrl: string;
  personalizedGuest?: PublicPersonalizedGuest | null;
}): Promise<void> {
  const { invitation, template, shareUrl, personalizedGuest } = params;
  await ensureFontsAndImagesReady();

  const w = 1240;
  const h = 1754;
  const bg =
    template.slug === 'royal-maroon-envelope'
      ? '#2A0510'
      : template.slug === 'royal-palace-wedding'
        ? '#061915'
        : template.slug === 'cinematic-story-wedding'
          ? '#09070B'
          : template.canvasColor || '#FDF7EC';
  const dark = isDarkHex(bg);
  const accent = invitation.themeColor || template.primaryColor || '#7B1120';
  const gold = template.secondaryColor || '#C89B3C';
  const ink = dark ? '#FDF6E7' : template.textColor || '#2B1316';
  const mutedInk = dark ? 'rgba(253,246,231,0.82)' : 'rgba(43,19,22,0.74)';
  const isHindi = invitation.language === 'Hindi' || invitation.language === 'Hinglish';

  const artImg = await loadImage(invitation.couplePhoto || template.artworkUrl || template.thumbnailUrl);
  const qrImg = await generateQrImage(shareUrl);

  const makePageCanvas = () => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    drawOrnamentalFrame(ctx, w, h, bg, accent, gold, artImg);
    ctx.textAlign = 'center';
    return { canvas: c, ctx };
  };

  // Page 1: Luxury Cover
  const p1 = makePageCanvas();
  {
    const { ctx } = p1;
    ctx.fillStyle = dark ? gold : accent;
    ctx.font = '700 34px "Noto Serif Devanagari", "Playfair Display", serif';
    ctx.fillText(template.blessingText || '॥ श्री गणेशाय नमः ॥', w / 2, 146);

    const shloka = invitation.ganeshVandana || CURATED_GANESH_VANDANA_SHLOKAS[0];
    ctx.fillStyle = mutedInk;
    ctx.font = '500 22px "Noto Serif Devanagari", serif';
    drawCenteredWrappedText(ctx, shloka, w / 2, 200, w - 260, 34, 2);

    let y = 310;
    if (artImg) {
      const boxW = 460;
      const boxH = 540;
      const boxX = (w - boxW) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(boxX, y, boxW, boxH, 200);
      ctx.clip();
      const scale = Math.max(boxW / artImg.width, boxH / artImg.height);
      ctx.drawImage(
        artImg,
        boxX + (boxW - artImg.width * scale) / 2,
        y + (boxH - artImg.height * scale) / 2,
        artImg.width * scale,
        artImg.height * scale
      );
      ctx.restore();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(boxX, y, boxW, boxH, 200);
      ctx.stroke();
      y += boxH + 84;
    } else {
      y += 120;
    }

    drawStyledCanvasHeading(
      ctx,
      `${invitation.groomName} ${isHindi ? 'संग' : '&'} ${invitation.brideName}`,
      w / 2,
      y,
      78,
      invitation,
      template.slug,
      ink
    );
    y += 96;

    const guestAddress = personalizedGuest
      ? isHindi
        ? `श्रीमान ${personalizedGuest.displayName} जी एवं परिवार`
        : `Dear ${personalizedGuest.displayName} & Family`
      : invitation.guestAddressLine || (isHindi ? 'सपरिवार सादर आमंत्रण' : 'Together With Their Families');
    ctx.fillStyle = dark ? '#FCE9B8' : accent;
    ctx.font = '600 30px "Noto Sans Devanagari", "DM Sans", sans-serif';
    ctx.fillText(guestAddress, w / 2, y);

    ctx.fillStyle = mutedInk;
    ctx.font = '600 24px "Noto Sans Devanagari", sans-serif';
    ctx.fillText(
      `${formatReadableDate(invitation.weddingDate, isHindi)} · ${invitation.venueCity || invitation.weddingVenue}`,
      w / 2,
      h - 110
    );
  }

  // Page 2: Couple & Family + Schedule
  const p2 = makePageCanvas();
  {
    const { ctx } = p2;
    drawStyledCanvasHeading(
      ctx,
      isHindi ? 'मांगलिक कार्यक्रम एवं परिवार' : 'Ceremonies & Venue',
      w / 2,
      166,
      46,
      invitation,
      template.slug,
      ink
    );

    const events = [...(invitation.events || [])]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .slice(0, 6);
    let y = 250;
    events.forEach((evt) => {
      ctx.fillStyle = dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.roundRect(120, y, w - 240, 148, 20);
      ctx.fill();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = dark ? gold : accent;
      ctx.font = '700 26px "Noto Sans Devanagari", "Playfair Display", serif';
      ctx.fillText(evt.name, w / 2, y + 48);

      ctx.fillStyle = ink;
      ctx.font = '600 21px "Noto Sans Devanagari", "DM Sans", sans-serif';
      ctx.fillText(
        `${formatReadableDate(evt.date, isHindi)}${evt.time ? ` · ${evt.time}` : ''}`,
        w / 2,
        y + 88
      );
      ctx.fillStyle = mutedInk;
      ctx.font = '500 19px "Noto Sans Devanagari", sans-serif';
      ctx.fillText(evt.venue || invitation.weddingVenue, w / 2, y + 124);
      y += 172;
    });

    const closing = invitation.closingBlessing || CURATED_CLOSING_BLESSINGS[0];
    ctx.fillStyle = mutedInk;
    ctx.font = 'italic 600 22px "Noto Serif Devanagari", serif';
    drawCenteredWrappedText(ctx, closing, w / 2, h - 310, w - 240, 32, 2);

    if (qrImg) {
      const qrSize = 156;
      const qrX = (w - qrSize) / 2;
      const qrY = h - 246;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 14);
      ctx.fill();
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
    }
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a5',
    compress: true,
  });

  [p1.canvas, p2.canvas].forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage('a5', 'portrait');
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 0, 0, 148, 210, undefined, 'FAST');
  });

  pdf.save(`${(invitation.slug || 'wedding-patrika').replace(/[^a-z0-9-_]/gi, '-')}-booklet.pdf`);
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Music,
  Pause,
  Play,
  Sparkles,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  resolveWeddingMusicPreset,
  type CuratedWeddingMusicPreset,
} from '../../data/interactiveTemplatesData.ts';
import { sanitizeHref } from '../../utils/safeUrl.ts';

export interface WeddingAudioPlayerProps {
  enabled?: boolean;
  trackId?: string;
  templateSlug?: string;
  customMusicUrl?: string;
  customTitle?: string;
  initialVolume?: number; // 0 to 1
  onVolumeChange?: (nextVolume: number) => void;
  startAtSec?: number; // seconds offset to begin playback from
  autoStartTrigger?: number;
  /** Attempt graceful 3s auto-fade when invitation mounts without a closed envelope/curtain. */
  autoStartOnMount?: boolean;
  startMode?: 'on_envelope_open' | 'manual_only' | 'on_scroll';
  durationSec?: number; // 0 = continuous loop
  fadeInDurationMs?: number; // smooth 0% -> preferred volume fade-in (default 3000ms)
  variant?: 'vinyl' | 'royal_crest' | 'pill' | 'minimal' | 'studio';
  accentColor?: string;
  darkSurface?: boolean;
  label?: string;
  showVolumeByDefault?: boolean;
}

interface AttachedAnalyserGraph {
  ctx: AudioContext;
  analyser: AnalyserNode;
  source: MediaElementAudioSourceNode;
}

// Guard against attaching createMediaElementSource twice to the same HTMLAudioElement
const AUDIO_ANALYSER_CACHE = new WeakMap<HTMLAudioElement, AttachedAnalyserGraph>();

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * 7-Bar Harmonic Audio Equalizer:
 * Uses live Web Audio AnalyserNode frequency bins when available, and seamlessly blends
 * smooth multi-harmonic motion scaled by the live fade-in volume ratio (0% -> preferred level).
 */
function HarmonicEqualizer({
  active,
  levels,
  color,
  size = 'sm',
}: {
  active: boolean;
  levels: number[];
  color: string;
  size?: 'sm' | 'md';
}) {
  const heightClass = size === 'md' ? 'h-5' : 'h-4';
  const barWidth = size === 'md' ? 'w-[3px]' : 'w-[2.5px]';

  return (
    <span
      className={`inline-flex items-end gap-[2.5px] ${heightClass} shrink-0`}
      aria-hidden="true"
    >
      {levels.map((level, idx) => {
        const clamped = active ? Math.max(0.14, Math.min(1, level)) : 0.16;
        return (
          <span
            key={idx}
            className={`${barWidth} h-full rounded-full transition-opacity duration-200`}
            style={{
              backgroundColor: color,
              opacity: active ? 0.55 + clamped * 0.45 : 0.35,
              transform: `scaleY(${clamped.toFixed(3)})`,
              transformOrigin: 'bottom center',
              willChange: 'transform',
            }}
          />
        );
      })}
    </span>
  );
}

/**
 * Emergency silent-failure Web Audio fallback ONLY if an MP3 file fails to decode.
 * Primary playback always uses the real uploaded MP3 files via HTML5 <audio>.
 */
function triggerFallbackTone(
  ctx: AudioContext,
  masterGain: GainNode,
  preset: CuratedWeddingMusicPreset,
  stepIndex: number
) {
  const now = ctx.currentTime;
  const freq = preset.notes[stepIndex % preset.notes.length] || 293.66;
  const durSec = preset.tempoMs / 1000;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.08, now + 0.06);
  env.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.45);
  osc.connect(env);
  env.connect(masterGain);
  osc.start(now);
  osc.stop(now + durSec + 0.5);
}

function getOrCreateAnalyser(audio: HTMLAudioElement): AttachedAnalyserGraph | null {
  try {
    const existing = AUDIO_ANALYSER_CACHE.get(audio);
    if (existing && existing.ctx.state !== 'closed') {
      if (existing.ctx.state === 'suspended') {
        void existing.ctx.resume().catch(() => {});
      }
      return existing;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.82;
    const source = ctx.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(ctx.destination);
    const graph: AttachedAnalyserGraph = { ctx, analyser, source };
    AUDIO_ANALYSER_CACHE.set(audio, graph);
    return graph;
  } catch {
    return null;
  }
}

const DEFAULT_IDLE_BARS = [0.22, 0.34, 0.28, 0.42, 0.3, 0.26, 0.2];

/**
 * Luxury 3D-Integrated Wedding Background Music Player
 * - Plays all 8 real uploaded MP3 wedding soundtracks and custom uploaded audio via HTML5 <audio>.
 * - Auto-Fade Volume Engine: starts at 0% volume and gracefully swells into the user's preferred
 *   volume level over 3 seconds (3000ms) whenever a guest opens an invitation.
 * - Interactive 3D-layered console with Play/Pause medallion + circular progress ring,
 *   live 7-bar Harmonic Equalizer (Web Audio AnalyserNode + smooth harmonic motion),
 *   expandable volume slider + mute/unmute, and timeline scrubber.
 */
export function WeddingAudioPlayer({
  enabled = true,
  trackId,
  templateSlug,
  customMusicUrl,
  customTitle,
  initialVolume = 0.65,
  onVolumeChange,
  startAtSec = 0,
  autoStartTrigger = 0,
  autoStartOnMount = false,
  startMode = 'on_envelope_open',
  durationSec = 0,
  fadeInDurationMs = 3000,
  variant = 'royal_crest',
  accentColor = '#D4AF37',
  darkSurface = true,
  label,
  showVolumeByDefault = false,
}: WeddingAudioPlayerProps) {
  const clampedInitialVol = Math.max(
    0,
    Math.min(1, Number.isFinite(initialVolume) ? initialVolume : 0.65)
  );
  const safeStartSec = Math.max(0, Math.min(300, Number.isFinite(startAtSec) ? startAtSec : 0));

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(clampedInitialVol);
  const [liveVolumeRatio, setLiveVolumeRatio] = useState(clampedInitialVol);
  const [isFadingIn, setIsFadingIn] = useState(false);
  const [fadeInProgress, setFadeInProgress] = useState(0);
  const [expanded, setExpanded] = useState(showVolumeByDefault || variant === 'studio');
  const [currentTime, setCurrentTime] = useState(safeStartSec);
  const [totalDuration, setTotalDuration] = useState(0);
  const [audioError, setAudioError] = useState('');
  const [eqLevels, setEqLevels] = useState<number[]>(DEFAULT_IDLE_BARS);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const timerRef = useRef<number | null>(null);
  const durationTimerRef = useRef<number | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const fadeInRafRef = useRef<number | null>(null);
  const pauseFadeRafRef = useRef<number | null>(null);
  const eqRafRef = useRef<number | null>(null);

  const isFadingInRef = useRef(false);
  const liveVolumeRef = useRef(clampedInitialVol);
  const hasPlayedOnceRef = useRef(false);
  const stepRef = useRef(0);
  const playingRef = useRef(false);
  const scrollTriggeredRef = useRef(false);
  const mountAutoTriedRef = useRef(false);
  const appliedStartForSrcRef = useRef<string>('');

  const preset = resolveWeddingMusicPreset(trackId, templateSlug);
  const safeCustomUrl = customMusicUrl ? sanitizeHref(customMusicUrl) : '';
  const activeAudioUrl = safeCustomUrl || sanitizeHref(preset.audioUrl);

  const effectiveGain = muted ? 0 : Math.max(0, Math.min(1, volume));
  const targetVolumeRef = useRef(effectiveGain);
  const mutedRef = useRef(muted);
  targetVolumeRef.current = effectiveGain;
  mutedRef.current = muted;

  // Sync controlled volume changes from Builder studio controls
  useEffect(() => {
    setVolume(clampedInitialVol);
    if (!isFadingInRef.current) {
      liveVolumeRef.current = mutedRef.current ? 0 : clampedInitialVol;
      setLiveVolumeRatio(mutedRef.current ? 0 : clampedInitialVol);
    }
  }, [clampedInitialVol]);

  // Keep live HTML5 <audio> volume and fallback gain synchronized without disrupting an active fade-in
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted;
      if (!isFadingInRef.current) {
        audioRef.current.volume = effectiveGain;
        liveVolumeRef.current = effectiveGain;
        setLiveVolumeRatio(effectiveGain);
      }
    }
    if (
      masterGainRef.current &&
      ctxRef.current &&
      ctxRef.current.state !== 'closed' &&
      !isFadingInRef.current
    ) {
      const now = ctxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setTargetAtTime(effectiveGain * 0.5, now, 0.04);
    }
  }, [effectiveGain, muted]);

  const cancelFadeIn = useCallback(() => {
    if (fadeInRafRef.current !== null) {
      window.cancelAnimationFrame(fadeInRafRef.current);
      fadeInRafRef.current = null;
    }
    if (pauseFadeRafRef.current !== null) {
      window.cancelAnimationFrame(pauseFadeRafRef.current);
      pauseFadeRafRef.current = null;
    }
    isFadingInRef.current = false;
    setIsFadingIn(false);
  }, []);

  const clearTimers = useCallback(() => {
    cancelFadeIn();
    if (durationTimerRef.current !== null) {
      window.clearTimeout(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, [cancelFadeIn]);

  /**
   * 3-Second Auto-Fade Volume Engine:
   * Starts at 0% volume and smoothly swells into the user's preferred volume over durationMs (3000ms)
   * using a perceptual cubic smoothstep curve, updating liveVolumeRatio in sync for visual feedback.
   */
  const runAudioFadeIn = useCallback(
    (audio: HTMLAudioElement, durationMs: number) => {
      cancelFadeIn();
      if (durationMs <= 0 || mutedRef.current || targetVolumeRef.current <= 0) {
        const finalVol = mutedRef.current ? 0 : targetVolumeRef.current;
        audio.volume = finalVol;
        liveVolumeRef.current = finalVol;
        setLiveVolumeRatio(finalVol);
        setFadeInProgress(1);
        setIsFadingIn(false);
        return;
      }

      isFadingInRef.current = true;
      setIsFadingIn(true);
      setFadeInProgress(0);
      audio.volume = 0;
      liveVolumeRef.current = 0;
      setLiveVolumeRatio(0);

      const startTs = performance.now();
      let lastUiSync = startTs;

      const stepFrame = (now: number) => {
        if (!isFadingInRef.current || !audioRef.current || audioRef.current.paused) {
          fadeInRafRef.current = null;
          isFadingInRef.current = false;
          setIsFadingIn(false);
          return;
        }
        const elapsed = now - startTs;
        const progress = Math.min(1, Math.max(0, elapsed / durationMs));
        // Graceful smoothstep swell from 0% to preferred volume over 3 seconds
        const eased = progress * progress * (3 - 2 * progress);
        const target = mutedRef.current ? 0 : targetVolumeRef.current;
        const nextVol = Math.min(1, Math.max(0, target * eased));
        audioRef.current.volume = nextVol;
        liveVolumeRef.current = nextVol;

        // Throttle React UI readout updates to ~20fps while audio volume updates every frame (60fps)
        if (now - lastUiSync >= 48 || progress >= 1) {
          lastUiSync = now;
          setLiveVolumeRatio(nextVol);
          setFadeInProgress(progress);
        }

        if (progress < 1) {
          fadeInRafRef.current = window.requestAnimationFrame(stepFrame);
        } else {
          audioRef.current.volume = target;
          liveVolumeRef.current = target;
          setLiveVolumeRatio(target);
          setFadeInProgress(1);
          fadeInRafRef.current = null;
          isFadingInRef.current = false;
          setIsFadingIn(false);
        }
      };

      fadeInRafRef.current = window.requestAnimationFrame(stepFrame);
    },
    [cancelFadeIn]
  );

  const stopSynth = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
      masterGainRef.current = null;
    }
  }, []);

  const stopAll = useCallback(
    (softFadeOut = false) => {
      clearTimers();
      stopSynth();
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        if (softFadeOut && audio.volume > 0.02) {
          const startVol = audio.volume;
          const startTs = performance.now();
          const fadeMs = 180;
          const stepOut = (now: number) => {
            const p = Math.min(1, (now - startTs) / fadeMs);
            audio.volume = Math.max(0, startVol * (1 - p));
            if (p < 1) {
              pauseFadeRafRef.current = window.requestAnimationFrame(stepOut);
            } else {
              audio.pause();
              audio.volume = mutedRef.current ? 0 : targetVolumeRef.current;
              pauseFadeRafRef.current = null;
            }
          };
          pauseFadeRafRef.current = window.requestAnimationFrame(stepOut);
        } else {
          audio.pause();
        }
      }
      playingRef.current = false;
      setPlaying(false);
    },
    [clearTimers, stopSynth]
  );

  const scheduleDurationAutoStop = useCallback(() => {
    if (durationTimerRef.current !== null) {
      window.clearTimeout(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    if (durationSec && durationSec > 0) {
      durationTimerRef.current = window.setTimeout(() => {
        const audio = audioRef.current;
        if (audio && !audio.paused) {
          const startVol = audio.volume;
          let step = 0;
          const totalSteps = 14;
          fadeIntervalRef.current = window.setInterval(() => {
            step += 1;
            const factor = Math.max(0, 1 - step / totalSteps);
            audio.volume = startVol * factor;
            if (step >= totalSteps) {
              if (fadeIntervalRef.current !== null) {
                window.clearInterval(fadeIntervalRef.current);
                fadeIntervalRef.current = null;
              }
              stopAll(false);
              audio.volume = effectiveGain;
            }
          }, 110);
        } else {
          stopAll(false);
        }
      }, durationSec * 1000);
    }
  }, [durationSec, effectiveGain, stopAll]);

  const startEmergencyFallback = useCallback(
    (fadeMs = 0) => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;
        stopSynth();
        const ctx = new AudioCtx();
        const masterGain = ctx.createGain();
        const targetGain = Math.max(0.0001, targetVolumeRef.current * 0.45);
        if (fadeMs > 0 && !mutedRef.current) {
          masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
          masterGain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + fadeMs / 1000);
        } else {
          masterGain.gain.setValueAtTime(mutedRef.current ? 0.0001 : targetGain, ctx.currentTime);
        }
        masterGain.connect(ctx.destination);
        ctxRef.current = ctx;
        masterGainRef.current = masterGain;
        stepRef.current = 0;

        const playStep = () => {
          if (!ctxRef.current || !masterGainRef.current || ctxRef.current.state === 'closed') return;
          triggerFallbackTone(ctxRef.current, masterGainRef.current, preset, stepRef.current);
          stepRef.current += 1;
        };
        playStep();
        timerRef.current = window.setInterval(playStep, preset.tempoMs);
        playingRef.current = true;
        hasPlayedOnceRef.current = true;
        setPlaying(true);
        scheduleDurationAutoStop();
        return true;
      } catch {
        return false;
      }
    },
    [preset, scheduleDurationAutoStop, stopSynth]
  );

  const applyStartOffset = useCallback(
    (audio: HTMLAudioElement, force = false) => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      const clampedOffset = dur > 1 ? Math.min(safeStartSec, Math.max(0, dur - 1)) : safeStartSec;
      if (
        force ||
        audio.currentTime < clampedOffset - 0.5 ||
        appliedStartForSrcRef.current !== activeAudioUrl
      ) {
        try {
          audio.currentTime = clampedOffset;
          setCurrentTime(clampedOffset);
          appliedStartForSrcRef.current = activeAudioUrl;
        } catch {
          // Seek will retry once metadata loads
        }
      }
    },
    [safeStartSec, activeAudioUrl]
  );

  const startPlayback = useCallback(
    async (forceRestartAtOffset = false, useFadeIn = false): Promise<'played' | 'blocked' | 'fallback'> => {
      if (!enabled) return 'blocked';
      setAudioError('');
      const fadeMs = useFadeIn ? Math.max(0, fadeInDurationMs) : 0;
      const audio = audioRef.current;
      if (activeAudioUrl && audio) {
        try {
          stopSynth();
          cancelFadeIn();
          if (audio.getAttribute('src') !== activeAudioUrl) {
            audio.src = activeAudioUrl;
            audio.load();
          }
          audio.loop = safeStartSec <= 0;
          audio.muted = mutedRef.current;
          // Start strictly at 0% volume when fading in for zero abrupt spike
          audio.volume = fadeMs > 0 ? 0 : mutedRef.current ? 0 : targetVolumeRef.current;
          liveVolumeRef.current = audio.volume;
          setLiveVolumeRatio(audio.volume);

          if (audio.readyState >= 1) {
            applyStartOffset(audio, forceRestartAtOffset);
          }

          // Attach real-time frequency analyser for same-origin MP3s (gracefully ignored if blocked)
          const graph = getOrCreateAnalyser(audio);
          if (graph) {
            analyserRef.current = graph.analyser;
            if (!freqDataRef.current || freqDataRef.current.length !== graph.analyser.frequencyBinCount) {
              freqDataRef.current = new Uint8Array(graph.analyser.frequencyBinCount);
            }
          }

          await audio.play();

          if (
            audio.readyState >= 1 &&
            (forceRestartAtOffset || appliedStartForSrcRef.current !== activeAudioUrl)
          ) {
            applyStartOffset(audio, forceRestartAtOffset);
          }

          playingRef.current = true;
          hasPlayedOnceRef.current = true;
          setPlaying(true);
          scheduleDurationAutoStop();

          if (fadeMs > 0) {
            runAudioFadeIn(audio, fadeMs);
          } else {
            const finalVol = mutedRef.current ? 0 : targetVolumeRef.current;
            audio.volume = finalVol;
            liveVolumeRef.current = finalVol;
            setLiveVolumeRatio(finalVol);
            setFadeInProgress(1);
          }
          return 'played';
        } catch (err) {
          cancelFadeIn();
          const isAutoplayBlocked =
            err instanceof DOMException && err.name === 'NotAllowedError';
          if (isAutoplayBlocked) {
            playingRef.current = false;
            setPlaying(false);
            return 'blocked';
          }
          setAudioError('Audio stream unavailable, using fallback tone.');
        }
      }
      startEmergencyFallback(fadeMs);
      return 'fallback';
    },
    [
      enabled,
      fadeInDurationMs,
      activeAudioUrl,
      safeStartSec,
      applyStartOffset,
      cancelFadeIn,
      runAudioFadeIn,
      scheduleDurationAutoStop,
      startEmergencyFallback,
      stopSynth,
    ]
  );

  // Real-time 7-bar Harmonic Equalizer loop (uses Web Audio AnalyserNode + gentle fallback wave scaled by live fade gain)
  useEffect(() => {
    const isAudibleNow = playing && !muted && volume > 0;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isAudibleNow) {
      setEqLevels(DEFAULT_IDLE_BARS);
      return;
    }
    if (reducedMotion) {
      setEqLevels([0.36, 0.58, 0.78, 0.92, 0.72, 0.54, 0.34]);
      return;
    }

    let lastTick = 0;
    const animateEq = (now: number) => {
      if (!playingRef.current || mutedRef.current) {
        setEqLevels(DEFAULT_IDLE_BARS);
        eqRafRef.current = null;
        return;
      }
      // Smooth ~24fps equalizer frame rate — silky visual motion without wasting CPU
      if (now - lastTick >= 42) {
        lastTick = now;
        const target = Math.max(0.05, targetVolumeRef.current);
        // Scale equalizer energy smoothly with the 3-second fade-in swell!
        const gainPresence = Math.max(0.18, Math.min(1, liveVolumeRef.current / target));
        const t = now * 0.0048;

        let nextBars: number[] | null = null;
        const analyser = analyserRef.current;
        const bins = freqDataRef.current;
        if (analyser && bins) {
          analyser.getByteFrequencyData(bins);
          let sum = 0;
          for (let i = 0; i < bins.length; i += 1) sum += bins[i];
          if (sum > 12) {
            const sampleIndices = [1, 3, 5, 7, 10, 13, 17];
            nextBars = sampleIndices.map((binIdx, i) => {
              const raw = (bins[Math.min(bins.length - 1, binIdx)] || 0) / 255;
              const shaped = Math.pow(raw, 0.85) * (0.72 + 0.28 * Math.sin(t + i * 0.7));
              return Math.max(0.14, Math.min(1, shaped * gainPresence + 0.12 * gainPresence));
            });
          }
        }

        if (!nextBars) {
          const weights = [0.62, 0.84, 0.96, 1.0, 0.92, 0.8, 0.6];
          nextBars = weights.map((w, i) => {
            const wave =
              0.46 +
              0.32 * Math.sin(t * (1.05 + i * 0.14) + i * 1.1) +
              0.22 * Math.cos(t * 1.65 - i * 0.85);
            return Math.max(0.14, Math.min(1, wave * w * gainPresence));
          });
        }

        setEqLevels(nextBars);
      }

      eqRafRef.current = window.requestAnimationFrame(animateEq);
    };

    eqRafRef.current = window.requestAnimationFrame(animateEq);
    return () => {
      if (eqRafRef.current !== null) {
        window.cancelAnimationFrame(eqRafRef.current);
        eqRafRef.current = null;
      }
    };
  }, [playing, muted, volume]);

  const togglePlay = useCallback(() => {
    if (playingRef.current) {
      stopAll(true);
    } else {
      // Gracefully fade in over 3s on first playback inside an invitation (instant in Builder Studio)
      const shouldFade = variant !== 'studio' && !hasPlayedOnceRef.current;
      void startPlayback(false, shouldFade);
    }
  }, [stopAll, startPlayback, variant]);

  const handleAuditionAutoFade = useCallback(() => {
    stopAll(false);
    window.setTimeout(() => {
      void startPlayback(true, true);
    }, 30);
  }, [stopAll, startPlayback]);

  const toggleMute = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      cancelFadeIn();
      setMuted((prev) => {
        const nextMuted = !prev;
        const nextVol = nextMuted ? 0 : volume;
        liveVolumeRef.current = nextVol;
        setLiveVolumeRatio(nextVol);
        return nextMuted;
      });
    },
    [cancelFadeIn, volume]
  );

  const handleVolumeSliderChange = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    cancelFadeIn();
    setVolume(clamped);
    liveVolumeRef.current = clamped;
    setLiveVolumeRatio(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
    if (clamped > 0 && muted) setMuted(false);
    onVolumeChange?.(clamped);
  };

  const handleSeek = (targetSeconds: number) => {
    setCurrentTime(targetSeconds);
    if (audioRef.current) {
      try {
        audioRef.current.currentTime = targetSeconds;
      } catch {
        // ignore before metadata load
      }
    }
  };

  // Switch track seamlessly when user picks a different template or uploaded MP3 track
  useEffect(() => {
    appliedStartForSrcRef.current = '';
    setCurrentTime(safeStartSec);
    setTotalDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      if (activeAudioUrl) {
        audioRef.current.src = activeAudioUrl;
        audioRef.current.load();
      }
    }
    if (playingRef.current) {
      void startPlayback(true, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAudioUrl]);

  // Live preview seek when customer adjusts Start Position in Builder studio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = safeStartSec <= 0;
      if (audioRef.current.readyState >= 1) {
        applyStartOffset(audioRef.current, true);
      } else {
        setCurrentTime(safeStartSec);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeStartSec]);

  // Trigger 3s auto-fade when guest opens the invitation envelope/card/doors
  useEffect(() => {
    if (
      startMode === 'on_envelope_open' &&
      autoStartTrigger > 0 &&
      enabled &&
      !playingRef.current
    ) {
      void startPlayback(true, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartTrigger, startMode]);

  // Auto-fade on mount when guest opens a direct/open invitation without a closed envelope,
  // with automatic graceful first-interaction fallback if browser autoplay blocks unmuted mount
  useEffect(() => {
    if (
      !autoStartOnMount ||
      !enabled ||
      variant === 'studio' ||
      startMode === 'manual_only' ||
      mountAutoTriedRef.current
    ) {
      return;
    }
    mountAutoTriedRef.current = true;
    let cleanupGesture: (() => void) | null = null;

    void startPlayback(true, true).then((outcome) => {
      if (outcome === 'blocked' && !playingRef.current) {
        const unlockOnGesture = () => {
          cleanupGesture?.();
          cleanupGesture = null;
          if (!playingRef.current && !hasPlayedOnceRef.current) {
            void startPlayback(true, true);
          }
        };
        window.addEventListener('pointerdown', unlockOnGesture, { passive: true, once: true });
        window.addEventListener('keydown', unlockOnGesture, { passive: true, once: true });
        cleanupGesture = () => {
          window.removeEventListener('pointerdown', unlockOnGesture);
          window.removeEventListener('keydown', unlockOnGesture);
        };
      }
    });

    return () => {
      cleanupGesture?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartOnMount, enabled, variant, startMode]);

  // Optional start-on-first-scroll gesture mode with graceful 3s fade-in
  useEffect(() => {
    if (startMode !== 'on_scroll' || !enabled || variant === 'studio') return;
    const onFirstScroll = () => {
      if (scrollTriggeredRef.current || playingRef.current) return;
      scrollTriggeredRef.current = true;
      void startPlayback(true, true);
    };
    window.addEventListener('scroll', onFirstScroll, { passive: true, once: true });
    return () => window.removeEventListener('scroll', onFirstScroll);
  }, [startMode, enabled, variant, startPlayback]);

  useEffect(() => {
    return () => {
      stopAll(false);
    };
  }, [stopAll]);

  if (!enabled) return null;

  const displayLabel =
    label ||
    (safeCustomUrl ? customTitle || 'Custom Uploaded Track' : preset.label);
  const isAudible = playing && !muted && volume > 0;
  const preferredVolPct = muted ? 0 : Math.round(volume * 100);
  const liveVolPct = muted ? 0 : Math.round(liveVolumeRatio * 100);
  const playbackProgress =
    totalDuration > 0 ? Math.max(0, Math.min(1, currentTime / totalDuration)) : 0;

  const VolumeGlyph =
    muted || volume === 0 ? VolumeX : volume < 0.45 ? Volume1 : Volume2;

  const audioElement = activeAudioUrl ? (
    <audio
      ref={audioRef}
      src={activeAudioUrl}
      preload="metadata"
      crossOrigin="anonymous"
      onLoadedMetadata={(e) => {
        const el = e.currentTarget;
        if (Number.isFinite(el.duration) && el.duration > 0) {
          setTotalDuration(el.duration);
        }
        if (safeStartSec > 0 && appliedStartForSrcRef.current !== activeAudioUrl) {
          applyStartOffset(el, true);
        }
      }}
      onTimeUpdate={(e) => {
        setCurrentTime(e.currentTarget.currentTime);
      }}
      onEnded={(e) => {
        const el = e.currentTarget;
        applyStartOffset(el, true);
        if (playingRef.current) {
          void el.play().catch(() => {});
        }
      }}
    />
  ) : null;

  // =========================================================================
  // STUDIO VARIANT — Full inline audition player in Builder Step 6
  // =========================================================================
  if (variant === 'studio') {
    const scrubMax = totalDuration > 0 ? totalDuration : 180;
    const scrubPct = scrubMax > 0 ? Math.min(100, (currentTime / scrubMax) * 100) : 0;
    return (
      <div
        className="rounded-xl border p-4 space-y-3 shadow-sm"
        style={{
          backgroundColor: darkSurface ? '#1A0E14' : '#FFFDF9',
          borderColor: `${accentColor}55`,
          color: darkSurface ? '#FAF4EA' : '#241B19',
          ['--ws-audio-accent' as string]: accentColor,
        }}
      >
        {audioElement}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause music preview' : 'Play music preview'}
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 cursor-pointer shadow-md transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                background: `linear-gradient(135deg, ${accentColor}, #B0832D)`,
                color: '#1C0D12',
                outlineColor: accentColor,
              }}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <HarmonicEqualizer active={isAudible} levels={eqLevels} color={accentColor} size="md" />
                <p className="text-sm font-semibold truncate">{displayLabel}</p>
              </div>
              <p className="text-xs opacity-75 truncate mt-0.5 tabular-nums">
                {audioError
                  ? audioError
                  : playing
                    ? muted
                      ? 'Muted · Tap speaker to unmute'
                      : isFadingIn
                        ? `Auto-fading in · ${liveVolPct}% → ${preferredVolPct}%`
                        : safeCustomUrl
                          ? 'Playing custom wedding track'
                          : `${preset.labelHi} · ${preset.mood}`
                    : safeCustomUrl
                      ? 'Custom audio ready · Press Play to preview'
                      : `${preset.labelHi} · ${preset.category}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleAuditionAutoFade}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors hover:bg-black/5 whitespace-nowrap shrink-0"
              style={{
                borderColor: `${accentColor}65`,
                color: darkSurface ? '#F6DF98' : '#7C4F10',
              }}
              title="Preview the 3-second 0% to preferred volume guest opening fade"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Test 3s Auto-Fade</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute wedding music' : 'Mute wedding music'}
              className="w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors"
              style={{
                borderColor: `${accentColor}55`,
                color: muted ? '#E11D48' : accentColor,
              }}
              title={muted ? 'Unmute' : 'Mute'}
            >
              <VolumeGlyph className="w-4 h-4" />
            </button>

            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <span className="sr-only">Music Volume</span>
              <input
                type="range"
                min={0}
                max={100}
                value={preferredVolPct}
                onChange={(e) => handleVolumeSliderChange(Number(e.target.value) / 100)}
                className="ws-audio-range w-24 sm:w-28"
                style={{
                  background: `linear-gradient(90deg, ${accentColor} ${preferredVolPct}%, rgba(128,128,128,0.25) ${preferredVolPct}%)`,
                  borderRadius: '9999px',
                  height: '4px',
                }}
                aria-label="Volume"
              />
              <span className="font-mono tabular-nums w-9 text-right opacity-80">
                {isFadingIn ? `${liveVolPct}%` : `${preferredVolPct}%`}
              </span>
            </label>
          </div>
        </div>

        {/* Interactive Audio Progress Scrubber & Time Readout */}
        <div className="flex items-center gap-3 pt-0.5">
          <span className="text-[11px] font-mono tabular-nums opacity-75 w-10 shrink-0">
            {formatAudioTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.floor(scrubMax)}
            step={1}
            value={Math.min(Math.floor(scrubMax), Math.floor(currentTime))}
            onChange={(e) => handleSeek(Number(e.target.value))}
            className="ws-audio-range flex-1"
            style={{
              background: `linear-gradient(90deg, ${accentColor} ${scrubPct}%, rgba(128,128,128,0.22) ${scrubPct}%)`,
              borderRadius: '9999px',
              height: '4px',
            }}
            aria-label="Preview audio timeline position"
          />
          <span className="text-[11px] font-mono tabular-nums opacity-75 w-10 text-right shrink-0">
            {totalDuration > 0 ? formatAudioTime(totalDuration) : '--:--'}
          </span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3D-INTEGRATED LUXURY INVITATION PLAYER (vinyl | royal_crest | pill | minimal)
  // =========================================================================
  const isMinimal = variant === 'minimal';
  const isVinyl = variant === 'vinyl';
  const isRoyalCrest = variant === 'royal_crest';
  const useDarkChrome = isVinyl || darkSurface;

  const consoleBg = isVinyl
    ? 'linear-gradient(150deg, rgba(36, 12, 22, 0.94) 0%, rgba(16, 6, 11, 0.96) 100%)'
    : isRoyalCrest
      ? darkSurface
        ? 'linear-gradient(150deg, rgba(28, 12, 18, 0.94) 0%, rgba(14, 8, 11, 0.96) 100%)'
        : 'linear-gradient(150deg, rgba(255, 251, 242, 0.96) 0%, rgba(246, 236, 214, 0.96) 100%)'
      : isMinimal
        ? darkSurface
          ? 'rgba(16, 16, 20, 0.94)'
          : 'rgba(255, 255, 255, 0.96)'
        : darkSurface
          ? 'linear-gradient(150deg, rgba(22, 14, 20, 0.94) 0%, rgba(12, 9, 14, 0.95) 100%)'
          : 'linear-gradient(150deg, rgba(255, 253, 248, 0.96) 0%, rgba(250, 242, 232, 0.96) 100%)';

  const consoleText = useDarkChrome ? '#FAF4EA' : '#231715';
  const mutedInk = useDarkChrome ? 'rgba(250, 244, 234, 0.68)' : 'rgba(35, 23, 21, 0.64)';
  const outerRadius = isMinimal ? 'rounded-none' : isRoyalCrest ? 'rounded-2xl' : 'rounded-full';
  const drawerRadius = isMinimal ? 'rounded-none' : 'rounded-2xl';
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringFillFraction = isFadingIn ? fadeInProgress : playbackProgress;
  const ringDashOffset = ringCircumference * (1 - Math.max(0, Math.min(1, ringFillFraction)));
  const scrubMax = totalDuration > 0 ? totalDuration : 180;
  const scrubPct = scrubMax > 0 ? Math.min(100, (currentTime / scrubMax) * 100) : 0;

  return (
    <div
      className="inline-flex flex-col items-end gap-2"
      style={{ ['--ws-audio-accent' as string]: accentColor }}
    >
      {audioElement}

      {/* Expandable 3D Glass & Brushed-Foil Precision Controls Drawer */}
      {expanded ? (
        <div
          className={`ws-audio-drawer-in w-[276px] sm:w-[300px] border backdrop-blur-xl p-4 space-y-3.5 ${drawerRadius}`}
          style={{
            background: consoleBg,
            borderColor: `${accentColor}70`,
            color: consoleText,
            boxShadow: useDarkChrome
              ? `0 22px 44px -14px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 244, 214, 0.16), 0 0 0 1px rgba(0, 0, 0, 0.35)`
              : `0 20px 38px -14px rgba(38, 20, 14, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.9)`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Track Title & Harmonic Equalizer Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate leading-snug">{displayLabel}</p>
              <p className="text-[11px] truncate mt-0.5 tabular-nums" style={{ color: mutedInk }}>
                {isFadingIn
                  ? `Fading in · ${liveVolPct}%`
                  : playing
                    ? muted
                      ? 'Audio muted'
                      : `${safeCustomUrl ? 'Custom Track' : preset.labelHi} · ${formatAudioTime(currentTime)}`
                    : safeCustomUrl
                      ? 'Wedding Soundtrack'
                      : `${preset.labelHi} · ${preset.category}`}
              </p>
            </div>
            <HarmonicEqualizer active={isAudible} levels={eqLevels} color={accentColor} size="md" />
          </div>

          {/* Interactive Timeline Scrubber */}
          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={Math.floor(scrubMax)}
              step={1}
              value={Math.min(Math.floor(scrubMax), Math.floor(currentTime))}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="ws-audio-range w-full block"
              style={{
                background: `linear-gradient(90deg, ${accentColor} ${scrubPct}%, ${useDarkChrome ? 'rgba(255,255,255,0.16)' : 'rgba(35,23,21,0.14)'} ${scrubPct}%)`,
                borderRadius: '9999px',
                height: '4px',
              }}
              aria-label="Song playback position"
            />
            <div
              className="flex items-center justify-between text-[10px] font-mono tabular-nums"
              style={{ color: mutedInk }}
            >
              <span>{formatAudioTime(currentTime)}</span>
              <span>{totalDuration > 0 ? formatAudioTime(totalDuration) : '--:--'}</span>
            </div>
          </div>

          {/* Precision Volume Control Row */}
          <div
            className="flex items-center gap-2.5 pt-2 border-t"
            style={{ borderColor: `${accentColor}30` }}
          >
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute wedding music' : 'Mute wedding music'}
              className={`w-9 h-9 flex items-center justify-center shrink-0 border cursor-pointer transition-colors ${
                isMinimal ? 'rounded-none' : 'rounded-full'
              }`}
              style={{
                borderColor: muted ? 'rgba(244, 63, 94, 0.55)' : `${accentColor}45`,
                color: muted ? '#F43F5E' : accentColor,
              }}
            >
              <VolumeGlyph className="w-4 h-4" />
            </button>

            <div className="flex-1 space-y-1">
              <input
                type="range"
                min={0}
                max={100}
                value={preferredVolPct}
                onChange={(e) => handleVolumeSliderChange(Number(e.target.value) / 100)}
                className="ws-audio-range w-full block"
                style={{
                  background: `linear-gradient(90deg, ${accentColor} ${isFadingIn ? liveVolPct : preferredVolPct}%, ${useDarkChrome ? 'rgba(255,255,255,0.18)' : 'rgba(35,23,21,0.14)'} ${isFadingIn ? liveVolPct : preferredVolPct}%)`,
                  borderRadius: '9999px',
                  height: '4px',
                }}
                aria-label="Wedding music volume"
              />
            </div>

            <span
              className="text-[11px] font-mono tabular-nums w-9 text-right shrink-0"
              style={{ color: consoleText }}
            >
              {isFadingIn ? `${liveVolPct}%` : `${preferredVolPct}%`}
            </span>
          </div>
        </div>
      ) : null}

      {/* Compact 3D Sculpted Floating Music Console Bar */}
      <div
        className={`relative inline-flex items-center gap-2 border backdrop-blur-xl transition-transform duration-200 ${outerRadius} ${
          isMinimal
            ? 'px-2.5 py-1.5'
            : isRoyalCrest
              ? 'pl-2 pr-2 py-1.5'
              : 'pl-1.5 pr-2 py-1.5'
        }`}
        style={{
          background: consoleBg,
          borderColor: `${accentColor}80`,
          color: consoleText,
          boxShadow: useDarkChrome
            ? `0 16px 34px -10px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 245, 215, 0.18), 0 0 0 1px rgba(0, 0, 0, 0.3)`
            : `0 14px 28px -10px rgba(42, 24, 16, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.92)`,
        }}
      >
        {/* Play / Pause Tactile Medallion with SVG Fade-In / Progress Ring */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause wedding music' : 'Play wedding music'}
          className="inline-flex items-center gap-2.5 cursor-pointer min-h-[40px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 rounded-full pr-1"
          style={{ outlineColor: accentColor }}
        >
          <span className="relative w-10 h-10 flex items-center justify-center shrink-0">
            {/* Circular SVG Progress / 3s Auto-Fade Ring */}
            <svg
              viewBox="0 0 40 40"
              className="absolute inset-0 w-10 h-10 -rotate-90 pointer-events-none"
              aria-hidden="true"
            >
              <circle
                cx="20"
                cy="20"
                r={ringRadius}
                fill="none"
                stroke={useDarkChrome ? 'rgba(255,255,255,0.14)' : 'rgba(35,23,21,0.12)'}
                strokeWidth="2"
              />
              {playing ? (
                <circle
                  cx="20"
                  cy="20"
                  r={ringRadius}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                />
              ) : null}
            </svg>

            {isVinyl ? (
              <span
                className={`relative w-8 h-8 rounded-full flex items-center justify-center border border-[#E6C574]/70 ${
                  isAudible ? 'ws-vinyl-spin' : ''
                }`}
                style={{
                  backgroundImage:
                    'radial-gradient(circle, #F5DA8D 0%, #C89B3C 24%, #1A0A10 27%, #2D111C 56%, #0D0508 100%)',
                }}
              >
                {playing ? (
                  <Pause className="w-3 h-3 text-[#1A0A10]" />
                ) : (
                  <Play className="w-3 h-3 text-[#1A0A10] ml-0.5" />
                )}
              </span>
            ) : (
              <span
                className={`w-8 h-8 flex items-center justify-center transition-colors ${
                  isMinimal ? 'rounded-none border' : 'rounded-full'
                }`}
                style={{
                  background: playing
                    ? `linear-gradient(135deg, ${accentColor}, #B0832D)`
                    : `${accentColor}22`,
                  borderColor: `${accentColor}55`,
                  color: playing ? '#180C10' : accentColor,
                }}
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : isRoyalCrest ? (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                ) : (
                  <Music className="w-3.5 h-3.5" />
                )}
              </span>
            )}
          </span>

          {/* Clean Track Metadata + Live Equalizer (Unboxed Typography) */}
          <span className="leading-tight min-w-0">
            <span className="block text-xs font-semibold truncate max-w-[116px] sm:max-w-[148px]">
              {displayLabel}
            </span>
            <span
              className="flex items-center gap-1.5 text-[10px] mt-0.5 tabular-nums whitespace-nowrap"
              style={{ color: mutedInk }}
            >
              <span>
                {playing
                  ? muted
                    ? 'Muted'
                    : isFadingIn
                      ? `Fading in · ${liveVolPct}%`
                      : formatAudioTime(currentTime)
                  : 'Play Music'}
              </span>
            </span>
          </span>
        </button>

        {/* Live 7-Bar Harmonic Equalizer */}
        <div className="hidden xs:flex sm:flex items-center px-1">
          <HarmonicEqualizer active={isAudible} levels={eqLevels} color={accentColor} size="sm" />
        </div>

        {/* Dedicated Quick Mute / Unmute Control */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute wedding music' : 'Mute wedding music'}
          title={muted ? 'Unmute' : 'Mute'}
          className={`w-9 h-9 flex items-center justify-center border cursor-pointer transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0 ${
            isMinimal ? 'rounded-none' : 'rounded-full'
          }`}
          style={{
            borderColor: muted ? 'rgba(244, 63, 94, 0.55)' : `${accentColor}40`,
            color: muted ? '#F43F5E' : consoleText,
            outlineColor: accentColor,
          }}
        >
          <VolumeGlyph className="w-4 h-4" />
        </button>

        {/* Expand / Collapse Precision Volume & Timeline Drawer */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          aria-label={expanded ? 'Hide volume and audio controls' : 'Show volume and audio controls'}
          aria-expanded={expanded}
          title={expanded ? 'Hide Controls' : 'Volume & Timeline'}
          className={`w-9 h-9 flex items-center justify-center border cursor-pointer transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 shrink-0 ${
            isMinimal ? 'rounded-none' : 'rounded-full'
          }`}
          style={{
            borderColor: expanded ? accentColor : `${accentColor}40`,
            backgroundColor: expanded ? `${accentColor}22` : 'transparent',
            color: expanded ? accentColor : consoleText,
            outlineColor: accentColor,
          }}
        >
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

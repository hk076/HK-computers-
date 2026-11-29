import React from 'react';
import {
  CheckCircle2,
  Clock,
  Disc3,
  Music,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import type {
  WeddingInvitation,
  WeddingMusicStartMode,
  WeddingTemplate,
} from '../../types/wedding.ts';
import {
  CURATED_WEDDING_MUSIC_PRESETS,
  getDefaultMusicTrackForTemplate,
  resolveWeddingMusicPreset,
} from '../../data/interactiveTemplatesData.ts';
import { WeddingAudioPlayer } from './WeddingAudioPlayer.tsx';

export interface WeddingMusicStudioPanelProps {
  draft: WeddingInvitation;
  template: WeddingTemplate;
  uploadingMusic: boolean;
  onUpdateMusic: (patch: Partial<WeddingInvitation>) => void;
  onUploadCustomMusic: (file: File | undefined) => void;
  onRestoreDefault: () => void;
}

function formatOffsetLabel(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function WeddingMusicStudioPanel({
  draft,
  template,
  uploadingMusic,
  onUpdateMusic,
  onUploadCustomMusic,
  onRestoreDefault,
}: WeddingMusicStudioPanelProps) {
  const defaultTrackId = getDefaultMusicTrackForTemplate(template.slug);
  const defaultPreset = resolveWeddingMusicPreset(defaultTrackId, template.slug);
  const activePreset = resolveWeddingMusicPreset(draft.musicTrack, template.slug);
  const hasCustomAudio = Boolean(draft.musicUrl);
  const musicEnabled = draft.musicEnabled !== false;
  const volume = typeof draft.musicVolume === 'number' ? draft.musicVolume : 0.65;
  const startAtSec = typeof draft.musicStartSec === 'number' ? draft.musicStartSec : 0;

  const isUsingTemplateDefault =
    musicEnabled &&
    !hasCustomAudio &&
    activePreset.id === defaultPreset.id &&
    startAtSec === 0 &&
    Math.abs(volume - 0.65) < 0.02;

  return (
    <div className="rounded-2xl border border-[#C6A15B]/45 p-4 sm:p-5 space-y-4 bg-[#FAF7F2] dark:bg-[#170E13] shadow-sm">
      {/* Header + Enable/Disable Switch + Restore Default */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs sm:text-sm font-bold flex items-center gap-1.5 text-[#7B1120] dark:text-[#E9D9B8]">
              <Music className="w-4 h-4 text-[#C6A15B]" />
              <span>Wedding Background Music Studio</span>
            </p>
            <span
              className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                isUsingTemplateDefault
                  ? 'border-[#C6A15B]/50 bg-[#C6A15B]/15 text-[#7B5218] dark:text-[#F0D696]'
                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {hasCustomAudio
                ? 'Custom Uploaded Track'
                : isUsingTemplateDefault
                  ? `Template Default · ${template.name}`
                  : 'Customized for This Card'}
            </span>
          </div>
          <p className="text-[11px] opacity-75">
            Each wedding template keeps its own independent soundtrack. Preview, switch tracks, set volume &amp; start time, or upload your own MP3/M4A.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isUsingTemplateDefault ? (
            <button
              type="button"
              onClick={onRestoreDefault}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full border border-[#C6A15B]/50 bg-white dark:bg-[#21131B] hover:border-[#C6A15B] cursor-pointer transition-colors"
              title={`Restore ${template.name} default track (${defaultPreset.label})`}
            >
              <RotateCcw className="w-3 h-3 text-[#C6A15B]" />
              <span>Restore Default Music</span>
            </button>
          ) : null}

          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer px-3.5 py-1.5 rounded-full border border-[#C6A15B]/60 bg-white dark:bg-[#21131B]">
            <input
              type="checkbox"
              checked={musicEnabled}
              onChange={(e) => onUpdateMusic({ musicEnabled: e.target.checked })}
            />
            <span>{musicEnabled ? 'Music ON' : 'Music OFF'}</span>
          </label>
        </div>
      </div>

      {!musicEnabled ? (
        <div className="rounded-xl border border-dashed border-[#C6A15B]/40 bg-white/70 dark:bg-[#21131B]/50 p-4 text-center space-y-2">
          <p className="text-xs font-semibold opacity-80">
            Background music is currently turned OFF for <strong>{template.name}</strong>.
          </p>
          <button
            type="button"
            onClick={() => onUpdateMusic({ musicEnabled: true })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-semibold cursor-pointer"
          >
            <Music className="w-3.5 h-3.5" />
            <span>Enable Wedding Music ({defaultPreset.label})</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Live Inline Audition Player (Real MP3 Play/Pause, Mute, Volume, Timeline Scrubber) */}
          <WeddingAudioPlayer
            enabled={true}
            trackId={activePreset.id}
            templateSlug={template.slug}
            customMusicUrl={draft.musicUrl}
            customTitle={draft.musicCustomTitle}
            initialVolume={volume}
            onVolumeChange={(nextVol) => onUpdateMusic({ musicVolume: Number(nextVol.toFixed(2)) })}
            startAtSec={startAtSec}
            durationSec={draft.musicDurationSec || 0}
            variant="studio"
            accentColor="#C6A15B"
            darkSurface={false}
            showVolumeByDefault={true}
          />

          {/* Quick Music Selection Dropdown + Custom Upload Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-7">
              <label className="block text-[11px] font-semibold mb-1 opacity-80">
                Select Wedding Music Track (8 Curated Studio Tracks)
              </label>
              <select
                value={hasCustomAudio ? '__custom__' : activePreset.id}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__custom__') return;
                  onUpdateMusic({
                    musicEnabled: true,
                    musicTrack: val,
                    musicUrl: '',
                    musicCustomTitle: '',
                  });
                }}
                className="hk-input px-3 py-2.5 text-xs min-h-[42px] w-full"
              >
                {hasCustomAudio ? (
                  <option value="__custom__">
                    ★ Custom Uploaded: {draft.musicCustomTitle || 'My Wedding Audio'}
                  </option>
                ) : null}
                {CURATED_WEDDING_MUSIC_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label} — {preset.category}
                    {preset.id === defaultPreset.id ? ' (Template Default)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5 flex flex-wrap items-center gap-2">
              <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#C6A15B]/60 bg-white dark:bg-[#21131B] text-xs font-semibold cursor-pointer hover:border-[#C6A15B] min-h-[42px]">
                <Upload className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
                <span className="truncate">
                  {uploadingMusic
                    ? 'Uploading Audio...'
                    : hasCustomAudio
                      ? 'Replace Custom Audio'
                      : 'Upload Custom MP3/M4A'}
                </span>
                <input
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/mp4,audio/ogg,audio/wav,audio/x-m4a"
                  className="hidden"
                  onChange={(e) => {
                    onUploadCustomMusic(e.target.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
              {hasCustomAudio ? (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateMusic({
                      musicUrl: '',
                      musicCustomTitle: '',
                      musicTrack: defaultPreset.id,
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 text-xs font-semibold cursor-pointer hover:bg-rose-500/10 min-h-[42px]"
                  title="Remove custom audio and switch back to studio track"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* 8 Real Uploaded Wedding Music Library Cards */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold opacity-75 flex items-center gap-1.5">
              <Disc3 className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span>Studio Wedding Soundtrack Library (Click to select &amp; audition)</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {CURATED_WEDDING_MUSIC_PRESETS.map((preset) => {
                const isSelected = !hasCustomAudio && activePreset.id === preset.id;
                const isDefaultForTpl = preset.id === defaultPreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onUpdateMusic({
                        musicEnabled: true,
                        musicTrack: preset.id,
                        musicUrl: '',
                        musicCustomTitle: '',
                      })
                    }
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-[#C6A15B] bg-[#21131B] text-[#FAF7F2] shadow-md'
                        : 'border-[#C6A15B]/25 bg-white dark:bg-[#21131B]/60 hover:border-[#C6A15B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <p className="text-xs font-semibold leading-tight">{preset.label}</p>
                      {isSelected ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#E9D9B8] shrink-0" />
                      ) : null}
                    </div>
                    <p
                      className={`text-[10px] ws-font-hi mt-0.5 truncate ${
                        isSelected ? 'text-[#E9D9B8]' : 'text-[#9A6B2F] dark:text-[#C6A15B]'
                      }`}
                    >
                      {preset.labelHi}
                    </p>
                    <p
                      className={`text-[10px] mt-0.5 truncate ${
                        isSelected ? 'text-[#E9D9B8]/75' : 'opacity-65'
                      }`}
                    >
                      {preset.mood}
                    </p>
                    {isDefaultForTpl ? (
                      <span
                        className={`inline-flex items-center gap-1 mt-1.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-[#C6A15B]/25 text-[#F6DF98]'
                            : 'bg-[#C6A15B]/15 text-[#7B5218] dark:text-[#E9D9B8]'
                        }`}
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>Recommended</span>
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Volume Slider & Music Start Position Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1 border-t border-[#C6A15B]/25">
            <div className="rounded-xl border border-[#C6A15B]/25 bg-white/80 dark:bg-[#21131B]/60 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-[#C6A15B]" />
                  <span>Default Guest Volume</span>
                </span>
                <span className="font-mono text-[#9A6B2F] dark:text-[#E9D9B8]">
                  {Math.round(volume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={Math.round(volume * 100)}
                onChange={(e) =>
                  onUpdateMusic({ musicVolume: Number((Number(e.target.value) / 100).toFixed(2)) })
                }
                className="w-full accent-[#C6A15B] cursor-pointer"
                aria-label="Default wedding music volume"
              />
              <p className="text-[10px] opacity-65">
                Gentle 60%–70% recommended for a welcoming opening experience.
              </p>
            </div>

            <div className="rounded-xl border border-[#C6A15B]/25 bg-white/80 dark:bg-[#21131B]/60 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C6A15B]" />
                  <span>Music Start Position</span>
                </span>
                <span className="font-mono text-[#9A6B2F] dark:text-[#E9D9B8]">
                  {formatOffsetLabel(startAtSec)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={120}
                step={1}
                value={Math.min(120, Math.round(startAtSec))}
                onChange={(e) =>
                  onUpdateMusic({ musicStartSec: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full accent-[#C6A15B] cursor-pointer"
                aria-label="Wedding music start position in seconds"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                {[0, 15, 30, 45, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateMusic({ musicStartSec: sec })}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono border cursor-pointer ${
                      Math.round(startAtSec) === sec
                        ? 'border-[#C6A15B] bg-[#C6A15B]/20 font-bold'
                        : 'border-[#C6A15B]/25 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {formatOffsetLabel(sec)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Music Playback Start Behavior & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 opacity-80">
                Music Start Behavior
              </label>
              <select
                value={draft.musicStartMode || 'on_envelope_open'}
                onChange={(e) =>
                  onUpdateMusic({
                    musicStartMode: e.target.value as WeddingMusicStartMode,
                  })
                }
                className="hk-input px-3 py-2 text-xs min-h-[40px] w-full"
              >
                <option value="on_envelope_open">Start When Envelope / Seal Opens (Recommended)</option>
                <option value="on_scroll">Start On First Scroll</option>
                <option value="manual_only">Manual Play Button Only</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 opacity-80">
                Playback Duration
              </label>
              <select
                value={String(draft.musicDurationSec ?? 0)}
                onChange={(e) =>
                  onUpdateMusic({
                    musicDurationSec: Number(e.target.value) || 0,
                  })
                }
                className="hk-input px-3 py-2 text-xs min-h-[40px] w-full"
              >
                <option value="0">Continuous Loop (Recommended)</option>
                <option value="60">60 Seconds (Auto Fade-Out)</option>
                <option value="120">2 Minutes (Auto Fade-Out)</option>
                <option value="180">3 Minutes (Auto Fade-Out)</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

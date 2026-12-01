'use client';

import { Mic, Music, Sparkles, Wifi } from 'lucide-react';
import type { Dispatch } from 'react';

import type { NowPlayingTrack } from '@/components/vela/now-playing';

import type { SimOperations } from './use-notch-sim';
import type { SimAction } from './notch-simulator-state';
import type { SimState } from './notch-simulator-types';
import type { SimView } from './notch-simulator-view';

/** macOS menu bar across the top of the simulated desktop. */
export function SimMenuBar({
  isLight,
  batteryLevel,
  onToggleNotch,
}: {
  readonly isLight: boolean;
  readonly batteryLevel: number;
  readonly onToggleNotch: () => void;
}): React.JSX.Element {
  return (
    <div
      className={`flex h-8 shrink-0 items-center justify-between border-b px-4 font-mono text-[11px] backdrop-blur-md ${
        isLight
          ? 'border-black/10 bg-white/45 text-[#1b1d22]'
          : 'border-white/10 bg-black/55 text-white/80'
      }`}
    >
      <div className="flex items-center gap-4">
        <span className="font-sans text-sm font-semibold text-white"></span>
        <span className={`font-semibold ${isLight ? 'text-[#1b1d22]' : 'text-white'}`}>Vela</span>
        <span className={`hidden sm:inline ${isLight ? 'text-black/50' : 'text-white/50'}`}>
          File
        </span>
        <span className={`hidden sm:inline ${isLight ? 'text-black/50' : 'text-white/50'}`}>
          Edit
        </span>
        <span className={`hidden sm:inline ${isLight ? 'text-black/50' : 'text-white/50'}`}>
          View
        </span>
      </div>
      <div className={`flex items-center gap-3 ${isLight ? 'text-black/70' : 'text-white/70'}`}>
        <button
          type="button"
          onClick={onToggleNotch}
          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isLight ? 'text-sky-700 hover:bg-black/10' : 'text-sky-300 hover:bg-white/10'
          }`}
          title="Toggle Vela Hub (⌥Space)"
        >
          <Sparkles className="size-3" />
          <span className="hidden sm:inline">Vela</span>
        </button>
        <Wifi className="size-3" />
        <span>{batteryLevel}%</span>
        <span className="hidden sm:inline">Mon 16:30</span>
      </div>
    </div>
  );
}

/** Browser tab playing the current track, beside a code window. */
export function SimDesktopWindows({
  isLight,
  track,
  trackProgress,
}: {
  readonly isLight: boolean;
  readonly track: NowPlayingTrack;
  readonly trackProgress: number;
}): React.JSX.Element {
  return (
    <div className="mx-auto mt-12 grid w-full max-w-5xl flex-1 content-start grid-cols-[minmax(0,1fr)] gap-4 px-4 pb-6 pt-16 sm:px-8 lg:grid-cols-2">
      <div
        aria-hidden="true"
        className={`overflow-hidden rounded-xl border shadow-xl backdrop-blur-sm ${
          isLight
            ? 'border-black/10 bg-white/75 text-[#2a2d34]'
            : 'border-white/10 bg-[#1d2028]/80 text-slate-200'
        }`}
      >
        <div
          className={`flex h-8 items-center gap-1.5 px-3 text-[11px] ${isLight ? 'bg-[#f1f2f5]' : 'bg-[#262a33]'}`}
        >
          <span className="size-2.5 rounded-full bg-red-500/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-2 min-w-0 flex-1 truncate rounded-md bg-black/10 px-2.5 py-0.5 font-mono">
            {track.pageUrl}
          </span>
        </div>
        <div
          className="relative aspect-video max-h-44 w-full"
          style={{ background: track.videoGradient }}
        >
          <div
            className="absolute inset-x-0 bottom-0 h-1 bg-white/30"
            style={{
              background: `linear-gradient(90deg, #ef4444 ${trackProgress * 100}%, rgba(255,255,255,0.3) 0)`,
            }}
          />
        </div>
        <div className="truncate px-3 py-2 text-xs">
          {track.title} · {track.artist}
        </div>
      </div>

      <div
        className={`rounded-xl border p-4 shadow-xl backdrop-blur-sm ${
          isLight ? 'border-black/10 bg-white/75' : 'border-white/10 bg-[#0d1117]/80'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b pb-2.5 ${isLight ? 'border-black/10' : 'border-white/10'}`}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="size-2.5 shrink-0 rounded-full bg-red-500/80" />
            <span className="size-2.5 shrink-0 rounded-full bg-amber-400/80" />
            <span className="size-2.5 shrink-0 rounded-full bg-emerald-500/80" />
            <span
              className={`ml-2 truncate font-mono text-[11px] ${isLight ? 'text-black/60' : 'text-white/55'}`}
            >
              VelaStore.swift
            </span>
          </div>
          <span
            className={`shrink-0 font-mono text-[10px] ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
          >
            47/47 passing
          </span>
        </div>
        <pre
          className={`mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed ${
            isLight ? 'text-slate-700' : 'text-slate-300/85'
          }`}
        >
          {`// Try the Vela Notch at the top of this screen ↑
// • ⌥Space (or click the notch) expands / collapses it
// • Click the music wings (or "Now Playing") for the card
// • ⌥D tests on-device Voice Dictation + AI Polish
// • "Plug In Charger" / "Low Battery" test Full-Notch Fill`}
        </pre>
      </div>
    </div>
  );
}

/** Bottom row of demo triggers plus the live feedback toast. */
export function SimControlBar({
  state,
  view,
  dispatch,
  ops,
}: {
  readonly state: SimState;
  readonly view: SimView;
  readonly dispatch: Dispatch<SimAction>;
  readonly ops: SimOperations;
}): React.JSX.Element {
  const { mode } = state.ui;
  const { dictation } = state;
  const { settings } = state.music;
  return (
    <div className="relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/65 px-4 py-2.5 backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={ops.toggleNotch}
          className="rounded-md border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-white transition-colors hover:bg-white/20"
        >
          {mode === 'expanded' ? 'Collapse Notch (Esc)' : 'Open Notch (⌥Space)'}
        </button>
        <button
          type="button"
          onClick={ops.toggleDictation}
          className="inline-flex items-center gap-1 rounded-md border border-violet-400/35 bg-violet-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-violet-200 transition-colors hover:bg-violet-400/25"
        >
          <Mic className="size-3" />
          {dictation.active && dictation.phase === 'listening'
            ? 'Finish Dictation (⌥D)'
            : 'Voice Dictation (⌥D)'}
        </button>
        <button
          type="button"
          onClick={() =>
            ops.showApproval(
              'subagent',
              view.musicShown
                ? settings.style === 'bubble'
                  ? 'The agent gets the notch. Music stays in its bubble.'
                  : 'Agent alerts take over the notch. Music comes back afterwards.'
                : undefined,
            )
          }
          className="rounded-md border border-amber-400/35 bg-amber-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-400/25"
        >
          Subagent Approval
        </button>
        <button
          type="button"
          onClick={() => ops.showApproval('expired')}
          className="rounded-md border border-white/25 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-white/80 transition-colors hover:bg-white/20"
        >
          Expired Approval
        </button>
        <button
          type="button"
          onClick={ops.openNowPlaying}
          data-np-keep=""
          className="inline-flex items-center gap-1 rounded-md border border-pink-400/35 bg-pink-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-pink-200 transition-colors hover:bg-pink-400/25"
        >
          <Music className="size-3" aria-hidden="true" />
          Now Playing
        </button>
        <button
          type="button"
          onClick={() => ops.startBattery(100, true)}
          className="rounded-md border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-200 transition-colors hover:bg-emerald-400/25"
        >
          Plug In Charger (100%)
        </button>
        <button
          type="button"
          onClick={() => ops.startBattery(14, false)}
          className="rounded-md border border-red-400/35 bg-red-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-red-200 transition-colors hover:bg-red-400/25"
        >
          Low Battery (14%)
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'notch/open-appearance' })}
          className="rounded-md border border-sky-400/35 bg-sky-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-sky-200 transition-colors hover:bg-sky-400/25"
        >
          Test Shapes &amp; Resize
        </button>
      </div>

      {state.toast ? (
        <span className="font-mono text-[11px] text-emerald-300">{state.toast}</span>
      ) : (
        <span className="font-mono text-[10.5px] text-white/45">
          Hover the closed notch for Hover Peek · ⌥Space Toggle · ←/→ Tabs · ⌘↩/⌘⌫ Approve/Deny ·
          Esc Close
        </span>
      )}
    </div>
  );
}

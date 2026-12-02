'use client';

import { useEffect, useReducer, useRef } from 'react';

export type NowPlayingStyle = 'wings' | 'bubble';
export type WingLayout = 'split' | 'left' | 'right';
export type PlayingIndicator = 'moving' | 'still' | 'glyph';
export type DesktopAppearance = 'light' | 'dark';

export interface NowPlayingSettings {
  readonly style: NowPlayingStyle;
  readonly layout: WingLayout;
  readonly indicator: PlayingIndicator;
}

export interface NowPlayingTrack {
  readonly title: string;
  readonly artist: string;
  readonly durationSec: number;
  readonly startSec: number;
  readonly accent: string;
  readonly accent2: string;
  readonly appLabel: string;
  readonly sourceLabel: string;
  readonly sourceGlyph: string;
  readonly sourceColor: string;
  readonly hostApp: string;
  readonly pageUrl: string;
  readonly videoGradient: string;
}

// All titles, artists and apps are fictional; source chips are generic colored squares.
export const NOW_PLAYING_TRACKS: readonly NowPlayingTrack[] = [
  {
    title: 'Midnight Compile',
    artist: 'Night Shift FM',
    durationSec: 225,
    startSec: 72,
    accent: '#f97316',
    accent2: '#4c1d95',
    appLabel: 'Video',
    sourceLabel: 'Video site · Browser tab',
    sourceGlyph: '▶',
    sourceColor: '#e11d2e',
    hostApp: 'Browser',
    pageUrl: 'videos.example/watch?v=midnight-compile',
    videoGradient: 'linear-gradient(135deg,#2a1b5e,#c2410c 55%,#fbbf24)',
  },
  {
    title: 'Paper Planes Over Pune',
    artist: 'Monsoon Theory',
    durationSec: 198,
    startSec: 24,
    accent: '#22c55e',
    accent2: '#0e7490',
    appLabel: 'Streamer',
    sourceLabel: 'Streaming app',
    sourceGlyph: 'S',
    sourceColor: '#16a34a',
    hostApp: 'Streamer',
    pageUrl: 'streamer.example/track/paper-planes',
    videoGradient: 'linear-gradient(135deg,#064e3b,#0e7490 55%,#86efac)',
  },
  {
    title: 'Glass Harbor',
    artist: 'Low Tide Ensemble',
    durationSec: 254,
    startSec: 110,
    accent: '#ec4899',
    accent2: '#3b82f6',
    appLabel: 'Player',
    sourceLabel: 'Music player',
    sourceGlyph: '♪',
    sourceColor: '#f43f5e',
    hostApp: 'Player',
    pageUrl: 'player.example/album/glass-harbor',
    videoGradient: 'linear-gradient(135deg,#1e3a8a,#db2777 55%,#fbcfe8)',
  },
];

export function formatTrackTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

interface PlaybackState {
  readonly index: number;
  readonly positions: readonly number[];
  readonly playing: boolean;
  readonly wingsHidden: boolean;
}

type PlaybackAction =
  | { readonly type: 'tick' }
  | { readonly type: 'select'; readonly index: number }
  | { readonly type: 'next' }
  | { readonly type: 'prev' }
  | { readonly type: 'seek'; readonly seconds: number }
  | { readonly type: 'setPlaying'; readonly playing: boolean }
  | { readonly type: 'hideWings' };

const TRACK_COUNT = NOW_PLAYING_TRACKS.length;

function trackAt(index: number): NowPlayingTrack {
  return NOW_PLAYING_TRACKS[((index % TRACK_COUNT) + TRACK_COUNT) % TRACK_COUNT] as NowPlayingTrack;
}

function withPosition(positions: readonly number[], index: number, seconds: number): readonly number[] {
  return positions.map((p, i) => (i === index ? seconds : p));
}

function playbackReducer(state: PlaybackState, action: PlaybackAction): PlaybackState {
  switch (action.type) {
    case 'tick': {
      if (!state.playing) return state;
      const next = (state.positions[state.index] ?? 0) + 1;
      if (next >= trackAt(state.index).durationSec) {
        return playbackReducer(state, { type: 'next' });
      }
      return { ...state, positions: withPosition(state.positions, state.index, next) };
    }
    case 'select':
      return {
        ...state,
        index: action.index,
        playing: true,
        wingsHidden: false,
      };
    case 'next': {
      const index = (state.index + 1) % TRACK_COUNT;
      return {
        index,
        positions: withPosition(state.positions, index, 0),
        playing: true,
        wingsHidden: false,
      };
    }
    case 'prev': {
      if ((state.positions[state.index] ?? 0) > 3) {
        return { ...state, positions: withPosition(state.positions, state.index, 0) };
      }
      const index = (state.index - 1 + TRACK_COUNT) % TRACK_COUNT;
      return {
        index,
        positions: withPosition(state.positions, index, 0),
        playing: true,
        wingsHidden: false,
      };
    }
    case 'seek': {
      const max = trackAt(state.index).durationSec;
      const seconds = Math.min(max - 1, Math.max(0, action.seconds));
      return { ...state, positions: withPosition(state.positions, state.index, seconds) };
    }
    case 'setPlaying':
      return { ...state, playing: action.playing, wingsHidden: false };
    case 'hideWings':
      return state.playing ? state : { ...state, wingsHidden: true };
    default:
      return state;
  }
}

/** Demo-speed version of the app's 30 s "hide wings after pause" delay. */
const WINGS_HIDE_DELAY_MS = 5000;

export interface NowPlayingController {
  readonly track: NowPlayingTrack;
  readonly index: number;
  readonly position: number;
  readonly playing: boolean;
  readonly wingsHidden: boolean;
  readonly togglePlay: () => void;
  readonly setPlaying: (playing: boolean) => void;
  readonly next: () => void;
  readonly prev: () => void;
  readonly select: (index: number) => void;
  readonly seek: (seconds: number) => void;
}

export function useNowPlaying(): NowPlayingController {
  const [state, dispatch] = useReducer(playbackReducer, undefined, (): PlaybackState => ({
    index: 0,
    positions: NOW_PLAYING_TRACKS.map((t) => t.startSec),
    playing: true,
    wingsHidden: false,
  }));

  useEffect(() => {
    if (!state.playing) return;
    const id = window.setInterval(() => dispatch({ type: 'tick' }), 1000);
    return () => window.clearInterval(id);
  }, [state.playing]);

  useEffect(() => {
    if (state.playing || state.wingsHidden) return;
    const id = window.setTimeout(() => dispatch({ type: 'hideWings' }), WINGS_HIDE_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [state.playing, state.wingsHidden]);

  return {
    track: trackAt(state.index),
    index: state.index,
    position: state.positions[state.index] ?? 0,
    playing: state.playing,
    wingsHidden: state.wingsHidden,
    togglePlay: () => dispatch({ type: 'setPlaying', playing: !state.playing }),
    setPlaying: (playing) => dispatch({ type: 'setPlaying', playing }),
    next: () => dispatch({ type: 'next' }),
    prev: () => dispatch({ type: 'prev' }),
    select: (index) => dispatch({ type: 'select', index }),
    seek: (seconds) => dispatch({ type: 'seek', seconds }),
  };
}

/* ------------------------------------------------------------------ */
/* Notch pieces (rendered on the black notch)                          */
/* ------------------------------------------------------------------ */

function MiniArt({ track }: { readonly track: NowPlayingTrack }): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className="size-5 shrink-0 rounded-[5px] ring-[0.5px] ring-inset ring-white/15"
      style={{ background: `linear-gradient(135deg, ${track.accent}, ${track.accent2})` }}
    />
  );
}

function PlayingBars({
  track,
  indicator,
  playing,
}: {
  readonly track: NowPlayingTrack;
  readonly indicator: PlayingIndicator;
  readonly playing: boolean;
}): React.JSX.Element {
  if (indicator === 'glyph') {
    return (
      <span aria-hidden="true" className="text-sm leading-none" style={{ color: track.accent, filter: 'brightness(1.3)' }}>
        {playing ? '♪' : '❚❚'}
      </span>
    );
  }
  const stillHeights = ['45%', '90%', '60%', '75%'];
  const durations = ['1s', '0.7s', '1.15s', '0.85s'];
  return (
    <span aria-hidden="true" className="flex h-3.5 items-end gap-0.5">
      {stillHeights.map((height, i) => (
        <i
          key={height + String(i)}
          className={`w-[3px] rounded-[1.5px] ${indicator === 'moving' && playing ? 'vela-eq-bar' : ''}`}
          style={{
            background: track.accent,
            filter: 'brightness(1.25)',
            height: !playing ? '20%' : indicator === 'moving' ? undefined : height,
            opacity: playing ? 1 : 0.6,
            animationDuration: durations[i],
          }}
        />
      ))}
    </span>
  );
}

/** The two music wings shown in the idle notch row, either side of the camera. */
export function MusicWings({
  track,
  layout,
  indicator,
  playing,
}: {
  readonly track: NowPlayingTrack;
  readonly layout: WingLayout;
  readonly indicator: PlayingIndicator;
  readonly playing: boolean;
}): React.JSX.Element {
  const bars = <PlayingBars track={track} indicator={indicator} playing={playing} />;
  return (
    <div className="flex h-9 w-full items-center justify-between px-3.5">
      <span className="flex items-center gap-2">
        {layout !== 'right' && <MiniArt track={track} />}
        {layout === 'left' && bars}
      </span>
      <span className="flex items-center gap-2">
        {layout === 'right' && (
          <>
            {bars}
            <MiniArt track={track} />
          </>
        )}
        {layout === 'split' && bars}
      </span>
    </div>
  );
}

/** Black circle beside the notch with round artwork and a progress ring. */
export function MusicBubble({
  track,
  progress,
  visible,
  side,
  expanded,
  onClick,
  onHoverChange,
}: {
  readonly track: NowPlayingTrack;
  readonly progress: number;
  readonly visible: boolean;
  readonly side: 'left' | 'right';
  readonly expanded: boolean;
  readonly onClick: () => void;
  /** Pointer entered / left the bubble (mouse only is the caller's concern). */
  readonly onHoverChange?: (hovering: boolean, pointerType: string) => void;
}): React.JSX.Element {
  const circumference = 2 * Math.PI * 14;
  return (
    <button
      type="button"
      data-np-keep=""
      onClick={onClick}
      onPointerEnter={(e) => onHoverChange?.(true, e.pointerType)}
      onPointerLeave={(e) => onHoverChange?.(false, e.pointerType)}
      aria-label={`Now Playing bubble: ${track.title} by ${track.artist}`}
      aria-expanded={expanded}
      tabIndex={visible ? 0 : -1}
      className={`absolute top-1 grid size-[30px] place-items-center rounded-full bg-black transition-[opacity,transform] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 motion-reduce:scale-100 ${
        side === 'right' ? 'left-full ml-1.5' : 'right-full mr-1.5'
      } ${visible ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-50 opacity-0'}`}
    >
      <span
        aria-hidden="true"
        className="size-5 rounded-full"
        style={{ background: `linear-gradient(135deg, ${track.accent}, ${track.accent2})` }}
      />
      <svg viewBox="0 0 30 30" aria-hidden="true" className="absolute inset-0 size-[30px] -rotate-90">
        <circle cx="15" cy="15" r="14" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
        <circle
          cx="15"
          cy="15"
          r="14"
          fill="none"
          stroke={track.accent}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          style={{ filter: 'brightness(1.25)' }}
        />
      </svg>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Liquid Glass card                                                   */
/* ------------------------------------------------------------------ */

const GLASS = {
  light: {
    fill: 'rgba(255,255,255,0.42)',
    edge: 'rgba(255,255,255,0.7)',
    hi: 'rgba(255,255,255,0.95)',
    lo: 'rgba(0,0,0,0.06)',
    fg: '#111318',
    sub: 'rgba(17,19,24,0.6)',
    track: 'rgba(17,19,24,0.14)',
    shadow: '0 18px 50px rgba(30,40,70,0.28)',
  },
  dark: {
    fill: 'rgba(30,32,40,0.38)',
    edge: 'rgba(255,255,255,0.16)',
    hi: 'rgba(255,255,255,0.28)',
    lo: 'rgba(0,0,0,0.4)',
    fg: '#f5f6f8',
    sub: 'rgba(245,246,248,0.62)',
    track: 'rgba(255,255,255,0.18)',
    shadow: '0 18px 50px rgba(0,0,0,0.55)',
  },
} as const;

function Scrubber({
  position,
  duration,
  onSeek,
}: {
  readonly position: number;
  readonly duration: number;
  readonly onSeek: (seconds: number) => void;
}): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null);

  function seekFromPointer(clientX: number): void {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onSeek(ratio * duration);
  }

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Playback position"
      aria-valuemin={0}
      aria-valuemax={duration}
      aria-valuenow={Math.floor(position)}
      aria-valuetext={`${formatTrackTime(position)} of ${formatTrackTime(duration)}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        seekFromPointer(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) seekFromPointer(e.clientX);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          onSeek(position + 5);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          onSeek(position - 5);
        } else if (e.key === 'Home') {
          e.preventDefault();
          onSeek(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          onSeek(duration - 1);
        }
      }}
      className="group flex h-6 cursor-pointer touch-none items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
    >
      <div className="relative h-[5px] w-full rounded-full transition-[height] group-hover:h-[7px]" style={{ background: 'var(--np-track)' }}>
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${(position / duration) * 100}%`, background: 'var(--np-fg)' }}
        />
      </div>
    </div>
  );
}

function ControlButton({
  label,
  big,
  onClick,
  children,
}: {
  readonly label: string;
  readonly big?: boolean;
  readonly onClick: () => void;
  readonly children: React.ReactNode;
}): React.JSX.Element {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid place-items-center rounded-full transition-[transform,background-color] hover:bg-[rgba(127,127,127,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 active:scale-90 motion-reduce:active:scale-100 ${
        big ? 'size-[54px] border' : 'size-11'
      }`}
      style={
        big
          ? {
              background: 'rgba(127,127,127,0.14)',
              borderColor: 'var(--np-edge)',
              boxShadow: 'inset 0 1px 0 var(--np-hi)',
            }
          : undefined
      }
    >
      {children}
    </button>
  );
}

export function NowPlayingCard({
  open,
  desk,
  controller,
  onSourceClick,
  onHoverChange,
  onInteract,
}: {
  readonly open: boolean;
  readonly desk: DesktopAppearance;
  readonly controller: NowPlayingController;
  readonly onSourceClick: () => void;
  /** Pointer entered / left the card, so a hover-opened card can stay while it is used. */
  readonly onHoverChange?: (hovering: boolean, pointerType: string) => void;
  /** Any press inside the card: it should stay open from now on. */
  readonly onInteract?: () => void;
}): React.JSX.Element {
  const { track, position, playing } = controller;
  const g = GLASS[desk];
  const cssVars = {
    '--np-fg': g.fg,
    '--np-sub': g.sub,
    '--np-track': g.track,
    '--np-edge': g.edge,
    '--np-hi': g.hi,
  } as React.CSSProperties;

  return (
    <div
      data-np-keep=""
      role="dialog"
      aria-label="Now Playing"
      onPointerEnter={(e) => onHoverChange?.(true, e.pointerType)}
      onPointerLeave={(e) => onHoverChange?.(false, e.pointerType)}
      onPointerDownCapture={onInteract}
      inert={!open}
      className={`absolute left-1/2 top-12 z-40 w-[min(384px,calc(100%-32px))] -translate-x-1/2 rounded-[28px] border p-4 backdrop-blur-[26px] backdrop-saturate-[1.9] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.2,1.25,0.35,1)] motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:duration-150 ${
        open ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-3.5 scale-90 opacity-0'
      }`}
      style={{
        ...cssVars,
        transformOrigin: '50% 0',
        color: g.fg,
        background: `linear-gradient(160deg, color-mix(in oklab, ${track.accent} 22%, transparent), color-mix(in oklab, ${track.accent2} 10%, transparent) 70%), ${g.fill}`,
        borderColor: g.edge,
        boxShadow: `inset 0 1px 0 ${g.hi}, inset 0 -1px 0 ${g.lo}, ${g.shadow}`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light"
        style={{
          background:
            'linear-gradient(115deg, rgba(255,255,255,0.35) 0, rgba(255,255,255,0) 28%, rgba(255,255,255,0) 72%, rgba(255,255,255,0.12) 100%)',
        }}
      />
      <div className="relative flex items-center gap-3.5">
        <div
          aria-hidden="true"
          className="relative size-16 shrink-0 overflow-hidden rounded-[14px]"
          style={{
            background: `linear-gradient(135deg, ${track.accent}, ${track.accent2})`,
            boxShadow: `0 6px 18px color-mix(in oklab, ${track.accent} 45%, transparent)`,
          }}
        >
          <span className="absolute -bottom-[18%] -right-[18%] size-[70%] rounded-full bg-white/20" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15.5px] font-semibold tracking-tight">{track.title}</div>
          <div className="truncate text-[13px]" style={{ color: 'var(--np-sub)' }}>
            {track.artist}
          </div>
          <button
            type="button"
            onClick={onSourceClick}
            title="In the app this brings the playing app to the front"
            className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full bg-[rgba(127,127,127,0.14)] py-0.5 pl-[3px] pr-2 text-[11.5px] transition-colors hover:bg-[rgba(127,127,127,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
            style={{ color: 'var(--np-sub)' }}
          >
            <span
              aria-hidden="true"
              className="grid size-4 shrink-0 place-items-center rounded-[4px] text-[9px] font-bold text-white"
              style={{ background: track.sourceColor }}
            >
              {track.sourceGlyph}
            </span>
            <span className="truncate">{track.sourceLabel} ↗</span>
          </button>
        </div>
      </div>

      <div className="relative mt-3">
        <Scrubber position={position} duration={track.durationSec} onSeek={controller.seek} />
        <div
          className="flex justify-between text-[11px] tabular-nums"
          style={{ color: 'var(--np-sub)' }}
        >
          <span>{formatTrackTime(position)}</span>
          <span>-{formatTrackTime(track.durationSec - position)}</span>
        </div>
      </div>

      <div className="relative mt-1 flex items-center justify-center gap-5">
        <ControlButton label="Previous track" onClick={controller.prev}>
          <svg viewBox="0 0 24 24" className="size-[22px] fill-current" aria-hidden="true">
            <path d="M6 5h2v14H6zM20 5v14L9 12z" />
          </svg>
        </ControlButton>
        <ControlButton label={playing ? 'Pause' : 'Play'} big onClick={controller.togglePlay}>
          <svg viewBox="0 0 24 24" className="size-[26px] fill-current" aria-hidden="true">
            {playing ? <path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" /> : <path d="M7 4.5v15l13-7.5z" />}
          </svg>
        </ControlButton>
        <ControlButton label="Next track" onClick={controller.next}>
          <svg viewBox="0 0 24 24" className="size-[22px] fill-current" aria-hidden="true">
            <path d="M16 5h2v14h-2zM4 5v14l11-7z" />
          </svg>
        </ControlButton>
      </div>

      <div
        role="group"
        aria-label="Apps playing audio"
        className="relative mt-2 flex flex-wrap items-center justify-center gap-1.5"
      >
        {NOW_PLAYING_TRACKS.map((t, i) => (
          <button
            key={t.title}
            type="button"
            aria-pressed={i === controller.index}
            aria-label={`Switch to ${t.sourceLabel}`}
            onClick={() => controller.select(i)}
            className={`inline-flex items-center gap-1.5 rounded-full py-0.5 pl-[3px] pr-2 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
              i === controller.index
                ? 'bg-[rgba(127,127,127,0.28)] font-semibold'
                : 'bg-[rgba(127,127,127,0.10)] hover:bg-[rgba(127,127,127,0.2)]'
            }`}
            style={{ color: i === controller.index ? 'var(--np-fg)' : 'var(--np-sub)' }}
          >
            <span
              aria-hidden="true"
              className="grid size-4 place-items-center rounded-[4px] text-[9px] font-bold text-white"
              style={{ background: t.sourceColor }}
            >
              {t.sourceGlyph}
            </span>
            {t.appLabel}
          </button>
        ))}
      </div>
    </div>
  );
}

'use client';

import { BellOff, Clock3, Repeat } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { OptionCard, Segmented } from '@/components/vela/now-playing-options';
import { HOVER_OPTIONS } from '@/components/vela/notch-simulator-config';
import type { HoverMode } from '@/components/vela/notch-simulator-types';

/* ------------------------------------------------------------------ */
/* Shared types and helpers for the v1.9 simulator features            */
/* ------------------------------------------------------------------ */

export type PeekScenario = 'approval' | 'working' | 'music' | 'last' | 'idle';
export type ApprovalKind = 'subagent' | 'expired';

export interface PeekText {
  readonly left: string;
  readonly right: string;
}

export interface SimSession {
  readonly id: string;
  readonly name: string;
  readonly accent: string;
  /** Seconds relative to the demo clock at load (negative = started earlier). */
  readonly startedAt: number;
  readonly working: boolean;
}

export const SIM_SESSIONS: readonly SimSession[] = [
  { id: 'cc', name: 'Claude Code', accent: '#E07B54', startedAt: -170, working: true },
  { id: 'cx', name: 'Codex', accent: '#34D399', startedAt: -45, working: true },
  { id: 'ag', name: 'Antigravity', accent: '#6EA8FF', startedAt: 0, working: false },
];

/** The demo clock runs this many times faster than real time so minutes visibly tick. */
export const SIM_CLOCK_SPEED = 15;
export const SNOOZE_SECONDS = 600;

const PEEK_PADDING_PX = 24;
const PEEK_MIN_WING_PX = 90;
const PEEK_MAX_WING_PX = 220;
export const CAMERA_WIDTH_PX = 138;

/** "working · 3m" style label for a turn that started `elapsedSeconds` ago. */
export function formatTurn(elapsedSeconds: number): string {
  const safe = Math.max(0, Math.floor(elapsedSeconds));
  return safe < 60 ? `${safe}s` : `${Math.floor(safe / 60)}m`;
}

export function sessionStatus(session: SimSession, clock: number): string {
  return session.working ? `working · ${formatTurn(clock - session.startedAt)}` : 'idle';
}

export function peekWingWidth(leftPx: number, rightPx: number): number {
  const wanted = Math.ceil(Math.max(leftPx, rightPx)) + PEEK_PADDING_PX;
  return Math.min(PEEK_MAX_WING_PX, Math.max(PEEK_MIN_WING_PX, wanted));
}

/** Accelerated demo clock in seconds; pauses while the tab is hidden. */
export function useSimClock(): number {
  const [seconds, setSeconds] = useState<number>(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') setSeconds((s) => s + SIM_CLOCK_SPEED);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  return seconds;
}

/** Follows the OS "Reduce Motion" setting live. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (): void => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/* Hover Peek                                                          */
/* ------------------------------------------------------------------ */

/**
 * Invisible copy of both peek strings used to measure their real rendered width, so both wings
 * can be sized to max(left, right) + padding (clamped 90-220px) like the app does.
 */
export function PeekMeasurer({
  text,
  onWing,
}: {
  readonly text: PeekText;
  readonly onWing: (wingPx: number) => void;
}): React.JSX.Element {
  const leftRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const left = leftRef.current?.getBoundingClientRect().width ?? 0;
    const right = rightRef.current?.getBoundingClientRect().width ?? 0;
    onWing(peekWingWidth(left, right));
  }, [text.left, text.right, onWing]);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none invisible absolute left-0 top-0 -z-10 whitespace-nowrap text-[11px] font-semibold"
    >
      <span ref={leftRef} className="inline-block">
        {text.left}
      </span>
      <span ref={rightRef} className="inline-block">
        {text.right}
      </span>
    </div>
  );
}

/** Split line around the camera: left text hugs the camera, right text starts after it. */
export function HoverPeekRow({ text }: { readonly text: PeekText }): React.JSX.Element {
  return (
    <div
      className="vela-peek-in grid h-9 w-full items-center"
      style={{ gridTemplateColumns: `minmax(0,1fr) ${CAMERA_WIDTH_PX}px minmax(0,1fr)` }}
    >
      <span className="truncate pr-2 text-right text-[11px] font-semibold text-white">
        {text.left}
      </span>
      <span aria-hidden="true" />
      <span className="truncate pl-2 text-left text-[11px] font-medium text-white/65">
        {text.right}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Haptic stand-in                                                     */
/* ------------------------------------------------------------------ */

export function HapticPulse({
  tick,
  radiusClass,
}: {
  readonly tick: number;
  readonly radiusClass: string;
}): React.JSX.Element | null {
  if (tick === 0) return null;
  return (
    <>
      <span
        key={`ring-${tick}`}
        aria-hidden="true"
        className={`vela-haptic-tick pointer-events-none absolute inset-0 z-40 ${radiusClass}`}
      />
      <span
        key={`label-${tick}`}
        aria-hidden="true"
        className="vela-haptic-tick pointer-events-none absolute left-1/2 top-full z-40 mt-1 -translate-x-1/2 rounded-full bg-sky-400/20 px-1.5 font-mono text-[9px] text-sky-200"
      >
        tick
      </span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Activity tab: live sessions + grouped alert with Snooze             */
/* ------------------------------------------------------------------ */

export function SessionsPanel({ clock }: { readonly clock: number }): React.JSX.Element {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-semibold text-white">Live sessions</span>
        <span className="font-mono text-white/40">turn timers · {SIM_CLOCK_SPEED}× demo speed</span>
      </div>
      <ul className="mt-1.5 space-y-1">
        {SIM_SESSIONS.map((session) => (
          <li key={session.id} className="flex items-center justify-between gap-2 text-[11px]">
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ background: session.accent, opacity: session.working ? 1 : 0.4 }}
              />
              <span className="truncate font-semibold" style={{ color: session.accent }}>
                {session.name}
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-white/70">
              {session.working && <Clock3 className="size-2.5" aria-hidden="true" />}
              {sessionStatus(session, clock)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AlertGroup({
  count,
  snoozeLeftSeconds,
  onSnooze,
  onResume,
  onRepeat,
}: {
  readonly count: number;
  /** Seconds left on the snooze, or 0 when the alert is live. */
  readonly snoozeLeftSeconds: number;
  readonly onSnooze: () => void;
  readonly onResume: () => void;
  readonly onRepeat: () => void;
}): React.JSX.Element {
  const snoozed = snoozeLeftSeconds > 0;
  return (
    <div
      className={`rounded-xl border p-2.5 ${
        snoozed ? 'border-white/10 bg-white/[0.03]' : 'border-amber-400/30 bg-amber-400/[0.07]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px]">
            <span className="font-semibold text-emerald-300">Codex</span>
            {count > 1 && (
              <span
                className="rounded-full bg-white/15 px-1.5 font-mono font-semibold text-white"
                aria-label={`${count} repeats`}
              >
                ×{count}
              </span>
            )}
            <span className="text-white/40">{snoozed ? 'snoozed' : 'just now'}</span>
          </div>
          <div
            className={`mt-0.5 truncate text-xs font-semibold ${snoozed ? 'text-white/50' : 'text-white'}`}
          >
            Rate limit reached (HTTP 429)
          </div>
          <div className="truncate text-[11px] text-white/55">
            {snoozed
              ? `Snoozed · back in ${formatTurn(snoozeLeftSeconds)}`
              : 'Repeated alerts collapse into one row.'}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {snoozed ? (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80 transition-colors hover:bg-white/15"
            >
              Unsnooze
            </button>
          ) : (
            <button
              type="button"
              onClick={onSnooze}
              className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-semibold text-amber-200 transition-colors hover:bg-amber-400/30"
            >
              <BellOff className="size-2.5" aria-hidden="true" />
              Snooze 10m
            </button>
          )}
          <button
            type="button"
            onClick={onRepeat}
            className="inline-flex items-center gap-1 text-[10px] text-white/55 transition-colors hover:text-white"
          >
            <Repeat className="size-2.5" aria-hidden="true" />
            Simulate repeat
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Options panel                                                       */
/* ------------------------------------------------------------------ */

const PEEK_SCENARIOS: readonly { readonly value: PeekScenario; readonly label: string }[] = [
  { value: 'approval', label: 'Approval' },
  { value: 'working', label: 'Working' },
  { value: 'music', label: 'Music' },
  { value: 'last', label: 'Last event' },
  { value: 'idle', label: 'Idle' },
];

export function VelaV19Options({
  hoverMode,
  scenario,
  haptics,
  reducedMotion,
  onHoverMode,
  onScenario,
  onHaptics,
  onPreview,
}: {
  readonly hoverMode: HoverMode;
  readonly scenario: PeekScenario;
  readonly haptics: boolean;
  readonly reducedMotion: boolean;
  readonly onHoverMode: (next: HoverMode) => void;
  readonly onScenario: (next: PeekScenario) => void;
  readonly onHaptics: (next: boolean) => void;
  readonly onPreview: () => void;
}): React.JSX.Element {
  return (
    <section
      aria-label="On Hover and v1.9 options"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      <OptionCard
        title="On Hover"
        note={`${HOVER_OPTIONS.find((o) => o.id === hoverMode)?.note ?? ''} On touch screens, use Preview.`}
      >
        <Segmented<HoverMode>
          label="On Hover"
          value={hoverMode}
          onChange={onHoverMode}
          options={HOVER_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
        />
        <button
          type="button"
          onClick={onPreview}
          disabled={hoverMode !== 'peek'}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-left text-xs transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          Preview the Peek for 4 s
        </button>
      </OptionCard>
      <OptionCard
        title="Peek scenario"
        note="What the left and right wings say. Working ticks live; Music follows the current track."
      >
        <Segmented<PeekScenario>
          label="Peek scenario"
          value={scenario}
          onChange={onScenario}
          options={PEEK_SCENARIOS}
        />
      </OptionCard>
      <OptionCard
        title="Haptics (visual stand-in)"
        note="Macs give a real trackpad tick on Allow, Deny and expand. A browser can't, so the notch flashes instead."
      >
        <Segmented<'on' | 'off'>
          label="Haptics"
          value={haptics ? 'on' : 'off'}
          onChange={(v) => onHaptics(v === 'on')}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </OptionCard>
      <p className="text-xs leading-snug text-muted-foreground sm:col-span-2 lg:col-span-3">
        Reduce Motion follows your system setting (currently{' '}
        <strong>{reducedMotion ? 'on: crossfades, no springs' : 'off'}</strong>). The demo clock
        runs {SIM_CLOCK_SPEED}× faster than real time so turn timers and Snooze are easy to watch.
      </p>
    </section>
  );
}

'use client';

import * as React from 'react';
import { Pause, SkipBack, SkipForward } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  SceneDesk,
  SceneRail,
  SceneStepper,
  usePinnedStep,
  type SceneStep,
} from './vela-scene-kit';

const STEPS: readonly SceneStep[] = [
  {
    id: 'idle',
    nav: 'Approach',
    title: 'The notch stays the same size.',
    body: 'Hover no longer widens the notch by default, so it stops crowding your menu bar items.',
  },
  {
    id: 'rest',
    nav: 'Rest',
    title: 'Rest the pointer for ~200 ms.',
    body: 'On Hover has three modes: Expand (default), Peek for the wider split line, and Off. Expand waits a beat so a pass-through never triggers it.',
  },
  {
    id: 'open',
    nav: 'Opens',
    title: 'The hub opens exactly like a click.',
    body: 'Same animation, same tab. It closes 400 ms after you leave, unless you clicked, typed, opened a drawer or an approval is pending. It never steals focus from your app.',
  },
  {
    id: 'music',
    nav: 'Music',
    title: 'Hover the music wings and the player drops.',
    body: 'Rest on the Now Playing wings or the separate bubble and the card drops down. It closes 400 ms after you leave; click the wings to keep it open.',
  },
];

/** Pointer position per step, as CSS left/top inside the stage. */
const CURSOR: readonly { readonly left: string; readonly top: string }[] = [
  { left: '86%', top: '190px' },
  { left: '50%', top: '16px' },
  { left: '56%', top: '70px' },
  { left: 'calc(50% - 108px)', top: '16px' },
];

function Cursor({ step }: { readonly step: number }): React.JSX.Element {
  const pos = CURSOR[step] ?? CURSOR[0];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-30 transition-[left,top] duration-700 ease-out motion-reduce:transition-none"
      style={{ left: pos?.left, top: pos?.top }}
    >
      <svg viewBox="0 0 24 24" className="size-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
        <path
          d="M5 3l14 8-6 1.5L10 19z"
          fill="#fff"
          stroke="#000"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
      {step === 1 && (
        <span className="absolute left-5 top-4 whitespace-nowrap rounded-full bg-sky-400/20 px-2 py-0.5 font-mono text-[10px] text-sky-200">
          200 ms…
        </span>
      )}
    </div>
  );
}

function HubPreview(): React.JSX.Element {
  return (
    <div className="vela-peek-in p-3.5">
      <div className="flex items-center justify-between gap-2 pb-2.5">
        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-400" />
          <span className="text-xs font-semibold">Vela</span>
        </span>
        <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 font-mono text-[9.5px] text-emerald-300">
          opened by hover
        </span>
      </div>
      <div className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-1 text-[11px]">
        {['Activity', 'Ask', 'Stats'].map((tab) => (
          <span
            key={tab}
            className={cn(
              'flex-1 rounded-lg px-1.5 py-1.5 text-center font-medium',
              tab === 'Activity' ? 'bg-white/15 font-semibold text-white' : 'text-white/55',
            )}
          >
            {tab}
          </span>
        ))}
      </div>
      <div className="mt-2.5 space-y-1.5 text-[11px]">
        <div className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-2">
          <span className="font-semibold text-orange-300">Claude Code</span>{' '}
          <span className="text-white/50">working · 3m</span>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-2">
          <span className="font-semibold text-sky-300">Antigravity</span>{' '}
          <span className="text-white/50">24 tests passed</span>
        </div>
      </div>
    </div>
  );
}

function MusicWingsRow(): React.JSX.Element {
  return (
    <div className="flex h-9 items-center justify-between px-3.5">
      <span
        aria-hidden="true"
        className="size-5 rounded-md"
        style={{ background: 'linear-gradient(135deg, #f472b6, #6366f1)' }}
      />
      <span aria-hidden="true" className="flex h-3.5 items-end gap-[2px]">
        {[0.5, 1, 0.7, 0.9].map((h, i) => (
          <span
            key={i}
            className="vela-eq-bar w-[3px] rounded-full bg-pink-300"
            style={{ height: `${h * 100}%`, animationDelay: `${i * 120}ms` }}
          />
        ))}
      </span>
    </div>
  );
}

function PlayerCard({ show }: { readonly show: boolean }): React.JSX.Element {
  return (
    <div
      aria-hidden={!show}
      className={cn(
        'absolute left-1/2 top-12 z-20 w-[min(320px,calc(100%-24px))] -translate-x-1/2 rounded-[26px] border border-white/25 bg-white/[0.12] p-3.5 text-white shadow-2xl backdrop-blur-xl transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.2,1.25,0.35,1)] motion-reduce:transition-none',
        show ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-3 scale-90 opacity-0',
      )}
      style={{ transformOrigin: '50% 0' }}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="size-12 shrink-0 rounded-xl"
          style={{ background: 'linear-gradient(135deg, #f472b6, #6366f1)' }}
        />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">Night Drive</span>
          <span className="block truncate text-xs text-white/65">Midnight Circuit · Spotify</span>
        </span>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/20">
        <div className="h-full w-[42%] rounded-full bg-white/80" />
      </div>
      <div className="mt-3 flex items-center justify-center gap-5 text-white/90">
        <SkipBack className="size-4" aria-hidden="true" />
        <Pause className="size-5" aria-hidden="true" />
        <SkipForward className="size-4" aria-hidden="true" />
      </div>
    </div>
  );
}

function HoverStage({ step }: { readonly step: number }): React.JSX.Element {
  const hubOpen = step === 2;
  const music = step === 3;
  return (
    <SceneDesk className="pt-0">
      <div className="relative mx-auto h-[330px] max-w-[560px]">
        <div
          className={cn(
            'mx-auto overflow-hidden rounded-b-3xl border border-t-0 bg-black text-white shadow-[0_18px_50px_rgba(0,0,0,0.85)] transition-[width,max-height,border-color] duration-500 ease-out motion-reduce:transition-none',
            hubOpen ? 'max-h-[260px] w-[min(100%,420px)]' : 'max-h-9 w-[280px]',
            step === 1 ? 'border-sky-400/60' : 'border-white/15',
          )}
        >
          {hubOpen ? (
            <HubPreview />
          ) : music ? (
            <MusicWingsRow />
          ) : (
            <div className="flex h-9 items-center justify-between px-3.5">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-orange-400" />
                <span className="size-2 rounded-full bg-sky-400" />
                <span className="size-2 rounded-full bg-emerald-400" />
              </span>
              <span className="font-mono text-[10px] text-white/55">Hover or ⌃⌥Space</span>
            </div>
          )}
        </div>
        <PlayerCard show={music} />
        <div
          role="group"
          aria-label="On Hover setting"
          className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 font-mono text-[10px]"
        >
          <span className="text-white/45">On Hover</span>
          {['Expand', 'Peek', 'Off'].map((mode) => (
            <span
              key={mode}
              className={cn(
                'rounded-full px-2.5 py-1',
                mode === 'Expand'
                  ? 'border border-sky-400/50 bg-sky-400/20 text-white'
                  : 'bg-white/[0.07] text-white/55',
              )}
            >
              {mode}
            </span>
          ))}
        </div>
        <Cursor step={step} />
      </div>
    </SceneDesk>
  );
}

/**
 * Short pinned scene for v1.10 On Hover: the pointer rests on the notch and the hub opens, then
 * rests on the music wings and the player card drops. Desktop pins and advances on scroll;
 * smaller screens tap through the same four steps.
 */
export function VelaHoverScroll(): React.JSX.Element {
  const { runwayRef, step, progress, scrollToStep } = usePinnedStep(STEPS.length);
  const [mobileStep, setMobileStep] = React.useState<number>(2);

  return (
    <section aria-labelledby="hover-scene-title" className="border-b border-border">
      <div ref={runwayRef} className="hidden lg:block" style={{ height: `${STEPS.length * 45}vh` }}>
        <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-x-10 px-6">
            <div className="col-span-5">
              <p className="label">
                <span className="text-primary">New in v1.10</span> — On Hover
              </p>
              <h2 id="hover-scene-title" className="display-md mt-4">
                Rest on the notch. It opens.
              </h2>
              <div className="mt-6">
                <SceneRail
                  steps={STEPS}
                  step={step}
                  progress={progress}
                  onSelect={scrollToStep}
                  label="On Hover steps"
                />
              </div>
            </div>
            <div className="col-span-7">
              <HoverStage step={step} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:hidden">
        <p className="label">
          <span className="text-primary">New in v1.10</span> — On Hover
        </p>
        <h2 className="display-md mt-4">Rest on the notch. It opens.</h2>
        <div className="mt-6">
          <HoverStage step={mobileStep} />
        </div>
        <div className="mt-6">
          <SceneStepper
            steps={STEPS}
            step={mobileStep}
            onSelect={setMobileStep}
            label="On Hover steps"
          />
        </div>
      </div>
    </section>
  );
}

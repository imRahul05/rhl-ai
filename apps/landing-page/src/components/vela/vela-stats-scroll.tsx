'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { usePrefersReducedMotion } from '@/components/motion/use-media-query';
import { cn } from '@/lib/utils';
import {
  BT_DEVICES,
  BT_TONE_TEXT,
  btTone,
  headerBatteryChips,
  sampleStats,
  splitColumns,
  DEFAULT_STATS_ORDER,
  STATS_CARD_LABEL,
  type StatsCardId,
} from './vela-stats-data';
import {
  SceneDesk,
  SceneRail,
  SceneStepper,
  usePinnedStep,
  type SceneStep,
} from './vela-scene-kit';
import { BtIcon, StatsCardBody, useVisibleTick } from './vela-stats-ui';

const STEPS: readonly SceneStep[] = [
  {
    id: 'optin',
    nav: 'Opt in',
    title: 'Install it from +. Until then, nothing runs.',
    body: 'System Stats is an opt-in plugin that lives in the notch, not the menu bar. Uninstalled, it costs 0% CPU and holds no system connections.',
  },
  {
    id: 'open',
    nav: 'Open Stats',
    title: 'The notch opens onto a Stats tab.',
    body: 'Bluetooth device batteries show in the header even without the plugin. Add it and a Stats tab joins Activity, Ask and the rest.',
  },
  {
    id: 'fill',
    nav: 'Cards fill in',
    title: 'Balanced cards, sampled only while on screen.',
    body: 'Bluetooth and Battery lead, then CPU, Memory, GPU, Disk, Network and Sensors split across two even columns. Refresh every 1, 2 or 5 s; cards that scroll out of view stop sampling.',
  },
  {
    id: 'self',
    nav: 'Vela itself',
    title: 'Vela itself: ~1% CPU.',
    body: 'A self-usage card shows Vela, the Now Playing helper, memory, GPU and threads next to everything else. About 1% average CPU and 36–45 MB of memory on a real Mac.',
  },
];

const HEADER_CHIPS = headerBatteryChips(BT_DEVICES);

function appear(show: boolean, index: number): React.CSSProperties {
  return { transitionDelay: show ? `${index * 70}ms` : '0ms' };
}

function StageCard({
  id,
  index,
  step,
  snap,
  title,
}: {
  readonly id: StatsCardId;
  readonly index: number;
  readonly step: number;
  readonly snap: ReturnType<typeof sampleStats>;
  readonly title: string;
}): React.JSX.Element {
  const shown = step >= 2;
  const isVela = id === 'vela';
  const dimmed = step >= 3 && !isVela;
  const lit = step >= 3 && isVela;
  return (
    <section
      aria-label={title}
      style={appear(shown, index)}
      className={cn(
        'rounded-xl border p-2.5 transition-[opacity,transform,border-color,box-shadow,background-color] duration-500 motion-reduce:transition-none',
        shown ? 'translate-y-0' : 'translate-y-2',
        !shown ? 'opacity-0' : dimmed ? 'opacity-40' : 'opacity-100',
        isVela
          ? lit
            ? 'border-emerald-400/70 bg-emerald-400/[0.10] shadow-[0_0_28px_rgba(52,211,153,0.28)]'
            : 'border-emerald-400/35 bg-emerald-400/[0.05]'
          : 'border-white/10 bg-white/[0.05]',
      )}
    >
      <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-white/60">
        {isVela ? 'Vela itself · self usage' : title}
      </h4>
      <StatsCardBody id={id} snap={snap} draw={shown ? 1 : 0} compact />
    </section>
  );
}

/** The animated notch. `step` is 0..3; `live` lets the numbers tick while on screen. */
function StatsStage({
  step,
  live,
}: {
  readonly step: number;
  readonly live: boolean;
}): React.JSX.Element {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const tick = useVisibleTick(1000, live && step >= 2, rootRef);
  const snap = React.useMemo(() => sampleStats(tick + 40), [tick]);
  const [leftCol, rightCol] = splitColumns(DEFAULT_STATS_ORDER);
  const open = step > 0;

  return (
    <SceneDesk className="lg:[zoom:0.88]">
      <div ref={rootRef} className="relative mx-auto max-w-[600px]">
        <div
          className={cn(
            'mx-auto overflow-hidden rounded-b-3xl border border-t-0 border-white/15 bg-black text-white shadow-[0_18px_50px_rgba(0,0,0,0.85)] transition-[width,max-height] duration-500 ease-out motion-reduce:transition-none',
            open ? 'max-h-[700px] w-full' : 'max-h-9 w-[280px]',
          )}
        >
          {!open ? (
            <div className="flex h-9 items-center justify-between px-3.5">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-orange-400" />
                <span className="size-2 rounded-full bg-sky-400" />
                <span className="size-2 rounded-full bg-emerald-400" />
              </span>
              <span className="font-mono text-[10px] text-white/55">Hover or ⌃⌥Space</span>
            </div>
          ) : (
            <div className="vela-peek-in p-3.5">
              <div className="flex items-center justify-between gap-2 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  <span className="text-xs font-semibold">Vela</span>
                  <ul aria-label="Bluetooth device batteries" className="flex items-center gap-1">
                    {HEADER_CHIPS.map((d) => (
                      <li
                        key={d.id}
                        className="flex items-center gap-0.5 rounded-full bg-white/10 px-1.5 py-0.5"
                      >
                        <BtIcon kind={d.kind} className="size-2.5 text-white/60" />
                        <span
                          className={cn(
                            'font-mono text-[9.5px] font-semibold',
                            BT_TONE_TEXT[btTone(d.level)],
                          )}
                        >
                          {d.level}%
                        </span>
                        <span className="sr-only">{d.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="font-mono text-[9.5px] text-white/40">Refresh 2 s</span>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-1 text-[11px]">
                {['Activity', 'Ask', 'Meet', 'Ports', 'Stats'].map((tab) => (
                  <span
                    key={tab}
                    className={cn(
                      'flex-1 rounded-lg px-1.5 py-1.5 text-center font-medium',
                      tab === 'Stats' ? 'bg-white/15 font-semibold text-white' : 'text-white/55',
                      tab === 'Meet' || tab === 'Ports' ? 'max-sm:hidden' : '',
                    )}
                  >
                    {tab}
                  </span>
                ))}
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-400/20 text-emerald-300">
                  <Plus className="size-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-2.5 space-y-2">
                <StageCard id="vela" index={0} step={step} snap={snap} title="Vela itself" />
                <div className="grid grid-cols-2 items-start gap-2">
                  <StageCard id="bluetooth" index={1} step={step} snap={snap} title="Bluetooth" />
                  <StageCard id="battery" index={2} step={step} snap={snap} title="Battery" />
                </div>
                <div className="grid grid-cols-2 items-start gap-2">
                  {[leftCol, rightCol].map((col, ci) => (
                    <div key={ci} className="flex min-w-0 flex-col gap-2">
                      {col.map((id, ri) => (
                        <StageCard
                          key={id}
                          id={id}
                          index={3 + ri * 2 + ci}
                          step={step}
                          snap={snap}
                          title={STATS_CARD_LABEL[id]}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        {step === 0 && (
          <div className="mx-auto mt-5 flex max-w-xs items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white">
            <span>
              <span className="block text-xs font-semibold">System Stats</span>
              <span className="block text-[10px] text-white/50">Opt-in · 0% CPU when off</span>
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-black">
              Install
            </span>
          </div>
        )}
      </div>
    </SceneDesk>
  );
}

/**
 * Pinned scene for the v1.10 System Stats plugin: the notch opens onto the Stats tab, cards fill
 * in with ticking numbers and drawing sparklines, then the Vela self-usage card lights up.
 * Desktop pins and advances on scroll; smaller screens tap through the same four steps.
 */
export function VelaStatsScroll(): React.JSX.Element {
  const reduce = usePrefersReducedMotion();
  const { runwayRef, step, progress, scrollToStep } = usePinnedStep(STEPS.length);
  const [mobileStep, setMobileStep] = React.useState<number>(STEPS.length - 1);

  return (
    <section aria-labelledby="stats-scene-title" className="border-b border-border">
      <div ref={runwayRef} className="hidden lg:block" style={{ height: `${STEPS.length * 60}vh` }}>
        <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-x-10 px-6">
            <div className="col-span-5">
              <p className="label">
                <span className="text-primary">New in v1.10</span> — System Stats plugin
              </p>
              <h2 id="stats-scene-title" className="display-md mt-4">
                Your Mac&rsquo;s vitals, inside the notch.
              </h2>
              <div className="mt-6">
                <SceneRail
                  steps={STEPS}
                  step={step}
                  progress={progress}
                  onSelect={scrollToStep}
                  label="System Stats steps"
                />
              </div>
            </div>
            <div className="col-span-7">
              <StatsStage step={step} live={!reduce} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:hidden">
        <p className="label">
          <span className="text-primary">New in v1.10</span> — System Stats plugin
        </p>
        <h2 className="display-md mt-4">Your Mac&rsquo;s vitals, inside the notch.</h2>
        <div className="mt-6">
          <StatsStage step={mobileStep} live={!reduce} />
        </div>
        <div className="mt-6">
          <SceneStepper
            steps={STEPS}
            step={mobileStep}
            onSelect={setMobileStep}
            label="System Stats steps"
          />
        </div>
      </div>
    </section>
  );
}

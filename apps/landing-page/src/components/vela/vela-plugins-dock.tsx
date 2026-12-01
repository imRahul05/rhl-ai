'use client';

import * as React from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { Check, ChevronLeft, ChevronRight, Plus, Sparkles } from 'lucide-react';
import { Spotlight } from '@/components/motion/spotlight';
import { usePrefersReducedMotion } from '@/components/motion/use-media-query';
import type { VelaPluginItem } from '@/content/vela';
import { cn } from '@/lib/utils';

export interface VelaPluginsDockProps {
  readonly plugins: readonly VelaPluginItem[];
  readonly installedSize: string;
}

const VISIBLE_COUNT = 3;
const DEFAULT_ENABLED_IDS: readonly string[] = ['vela-handoff', 'vela-clipboard', 'vela-nowplaying'];

function formatNum(num: number): string {
  return String(num).padStart(2, '0');
}

function shortPluginLabel(name: string): string {
  const beforeParen = name.split('(')[0] ?? name;
  const beforeArrow = beforeParen.split('→')[0] ?? beforeParen;
  return beforeArrow.trim();
}

interface PluginCardProps {
  readonly plugin: VelaPluginItem;
  readonly isEnabled: boolean;
  readonly onToggle: (id: string) => void;
}

function PluginCard({ plugin, isEnabled, onToggle }: PluginCardProps): React.JSX.Element {
  return (
    <Spotlight
      className={cn(
        'flex h-full flex-col justify-between rounded-xl border bg-card p-6 transition-colors duration-300',
        isEnabled ? 'border-primary/50' : 'border-border',
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
            {plugin.tag}
          </span>
          <button
            type="button"
            onClick={() => onToggle(plugin.id)}
            aria-pressed={isEnabled}
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors',
              isEnabled
                ? 'border-primary/50 bg-primary/15 text-primary hover:bg-primary/25'
                : 'border-border bg-muted/40 text-muted-foreground hover:border-foreground/30 hover:text-foreground',
            )}
          >
            {isEnabled ? (
              <>
                <Check className="size-3" aria-hidden="true" />
                Enabled
              </>
            ) : (
              <>
                <Plus className="size-3" aria-hidden="true" />
                Enable
              </>
            )}
          </button>
        </div>

        <h3 className="mt-3.5 text-lg font-semibold tracking-tight text-foreground xl:text-xl">
          {plugin.name}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{plugin.summary}</p>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <ul className="space-y-2 text-xs text-foreground/85">
          {plugin.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="font-bold text-primary">―</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
          <span>{isEnabled ? 'Docked in notch' : 'Dormant · 0% CPU'}</span>
          <span>{isEnabled ? '+0.9 KB JSON' : '0 KB binary'}</span>
        </div>
      </div>
    </Spotlight>
  );
}

/**
 * Scroll-pinned horizontal plugin dock for Section 03 ("Opt-in plugin ecosystem").
 * Keeps 3 cards cleanly framed at once on desktop while vertical scroll smoothly glides
 * through all 11 plugins, paired with an interactive mini Notch Dock preview.
 */
export function VelaPluginsDock({
  plugins,
  installedSize,
}: VelaPluginsDockProps): React.JSX.Element {
  const reduce = usePrefersReducedMotion();
  const runwayRef = React.useRef<HTMLDivElement>(null);
  const [windowStart, setWindowStart] = React.useState<number>(0);
  const [enabledIds, setEnabledIds] = React.useState<readonly string[]>(DEFAULT_ENABLED_IDS);

  const maxStart = Math.max(0, plugins.length - VISIBLE_COUNT);
  const travelPercent = (maxStart / VISIBLE_COUNT) * 100;

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const trackX = useTransform(scrollYProgress, [0, 1], ['0%', `-${travelPercent}%`]);

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const nextStart = Math.min(maxStart, Math.max(0, Math.round(progress * maxStart)));
    if (nextStart !== windowStart) {
      setWindowStart(nextStart);
    }
  });

  const togglePlugin = React.useCallback((id: string): void => {
    setEnabledIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  const scrollToStart = React.useCallback(
    (startIndex: number): void => {
      const runway = runwayRef.current;
      if (!runway || maxStart === 0) return;
      const clamped = Math.min(maxStart, Math.max(0, startIndex));
      const rect = runway.getBoundingClientRect();
      const runwayTop = rect.top + window.scrollY;
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const targetProgress = clamped / maxStart;
      window.scrollTo({
        top: runwayTop + scrollable * targetProgress,
        behavior: reduce ? 'auto' : 'smooth',
      });
    },
    [maxStart, reduce],
  );

  const enabledPlugins = React.useMemo(
    () => plugins.filter((plugin) => enabledIds.includes(plugin.id)),
    [plugins, enabledIds],
  );

  const configKb = (enabledIds.length * 0.9).toFixed(1);
  const visibleEnd = Math.min(plugins.length, windowStart + VISIBLE_COUNT);

  return (
    <section aria-labelledby="plugins-title" className="border-b border-border">
      {/* Desktop: pinned horizontal 3-card rail */}
      <div
        ref={runwayRef}
        className="hidden lg:block"
        style={{ height: `${Math.max(3, maxStart + 1) * 44}vh` }}
      >
        <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] flex-col justify-center">
          <div className="mx-auto w-full max-w-7xl px-6">
            {/* Top header + live interactive Notch Dock preview */}
            <div className="grid grid-cols-12 items-end gap-6">
              <div className="col-span-7">
                <p className="label">
                  <span className="text-primary">03</span> — Opt-in plugin ecosystem
                </p>
                <h2 id="plugins-title" className="display-md mt-3">
                  Install only what you use. Remove anytime.
                </h2>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  Every plugin ships dormant inside the {installedSize} native Swift binary. Toggle
                  cards below to preview your live notch dock—0% CPU when off.
                </p>
              </div>

              {/* Interactive Live Notch Dock Pill */}
              <div className="col-span-5 flex flex-col items-end">
                <div className="w-full max-w-md rounded-xl border border-border bg-[#07090d] p-3 text-slate-100">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1.5 text-sky-300">
                      <Sparkles className="size-3" aria-hidden="true" />
                      Live Notch Dock
                    </span>
                    <span className="text-slate-400">
                      {enabledIds.length}/{plugins.length} on · +{configKb} KB · 0% idle CPU
                    </span>
                  </div>
                  <div className="mt-2.5 flex min-h-[26px] flex-wrap items-center gap-1.5">
                    {enabledPlugins.length > 0 ? (
                      enabledPlugins.map((plugin) => (
                        <button
                          key={plugin.id}
                          type="button"
                          onClick={() => togglePlugin(plugin.id)}
                          title={`Click to disable ${plugin.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] text-sky-200 transition-colors hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200"
                        >
                          <span className="size-1.5 rounded-full bg-emerald-400" />
                          {shortPluginLabel(plugin.name)}
                        </button>
                      ))
                    ) : (
                      <span className="font-mono text-[10px] text-slate-500">
                        All plugins dormant · click &ldquo;+ Enable&rdquo; on any card
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Progress bar + window controls */}
            <div className="mt-5 flex items-center justify-between gap-4">
              <div className="h-px flex-1 overflow-hidden bg-border">
                <motion.div
                  className="h-full origin-left bg-primary"
                  style={{ scaleX: scrollYProgress }}
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-muted-foreground">
                  Showing{' '}
                  <span className="font-semibold text-foreground">
                    {formatNum(windowStart + 1)}–{formatNum(visibleEnd)}
                  </span>{' '}
                  of {formatNum(plugins.length)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => scrollToStart(windowStart - 1)}
                    disabled={windowStart === 0}
                    aria-label="Previous plugins"
                    className="grid size-8 place-items-center rounded-md border border-border text-foreground transition-colors hover:border-foreground/40 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToStart(windowStart + 1)}
                    disabled={windowStart >= maxStart}
                    aria-label="Next plugins"
                    className="grid size-8 place-items-center rounded-md border border-border text-foreground transition-colors hover:border-foreground/40 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3-Card Framed Horizontal Rail */}
            <div className="-mx-3 mt-5 overflow-hidden py-1">
              <motion.div className="flex will-change-transform" style={{ x: trackX }}>
                {plugins.map((plugin) => (
                  <div key={plugin.id} className="w-1/3 shrink-0 px-3">
                    <PluginCard
                      plugin={plugin}
                      isEnabled={enabledIds.includes(plugin.id)}
                      onToggle={togglePlugin}
                    />
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Quick-jump plugin index dots */}
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                {plugins.map((plugin, index) => {
                  const isInFrame = index >= windowStart && index < windowStart + VISIBLE_COUNT;
                  const targetStart = Math.min(maxStart, Math.max(0, index - 1));
                  return (
                    <button
                      key={plugin.id}
                      type="button"
                      onClick={() => scrollToStart(targetStart)}
                      title={`${formatNum(index + 1)} · ${plugin.name}`}
                      aria-label={`Jump to ${plugin.name}`}
                      className={cn(
                        'h-1.5 rounded-full transition-all',
                        isInFrame
                          ? 'w-6 bg-primary'
                          : 'w-2 bg-border hover:bg-muted-foreground',
                      )}
                    />
                  );
                })}
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">
                Scroll to glide through all {plugins.length} plugins →
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: native horizontal snap carousel */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:hidden">
        <p className="label">
          <span className="text-primary">03</span> — Opt-in plugin ecosystem
        </p>
        <h2 className="display-md mt-4 max-w-2xl">Install only what you use. Remove anytime.</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Every plugin ships dormant inside the {installedSize} native Swift binary—0% CPU when off.
          Swipe horizontally to browse all {plugins.length} plugins.
        </p>

        <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
          {plugins.map((plugin) => (
            <div key={plugin.id} className="w-[86vw] max-w-sm shrink-0 snap-start">
              <PluginCard
                plugin={plugin}
                isEnabled={enabledIds.includes(plugin.id)}
                onToggle={togglePlugin}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

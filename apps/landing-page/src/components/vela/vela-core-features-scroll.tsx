'use client';

import * as React from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { Spotlight } from '@/components/motion/spotlight';
import { usePrefersReducedMotion } from '@/components/motion/use-media-query';
import type { VelaFeature } from '@/content/vela';
import { cn } from '@/lib/utils';

export interface VelaCoreFeaturesScrollProps {
  readonly features: readonly VelaFeature[];
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function formatIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/**
 * Sticky-scroll stepper for Section 02 ("Native Swift first. Zero Electron bloat.").
 * Pins on desktop and focuses one point at a time as the user scrolls through all 11 points,
 * then releases cleanly into the next section.
 */
export function VelaCoreFeaturesScroll({
  features,
}: VelaCoreFeaturesScrollProps): React.JSX.Element | null {
  const reduce = usePrefersReducedMotion();
  const runwayRef = React.useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = React.useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const next = Math.min(features.length - 1, Math.max(0, Math.floor(progress * features.length)));
    if (next !== activeIndex) {
      setActiveIndex(next);
    }
  });

  const scrollToFeature = React.useCallback(
    (index: number): void => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const runwayTop = rect.top + window.scrollY;
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const targetProgress =
        index === 0
          ? 0
          : index === features.length - 1
            ? 1
            : (index + 0.35) / features.length;
      window.scrollTo({
        top: runwayTop + scrollable * targetProgress,
        behavior: reduce ? 'auto' : 'smooth',
      });
    },
    [features.length, reduce],
  );

  const activeFeature = features[activeIndex] ?? features[0];
  if (!activeFeature) return null;
  const prevFeature = activeIndex > 0 ? (features[activeIndex - 1] ?? null) : null;
  const nextFeature =
    activeIndex < features.length - 1 ? (features[activeIndex + 1] ?? null) : null;

  return (
    <section aria-labelledby="features-title" className="border-b border-border">
      {/* Desktop: pinned sticky-scroll stepper */}
      <div
        ref={runwayRef}
        className="hidden lg:block"
        style={{ height: `${features.length * 48}vh` }}
      >
        <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-x-10 px-6">
            {/* Left column: pinned heading + live counter + step pills */}
            <div className="col-span-5">
              <p className="label">
                <span className="text-primary">02</span> — Core macOS app
              </p>
              <h2 id="features-title" className="display-md mt-4">
                Native Swift first. Zero Electron bloat.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Built strictly with Apple system frameworks (SwiftUI, AppKit, Network, IOKit,
                CryptoKit, Vision, FoundationModels). Works cleanly on Macs with or without Apple
                Intelligence.
              </p>

              <div className="mt-8 border-t border-border pt-6">
                <div className="flex items-baseline justify-between">
                  <div className="font-pixel text-3xl leading-none text-foreground">
                    <span className="text-primary">{formatIndex(activeIndex)}</span>
                    <span className="mx-1.5 text-muted-foreground">/</span>
                    <span className="text-muted-foreground">{formatIndex(features.length - 1)}</span>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    {activeFeature.tag}
                  </span>
                </div>

                <div className="mt-3 h-px w-full overflow-hidden bg-border">
                  <motion.div
                    className="h-full origin-left bg-primary"
                    style={{ scaleX: scrollYProgress }}
                  />
                </div>

                <div
                  role="tablist"
                  aria-label="Core macOS app features"
                  className="mt-4 grid grid-cols-6 gap-1.5"
                >
                  {features.map((feature, index) => {
                    const isActive = index === activeIndex;
                    const isPassed = index < activeIndex;
                    return (
                      <button
                        key={feature.tag}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => scrollToFeature(index)}
                        title={`${formatIndex(index)} · ${feature.tag}`}
                        className={cn(
                          'rounded-md border px-2 py-1.5 font-mono text-[11px] transition-colors',
                          isActive
                            ? 'border-primary bg-primary/15 font-semibold text-primary'
                            : isPassed
                              ? 'border-border bg-card/60 text-foreground/75 hover:border-foreground/30'
                              : 'border-border/60 text-muted-foreground hover:border-border hover:text-foreground',
                        )}
                      >
                        {formatIndex(index)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right column: focused feature reel */}
            <div className="col-span-7 flex flex-col gap-3">
              {/* Previous point preview */}
              <div className="min-h-[68px]">
                {prevFeature ? (
                  <button
                    type="button"
                    onClick={() => scrollToFeature(activeIndex - 1)}
                    className="flex w-full items-center gap-4 rounded-lg border border-border/60 bg-card/30 px-5 py-3.5 text-left opacity-55 transition-opacity hover:opacity-85"
                  >
                    <span className="font-pixel text-lg leading-none text-muted-foreground">
                      {formatIndex(activeIndex - 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {prevFeature.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {prevFeature.tag}
                      </span>
                    </span>
                  </button>
                ) : null}
              </div>

              {/* Active point focus card */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeFeature.tag}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 1 } : { opacity: 0, y: -18 }}
                  transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
                >
                  <Spotlight className="rounded-xl border border-primary/45 bg-card p-7 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-pixel text-3xl leading-none text-primary">
                        {formatIndex(activeIndex)}
                      </span>
                      <span className="rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-primary">
                        {activeFeature.tag}
                        {activeFeature.ai ? ' · optional AI' : ' · native Swift'}
                      </span>
                    </div>
                    <h3 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">
                      {activeFeature.title}
                    </h3>
                    <p className="mt-3.5 text-base leading-relaxed text-muted-foreground">
                      {activeFeature.body}
                    </p>
                  </Spotlight>
                </motion.div>
              </AnimatePresence>

              {/* Next point preview or end-of-section cue */}
              <div className="min-h-[68px]">
                {nextFeature ? (
                  <button
                    type="button"
                    onClick={() => scrollToFeature(activeIndex + 1)}
                    className="flex w-full items-center gap-4 rounded-lg border border-border/60 bg-card/30 px-5 py-3.5 text-left opacity-55 transition-opacity hover:opacity-85"
                  >
                    <span className="font-pixel text-lg leading-none text-muted-foreground">
                      {formatIndex(activeIndex + 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {nextFeature.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {nextFeature.tag}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">Next ↓</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between rounded-lg border border-dashed border-border/70 px-5 py-3.5 font-mono text-[11px] text-muted-foreground">
                    <span>All {features.length} core capabilities covered</span>
                    <span className="text-primary">Keep scrolling → Plugins ↓</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: clean ordered list */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:hidden">
        <p className="label">
          <span className="text-primary">02</span> — Core macOS app
        </p>
        <h2 className="display-md mt-4">Native Swift first. Zero Electron bloat.</h2>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Built strictly with Apple system frameworks (SwiftUI, AppKit, Network, IOKit, CryptoKit,
          Vision, FoundationModels). Works cleanly on Macs with or without Apple Intelligence.
        </p>
        <ol className="mt-8">
          {features.map((feature, index) => (
            <li
              key={feature.tag}
              className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-border py-6 last:border-b"
            >
              <span className="font-pixel text-xl leading-none text-muted-foreground">
                {formatIndex(index)}
              </span>
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-primary">
                  {feature.tag}
                  {feature.ai ? ' · optional AI' : ' · native Swift'}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

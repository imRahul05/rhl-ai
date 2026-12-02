'use client';

import * as React from 'react';
import { motion, useMotionValueEvent, useScroll, type MotionValue } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/use-media-query';
import { cn } from '@/lib/utils';

export interface SceneStep {
  readonly id: string;
  readonly nav: string;
  readonly title: string;
  readonly body: string;
}

export interface PinnedStep {
  readonly runwayRef: React.RefObject<HTMLDivElement | null>;
  readonly step: number;
  readonly progress: MotionValue<number>;
  readonly scrollToStep: (index: number) => void;
}

/**
 * Scroll-pinned step state shared by the v1.10 scenes. Same technique as the other Vela
 * sections: a tall runway, a sticky stage, and a discrete step derived from scroll progress
 * (one state update per step, never per frame).
 */
export function usePinnedStep(count: number): PinnedStep {
  const reduce = usePrefersReducedMotion();
  const runwayRef = React.useRef<HTMLDivElement>(null);
  const [step, setStep] = React.useState<number>(0);
  const { scrollYProgress } = useScroll({ target: runwayRef, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const next = Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
    if (next !== step) setStep(next);
  });

  const scrollToStep = React.useCallback(
    (index: number): void => {
      const runway = runwayRef.current;
      if (!runway) return;
      const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const target = index === 0 ? 0 : index === count - 1 ? 1 : (index + 0.35) / count;
      window.scrollTo({
        top: runwayTop + scrollable * target,
        behavior: reduce ? 'auto' : 'smooth',
      });
    },
    [count, reduce],
  );

  return { runwayRef, step, progress: scrollYProgress, scrollToStep };
}

/** Desktop rail: numbered steps plus the active step's copy. */
export function SceneRail({
  steps,
  step,
  progress,
  onSelect,
  label,
}: {
  readonly steps: readonly SceneStep[];
  readonly step: number;
  readonly progress: MotionValue<number>;
  readonly onSelect: (index: number) => void;
  readonly label: string;
}): React.JSX.Element {
  const active = steps[step] ?? steps[0];
  return (
    <div>
      <div className="h-px w-full overflow-hidden bg-border">
        <motion.div className="h-full origin-left bg-primary" style={{ scaleX: progress }} />
      </div>
      <nav aria-label={label} className="mt-4 flex flex-wrap gap-1.5">
        {steps.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(i)}
            aria-current={i === step ? 'step' : undefined}
            className={cn(
              'rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors',
              i === step
                ? 'border-primary bg-primary/15 font-semibold text-primary'
                : i < step
                  ? 'border-border bg-card/60 text-foreground/75 hover:border-foreground/30'
                  : 'border-border/60 text-muted-foreground hover:border-border hover:text-foreground',
            )}
          >
            {String(i + 1).padStart(2, '0')} {s.nav}
          </button>
        ))}
      </nav>
      {active ? (
        <div className="mt-6 min-h-[8.5rem]" aria-live="polite">
          <h3 className="text-xl font-semibold tracking-tight text-foreground">{active.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{active.body}</p>
        </div>
      ) : null}
    </div>
  );
}

/** Mobile / tablet: tap through the same steps instead of scrolling a pinned runway. */
export function SceneStepper({
  steps,
  step,
  onSelect,
  label,
}: {
  readonly steps: readonly SceneStep[];
  readonly step: number;
  readonly onSelect: (index: number) => void;
  readonly label: string;
}): React.JSX.Element {
  const active = steps[step] ?? steps[0];
  return (
    <div>
      <div role="group" aria-label={label} className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {steps.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={i === step}
            onClick={() => onSelect(i)}
            className={cn(
              'rounded-md border px-2 py-2 text-left font-mono text-[11px] transition-colors',
              i === step
                ? 'border-primary bg-primary/15 font-semibold text-primary'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            {String(i + 1).padStart(2, '0')} {s.nav}
          </button>
        ))}
      </div>
      {active ? (
        <div className="mt-5" aria-live="polite">
          <h3 className="text-lg font-semibold tracking-tight text-foreground">{active.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{active.body}</p>
        </div>
      ) : null}
    </div>
  );
}

/** Dark desktop backdrop used behind the scene notches. */
export function SceneDesk({
  children,
  className,
}: {
  readonly children: React.ReactNode;
  readonly className?: string;
}): React.JSX.Element {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[#0b1020] via-[#090d16] to-[#120e1c] px-3 pb-5 sm:px-6',
        className,
      )}
    >
      {children}
    </div>
  );
}

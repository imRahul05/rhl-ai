'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FirstLaunchScene } from './scenes';
import { FIRST_LAUNCH_STEPS } from './steps';
import { TerminalAlternative } from './terminal-alternative';

const STEP_MS = 6500;
const FOCUSABLE =
  'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReduced(onChange: () => void): () => void {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

export interface FirstLaunchGuideProps {
  onClose: () => void;
}

/** Modal walkthrough for opening Vela past the Gatekeeper prompt. Timers run only while mounted. */
export default function FirstLaunchGuide({ onClose }: FirstLaunchGuideProps): React.JSX.Element {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = React.useState<number>(0);
  const [playing, setPlaying] = React.useState<boolean>(true);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const last = FIRST_LAUNCH_STEPS.length - 1;
  const autoplay = playing && !reduced && index < last;

  const go = React.useCallback(
    (next: number): void => setIndex(Math.min(last, Math.max(0, next))),
    [last],
  );

  // Auto-advance; restarts whenever the step changes, stops at the last step.
  React.useEffect(() => {
    if (!autoplay) return;
    const t = window.setTimeout(() => setIndex((i) => Math.min(last, i + 1)), STEP_MS);
    return () => window.clearTimeout(t);
  }, [autoplay, index, last]);

  // Focus management, scroll lock, restore focus on close.
  React.useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const scrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.scrollTo({ top: scrollY });
      previous?.focus?.();
    };
  }, []);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>): void {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key === 'Tab') {
      const nodes = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const lastNode = nodes[nodes.length - 1];
      if (!first || !lastNode) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastNode.focus();
      } else if (!e.shiftKey && document.activeElement === lastNode) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    const target = e.target as HTMLElement;
    if (target.closest('code, [role="textbox"]')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPlaying(false);
      go(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPlaying(false);
      go(index - 1);
    }
  }

  const step = FIRST_LAUNCH_STEPS[index] ?? FIRST_LAUNCH_STEPS[0];
  if (!step) return <></>;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        onKeyDown={onKeyDown}
        className="max-h-[94dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-2xl border border-white/10 bg-[#141416]/95 p-4 text-white shadow-2xl backdrop-blur-xl sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="label">First launch · one time</p>
            <h2 id={titleId} className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">
              Open Vela for the first time
            </h2>
          </div>
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            aria-label="Close first launch guide"
            className="grid size-8 shrink-0 place-items-center rounded-md border border-white/10 text-white/70 transition-colors hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div
          className="mt-4 flex min-h-56 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-3"
          aria-hidden="true"
        >
          <FirstLaunchScene key={step.id} step={step} />
        </div>

        <div className="mt-4" aria-live="polite" aria-atomic="true">
          <p className="font-mono text-[11px] uppercase tracking-wider text-sky-400">
            Step {index + 1} of {FIRST_LAUNCH_STEPS.length}
          </p>
          <h3 className="mt-1 text-base font-semibold">{step.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-white/70">{step.body}</p>
        </div>

        {autoplay ? (
          <div className="mt-3 h-0.5 overflow-hidden rounded bg-white/10" aria-hidden="true">
            <div
              key={`${index}-${autoplay}`}
              className="h-full origin-left bg-sky-400"
              style={{ animation: `fl-progress ${STEP_MS}ms linear forwards` }}
            />
          </div>
        ) : null}

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                go(index - 1);
              }}
              disabled={index === 0}
              aria-label="Previous step"
              className="grid size-9 place-items-center rounded-md border border-white/10 text-white/80 transition-colors hover:text-white disabled:opacity-35"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            {!reduced ? (
              <button
                type="button"
                onClick={() => {
                  if (!playing && index === last) setIndex(0);
                  setPlaying((p) => !p);
                }}
                aria-label={autoplay ? 'Pause auto-play' : 'Play auto-play'}
                className="grid size-9 place-items-center rounded-md border border-white/10 text-white/80 transition-colors hover:text-white"
              >
                {autoplay ? (
                  <Pause className="size-4" aria-hidden="true" />
                ) : (
                  <Play className="size-4" aria-hidden="true" />
                )}
              </button>
            ) : null}
          </div>

          <div className="flex items-center" role="group" aria-label="Choose step">
            {FIRST_LAUNCH_STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Step ${i + 1}: ${s.title}`}
                aria-current={i === index ? 'step' : undefined}
                onClick={() => {
                  setPlaying(false);
                  go(i);
                }}
                className="grid size-7 place-items-center"
              >
                <span
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === index ? 'w-5 bg-sky-400' : 'w-1.5 bg-white/25',
                  )}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (index === last) {
                onClose();
                return;
              }
              setPlaying(false);
              go(index + 1);
            }}
            aria-label={index === last ? 'Finish' : 'Next step'}
            className="inline-flex h-9 items-center gap-1 rounded-md bg-white px-3 text-sm font-medium text-black transition-colors hover:bg-sky-300"
          >
            {index === last ? 'Done' : 'Next'}
            {index === last ? null : <ChevronRight className="size-4" aria-hidden="true" />}
          </button>
        </div>

        <TerminalAlternative className="mt-4 border-white/10 bg-white/[0.03] [&_code]:border-white/10 [&_code]:bg-black/40 [&_code]:text-white [&_button]:border-white/15 [&_button]:bg-white/5 [&_button]:text-white [&_svg]:text-white/70 [&_p]:text-white/60" />
      </div>
    </div>,
    document.body,
  );
}

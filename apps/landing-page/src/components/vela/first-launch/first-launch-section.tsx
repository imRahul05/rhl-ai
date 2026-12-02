import * as React from 'react';
import { HelpCircle } from 'lucide-react';
import { Reveal } from '@/components/motion/reveal';
import { FirstLaunchHelpLink } from './first-launch-help-link';
import { TerminalAlternative } from './terminal-alternative';
import { FIRST_LAUNCH_STEPS, FIRST_LAUNCH_WHY } from './steps';

/** Static, crawlable "First launch" section on the Vela product page (anchor: #first-launch). */
export function FirstLaunchSection(): React.JSX.Element {
  return (
    <section id="first-launch" aria-labelledby="first-launch-title" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal>
          <p className="label">
            <span className="text-primary">First launch</span> — one-time step
          </p>
          <h2 id="first-launch-title" className="display-md mt-4">
            macOS says “Vela.app” Not Opened? Here is why.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {FIRST_LAUNCH_WHY}
          </p>
          <ol className="mt-8 space-y-4">
            {FIRST_LAUNCH_STEPS.map((step, i) => (
              <li key={step.id} className="grid grid-cols-[2rem_1fr] gap-x-3 text-sm">
                <span className="font-mono text-xs text-primary">0{i + 1}</span>
                <span className="leading-relaxed">
                  <span className="font-medium text-foreground">{step.title}.</span>{' '}
                  <span className="text-muted-foreground">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <FirstLaunchHelpLink className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/60 hover:bg-accent">
              <HelpCircle className="size-4 text-primary" aria-hidden="true" />
              Watch the animated guide
            </FirstLaunchHelpLink>
          </div>
          <TerminalAlternative className="mt-6" />
        </Reveal>
      </div>
    </section>
  );
}

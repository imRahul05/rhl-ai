import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';
import { Magnetic } from '@/components/motion/magnetic';
import { Reveal } from '@/components/motion/reveal';
import { TrackedDownloadLink } from '@/components/tracked-download-link';
import { cn } from '@/lib/utils';

export interface ProductSpotlightFeature {
  readonly tag: string;
  readonly title: string;
  readonly ai?: boolean;
}

export interface ProductSpotlightProps {
  readonly titleId: string;
  readonly index: string;
  readonly kicker: string;
  readonly icon?: React.ReactNode;
  readonly name: string;
  readonly tagline: string;
  readonly summary: string;
  readonly features: readonly ProductSpotlightFeature[];
  readonly featureTagWidthClass?: string;
  readonly downloadSlug: string;
  readonly downloadLabel: string;
  readonly detailsHref: string;
  readonly detailsLabel: string;
  readonly secondaryAction?: React.ReactNode;
  readonly footnote: string;
  readonly illustration: React.ReactNode;
}

/** Shared home-page product spotlight shell used by Vela and Shortlist. */
export function ProductSpotlight({
  titleId,
  index,
  kicker,
  icon,
  name,
  tagline,
  summary,
  features,
  featureTagWidthClass = 'grid-cols-[4.5rem_1fr]',
  downloadSlug,
  downloadLabel,
  detailsHref,
  detailsLabel,
  secondaryAction,
  footnote,
  illustration,
}: ProductSpotlightProps): React.JSX.Element {
  return (
    <section
      aria-labelledby={titleId}
      className="relative overflow-hidden border-b border-border py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-full [mask-image:radial-gradient(ellipse_at_75%_50%,black,transparent_60%)] lg:w-2/3"
      >
        <div className="iso-grid size-full opacity-60" />
      </div>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-x-10 gap-y-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal>
            {icon ? (
              <div className="flex items-center gap-3">
                {icon}
                <p className="label">
                  <span className="text-primary">{index}</span> — {kicker}
                </p>
              </div>
            ) : (
              <p className="label">
                <span className="text-primary">{index}</span> — {kicker}
              </p>
            )}
            <h2 id={titleId} className="display-lg mt-5">
              {name}. <span className="text-muted-foreground">{tagline}</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
              {summary}
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <ul className="mt-8 border-t border-border">
              {features.map((feature) => (
                <li
                  key={feature.tag}
                  className={cn(
                    'grid gap-x-4 border-b border-border py-3',
                    featureTagWidthClass,
                  )}
                >
                  <span className="pt-0.5 font-mono text-[11px] uppercase tracking-wider text-primary">
                    {feature.tag}
                  </span>
                  <span className="text-sm">
                    <span className="font-medium text-foreground">{feature.title}</span>
                    {feature.ai ? (
                      <span className="ml-2 rounded-[4px] border border-border px-1.5 py-px font-mono text-[10px] text-muted-foreground">
                        optional
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.12} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <TrackedDownloadLink
                slug={downloadSlug}
                className="group inline-flex h-11 items-center gap-2 rounded-md bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Download className="size-4" aria-hidden="true" />
                {downloadLabel}
              </TrackedDownloadLink>
            </Magnetic>
            <Link
              href={detailsHref}
              className="group inline-flex h-11 items-center gap-2 rounded-md border border-border px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/40"
            >
              {detailsLabel}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            {secondaryAction ?? null}
          </Reveal>
          <p className="mt-5 font-mono text-[11px] text-muted-foreground">{footnote}</p>
        </div>

        <div className="flex justify-center lg:col-span-6 lg:justify-end">{illustration}</div>
      </div>
    </section>
  );
}

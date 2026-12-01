import * as React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SHORTLIST, SHORTLIST_FEATURES } from '@/content/shortlist';
import { IsoMatch } from './iso-match';
import { ProductSpotlight } from './product-spotlight';

/** Home-page spotlight for Shortlist, the job-match Chrome extension. */
export function ShortlistSpotlight(): React.JSX.Element {
  return (
    <ProductSpotlight
      titleId="shortlist-title"
      index="05"
      kicker="Also built"
      name={SHORTLIST.name}
      tagline={SHORTLIST.tagline}
      summary={SHORTLIST.summary}
      features={SHORTLIST_FEATURES}
      downloadSlug="shortlist"
      downloadLabel="Add to Chrome — free"
      detailsHref="/products/shortlist"
      detailsLabel="How it works"
      secondaryAction={
        <a
          href={SHORTLIST.site}
          target="_blank"
          rel="noopener noreferrer"
          className="link-line inline-flex items-center gap-1 px-2 pb-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          shortliistt.vercel.app
          <ArrowUpRight className="size-3.5 opacity-60" aria-hidden="true" />
        </a>
      }
      footnote={`Free · no sign-in · no API keys · ${SHORTLIST.browsers} · source-available`}
      illustration={<IsoMatch />}
    />
  );
}

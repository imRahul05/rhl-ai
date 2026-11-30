'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { getTrackedDownloadPath } from '@/lib/downloads/registry';

export interface TrackedDownloadLinkProps {
  slug: string;
  className?: string;
  children: React.ReactNode;
}

function TrackedDownloadAnchor({
  slug,
  className,
  children,
}: TrackedDownloadLinkProps): React.JSX.Element {
  const searchParams = useSearchParams();
  const ref = searchParams.get('ref') ?? searchParams.get('utm_source');
  const href = getTrackedDownloadPath(slug, ref);

  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

/**
 * Renders a download link routed through `/api/download/[slug]` so every click
 * is counted server-side before redirecting to GitHub Releases. Automatically
 * forwards `?ref=` or `?utm_source=` from the current page URL.
 */
export function TrackedDownloadLink(props: TrackedDownloadLinkProps): React.JSX.Element {
  const fallbackHref = getTrackedDownloadPath(props.slug);
  return (
    <React.Suspense
      fallback={
        <a href={fallbackHref} className={props.className}>
          {props.children}
        </a>
      }
    >
      <TrackedDownloadAnchor {...props} />
    </React.Suspense>
  );
}

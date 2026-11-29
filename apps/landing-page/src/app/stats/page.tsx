import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Lock } from 'lucide-react';
import { getAllProductStats, isStatsAuthorized } from '@/lib/downloads/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Product Download Stats · RHL AI',
  robots: { index: false, follow: false },
};

interface StatsPageProps {
  searchParams: Promise<{ key?: string }>;
}

export default async function StatsPage({ searchParams }: StatsPageProps): Promise<React.JSX.Element> {
  const { key } = await searchParams;
  const providedKey = typeof key === 'string' ? key : null;

  if (!isStatsAuthorized(providedKey)) {
    return (
      <main id="main" className="mx-auto flex flex-1 max-w-2xl flex-col items-center justify-center px-4 py-28 text-center">
        <div className="mb-4 inline-flex size-12 items-center justify-center rounded-xl border border-border bg-muted/40">
          <Lock className="size-5 text-muted-foreground" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Private Stats</h1>
        <p className="mt-3 max-w-md text-sm text-muted-foreground">
          Append <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">?key=YOUR_STATS_SECRET</code> to
          the URL to view product download analytics.
        </p>
      </main>
    );
  }

  const stats = await getAllProductStats();

  return (
    <main id="main" className="mx-auto flex-1 max-w-6xl px-4 py-14 sm:px-6 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            RHL AI · Private Analytics
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Product Downloads &amp; Clicks
          </h1>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            Updated {stats.generatedAt} · Storage:{' '}
            <span className="text-foreground">{stats.persistence}</span> · Auth:{' '}
            <span className="text-foreground">
              {stats.authProtected ? 'STATS_SECRET active' : 'dev mode (set STATS_SECRET in prod)'}
            </span>
          </p>
        </div>
        <Link
          href="/products"
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/40"
        >
          All products
          <ArrowUpRight className="size-3.5 opacity-60" aria-hidden="true" />
        </Link>
      </div>

      {stats.persistence === 'memory' && (
        <div className="mt-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-foreground">
          <p className="font-medium">In-memory click counter active</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            GitHub release counts are already live. To persist website click counts across Vercel
            deployments and serverless restarts, add{' '}
            <code className="font-mono text-foreground">UPSTASH_REDIS_REST_URL</code> and{' '}
            <code className="font-mono text-foreground">UPSTASH_REDIS_REST_TOKEN</code> (from
            Vercel Marketplace → Upstash Redis) plus{' '}
            <code className="font-mono text-foreground">STATS_SECRET</code> in your Vercel project
            environment variables.
          </p>
        </div>
      )}

      {/* Overall KPIs */}
      <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5">
          <dt className="font-mono text-xs text-muted-foreground">Website download clicks (total)</dt>
          <dd className="mt-2 font-pixel text-4xl leading-none text-foreground">
            {stats.totals.websiteClicks}
          </dd>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <dt className="font-mono text-xs text-muted-foreground">
            Website clicks today ({stats.todayKey})
          </dt>
          <dd className="mt-2 font-pixel text-4xl leading-none text-foreground">
            {stats.totals.websiteClicksToday}
          </dd>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <dt className="font-mono text-xs text-muted-foreground">
            GitHub release downloads (all products)
          </dt>
          <dd className="mt-2 font-pixel text-4xl leading-none text-foreground">
            {stats.totals.githubDownloads}
          </dd>
        </div>
      </dl>

      {/* Per-Product Breakdown */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {stats.products.map((product) => {
          const sources = Object.entries(product.websiteClicks.bySource).sort(
            (a, b) => b[1] - a[1],
          );

          return (
            <section
              key={product.slug}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">{product.name}</h2>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {product.repo} · {product.assetName}
                    </p>
                  </div>
                  <Link
                    href={product.productPath}
                    className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground"
                  >
                    {product.productPath}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3 border-y border-border py-4">
                  <div>
                    <p className="font-mono text-[11px] text-muted-foreground">Site clicks</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
                      {product.websiteClicks.total}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-muted-foreground">Today</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
                      {product.websiteClicks.today}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-muted-foreground">GitHub DL</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
                      {product.githubReleases.totalDownloads}
                    </p>
                  </div>
                </div>

                {/* Click Sources */}
                <div className="mt-5">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Click sources (?ref= / Referer)
                  </h3>
                  {sources.length === 0 ? (
                    <p className="mt-2 font-mono text-xs text-muted-foreground">
                      No website clicks recorded yet.
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {sources.map(([source, count]) => (
                        <span
                          key={source}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 font-mono text-xs text-foreground"
                        >
                          <span>{source}</span>
                          <span className="text-muted-foreground">{count}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* GitHub Releases */}
                <div className="mt-5">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    GitHub Releases ({product.assetName})
                  </h3>
                  {product.githubReleases.error ? (
                    <p className="mt-2 font-mono text-xs text-amber-400">
                      {product.githubReleases.error}
                    </p>
                  ) : product.githubReleases.releases.length === 0 ? (
                    <p className="mt-2 font-mono text-xs text-muted-foreground">
                      No releases published yet.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {product.githubReleases.releases.slice(0, 6).map((release) => (
                        <li
                          key={release.tag}
                          className="flex items-center justify-between font-mono text-xs"
                        >
                          <span className="text-foreground">{release.tag}</span>
                          <span className="text-muted-foreground">{release.downloads} downloads</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="mt-6 border-t border-border pt-3 font-mono text-[11px] text-muted-foreground">
                Tracked endpoint:{' '}
                <code className="text-foreground">{product.trackedPath}</code>
              </div>
            </section>
          );
        })}
      </div>

      {/* Quick Terminal Check */}
      <section className="mt-10 rounded-xl border border-border bg-card p-6">
        <h2 className="text-sm font-semibold text-foreground">Quick terminal check</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Run this anytime to fetch live JSON stats for all products:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-background p-3.5 font-mono text-xs text-foreground">
          {`curl -s "https://rhl-cli.vercel.app/api/stats?key=$STATS_SECRET" | jq '.totals, (.products[] | {name, clicks: .websiteClicks.total, github: .githubReleases.totalDownloads})'`}
        </pre>
      </section>
    </main>
  );
}

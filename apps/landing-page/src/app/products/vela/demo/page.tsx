import { ArrowLeft, Download } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { FirstLaunchHelpLink } from '@/components/vela/first-launch/first-launch-help-link';
import { TrackedDownloadLink } from '@/components/tracked-download-link';
import { NotchSimulator } from '@/components/vela/notch-simulator';
import { VELA } from '@/content/vela';
import { getVelaSizes } from '@/lib/vela-release';

export const metadata: Metadata = {
  title: 'Interactive Notch Demo — Vela',
  description:
    'Try Vela right in your browser: expand the MacBook notch with ⌥Space, hover the notch to open it (On Hover: Expand, Peek or Off), open the new System Stats tab, try subagent approvals, snooze alerts, play with Now Playing and the Liquid Glass card, test Agent Handoff, Meeting Transcriber, and Notch shapes before downloading.',
  icons: {
    icon: '/products/vela/logo.png',
    apple: '/products/vela/logo.png',
  },
};

export const revalidate = 3600;

export default async function VelaDemoPage(): Promise<React.JSX.Element> {
  const sizes = await getVelaSizes();
  return (
    <div className="min-h-screen border-b border-border bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <div>
            <Link
              href="/products/vela"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to Vela
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Try Vela in your browser
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Interactive macOS desktop simulation — try On Hover, System Stats, subagent approvals, Snooze, turn
              timers, Now Playing, keyboard shortcuts, Agent Handoff, plugins, and Notch shapes
              before downloading.
            </p>
          </div>

          <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <TrackedDownloadLink
            slug="vela"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-foreground hover:text-background"
          >
            <Download className="size-4" aria-hidden="true" />
            Download Vela.dmg ({sizes.dmg})
          </TrackedDownloadLink>
          <FirstLaunchHelpLink className="link-line text-sm text-muted-foreground transition-colors hover:text-foreground" />
          </div>
        </div>

        <NotchSimulator installedSize={sizes.installed} />

        <p className="mt-5 text-center font-mono text-[11px] text-muted-foreground">
          Browser preview of {VELA.name} · Real Mac app runs 100% natively in Swift 6 ({sizes.dmg} DMG
          · {sizes.installed} installed · 0% idle CPU).
        </p>
      </div>
    </div>
  );
}

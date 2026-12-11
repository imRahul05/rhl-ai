import * as React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  ChevronRight,
  Download,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { IsoVela } from '@/components/home/iso-vela';
import { Reveal } from '@/components/motion/reveal';
import { VelaCoreFeaturesScroll } from '@/components/vela/vela-core-features-scroll';
import { VelaHoverScroll } from '@/components/vela/vela-hover-scroll';
import { VelaStatsScroll } from '@/components/vela/vela-stats-scroll';
import { VelaPluginsDock } from '@/components/vela/vela-plugins-dock';
import { VelaSurfacesScroll } from '@/components/vela/vela-surfaces-scroll';
import { getVelaSizes } from '@/lib/vela-release';
import { FirstLaunchHelpLink } from '@/components/vela/first-launch/first-launch-help-link';
import { FirstLaunchSection } from '@/components/vela/first-launch/first-launch-section';
import { TrackedDownloadLink } from '@/components/tracked-download-link';
import {
  VELA,
  VELA_FEATURES,
  VELA_FIRST_MINUTE,
  VELA_PLUGIN_COUNT,
  VELA_WHATS_NEW,
  velaInstall,
  velaSummary,
  VELA_PLUGINS,
} from '@/content/vela';

const baseMetadata: Metadata = {
  title: 'Vela — native macOS notch companion & plugin hub · RHL AI',
  description:
    'Native macOS notch companion for AI coding agents: zero-config hooks, subagent-aware approvals, hover-to-open, Now Playing, System Stats and 13 opt-in plugins.',
  icons: {
    icon: '/products/vela/logo.png',
    apple: '/products/vela/logo.png',
  },
};

function buildFacts(sizes: { dmg: string; installed: string }): { value: string; label: string }[] {
  return [
    { value: sizes.dmg, label: `DMG download (${sizes.installed} installed)` },
    { value: '0%', label: 'idle CPU & zero Electron bloat' },
    { value: String(VELA_PLUGIN_COUNT), label: 'opt-in plugins (0% CPU when off)' },
    { value: '100%', label: 'on-device AI & AES-256 encrypted' },
  ];
}

const PRIVACY: string[] = [
  'The local event server binds strictly to 127.0.0.1:7878—no external traffic unless you explicitly enable 5G Phone Companion.',
  'Meeting Transcriber captures Mic + System Audio locally via Apple Speech & FoundationModels, saving directly to Apple Notes with zero cloud audio upload.',
  'Smart Clipboard persists your snippets locally across updates while automatically ignoring 1Password, Bitwarden, Keychain Access and concealed pasteboard types.',
  'Mac & Dev Cleaner never hard-deletes anything: every cleaned file moves safely to macOS Trash and remains 100% recoverable.',
];

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-11 items-center gap-2 rounded-md border border-border px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/40"
    >
      {children}
      <ArrowUpRight className="size-4 opacity-60" aria-hidden="true" />
    </a>
  );
}

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const sizes = await getVelaSizes();
  return { ...baseMetadata, description: velaSummary(sizes) };
}

export default async function VelaPage(): Promise<React.JSX.Element> {
  const sizes = await getVelaSizes();
  const FACTS = buildFacts(sizes);
  return (
    <main id="main" className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_80%_40%,black,transparent_65%)]"
        >
          <div className="iso-grid size-full opacity-60" />
        </div>
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-x-10 gap-y-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex items-center gap-2 font-mono text-xs text-muted-foreground"
            >
              <Link href="/" className="hover:text-foreground">
                RHL AI
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <Link href="/products" className="hover:text-foreground">
                Products
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <span className="text-foreground">Vela</span>
            </nav>
            <div className="flex items-center gap-3.5">
              <Image
                src={VELA.logo}
                alt="Vela macOS app icon"
                width={52}
                height={52}
                priority
                className="size-13 rounded-2xl shadow-lg shadow-sky-500/10 ring-1 ring-white/10"
              />
              <p className="label">macOS notch app · native Swift 6 · opt-in plugins</p>
            </div>
            <h1 className="display-lg mt-4">
              {VELA.name}. <span className="text-muted-foreground">{VELA.tagline}</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {velaSummary(sizes)}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <TrackedDownloadLink
                slug="vela"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <Download className="size-4" aria-hidden="true" />
                Download Vela.dmg — free
              </TrackedDownloadLink>
              <Link
                href="/products/vela/demo"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/60 hover:bg-accent"
              >
                <Sparkles className="size-4 text-primary" aria-hidden="true" />
                Try Live Notch Demo
              </Link>
              <ExternalLink href={VELA.repo}>Source on GitHub</ExternalLink>
              <ExternalLink href={VELA.changelog}>Changelog</ExternalLink>
              <FirstLaunchHelpLink className="link-line text-sm text-muted-foreground transition-colors hover:text-foreground" />
            </div>
            <div className="mt-6">
              <a
                href="https://www.producthunt.com/products/vela-15?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-vela-883ee65f-c413-49ab-9487-dda9ea11a3f7"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full"
              >
                <Image
                  src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1355396&amp;theme=light&amp;t=1796975454600"
                  alt="Vela - native macOS notch companion & plugin hub | Product Hunt"
                  width={250}
                  height={54}
                  unoptimized
                  className="h-auto max-w-full"
                />
              </a>
            </div>
            <p className="mt-5 font-mono text-[11px] text-muted-foreground">
              {VELA.platform} · Global shortcut {VELA.shortcut} · Auto-hooks Claude Code,
              Antigravity &amp; Codex CLI.
            </p>
          </div>
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <IsoVela dmgLabel={sizes.dmg} />
          </div>
        </div>

        <dl className="relative mx-auto grid max-w-7xl grid-cols-2 border-t border-border px-4 sm:px-6 md:grid-cols-4">
          {FACTS.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col-reverse border-border py-5 max-md:[&:nth-child(-n+2)]:border-b md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-6"
            >
              <dt className="mt-2 text-xs text-muted-foreground">{fact.label}</dt>
              <dd className="font-pixel text-2xl leading-none text-foreground sm:text-3xl">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* First 60 Seconds Quick-Start Strip */}
      <section
        aria-labelledby="first-minute-title"
        className="border-b border-border py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="label">
                  <span className="text-primary">Quick Start</span> — Your first 60 seconds
                </p>
                <h2
                  id="first-minute-title"
                  className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
                >
                  No manual needed—Vela guides you inside the notch.
                </h2>
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">
                Built-in 3-step tour · Drag-to-resize · Notch / Square / Pill
              </p>
            </div>
          </Reveal>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {VELA_FIRST_MINUTE.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.05}>
                <div className="flex h-full flex-col rounded-lg border border-border bg-card/70 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      STEP {item.step}
                    </span>
                    <span className="rounded-md border border-border bg-muted/40 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {item.shortcut}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What's new strip */}
      <section aria-labelledby="whats-new-title" className="border-b border-border py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="label">
                  <span className="text-primary">What&rsquo;s new</span> — v1.10 · latest release v
                  {sizes.version}
                </p>
                <h2
                  id="whats-new-title"
                  className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
                >
                  Hover to open, and your Mac&rsquo;s vitals in the notch.
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <a
                  href={VELA.changelog}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-line inline-flex items-center gap-1.5 text-foreground"
                >
                  <ScrollText className="size-3.5 text-primary" aria-hidden="true" />
                  Full changelog
                </a>
                <a
                  href={VELA.announcements}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-line inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  Release announcements
                  <ArrowUpRight className="size-3.5 opacity-60" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VELA_WHATS_NEW.map((item, idx) => (
              <Reveal key={item.tag} delay={idx * 0.05}>
                <div className="flex h-full flex-col rounded-lg border border-border bg-card/70 p-5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {item.tag}
                  </span>
                  <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 01: Sticky-Scroll Visual Showcase */}
      <VelaSurfacesScroll installedSize={sizes.installed} />

      {/* Section 02: Sticky-Scroll Core Capabilities */}
      <VelaCoreFeaturesScroll features={VELA_FEATURES} />

      {/* v1.10 scenes: hover-to-open and System Stats */}
      <VelaHoverScroll />
      <VelaStatsScroll />

      {/* Section 03: Scroll-Pinned Horizontal Plugin Dock (3 cards per frame) */}
      <VelaPluginsDock plugins={VELA_PLUGINS} installedSize={sizes.installed} />

      <FirstLaunchSection />

      {/* Section 04: Install & Privacy */}
      <section aria-labelledby="install-title" className="py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-10 gap-y-14 px-4 sm:px-6 lg:grid-cols-2">
          <Reveal>
            <p className="label">
              <span className="text-primary">04</span> — Zero-config install
            </p>
            <h2 id="install-title" className="display-md mt-4">
              Drag to Applications. Done.
            </h2>
            <ol className="mt-8 space-y-4">
              {velaInstall(sizes).map((step, index) => (
                <li key={step} className="grid grid-cols-[2rem_1fr] gap-x-3 text-sm">
                  <span className="font-mono text-xs text-primary">0{index + 1}</span>
                  <span className="leading-relaxed text-foreground/90">{step}</span>
                </li>
              ))}
            </ol>
            <TrackedDownloadLink
              slug="vela"
              className="mt-8 inline-flex h-11 items-center gap-2 rounded-md bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Download className="size-4" aria-hidden="true" />
              Vela.dmg
            </TrackedDownloadLink>
            <p className="mt-3 text-xs text-muted-foreground">
              macOS shows a warning on first open.{' '}
              <FirstLaunchHelpLink className="link-line text-foreground">First launch help</FirstLaunchHelpLink>
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="label">
              <span className="text-primary">05</span> — Privacy &amp; safety
            </p>
            <h2 className="display-md mt-4">Local-first by architecture.</h2>
            <ul className="mt-8 space-y-4">
              {PRIVACY.map((point) => (
                <li key={point} className="grid grid-cols-[1.5rem_1fr] gap-x-3 text-sm">
                  <ShieldCheck className="mt-0.5 size-4 text-success" aria-hidden="true" />
                  <span className="leading-relaxed text-muted-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

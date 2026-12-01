import * as React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  ChevronRight,
  Download,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { IsoVela } from '@/components/home/iso-vela';
import { Reveal } from '@/components/motion/reveal';
import { Spotlight } from '@/components/motion/spotlight';
import { getVelaSizes } from '@/lib/vela-release';
import { TrackedDownloadLink } from '@/components/tracked-download-link';
import {
  VELA,
  VELA_FEATURES,
  VELA_FIRST_MINUTE,
  velaInstall,
  velaSummary,
  VELA_PLUGINS,
} from '@/content/vela';

const baseMetadata: Metadata = {
  title: 'Vela — native macOS notch companion & plugin hub · RHL AI',
  description:
    'Native macOS notch companion for AI coding agents: zero-config hooks, subagent-aware approvals, Hover Peek, Now Playing and 12 opt-in plugins.',
  icons: {
    icon: '/products/vela/logo.png',
    apple: '/products/vela/logo.png',
  },
};

function buildFacts(sizes: { dmg: string; installed: string }): { value: string; label: string }[] {
  return [
  { value: sizes.dmg, label: `DMG download (${sizes.installed} app · +10 KB all 12 plugins)` },
  { value: '0%', label: 'idle CPU & zero Electron bloat' },
  { value: '12', label: 'opt-in plugins (0 KB extra binary size)' },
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
      <section aria-labelledby="first-minute-title" className="border-b border-border py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="label">
                  <span className="text-primary">Quick Start</span> — Your first 60 seconds
                </p>
                <h2 id="first-minute-title" className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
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

      {/* Section 01: Asymmetric Visual Showcase */}
      <section aria-labelledby="surfaces-title" className="border-b border-border py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <p className="label">
              <span className="text-primary">01</span> — Three surfaces, zero clutter
            </p>
            <h2 id="surfaces-title" className="display-md mt-4 max-w-2xl">
              Ambient in the notch, detailed when you need space.
            </h2>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left tall asymmetric card: Live Notch Hub */}
            <Reveal className="lg:col-span-5">
              <Spotlight className="flex h-full flex-col justify-between rounded-lg border border-border bg-card p-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                    Notch Hub · {VELA.shortcut}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                    Live bot doodle &amp; multi-chat counter
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    While Claude Code or Antigravity runs in another tab, Vela animates in your
                    notch wing—orange for Claude, blue for Antigravity, green for Codex—and expands
                    smoothly when work finishes.
                  </p>
                </div>

                {/* Stylized Notch Preview */}
                <div className="mt-6 rounded-xl border border-border bg-[#07090d] p-4 text-slate-100">
                  <div className="mx-auto flex max-w-[270px] items-center justify-between rounded-b-2xl border border-t-0 border-white/15 bg-black px-3.5 py-2">
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-flex h-3.5 w-6 items-center justify-center gap-1 rounded border border-sky-400/70 bg-sky-400/15">
                        <span className="h-1.5 w-1 rounded-full bg-sky-400" />
                        <span className="h-1.5 w-1 rounded-full bg-sky-400" />
                      </span>
                      <span className="font-mono text-[11px] text-white/90">Vela</span>
                    </span>
                    <span className="font-mono text-[10px] text-sky-300">2 Run</span>
                  </div>
                  <div className="mt-4 space-y-2 font-mono text-[11px]">
                    <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                      <span className="text-orange-400">Claude Code</span>
                      <span className="text-emerald-400">24 tests passed</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                      <span className="text-sky-400">Antigravity</span>
                      <span className="text-amber-300">Needs approval</span>
                    </div>
                  </div>
                </div>
              </Spotlight>
            </Reveal>

            {/* Right stacked asymmetric cards: Storage Heatmap + E2E 5G Companion */}
            <div className="grid grid-cols-1 gap-6 lg:col-span-7">
              <Reveal delay={0.06}>
                <Spotlight className="rounded-lg border border-border bg-card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                      Opt-In Cleaner · Finviz-Style Treemap
                    </p>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Vela footprint: {sizes.installed}
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                    See your whole Mac as a color-coded storage heatmap
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Green blocks are safe-to-clean caches; red &amp; amber blocks surface large
                    personal folders like Movies or Desktop. Click any block to inspect files, ask
                    Vela in plain English, or move selected items safely to Trash.
                  </p>
                  <div className="mt-5 grid grid-cols-12 gap-1.5 font-mono text-[10px] text-white">
                    <div className="col-span-5 rounded-md border border-rose-400/40 bg-rose-700/75 p-3">
                      <div className="font-medium">Movies</div>
                      <div className="mt-1 text-xs font-semibold">14.2 GB</div>
                    </div>
                    <div className="col-span-4 rounded-md border border-emerald-400/40 bg-emerald-700/75 p-3">
                      <div className="font-medium">App Caches</div>
                      <div className="mt-1 text-xs font-semibold">4.1 GB · Safe</div>
                    </div>
                    <div className="col-span-3 grid gap-1.5">
                      <div className="rounded-md border border-amber-400/40 bg-amber-700/75 px-2.5 py-2">
                        <div>Desktop · 1.8 GB</div>
                      </div>
                      <div className="rounded-md border border-emerald-400/40 bg-emerald-800/75 px-2.5 py-2">
                        <div>npm · 840 MB</div>
                      </div>
                    </div>
                  </div>
                </Spotlight>
              </Reveal>

              <Reveal delay={0.1}>
                <Spotlight className="rounded-lg border border-border bg-card p-6">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                      Built-In Ask Bar · On-Device Apple Intelligence
                    </p>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-400">
                      <Sparkles className="size-3" aria-hidden="true" />
                      FoundationModels
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                    Ask questions &amp; run commands right inside your notch
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    On Macs with Apple Intelligence enabled, open the Ask tab (or Cleaner Q&amp;A)
                    to ask questions in plain English, launch URLs in any browser, condense verbose
                    agent logs, and turn 1-hour meeting transcripts into structured Apple Notes—100%
                    on-device with zero API keys, and fast deterministic fallbacks on Macs without
                    it.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] text-muted-foreground">
                    <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1">
                      &ldquo;Open localhost:3000 in Brave&rdquo;
                    </span>
                    <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1">
                      &ldquo;What&rsquo;s using the most disk space?&rdquo;
                    </span>
                    <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1">
                      &ldquo;Focus Claude Code&rdquo;
                    </span>
                  </div>
                </Spotlight>
              </Reveal>

              <Reveal delay={0.14}>
                <Spotlight className="rounded-lg border border-border bg-card p-6">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                      Opt-In Phone Companion · $0 Infrastructure
                    </p>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-500">
                      <Lock className="size-3" aria-hidden="true" />
                      AES-256-GCM
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                    Local Wi-Fi QR dashboard + encrypted 5G push alerts
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Scan once on Wi-Fi to mirror live agent status, approve/deny Claude Code
                    prompts, and access Smart Clipboard on your phone—or enable free 5G alerts via
                    Telegram, ntfy.sh, Tailscale, or an E2E AES-256-GCM encrypted Vercel relay.
                  </p>
                </Spotlight>
              </Reveal>
            </div>
          </div>

          {/* Interactive Workflow Visual Cards: 1-Click Agent Handoff + Notch Shape & Resize */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Reveal delay={0.16}>
              <Spotlight className="flex h-full flex-col justify-between rounded-lg border border-border bg-card p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                      Opt-In Agent Handoff · Zero Copy-Paste
                    </p>
                    <span className="font-mono text-[11px] text-emerald-500">
                      Verify · Explain · Continue
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                    1-click context handoff between AI coding agents
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Finished work in Antigravity or hit a limit in Claude? Click{' '}
                    <span className="font-mono text-foreground">Hand Off</span> on any Activity
                    card—Vela packages the repo path, secret-redacted{' '}
                    <span className="font-mono text-foreground">git diff</span>, and session
                    context, runs read-only Verify/Explain right in the notch, and lets you jump
                    into the live session with{' '}
                    <span className="font-mono text-foreground">Resume in Claude / Codex ↗</span>.
                  </p>
                </div>

                {/* Stylized Notch Handoff UI Mockup */}
                <div className="mt-5 space-y-2.5 rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[11px] text-slate-200">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold text-sky-400">Antigravity</div>
                      <div className="truncate text-xs font-medium text-white">
                        Auth middleware refactor finished
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-sky-400/40 bg-sky-400/15 px-2.5 py-1 text-[10px] font-semibold text-sky-300">
                      ⇄ Hand Off
                    </span>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-black/50 p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full border border-sky-400/40 bg-sky-400/20 px-2 py-0.5 text-[10px] font-semibold text-white">
                          Verify
                        </span>
                        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                          Explain
                        </span>
                        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                          Continue
                        </span>
                      </div>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-sky-300">
                        📁 Vela · Read-only
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="text-slate-500">Send to:</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-white">
                        <span className="size-1.5 rounded-full bg-orange-400" />
                        Claude
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-white">
                        <span className="size-1.5 rounded-full bg-emerald-400" />
                        Codex
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-white">
                        <span className="size-1.5 rounded-full bg-amber-400" />
                        OpenCode
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-white">
                        <span className="size-1.5 rounded-full bg-sky-400" />
                        Antigravity
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-400/25 bg-emerald-500/[0.07] px-3 py-2 text-[10px]">
                    <span className="text-sky-300">⌄ View Full Output</span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-semibold text-emerald-300">
                        Resume in Claude ↗
                      </span>
                      <span className="text-slate-400">Copy</span>
                    </div>
                  </div>
                </div>
              </Spotlight>
            </Reveal>

            <Reveal delay={0.2}>
              <Spotlight className="flex h-full flex-col justify-between rounded-lg border border-border bg-card p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                      Custom Notch Appearance · Live Resize
                    </p>
                    <span className="font-mono text-[11px] text-sky-400">
                      Notch · Square · Pill
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                    Reshape &amp; drag-resize your notch to fit your desk
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Click the <span className="font-mono text-foreground">sliders</span> icon in
                    the notch header to switch between classic <strong>Notch</strong>, sharp{' '}
                    <strong>Square</strong>, or detached <strong>Floating Pill</strong> (great on
                    external monitors), pick <strong>Compact / Default / Wide</strong>, or drag the
                    bottom-right corner freely and double-click to reset.
                  </p>
                </div>

                {/* Stylized Notch Shapes + Resize Handle UI Mockup */}
                <div className="mt-5 space-y-3 rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[10px] text-slate-200">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="flex flex-col items-center rounded-lg border border-sky-400/40 bg-sky-400/10 p-2.5">
                      <div className="h-5 w-16 rounded-b-xl border border-t-0 border-white/25 bg-black" />
                      <span className="mt-2 font-semibold text-white">Notch</span>
                      <span className="text-[9px] text-sky-300">Default</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
                      <div className="h-5 w-16 rounded-b-sm border border-t-0 border-white/25 bg-black" />
                      <span className="mt-2 font-semibold text-slate-200">Square</span>
                      <span className="text-[9px] text-slate-400">Sharp HUD</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
                      <div className="mt-1 h-4 w-16 rounded-full border border-white/25 bg-black" />
                      <span className="mt-2 font-semibold text-slate-200">Floating Pill</span>
                      <span className="text-[9px] text-slate-400">Ext displays</span>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between rounded-lg border border-dashed border-white/20 bg-black/60 px-3 py-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-slate-400">Size:</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-slate-300">
                        Compact
                      </span>
                      <span className="rounded-full border border-sky-400/40 bg-sky-400/20 px-2 py-0.5 font-semibold text-white">
                        Default
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-slate-300">
                        Wide
                      </span>
                    </div>
                    <span className="text-[9.5px] text-slate-400">Drag corner ↘</span>
                  </div>
                </div>
              </Spotlight>
            </Reveal>
          </div>

          {/* Full-Width Visual Card: Full-Notch Liquid Battery Fill & Low-Battery Alert */}
          <div className="mt-6">
            <Reveal delay={0.24}>
              <Spotlight className="rounded-lg border border-border bg-card p-6">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                        Native Power Feedback · Zero Bloat
                      </p>
                      <span className="font-mono text-[11px] text-emerald-500">
                        0% CPU · IOKit
                      </span>
                    </div>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                      Your notch becomes a liquid battery meter
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      Plug in your charger—or drop below 20% unplugged—and the entire Vela notch
                      smoothly fills left-to-right for 4.5 seconds with dynamic color feedback, then
                      returns calmly to your normal notch. Pure SwiftUI vectors with zero image
                      assets and zero idle CPU.
                    </p>
                    <div className="mt-4">
                      <Link
                        href="/products/vela/demo"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary hover:underline"
                      >
                        Try it live in the Notch Simulator
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {/* 3-State Stylized Full-Notch Battery Fill Preview */}
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[10px] text-slate-200 sm:grid-cols-3 lg:col-span-7">
                    {/* 100% Fully Charged */}
                    <div className="flex flex-col items-center rounded-lg border border-emerald-400/30 bg-white/[0.02] p-3">
                      <div className="relative h-11 w-full overflow-hidden rounded-b-xl border border-t-0 border-emerald-400/70 bg-black shadow-[0_4px_16px_rgba(52,211,153,0.28)]">
                        <div
                          className="absolute inset-y-0 left-0 w-full"
                          style={{
                            background:
                              'linear-gradient(90deg, #047857 0%, #10B981 55%, #34D399 100%)',
                          }}
                        />
                        <div className="relative z-10 flex h-full flex-col justify-between px-2.5 py-1">
                          <span className="self-end text-[10px] font-bold text-white drop-shadow">
                            100%
                          </span>
                          <span className="self-center text-[9px] font-semibold text-white/95 drop-shadow">
                            Fully Charged
                          </span>
                        </div>
                      </div>
                      <span className="mt-2.5 font-semibold text-emerald-300">100% Charged</span>
                      <span className="text-[9px] text-slate-400">Full emerald fill</span>
                    </div>

                    {/* 68% Charging */}
                    <div className="flex flex-col items-center rounded-lg border border-white/10 bg-white/[0.02] p-3">
                      <div className="relative h-11 w-full overflow-hidden rounded-b-xl border border-t-0 border-emerald-400/55 bg-black shadow-[0_4px_14px_rgba(52,211,153,0.2)]">
                        <div
                          className="absolute inset-y-0 left-0 w-[68%]"
                          style={{
                            background:
                              'linear-gradient(90deg, #047857 0%, #10B981 60%, #34D399 100%)',
                          }}
                        />
                        <div className="relative z-10 flex h-full flex-col justify-between px-2.5 py-1">
                          <span className="self-end text-[10px] font-bold text-white drop-shadow">
                            68%
                          </span>
                          <span className="self-center text-[9px] font-semibold text-white/95 drop-shadow">
                            Charging
                          </span>
                        </div>
                      </div>
                      <span className="mt-2.5 font-semibold text-slate-200">Proportional Fill</span>
                      <span className="text-[9px] text-slate-400">Green ≥50% · Amber 21–49%</span>
                    </div>

                    {/* 14% Low Battery Alert */}
                    <div className="flex flex-col items-center rounded-lg border border-red-400/30 bg-white/[0.02] p-3">
                      <div className="relative h-11 w-full overflow-hidden rounded-b-xl border border-t-0 border-red-400/70 bg-black shadow-[0_4px_16px_rgba(248,113,113,0.28)]">
                        <div
                          className="absolute inset-y-0 left-0 w-[22%]"
                          style={{
                            background:
                              'linear-gradient(90deg, #991B1B 0%, #DC2626 55%, #F87171 100%)',
                          }}
                        />
                        <div className="relative z-10 flex h-full flex-col justify-between px-2.5 py-1">
                          <span className="self-end text-[10px] font-bold text-white drop-shadow">
                            14%
                          </span>
                          <span className="self-center text-[9px] font-semibold text-white/95 drop-shadow">
                            Low Battery
                          </span>
                        </div>
                      </div>
                      <span className="mt-2.5 font-semibold text-red-300">≤ 20% Alert</span>
                      <span className="text-[9px] text-slate-400">One-shot unplugged warning</span>
                    </div>
                  </div>
                </div>
              </Spotlight>
            </Reveal>
          </div>

          {/* Full-Width Visual Card: Universal On-Device Voice Dictation (⌥D) */}
          <div className="mt-6">
            <Reveal delay={0.28}>
              <Spotlight className="rounded-lg border border-border bg-card p-6">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                        Opt-In Universal Dictation · ⌥D Anywhere
                      </p>
                      <span className="font-mono text-[11px] text-emerald-500">
                        Neural Speech · 0 KB
                      </span>
                    </div>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                      Speak in any app—auto-type with on-device Neural Speech
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      Press <span className="font-mono text-foreground">⌥D</span> inside WhatsApp,
                      Apple Notes, Claude Code, or any browser. Vela uses macOS 26&rsquo;s neural{' '}
                      <span className="font-mono text-foreground">SpeechAnalyzer</span> (with
                      automatic Dictation fallback) plus a strictly opt-in{' '}
                      <strong>Apple Intelligence Polish</strong> toggle that cleans punctuation,
                      slang, and dev terms 100% locally.
                    </p>
                    <div className="mt-4">
                      <Link
                        href="/products/vela/demo"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary hover:underline"
                      >
                        Test Voice Dictation (⌥D) in the Notch Simulator
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {/* Stylized Universal Dictation Notch HUD Mockup */}
                  <div className="rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[11px] text-slate-200 lg:col-span-7">
                    <div className="mx-auto max-w-md overflow-hidden rounded-b-2xl border border-t-0 border-white/15 bg-black shadow-2xl">
                      <div className="flex items-center justify-between px-3.5 py-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/45 bg-red-500/20 px-2 py-0.5 text-[9.5px] text-red-200">
                            <span className="size-1.5 rounded-full bg-red-400" />
                            ||||
                          </span>
                          <span className="font-sans text-[10.5px] font-semibold text-emerald-300">
                            Neural
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full bg-white px-2.5 py-0.5 font-sans text-[10px] font-bold text-black">
                            Done · ⌥D
                          </span>
                          <span className="flex size-5 items-center justify-center rounded-full bg-white/10 text-[10px] text-white/60">
                            ✕
                          </span>
                        </div>
                      </div>
                      <div className="px-4 py-2 font-sans text-xs leading-relaxed text-white/95">
                        &ldquo;Hey bro, ngl the new Vela dictation in the notch works fr! Can we
                        ship PR #11 tonight and test it inside WhatsApp and Apple Notes?&rdquo;
                      </div>
                      <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] px-3.5 py-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-0.5 font-sans text-[10px] font-semibold text-black">
                          ✦ AI Polish: On
                        </span>
                        <span className="text-[10px] text-white/45">26 words · On-device</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Spotlight>
            </Reveal>
          </div>
          {/* Full-Width Visual Card: Now Playing */}
          <div className="mt-6">
            <Reveal delay={0.32}>
              <Spotlight className="rounded-lg border border-border bg-card p-6">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                        Opt-In Now Playing
                      </p>
                      <span className="font-mono text-[11px] text-emerald-500">0% CPU when off</span>
                    </div>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                      See what&rsquo;s playing from any app or browser tab
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      YouTube, Spotify, Music and more show up in the notch wings or a separate
                      Dynamic-Island-style bubble with a progress ring. Expand into a{' '}
                      <strong>Liquid Glass</strong> card with play/pause, skip and seek, click the
                      source app chip to jump back, and switch apps when several are playing.
                      Agent approvals take over the notch while music stays in its bubble.
                    </p>
                    <div className="mt-4">
                      <Link
                        href="/products/vela/demo"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary hover:underline"
                      >
                        Try Now Playing in the Notch Simulator
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {/* Stylized Now Playing Liquid Glass Card Mockup */}
                  <div className="rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[11px] text-slate-200 lg:col-span-7">
                    <div className="mx-auto max-w-md overflow-hidden rounded-b-2xl border border-t-0 border-white/15 bg-black shadow-2xl">
                      <div className="flex items-center justify-between px-3.5 py-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/45 bg-sky-400/15 px-2 py-0.5 font-sans text-[10px] text-sky-200">
                          ♪ Streaming app
                        </span>
                        <span className="text-[10px] text-white/45">2 apps playing</span>
                      </div>
                      <div className="px-4 py-2 font-sans">
                        <p className="text-xs font-semibold text-white/95">Midnight Compile</p>
                        <p className="text-[10.5px] text-white/55">Night Shift FM</p>
                        <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                          <div className="h-full w-[38%] rounded-full bg-sky-400" />
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-4 border-t border-white/10 bg-white/[0.03] px-3.5 py-2 text-white/80">
                        <span aria-hidden="true">⏮</span>
                        <span className="flex size-6 items-center justify-center rounded-full bg-white text-[10px] text-black">
                          ⏸
                        </span>
                        <span aria-hidden="true">⏭</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Spotlight>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 02: Core Capabilities */}
      <section aria-labelledby="features-title" className="border-b border-border py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-10 gap-y-10 px-4 sm:px-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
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
          </Reveal>
          <ol className="lg:col-span-8">
            {VELA_FEATURES.map((feature, index) => (
              <Reveal
                as="li"
                key={feature.tag}
                delay={index * 0.05}
                className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-border py-6 last:border-b sm:grid-cols-[4rem_12rem_1fr] sm:gap-x-8"
              >
                <span className="font-pixel text-xl leading-none text-muted-foreground">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-primary">
                    {feature.tag}
                    {feature.ai ? ' · optional AI' : ' · native Swift'}
                  </p>
                </div>
                <p className="col-start-2 mt-3 text-sm leading-relaxed text-muted-foreground sm:col-start-3 sm:mt-0">
                  {feature.body}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 03: Opt-In Plugin Ecosystem */}
      <section aria-labelledby="plugins-title" className="border-b border-border py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <p className="label">
              <span className="text-primary">03</span> — Opt-in plugin ecosystem
            </p>
            <h2 id="plugins-title" className="display-md mt-4 max-w-2xl">
              Install only what you use. Remove anytime.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Every plugin ships dormant inside the {sizes.installed} native Swift binary using built-in macOS
              frameworks—zero Electron, zero Node/Python runtime. Uninstalled plugins render no tabs
              and use 0% CPU; enabling all 12 plugins adds only ~10 KB of JSON config on disk.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {VELA_PLUGINS.map((plugin, idx) => (
              <Reveal key={plugin.id} delay={idx * 0.06}>
                <Spotlight className="flex h-full flex-col justify-between rounded-lg border border-border bg-card p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                        {plugin.tag}
                      </span>
                      <Sparkles className="size-4 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                      {plugin.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {plugin.summary}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-border pt-4 text-xs text-foreground/85">
                    {plugin.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="font-bold text-primary">―</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Spotlight>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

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

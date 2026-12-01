'use client';

import * as React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { ArrowUpRight, Lock, Sparkles } from 'lucide-react';
import { Spotlight } from '@/components/motion/spotlight';
import { usePrefersReducedMotion } from '@/components/motion/use-media-query';
import { VELA } from '@/content/vela';
import { cn } from '@/lib/utils';

export interface VelaSurfacesScrollProps {
  readonly installedSize: string;
}

interface SurfaceDefinition {
  readonly id: string;
  readonly navLabel: string;
  readonly kicker: string;
  readonly badge?: {
    readonly label: string;
    readonly tone: 'muted' | 'sky' | 'emerald';
    readonly icon?: 'sparkles' | 'lock';
  };
  readonly title: string;
  readonly description: React.ReactNode;
  readonly cta?: {
    readonly href: string;
    readonly label: string;
  };
  readonly preview: React.ReactNode;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function formatStep(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function buildSurfaces(installedSize: string): SurfaceDefinition[] {
  return [
    {
      id: 'notch-hub',
      navLabel: 'Live Notch Hub',
      kicker: `Notch Hub · ${VELA.shortcut}`,
      badge: { label: 'Parallel Agents', tone: 'sky' },
      title: 'Live bot doodle & multi-chat counter',
      description:
        'While Claude Code or Antigravity runs in another tab, Vela animates in your notch wing—orange for Claude, blue for Antigravity, green for Codex—and expands smoothly when work finishes.',
      preview: (
        <div className="rounded-xl border border-border bg-[#07090d] p-5 text-slate-100">
          <div className="mx-auto flex max-w-[290px] items-center justify-between rounded-b-2xl border border-t-0 border-white/15 bg-black px-4 py-2.5">
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex h-3.5 w-6 items-center justify-center gap-1 rounded border border-sky-400/70 bg-sky-400/15">
                <span className="h-1.5 w-1 rounded-full bg-sky-400" />
                <span className="h-1.5 w-1 rounded-full bg-sky-400" />
              </span>
              <span className="font-mono text-[11px] text-white/90">Vela</span>
            </span>
            <span className="font-mono text-[10px] text-sky-300">2 Run</span>
          </div>
          <div className="mt-5 space-y-2.5 font-mono text-[11px]">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
              <span className="text-orange-400">Claude Code</span>
              <span className="text-emerald-400">24 tests passed</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
              <span className="text-sky-400">Antigravity</span>
              <span className="text-amber-300">Needs approval</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'cleaner',
      navLabel: 'Storage Heatmap',
      kicker: 'Opt-In Cleaner · Finviz-Style Treemap',
      badge: { label: `Vela footprint: ${installedSize}`, tone: 'muted' },
      title: 'See your whole Mac as a color-coded storage heatmap',
      description:
        'Green blocks are safe-to-clean caches; red & amber blocks surface large personal folders like Movies or Desktop. Click any block to inspect files, ask Vela in plain English, or move selected items safely to Trash.',
      preview: (
        <div className="rounded-xl border border-border bg-[#07090d] p-5">
          <div className="grid grid-cols-12 gap-2 font-mono text-[10px] text-white">
            <div className="col-span-5 rounded-md border border-rose-400/40 bg-rose-700/75 p-4">
              <div className="font-medium">Movies</div>
              <div className="mt-1.5 text-sm font-semibold">14.2 GB</div>
            </div>
            <div className="col-span-4 rounded-md border border-emerald-400/40 bg-emerald-700/75 p-4">
              <div className="font-medium">App Caches</div>
              <div className="mt-1.5 text-sm font-semibold">4.1 GB · Safe</div>
            </div>
            <div className="col-span-3 grid gap-2">
              <div className="rounded-md border border-amber-400/40 bg-amber-700/75 px-3 py-2.5">
                <div>Desktop · 1.8 GB</div>
              </div>
              <div className="rounded-md border border-emerald-400/40 bg-emerald-800/75 px-3 py-2.5">
                <div>npm · 840 MB</div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'ask-bar',
      navLabel: 'Apple Intelligence Ask',
      kicker: 'Built-In Ask Bar · On-Device Apple Intelligence',
      badge: { label: 'FoundationModels', tone: 'sky', icon: 'sparkles' },
      title: 'Ask questions & run commands right inside your notch',
      description:
        'On Macs with Apple Intelligence enabled, open the Ask tab (or Cleaner Q&A) to ask questions in plain English, launch URLs in any browser, condense verbose agent logs, and turn 1-hour meeting transcripts into structured Apple Notes—100% on-device with zero API keys, and fast deterministic fallbacks on Macs without it.',
      preview: (
        <div className="rounded-xl border border-border bg-[#07090d] p-5 font-mono text-[11px] text-slate-200">
          <div className="rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-xs text-white/90">
            <span className="mr-2 text-sky-400">✦</span>
            Ask Vela anything or run a command…
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-slate-300">
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
              &ldquo;Open localhost:3000 in Brave&rdquo;
            </span>
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
              &ldquo;What&rsquo;s using the most disk space?&rdquo;
            </span>
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
              &ldquo;Focus Claude Code&rdquo;
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'phone-companion',
      navLabel: 'Phone Companion & 5G',
      kicker: 'Opt-In Phone Companion · $0 Infrastructure',
      badge: { label: 'AES-256-GCM', tone: 'emerald', icon: 'lock' },
      title: 'Local Wi-Fi QR dashboard + encrypted 5G push alerts',
      description:
        'Scan once on Wi-Fi to mirror live agent status, approve/deny Claude Code prompts, and access Smart Clipboard on your phone—or enable free 5G alerts via Telegram, ntfy.sh, Tailscale, or an E2E AES-256-GCM encrypted Vercel relay.',
      preview: (
        <div className="rounded-xl border border-border bg-[#07090d] p-5 font-mono text-[11px] text-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/[0.08] px-3.5 py-2.5">
            <span className="text-emerald-300">● Wi-Fi QR paired · 127.0.0.1:7878</span>
            <span className="text-[10px] text-slate-400">E2E #fragment key</span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <div className="text-[10px] text-amber-300">Claude Code · Approval</div>
              <div className="mt-1 text-xs text-white">Approve Bash? · pnpm test</div>
              <div className="mt-2.5 flex gap-2 text-[10px]">
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                  Allow
                </span>
                <span className="rounded bg-rose-500/20 px-2 py-0.5 text-rose-300">Deny</span>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <div className="text-[10px] text-sky-300">5G Relay · Away Mode</div>
              <div className="mt-1 text-xs text-white">Telegram · ntfy.sh · Tailscale</div>
              <div className="mt-2 text-[10px] text-slate-400">Zero server storage · $0/mo</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'agent-handoff',
      navLabel: '1-Click Agent Handoff',
      kicker: 'Opt-In Agent Handoff · Zero Copy-Paste',
      badge: { label: 'Verify · Explain · Continue', tone: 'emerald' },
      title: '1-click context handoff between AI coding agents',
      description: (
        <>
          Finished work in Antigravity or hit a limit in Claude? Click{' '}
          <span className="font-mono text-foreground">Hand Off</span> on any Activity card—Vela
          packages the repo path, secret-redacted{' '}
          <span className="font-mono text-foreground">git diff</span>, and session context, runs
          read-only Verify/Explain right in the notch, and lets you jump into the live session with{' '}
          <span className="font-mono text-foreground">Resume in Claude / Codex ↗</span>.
        </>
      ),
      preview: (
        <div className="space-y-2.5 rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[11px] text-slate-200">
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
                Vela · Read-only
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
      ),
    },
    {
      id: 'appearance',
      navLabel: 'Shapes & Live Resize',
      kicker: 'Custom Notch Appearance · Live Resize',
      badge: { label: 'Notch · Square · Pill', tone: 'sky' },
      title: 'Reshape & drag-resize your notch to fit your desk',
      description: (
        <>
          Click the <span className="font-mono text-foreground">sliders</span> icon in the notch
          header to switch between classic <strong>Notch</strong>, sharp <strong>Square</strong>, or
          detached <strong>Floating Pill</strong> (great on external monitors), pick{' '}
          <strong>Compact / Default / Wide</strong>, or drag the bottom-right corner freely and
          double-click to reset.
        </>
      ),
      preview: (
        <div className="space-y-3 rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[10px] text-slate-200">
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
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-slate-300">Compact</span>
              <span className="rounded-full border border-sky-400/40 bg-sky-400/20 px-2 py-0.5 font-semibold text-white">
                Default
              </span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-slate-300">Wide</span>
            </div>
            <span className="text-[9.5px] text-slate-400">Drag corner ↘</span>
          </div>
        </div>
      ),
    },
    {
      id: 'battery',
      navLabel: 'Liquid Battery Meter',
      kicker: 'Native Power Feedback · Zero Bloat',
      badge: { label: '0% CPU · IOKit', tone: 'emerald' },
      title: 'Your notch becomes a liquid battery meter',
      description:
        'Plug in your charger—or drop below 20% unplugged—and the entire Vela notch smoothly fills left-to-right for 4.5 seconds with dynamic color feedback, then returns calmly to your normal notch. Pure SwiftUI vectors with zero image assets and zero idle CPU.',
      cta: { href: '/products/vela/demo', label: 'Try it live in the Notch Simulator' },
      preview: (
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[10px] text-slate-200 sm:grid-cols-3">
          <div className="flex flex-col items-center rounded-lg border border-emerald-400/30 bg-white/[0.02] p-3">
            <div className="relative h-11 w-full overflow-hidden rounded-b-xl border border-t-0 border-emerald-400/70 bg-black shadow-[0_4px_16px_rgba(52,211,153,0.28)]">
              <div
                className="absolute inset-y-0 left-0 w-full"
                style={{
                  background: 'linear-gradient(90deg, #047857 0%, #10B981 55%, #34D399 100%)',
                }}
              />
              <div className="relative z-10 flex h-full flex-col justify-between px-2.5 py-1">
                <span className="self-end text-[10px] font-bold text-white drop-shadow">100%</span>
                <span className="self-center text-[9px] font-semibold text-white/95 drop-shadow">
                  Fully Charged
                </span>
              </div>
            </div>
            <span className="mt-2.5 font-semibold text-emerald-300">100% Charged</span>
            <span className="text-[9px] text-slate-400">Full emerald fill</span>
          </div>

          <div className="flex flex-col items-center rounded-lg border border-white/10 bg-white/[0.02] p-3">
            <div className="relative h-11 w-full overflow-hidden rounded-b-xl border border-t-0 border-emerald-400/55 bg-black shadow-[0_4px_14px_rgba(52,211,153,0.2)]">
              <div
                className="absolute inset-y-0 left-0 w-[68%]"
                style={{
                  background: 'linear-gradient(90deg, #047857 0%, #10B981 60%, #34D399 100%)',
                }}
              />
              <div className="relative z-10 flex h-full flex-col justify-between px-2.5 py-1">
                <span className="self-end text-[10px] font-bold text-white drop-shadow">68%</span>
                <span className="self-center text-[9px] font-semibold text-white/95 drop-shadow">
                  Charging
                </span>
              </div>
            </div>
            <span className="mt-2.5 font-semibold text-slate-200">Proportional Fill</span>
            <span className="text-[9px] text-slate-400">Green ≥50% · Amber 21–49%</span>
          </div>

          <div className="flex flex-col items-center rounded-lg border border-red-400/30 bg-white/[0.02] p-3">
            <div className="relative h-11 w-full overflow-hidden rounded-b-xl border border-t-0 border-red-400/70 bg-black shadow-[0_4px_16px_rgba(248,113,113,0.28)]">
              <div
                className="absolute inset-y-0 left-0 w-[22%]"
                style={{
                  background: 'linear-gradient(90deg, #991B1B 0%, #DC2626 55%, #F87171 100%)',
                }}
              />
              <div className="relative z-10 flex h-full flex-col justify-between px-2.5 py-1">
                <span className="self-end text-[10px] font-bold text-white drop-shadow">14%</span>
                <span className="self-center text-[9px] font-semibold text-white/95 drop-shadow">
                  Low Battery
                </span>
              </div>
            </div>
            <span className="mt-2.5 font-semibold text-red-300">≤ 20% Alert</span>
            <span className="text-[9px] text-slate-400">One-shot unplugged warning</span>
          </div>
        </div>
      ),
    },
    {
      id: 'dictation',
      navLabel: 'Voice Dictation (⌥D)',
      kicker: 'Opt-In Universal Dictation · ⌥D Anywhere',
      badge: { label: 'Neural Speech · 0 KB', tone: 'emerald' },
      title: 'Speak in any app—auto-type with on-device Neural Speech',
      description: (
        <>
          Press <span className="font-mono text-foreground">⌥D</span> inside WhatsApp, Apple Notes,
          Claude Code, or any browser. Vela uses macOS 26&rsquo;s neural{' '}
          <span className="font-mono text-foreground">SpeechAnalyzer</span> (with automatic
          Dictation fallback) plus a strictly opt-in <strong>Apple Intelligence Polish</strong>{' '}
          toggle that cleans punctuation, slang, and dev terms 100% locally.
        </>
      ),
      cta: { href: '/products/vela/demo', label: 'Test Voice Dictation (⌥D) in the Notch Simulator' },
      preview: (
        <div className="rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[11px] text-slate-200">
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
              &ldquo;Hey bro, ngl the new Vela dictation in the notch works fr! Can we ship PR #11
              tonight and test it inside WhatsApp and Apple Notes?&rdquo;
            </div>
            <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] px-3.5 py-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-0.5 font-sans text-[10px] font-semibold text-black">
                ✦ AI Polish: On
              </span>
              <span className="text-[10px] text-white/45">26 words · On-device</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'now-playing',
      navLabel: 'Now Playing',
      kicker: 'Opt-In Now Playing',
      badge: { label: '0% CPU when off', tone: 'emerald' },
      title: 'See what’s playing from any app or browser tab',
      description: (
        <>
          YouTube, Spotify, Music and more show up in the notch wings or a separate
          Dynamic-Island-style bubble with a progress ring. Expand into a{' '}
          <strong>Liquid Glass</strong> card with play/pause, skip and seek, click the source app
          chip to jump back, and switch apps when several are playing. Agent approvals take over the
          notch while music stays in its bubble.
        </>
      ),
      cta: { href: '/products/vela/demo', label: 'Try Now Playing in the Notch Simulator' },
      preview: (
        <div className="rounded-xl border border-border bg-[#07090d] p-4 font-mono text-[11px] text-slate-200">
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
      ),
    },
  ];
}

function SurfaceBadge({
  badge,
}: {
  readonly badge: NonNullable<SurfaceDefinition['badge']>;
}): React.JSX.Element {
  const toneClass =
    badge.tone === 'sky'
      ? 'text-sky-400'
      : badge.tone === 'emerald'
        ? 'text-emerald-500'
        : 'text-muted-foreground';

  return (
    <span className={cn('inline-flex items-center gap-1 font-mono text-[11px]', toneClass)}>
      {badge.icon === 'sparkles' ? <Sparkles className="size-3" aria-hidden="true" /> : null}
      {badge.icon === 'lock' ? <Lock className="size-3" aria-hidden="true" /> : null}
      {badge.label}
    </span>
  );
}

function SurfaceCard({
  surface,
  stepLabel,
}: {
  readonly surface: SurfaceDefinition;
  readonly stepLabel: string;
}): React.JSX.Element {
  return (
    <Spotlight className="flex h-full flex-col justify-between rounded-xl border border-border bg-card p-6 xl:p-7">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
            <span className="mr-2 text-muted-foreground">{stepLabel}</span>
            {surface.kicker}
          </p>
          {surface.badge ? <SurfaceBadge badge={surface.badge} /> : null}
        </div>
        <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {surface.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          {surface.description}
        </p>
        {surface.cta ? (
          <div className="mt-3.5">
            <Link
              href={surface.cta.href}
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary hover:underline"
            >
              {surface.cta.label}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>

      <div className="mt-6">{surface.preview}</div>
    </Spotlight>
  );
}

/**
 * Sticky-scroll showcase for Section 01 ("Ambient in the notch, detailed when you need space.").
 * Pins cleanly inside the viewport on desktop while advancing through all 9 surfaces on scroll,
 * and falls back to a clean vertical stack on mobile viewports.
 */
export function VelaSurfacesScroll({
  installedSize,
}: VelaSurfacesScrollProps): React.JSX.Element | null {
  const surfaces = React.useMemo(() => buildSurfaces(installedSize), [installedSize]);
  const reduce = usePrefersReducedMotion();
  const runwayRef = React.useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = React.useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const next = Math.min(surfaces.length - 1, Math.max(0, Math.floor(progress * surfaces.length)));
    if (next !== activeIndex) {
      setActiveIndex(next);
    }
  });

  const scrollToSurface = React.useCallback(
    (index: number): void => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const runwayTop = rect.top + window.scrollY;
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const targetProgress =
        index === 0
          ? 0
          : index === surfaces.length - 1
            ? 1
            : (index + 0.35) / surfaces.length;
      window.scrollTo({
        top: runwayTop + scrollable * targetProgress,
        behavior: reduce ? 'auto' : 'smooth',
      });
    },
    [reduce, surfaces.length],
  );

  const activeSurface = surfaces[activeIndex] ?? surfaces[0];
  if (!activeSurface) return null;

  return (
    <section aria-labelledby="surfaces-title" className="border-b border-border">
      {/* Desktop: pinned sticky-scroll showcase */}
      <div
        ref={runwayRef}
        className="hidden lg:block"
        style={{ height: `${surfaces.length * 64}vh` }}
      >
        <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] flex-col justify-center">
          <div className="mx-auto w-full max-w-7xl px-6">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="label">
                  <span className="text-primary">01</span> — Three surfaces, zero clutter
                </p>
                <h2 id="surfaces-title" className="display-md mt-3 max-w-2xl">
                  Ambient in the notch, detailed when you need space.
                </h2>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <div className="font-pixel text-2xl leading-none text-foreground">
                  <span className="text-primary">{formatStep(activeIndex)}</span>
                  <span className="mx-1 text-muted-foreground">/</span>
                  <span className="text-muted-foreground">{formatStep(surfaces.length - 1)}</span>
                </div>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Scroll to explore · click any surface to jump
                </p>
              </div>
            </div>

            <div className="mt-5 h-px w-full overflow-hidden bg-border">
              <motion.div
                className="h-full origin-left bg-primary"
                style={{ scaleX: scrollYProgress }}
              />
            </div>

            <div className="mt-6 grid grid-cols-12 items-stretch gap-6">
              {/* Left index rail */}
              <nav aria-label="Vela surfaces" className="col-span-4 flex flex-col justify-between gap-1">
                {surfaces.map((surface, index) => {
                  const isActive = index === activeIndex;
                  const isPassed = index < activeIndex;
                  return (
                    <button
                      key={surface.id}
                      type="button"
                      onClick={() => scrollToSurface(index)}
                      aria-current={isActive ? 'step' : undefined}
                      className={cn(
                        'group relative flex w-full items-center justify-between rounded-md border px-3.5 py-2 text-left transition-colors',
                        isActive
                          ? 'border-primary/50 bg-card text-foreground'
                          : 'border-transparent text-muted-foreground hover:border-border hover:bg-card/50 hover:text-foreground',
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={cn(
                            'font-mono text-[11px] transition-colors',
                            isActive
                              ? 'font-semibold text-primary'
                              : isPassed
                                ? 'text-foreground/70'
                                : 'text-muted-foreground/70',
                          )}
                        >
                          {formatStep(index)}
                        </span>
                        <span className="text-sm font-medium tracking-tight">
                          {surface.navLabel}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-1.5 rounded-full transition-all',
                          isActive
                            ? 'scale-100 bg-primary'
                            : isPassed
                              ? 'bg-foreground/35'
                              : 'bg-border group-hover:bg-muted-foreground',
                        )}
                      />
                    </button>
                  );
                })}
              </nav>

              {/* Right active surface stage */}
              <div className="col-span-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeSurface.id}
                    initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 1 } : { opacity: 0, y: -14 }}
                    transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
                    className="h-full"
                  >
                    <SurfaceCard surface={activeSurface} stepLabel={formatStep(activeIndex)} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: clean vertical stack */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:hidden">
        <p className="label">
          <span className="text-primary">01</span> — Three surfaces, zero clutter
        </p>
        <h2 className="display-md mt-4 max-w-2xl">
          Ambient in the notch, detailed when you need space.
        </h2>
        <div className="mt-8 space-y-5">
          {surfaces.map((surface, index) => (
            <SurfaceCard key={surface.id} surface={surface} stepLabel={formatStep(index)} />
          ))}
        </div>
      </div>
    </section>
  );
}

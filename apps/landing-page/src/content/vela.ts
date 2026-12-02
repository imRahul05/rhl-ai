/**
 * Vela — native macOS Notch companion & opt-in plugin hub for AI coding workflows.
 * Single source of truth for /products, /products/vela, site.ts and /llms*.txt.
 */

export const VELA = {
  name: 'Vela',
  logo: '/products/vela/logo.png',
  tagline: 'Your MacBook notch, upgraded for AI workflows.',
  repo: 'https://github.com/imRahul05/vela',
  download: 'https://github.com/imRahul05/vela/releases/latest/download/Vela.dmg',
  platform: 'macOS 26+ · Apple Silicon · Native Swift 6 & SwiftUI',
  shortcut: '⌃⌥Space',
  changelog: 'https://github.com/imRahul05/vela/blob/main/CHANGELOG.md',
  announcements: 'https://github.com/imRahul05/vela/discussions/categories/announcements',
} as const;

/** Number of opt-in plugins; keep in sync with the copy below. */
export const VELA_PLUGIN_COUNT = 13;

/** Display sizes injected by the server from `getVelaSizes()`; never hard-code them. */
export interface VelaSizeText {
  version: string;
  dmg: string;
  installed: string;
}

export function velaSummary(sizes: VelaSizeText): string {
  return `A ${sizes.dmg} native Swift 6 DMG (${sizes.installed} installed) notch companion for macOS. Auto-connects to Claude Code, Antigravity, Codex CLI & OpenCode with zero-config hooks and 1-click Notch & Phone approvals, includes a built-in Apple Intelligence Ask bar, and expands with 13 opt-in plugins (0% CPU when off) including Now Playing, System Stats, Cross-Agent Handoff & an on-device Meeting Transcriber.`;
}

export interface VelaFeature {
  tag: string;
  title: string;
  body: string;
  ai: boolean;
}

export const VELA_FEATURES: VelaFeature[] = [
  {
    tag: 'Notch',
    title: 'Hardware-matched notch, swipe gestures & Hide Notch toggle',
    body: 'Anchors flush around the MacBook Pro camera notch with left/right wings, supports two-finger trackpad swipe, ←/→ arrow keys, and ⌘1–⌘7 tab jumps, hides cleanly into the menu bar whenever you want, and switches to any external monitor in one click.',
    ai: false,
  },
  {
    tag: 'Adapters',
    title: 'Auto-connected Claude Code, Antigravity & Codex + 1-click approvals',
    body: 'Automatically hooks Claude Code (orange), Antigravity (blue), and OpenAI Codex CLI (green) with parallel live bot faces, live elapsed timers, token/cost badges, hover command previews, and instant Allow (⌘↩) / Deny (⌘⌫) approvals directly from the Notch or your phone.',
    ai: false,
  },
  {
    tag: 'Browsers',
    title: 'Instant multi-browser launcher & URL router',
    body: 'Dynamically discovers every browser installed on your Mac (Chrome, Brave, DuckDuckGo, Safari, Arc and more). Jump to localhost:3000, search in any browser, or open agent preview URLs directly from the notch with zero permissions.',
    ai: false,
  },
  {
    tag: 'Power & Updates',
    title: 'Plug-in thunder border, Launch at Login & GitHub update checks',
    body: 'Event-driven IOKit power monitoring fires a contained 4.5-second electric bolt along the notch edge when you plug in. Includes native macOS Launch at Login (SMAppService) and silent GitHub Release update checks.',
    ai: false,
  },
  {
    tag: 'On-Device AI',
    title: 'Optional Apple Intelligence (FoundationModels)',
    body: 'Condenses noisy agent logs into one-line notch alerts, interprets natural commands in the Ask bar ("open localhost:3000 in Brave"), and summarizes 1-hour+ meeting transcripts into structured Apple Notes—100% on-device with zero API cost.',
    ai: true,
  },
  {
    tag: 'Liquid Glass',
    title: 'Native Liquid Glass, smoother notch morph & compact approvals',
    body: 'The Floating Pill, Setup and Phone Companion windows adopt native macOS 26 Liquid Glass, and the notch opens and closes with a smoother morph. Compact approval prompts (Allow ⌘↩ / Deny) fit a width-only notch, with Expanded optional, and a pending approval is never replaced by "waiting for input".',
    ai: false,
  },
  {
    tag: 'Zero-config hooks',
    title: 'Agent hooks wire themselves on first launch',
    body: 'Vela detects the agents you have installed and connects their hooks the first time it opens: no AI, no manual setup. Later upgrades add new hook events on their own, keep your own hooks, back up what they touch, and respect any agent you disconnected.',
    ai: false,
  },
  {
    tag: 'Approvals',
    title: 'Subagent-aware Claude Code approvals',
    body: 'Prompts name who is asking ("Approve Bash? · subagent: Explore"), expired approvals show "Expired · Open terminal" instead of a dead button, and parallel sessions are told apart so you never allow the wrong one.',
    ai: false,
  },
  {
    tag: 'On Hover',
    title: 'Hover to open: Expand, Peek or Off',
    body: 'Rest on the collapsed notch for ~200 ms and the hub opens exactly like a click. It closes 400 ms after you leave, unless you clicked, typed or opened a drawer. The notch no longer widens on hover by default, so it stops crowding your menu bar. Prefer the old look? Switch On Hover to Peek, or Off.',
    ai: false,
  },
  {
    tag: 'Hover Peek',
    title: 'Peek mode: a Dynamic-Island split line',
    body: 'With On Hover set to Peek, the collapsed notch answers in two wings around the camera: what on the left, state on the right. "Claude Code | working · 3m", "Song | Artist", or "All quiet | 6 adapters ready" when idle.',
    ai: false,
  },
  {
    tag: 'Music on hover',
    title: 'Hover the music wings and the player drops down',
    body: 'Rest on the Now Playing wings (or the separate bubble) and the Liquid Glass card drops down. It closes 400 ms after you leave, and clicking the wings keeps it open.',
    ai: false,
  },
  {
    tag: 'System Stats',
    title: 'System Stats live in the notch, not the menu bar',
    body: 'An opt-in plugin with a Stats tab: Vela itself, Bluetooth and Battery up top, then CPU, Memory, GPU, Disk, Network and Sensors in balanced cards you can drag to reorder. Refresh every 1, 2 or 5 s, with an optional mini metric in the collapsed notch and optional alerts. 0% CPU when uninstalled.',
    ai: false,
  },
  {
    tag: 'Header batteries',
    title: 'Bluetooth batteries and colored states in the header',
    body: 'The expanded notch shows up to three Bluetooth device batteries, lowest first and colored green, yellow or red. Header buttons show their state too: the bell is green or a red slash for Do Not Disturb, and settings lights up while its drawer is open.',
    ai: false,
  },
  {
    tag: 'Polish',
    title: 'Haptics, accessibility, timers & Snooze',
    body: 'Trackpad haptics, Reduce Motion and VoiceOver labels, per-agent turn timers ("working · 3m"), alert Snooze 10m with ×N grouping, a notch that follows your chosen display back when it reconnects, a Liquid Glass Setup window, and ⌃⌥, to open Setup.',
    ai: false,
  },
  {
    tag: 'Efficiency',
    title: 'About 1% average CPU, 36–45 MB of memory',
    body: 'Measured on a real Mac in v1.10: status dots now run in Core Animation, tab switches no longer re-layout every frame, and Stats samples only the cards you can see. Timers only run while visible, so Vela stays out of the way when nothing is happening.',
    ai: false,
  },
];

export interface VelaPluginItem {
  id: string;
  tag: string;
  name: string;
  summary: string;
  highlights: string[];
}

export const VELA_PLUGINS: VelaPluginItem[] = [
  {
    id: 'vela-handoff',
    tag: 'PLUGIN 01',
    name: 'Agent Handoff (Verify · Explain · Continue)',
    summary:
      '1-click context handoff between Claude Code, Codex CLI, OpenCode, Antigravity & Cursor right from any Activity card—no copy-pasting diffs or transcripts. Runs read-only Verify/Explain headlessly in the Notch with 1-click Resume in Terminal.',
    highlights: [
      'Auto-gathers workspace path, git diff, commits & Antigravity transcript context',
      'Secret redaction strips API keys, tokens & .env credentials before handoff',
      'Resume in Claude (claude --resume) or Codex (codex resume --last) in 1 click',
    ],
  },
  {
    id: 'vela-meetings',
    tag: 'PLUGIN 02',
    name: 'Meeting Transcriber → Apple Notes',
    summary:
      'Auto-detects Zoom, Google Meet, Microsoft Teams, FaceTime & Slack Huddles. Captures You (Hardware AEC Mic) + Meeting (System Audio, works with AirPods) 100% on-device with ★ Highlights, Standup/1:1/Interview templates, and optional Speaker Diarization—saving structured notes straight into Apple Notes.',
    highlights: [
      'Works with earphones/AirPods + hardware echo cancellation & silence turn splitting',
      'Built for 1-hour+ calls: 50s speech rotation, chunked AI summary & crash checkpoints',
      'Opt-in Speaker Diarization plugin splits remote voices into Speaker 1 / 2 / 3 (0 KB)',
    ],
  },
  {
    id: 'vela-clipboard',
    tag: 'PLUGIN 03',
    name: 'Smart Clipboard (Persistent + OCR)',
    summary:
      'Privacy-first clipboard history inside the notch that persists pinned and recent snippets across restarts and app updates, with source-app tracking and on-device Apple Vision OCR search across screenshots.',
    highlights: [
      'Auto-skips 1Password, Bitwarden, Keychain & concealed pasteboard types',
      'Persists pinned & recent history across restarts and version updates',
      'On-device Apple Vision OCR search across copied screenshots',
    ],
  },
  {
    id: 'vela-cleaner',
    tag: 'PLUGIN 04',
    name: 'Mac & Dev Cleaner',
    summary:
      'Finviz-style interactive Storage Heatmap covering both safe caches and personal folders (Desktop, Movies, Downloads, custom folders), with plain-English safety notes and Vela’s own disk & RAM footprint.',
    highlights: [
      'Proportional color-coded treemap (green = safe cache, red = 2 GB+ folders)',
      'Everything moves safely to macOS Trash—never hard-deleted',
      'Interactive on-device Q&A + native macOS Dictation mic button',
    ],
  },
  {
    id: 'vela-phone',
    tag: 'PLUGIN 05',
    name: 'Phone Companion + Remote Approvals',
    summary:
      'Instant local Wi-Fi mobile dashboard via QR code (live agent status, 1-tap Allow/Deny approvals & Smart Clipboard mirror) plus $0 5G alerts via ntfy.sh, Telegram Bot, Tailscale, or an E2E AES-256-GCM encrypted Vercel relay.',
    highlights: [
      'Approve or deny Claude Code permission prompts right from your phone',
      'AES-256-GCM encryption via Apple CryptoKit; decryption key stays in #fragment',
      'Optional Away Mode forwards to phone only when you step away from your Mac',
    ],
  },
  {
    id: 'vela-ports',
    tag: 'PLUGIN 06',
    name: 'Local Dev Ports',
    summary:
      'Detects active localhost dev servers (Next.js, Bun, Vite, Python, Go, Rust) inside the Notch with 1-click Open in Browser or Kill Port—zero background polling.',
    highlights: [
      'Auto-identifies Node/Next.js, Bun, Python, Go, PostgreSQL & Redis ports',
      'One-click Open in your selected browser or stop stubborn processes',
      '0% idle CPU—scans only when you open the Ports tab',
    ],
  },
  {
    id: 'vela-git',
    tag: 'PLUGIN 07',
    name: 'GitHub PR & CI Status + Voice Scratchpad',
    summary:
      'Surfaces your open, draft, and merged (purple) GitHub PRs with live CI check badges right in the Activity tab, plus a persistent voice-dictation prompt scratchpad plugin for jotting and pinning reusable prompts.',
    highlights: [
      'Uses your existing `gh` CLI auth—zero GitHub tokens stored by Vela',
      'Color-coded PR pills (green open, purple merged) + live CI ✓ / ✕ / ⏱ badges',
      'Voice Scratchpad plugin saves & pins dictated prompts for any AI agent',
    ],
  },
  {
    id: 'vela-focus',
    tag: 'PLUGIN 08',
    name: 'Focus / Pomodoro Timer',
    summary:
      'Built-in 25m focus & 5m break strip right inside Activity with an ambient live countdown in the collapsed Notch wing and a subtle Glass chime on completion—0% CPU when paused or uninstalled.',
    highlights: [
      'One-click Start/Pause, 25m Focus & 5m Break presets inside Activity',
      'Ambient countdown stays visible in the collapsed Notch right wing',
      'Zero background polling—ticks only while a timer is actively running',
    ],
  },
  {
    id: 'vela-dictation',
    tag: 'PLUGIN 09',
    name: 'Universal Voice Dictation (⌥D)',
    summary:
      'Press ⌥D in any macOS app (WhatsApp, Apple Notes, Claude Code, Terminal, browser) to speak and auto-type with macOS 26 Neural Speech (auto-fallback to Dictation) and strictly opt-in on-device Apple Intelligence polish.',
    highlights: [
      'Uses macOS 26 SpeechAnalyzer neural model (0 KB bundled) with instant Dictation fallback',
      'Camera-safe auto-growing Notch HUD with live word count and 1-click AI Polish toggle',
      'Auto-pastes into the focused app while preserving your clipboard—100% private on-device',
    ],
  },
  {
    id: 'vela-nowplaying',
    tag: 'PLUGIN 10',
    name: 'Now Playing (any app or browser tab)',
    summary:
      'Detects what is playing system-wide (YouTube, Spotify, Music and more) and shows it as notch wings or a separate Dynamic-Island-style bubble with a progress ring. Expand into a Liquid Glass card with play/pause, skip and seek. Try it in the browser Notch Simulator.',
    highlights: [
      'Clickable source app chip plus an app switcher when several apps play at once',
      'Push-based updates with no polling—0% CPU when the plugin is off',
      'Native macOS 26 Liquid Glass card with play/pause, skip & seek controls',
    ],
  },
  {
    id: 'vela-tabpeek',
    tag: 'PLUGIN 11',
    name: 'Active Browser Tab Peek',
    summary:
      'Instant preview and switching for your active browser tab right inside the Browsers tab. Opt-in via the "Active Tab Peek" menu toggle, it works with running Chromium browsers and Safari and only looks when you ask.',
    highlights: [
      'Opt-in toggle in the menu—off by default, nothing is read until you enable it',
      'Strictly on-demand peek at the active tab of running Chromium browsers & Safari',
      'Zero background polling—checks only while the Browsers tab is open',
    ],
  },
  {
    id: 'vela-stats',
    tag: 'PLUGIN 12',
    name: 'System Stats',
    summary:
      'A Stats tab inside the notch with the readings that matter: a Vela self-usage card, Bluetooth device batteries, Battery health, per-core CPU with top processes, Memory pressure and swap, GPU, Disk, Network and Sensors. Cards balance across two columns, drag to reorder, and refresh every 1, 2 or 5 s.',
    highlights: [
      'Vela itself card shows its own CPU, memory, GPU and threads, so you can see it stays near 1%',
      'Event-driven, visibility-driven sampling: only cards on screen are read',
      'Opt-in, 0% CPU when uninstalled; optional collapsed-notch mini metric and alerts',
    ],
  },
];

export interface VelaWhatsNewItem {
  readonly tag: string;
  readonly title: string;
  readonly body: string;
}

/** Headline changes of v1.10, shown in the "What's new" strip. */
export const VELA_WHATS_NEW: readonly VelaWhatsNewItem[] = [
  {
    tag: 'On Hover',
    title: 'Hover opens the hub',
    body: 'Expand (default), Peek or Off. A hover-opened hub closes 400 ms after you leave.',
  },
  {
    tag: 'Music',
    title: 'Player drops on hover',
    body: 'Rest on the music wings or bubble and the Now Playing card drops down.',
  },
  {
    tag: 'System Stats',
    title: 'Opt-in stats in the notch',
    body: 'Vela itself, Bluetooth, Battery, CPU, Memory, GPU, Disk, Network and Sensors. 0% CPU when uninstalled.',
  },
  {
    tag: 'Performance',
    title: 'About 1% average CPU',
    body: '36–45 MB of memory on a real Mac. Status dots in Core Animation, no per-frame tab re-layout.',
  },
];

export interface VelaQuickStep {
  readonly step: string;
  readonly title: string;
  readonly shortcut: string;
  readonly detail: string;
}

export const VELA_FIRST_MINUTE: VelaQuickStep[] = [
  {
    step: '01',
    title: 'Launch & auto-connect',
    shortcut: 'Zero config',
    detail:
      'Open Vela.app once—Setup auto-detects Claude Code, Antigravity & Codex CLI, then opens an interactive 3-step tour inside your notch.',
  },
  {
    step: '02',
    title: 'Click the notch or press ⌃⌥Space',
    shortcut: 'Swipe · ⌘1–⌘9',
    detail:
      'Switch between live AI agents, Browsers, and the on-device Apple Intelligence Ask bar using two-finger trackpad swipes or ⌘1–⌘9.',
  },
  {
    step: '03',
    title: 'Add plugins & customize shape',
    shortcut: '+ Plugins · Resize',
    detail:
      'Click + right inside the tab bar to toggle Meeting Transcriber, Focus Timer, Clipboard, or Dev Ports—or pick Notch / Square / Floating Pill and drag the corner to resize.',
  },
];

export function velaInstall(sizes: VelaSizeText): string[] {
  return [
    `Download Vela.dmg (${sizes.dmg} DMG · ${sizes.installed} installed; opt-in plugins ship dormant and cost 0% CPU when off) and drag Vela.app into Applications. Future releases update in 1 click inside the Notch with SHA-256 verification.`,
    'Launch Vela—it sits quietly around your MacBook notch and menubar (no Dock clutter).',
    'Vela auto-detects Claude Code, Antigravity & Codex CLI and wires their hooks on first launch (no setup), non-destructively and with a backup of your existing settings.',
    'Press ⌃⌥Space anytime to open the hub, click + inside the tab bar to toggle plugins, or drag the bottom-right corner to resize & reshape your notch.',
  ];
}

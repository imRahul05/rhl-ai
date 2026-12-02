import type { PeekText } from '@/components/vela/vela-v19';

import type {
  AskRoute,
  HoverMode,
  HandoffMode,
  HandoffTargetId,
  NotchShape,
  NotchSize,
  PluginFlags,
  PluginKey,
  SimEvent,
  SimPort,
  SimTabId,
  SimTranscriptLine,
} from './notch-simulator-types';

export const DICTATION_DEMO_WORDS: readonly string[] = [
  'hey',
  'bro',
  'ngl',
  'the',
  'new',
  'vela',
  'dictation',
  'in',
  'the',
  'notch',
  'works',
  'fr',
  'um',
  'can',
  'we',
  'ship',
  'pr',
  'eleven',
  'tonight',
  'and',
  'test',
  'it',
  'inside',
  'whatsapp',
  'and',
  'apple',
  'notes',
  'too',
];

export const DICTATION_POLISHED_TEXT =
  'Hey bro, ngl the new Vela dictation in the notch works fr! Can we ship PR #11 tonight and test it inside WhatsApp and Apple Notes too?';

export const INITIAL_EVENTS: readonly SimEvent[] = [
  {
    id: 'ag-1',
    source: 'Antigravity',
    accent: '#6EA8FF',
    status: 'done',
    title: 'Auth middleware refactor finished',
    message: 'Updated token refresh & 24 unit tests passing in Vela.',
    timeLabel: 'just now',
  },
  {
    id: 'cc-1',
    source: 'Claude Code',
    accent: '#E07B54',
    status: 'done',
    title: 'PR #28 visual showcase ready',
    message: 'Added Agent Handoff and Notch Customization preview cards.',
    timeLabel: '2m ago',
  },
  {
    id: 'cx-1',
    source: 'Codex',
    accent: '#34D399',
    status: 'error',
    title: 'Rate limit reached (HTTP 429)',
    message: 'Usage cap hit mid-refactor — continue in another agent.',
    timeLabel: '5m ago',
  },
];

export const INITIAL_PORTS: readonly SimPort[] = [
  { port: 3000, process: 'node', framework: 'Next.js 16' },
  { port: 5432, process: 'postgres', framework: 'PostgreSQL' },
  { port: 8000, process: 'uvicorn', framework: 'FastAPI' },
];

export const INITIAL_PLUGINS: PluginFlags = {
  handoff: true,
  meet: true,
  ports: true,
  clean: true,
  stats: true,
};

export const SAMPLE_MEETING_LINES: readonly Omit<SimTranscriptLine, 'id' | 'starred'>[] = [
  { speaker: 'Speaker 1', text: 'Can we ship the new Notch simulator before the v1.6 release?' },
  {
    speaker: 'You',
    text: 'Yes — it runs right in the browser with keyboard shortcuts and live handoffs.',
  },
  { speaker: 'Speaker 1', text: 'Awesome, let us add a Try Live Demo button in the hero too.' },
];

export const HANDOFF_TARGETS: readonly {
  readonly id: HandoffTargetId;
  readonly name: string;
  readonly color: string;
}[] = [
  { id: 'claude', name: 'Claude', color: '#E07B54' },
  { id: 'codex', name: 'Codex', color: '#34D399' },
  { id: 'opencode', name: 'OpenCode', color: '#F59E0B' },
  { id: 'antigravity', name: 'Antigravity', color: '#6EA8FF' },
];

export const HANDOFF_MODES: readonly HandoffMode[] = ['verify', 'explain', 'continue'];

export const ASK_CHIPS: readonly string[] = [
  'Open localhost:3000 in Brave',
  'Verify auth diff for edge cases',
  'Focus Claude Code',
];

export const ASK_ROUTES: readonly { readonly id: AskRoute; readonly label: string }[] = [
  { id: 'apple', label: 'Apple AI' },
  { id: 'auto', label: 'Auto Route' },
  { id: 'claude', label: 'Claude' },
  { id: 'codex', label: 'Codex' },
];

export const PLUGIN_ITEMS: readonly {
  readonly key: PluginKey;
  readonly name: string;
  readonly desc: string;
}[] = [
  { key: 'handoff', name: 'Agent Handoff', desc: '1-click Verify / Explain / Continue' },
  { key: 'meet', name: 'Meeting Transcriber', desc: 'On-device You + Meeting → Apple Notes' },
  { key: 'ports', name: 'Local Dev Ports', desc: 'Open or kill localhost dev servers' },
  { key: 'clean', name: 'Storage Heatmap Cleaner', desc: 'Finviz-style macOS disk treemap' },
  { key: 'stats', name: 'System Stats', desc: 'CPU, memory, battery & Vela itself, in the notch' },
];

export const SHAPE_OPTIONS: readonly { readonly id: NotchShape; readonly label: string }[] = [
  { id: 'notch', label: 'Notch' },
  { id: 'square', label: 'Square' },
  { id: 'pill', label: 'Floating Pill' },
];

export const SIZE_OPTIONS: readonly { readonly id: NotchSize; readonly label: string }[] = [
  { id: 'compact', label: 'Compact' },
  { id: 'default', label: 'Default' },
  { id: 'wide', label: 'Wide' },
];

export interface SimTabDef {
  readonly id: SimTabId;
  readonly label: string;
  /** Plugin that must be installed for the tab to show; absent for the always-on tabs. */
  readonly plugin?: PluginKey;
}

export const SIM_TABS: readonly SimTabDef[] = [
  { id: 'activity', label: 'Activity' },
  { id: 'ask', label: 'Ask' },
  { id: 'meet', label: 'Meet', plugin: 'meet' },
  { id: 'ports', label: 'Ports', plugin: 'ports' },
  { id: 'clean', label: 'Clean', plugin: 'clean' },
  { id: 'stats', label: 'Stats', plugin: 'stats' },
];

export function getVisibleTabs(plugins: PluginFlags): readonly SimTabDef[] {
  return SIM_TABS.filter((tab) => tab.plugin === undefined || plugins[tab.plugin]);
}

export function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function handoffVerb(mode: HandoffMode): string {
  return mode === 'verify' ? 'Verify' : mode === 'explain' ? 'Explain' : 'Continue';
}

export const IDLE_PEEK_TEXT: PeekText = { left: 'All quiet', right: '6 adapters ready' };

export const HOVER_OPTIONS: readonly {
  readonly id: HoverMode;
  readonly label: string;
  readonly note: string;
}[] = [
  {
    id: 'expand',
    label: 'Expand',
    note: 'Rest ~200 ms and the hub opens like a click. It closes 400 ms after you leave.',
  },
  { id: 'peek', label: 'Peek', note: 'Wider split peek around the camera.' },
  { id: 'off', label: 'Off', note: 'Hover does nothing.' },
];

/** Hover timings from the app (v1.10). */
export const HOVER_OPEN_MS = 200;
export const HOVER_CLOSE_MS = 400;
/** Hover is ignored this long after a collapse so Esc with the pointer on the notch does not reopen. */
export const HOVER_COOLDOWN_MS = 600;

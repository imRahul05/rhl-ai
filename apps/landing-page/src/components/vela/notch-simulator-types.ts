import type { DesktopAppearance, NowPlayingSettings } from '@/components/vela/now-playing';
import type { ApprovalStyle } from '@/components/vela/now-playing-options';
import type { ApprovalKind, PeekScenario } from '@/components/vela/vela-v19';
import type { StatsCardId, StatsRefreshSec } from '@/components/vela/vela-stats-data';

export type NotchMode = 'collapsed' | 'approval' | 'expanded';
export type NotchShape = 'notch' | 'square' | 'pill';
export type NotchSize = 'compact' | 'default' | 'wide';
export type SimTabId = 'activity' | 'ask' | 'meet' | 'ports' | 'clean' | 'stats';
export type HoverMode = 'expand' | 'peek' | 'off';
export type InlineDrawer = 'none' | 'plugins' | 'appearance';
export type HandoffMode = 'verify' | 'explain' | 'continue';
export type HandoffTargetId = 'claude' | 'codex' | 'opencode' | 'antigravity';
export type AskRoute = 'apple' | 'auto' | 'claude' | 'codex';
export type PluginKey = 'handoff' | 'meet' | 'ports' | 'clean' | 'stats';
export type ApprovalDecision = 'allow' | 'deny';

export interface SimEvent {
  readonly id: string;
  readonly source: string;
  readonly accent: string;
  readonly status: 'done' | 'working' | 'error';
  readonly title: string;
  readonly message: string;
  readonly timeLabel: string;
  readonly handoffOutput?: string;
  readonly handoffTarget?: string;
}

export interface SimPort {
  readonly port: number;
  readonly process: string;
  readonly framework: string;
}

export interface SimTranscriptLine {
  readonly id: string;
  readonly speaker: 'You' | 'Speaker 1';
  readonly text: string;
  readonly starred: boolean;
}

export type PluginFlags = Readonly<Record<PluginKey, boolean>>;

export interface BatterySimState {
  readonly active: boolean;
  readonly level: number;
  readonly isPluggedIn: boolean;
  readonly fillPercent: number;
}

export interface DictationSimState {
  readonly active: boolean;
  readonly phase: 'listening' | 'polishing' | 'typed';
  readonly text: string;
  readonly wordCount: number;
  readonly aiPolish: boolean;
}

/** Navigation and notch chrome. */
export interface UiState {
  readonly mode: NotchMode;
  readonly shape: NotchShape;
  readonly size: NotchSize;
  readonly activeTab: SimTabId;
  readonly drawer: InlineDrawer;
  readonly isDnd: boolean;
  readonly botMotionEnabled: boolean;
  readonly plugins: PluginFlags;
}

export interface ApprovalState {
  readonly kind: ApprovalKind;
  readonly style: ApprovalStyle;
}

export interface MusicState {
  readonly settings: NowPlayingSettings;
  readonly cardOpen: boolean;
  /** True while the card is only open because the pointer is on the wings or bubble. */
  readonly cardByHover: boolean;
  readonly desk: DesktopAppearance;
}

export interface PeekState {
  readonly on: boolean;
  readonly scenario: PeekScenario;
  readonly hover: boolean;
  readonly preview: boolean;
  readonly wingPx: number;
}

/** v1.10 On Hover setting plus the bookkeeping that decides whether a hover-opened hub auto-closes. */
export interface HoverState {
  readonly mode: HoverMode;
  /** The hub is open only because of hover (no click, key press, drawer or approval since). */
  readonly byHover: boolean;
  readonly interacted: boolean;
}

export interface StatsState {
  readonly order: readonly StatsCardId[];
  readonly hidden: readonly StatsCardId[];
  readonly refreshSec: StatsRefreshSec;
}

export interface HapticsState {
  readonly on: boolean;
  readonly tick: number;
}

export interface AlertsState {
  readonly count: number;
  readonly snoozeUntil: number | null;
}

export interface ActivityState {
  readonly events: readonly SimEvent[];
  readonly handoffCardId: string | null;
  readonly handoffMode: HandoffMode;
  readonly expandedOutputIds: readonly string[];
  readonly copiedId: string | null;
}

export interface AskState {
  readonly route: AskRoute;
  readonly input: string;
  readonly reply: string | null;
}

export interface MeetState {
  readonly isRecording: boolean;
  readonly seconds: number;
  readonly transcript: readonly SimTranscriptLine[];
  readonly savedNoteSummary: string | null;
}

/** Everything the simulator remembers. Timers and DOM nodes live in refs, not here. */
export interface SimState {
  readonly ui: UiState;
  readonly approval: ApprovalState;
  readonly music: MusicState;
  readonly battery: BatterySimState;
  readonly dictation: DictationSimState;
  readonly peek: PeekState;
  readonly hover: HoverState;
  readonly stats: StatsState;
  readonly haptics: HapticsState;
  readonly alerts: AlertsState;
  readonly activity: ActivityState;
  readonly ask: AskState;
  readonly meet: MeetState;
  readonly ports: readonly SimPort[];
  readonly toast: string | null;
}

import type { NowPlayingSettings, DesktopAppearance } from '@/components/vela/now-playing';
import type { ApprovalStyle } from '@/components/vela/now-playing-options';
import type { ApprovalKind, PeekScenario } from '@/components/vela/vela-v19';

import {
  DEFAULT_STATS_ORDER,
  moveStatsCard,
  nudgeStatsCard,
  type StatsCardId,
  type StatsRefreshSec,
} from '@/components/vela/vela-stats-data';

import { INITIAL_EVENTS, INITIAL_PLUGINS, INITIAL_PORTS } from './notch-simulator-config';
import type {
  ApprovalDecision,
  BatterySimState,
  DictationSimState,
  HandoffMode,
  HoverMode,
  InlineDrawer,
  NotchMode,
  NotchShape,
  NotchSize,
  PluginKey,
  SimEvent,
  SimState,
  SimTabId,
  SimTranscriptLine,
} from './notch-simulator-types';

export const initialSimState: SimState = {
  ui: {
    mode: 'expanded',
    shape: 'notch',
    size: 'default',
    activeTab: 'activity',
    drawer: 'none',
    isDnd: false,
    botMotionEnabled: true,
    plugins: INITIAL_PLUGINS,
  },
  approval: { kind: 'subagent', style: 'compact' },
  music: {
    settings: { style: 'wings', layout: 'split', indicator: 'moving' },
    cardOpen: false,
    cardByHover: false,
    desk: 'dark',
  },
  battery: { active: false, level: 100, isPluggedIn: true, fillPercent: 0 },
  dictation: { active: false, phase: 'listening', text: '', wordCount: 0, aiPolish: false },
  peek: { on: false, scenario: 'working', hover: false, preview: false, wingPx: 90 },
  hover: { mode: 'expand', byHover: false, interacted: false },
  stats: { order: DEFAULT_STATS_ORDER, hidden: [], refreshSec: 2 },
  haptics: { on: true, tick: 0 },
  alerts: { count: 1, snoozeUntil: null },
  activity: {
    events: INITIAL_EVENTS,
    handoffCardId: null,
    handoffMode: 'verify',
    expandedOutputIds: [],
    copiedId: null,
  },
  ask: { route: 'apple', input: '', reply: null },
  meet: { isRecording: false, seconds: 0, transcript: [], savedNoteSummary: null },
  ports: INITIAL_PORTS,
  toast: null,
};

export type SimAction =
  // ui / navigation
  | { readonly type: 'ui/set-mode'; readonly mode: NotchMode }
  | { readonly type: 'ui/set-tab'; readonly tab: SimTabId }
  | { readonly type: 'ui/select-tab'; readonly tab: SimTabId }
  | { readonly type: 'ui/toggle-drawer'; readonly drawer: Exclude<InlineDrawer, 'none'> }
  | { readonly type: 'ui/set-shape'; readonly shape: NotchShape }
  | { readonly type: 'ui/set-size'; readonly size: NotchSize }
  | { readonly type: 'ui/toggle-dnd' }
  | { readonly type: 'ui/toggle-bot-motion' }
  | { readonly type: 'ui/toggle-plugin'; readonly key: PluginKey }
  // compound notch gestures
  | { readonly type: 'notch/toggle' }
  | { readonly type: 'notch/escape' }
  | { readonly type: 'notch/open-hub' }
  | { readonly type: 'notch/open-now-playing' }
  | { readonly type: 'notch/open-appearance' }
  | { readonly type: 'notch/show-approval'; readonly kind: ApprovalKind }
  // approvals
  | { readonly type: 'approval/set-style'; readonly style: ApprovalStyle }
  | {
      readonly type: 'approval/decide';
      readonly decision: ApprovalDecision;
      readonly eventId: string;
    }
  // now playing
  | { readonly type: 'music/set-settings'; readonly settings: NowPlayingSettings }
  | { readonly type: 'music/set-desk'; readonly desk: DesktopAppearance }
  | { readonly type: 'music/toggle-card' }
  | { readonly type: 'music/close-card' }
  // battery
  | { readonly type: 'battery/start'; readonly level: number; readonly isPluggedIn: boolean }
  | { readonly type: 'battery/fill'; readonly level: number; readonly isPluggedIn: boolean }
  | { readonly type: 'battery/end' }
  // dictation
  | { readonly type: 'dictation/start' }
  | { readonly type: 'dictation/words'; readonly text: string; readonly wordCount: number }
  | { readonly type: 'dictation/cancel' }
  | { readonly type: 'dictation/toggle-polish' }
  | { readonly type: 'dictation/polishing'; readonly text: string }
  | { readonly type: 'dictation/typed'; readonly text: string; readonly wordCount?: number }
  | { readonly type: 'dictation/end' }
  // hover peek
  | { readonly type: 'hover/set-mode'; readonly mode: HoverMode }
  | { readonly type: 'hover/open' }
  | { readonly type: 'hover/close' }
  | { readonly type: 'hover/interact' }
  | { readonly type: 'music/hover-open' }
  | { readonly type: 'music/hover-keep' }
  | { readonly type: 'music/hover-close' }
  // system stats
  | { readonly type: 'stats/set-refresh'; readonly refreshSec: StatsRefreshSec }
  | { readonly type: 'stats/toggle-card'; readonly id: StatsCardId }
  | { readonly type: 'stats/move'; readonly id: StatsCardId; readonly targetId: StatsCardId }
  | { readonly type: 'stats/nudge'; readonly id: StatsCardId; readonly delta: -1 | 1 }
  | { readonly type: 'stats/reset' }
  | { readonly type: 'peek/set-hover'; readonly hover: boolean }
  | { readonly type: 'peek/set-wing'; readonly wingPx: number }
  | { readonly type: 'peek/preview'; readonly scenario?: PeekScenario }
  | { readonly type: 'peek/preview-end' }
  | { readonly type: 'haptics/set'; readonly on: boolean }
  // alerts
  | { readonly type: 'alerts/snooze'; readonly until: number }
  | { readonly type: 'alerts/resume' }
  | { readonly type: 'alerts/repeat' }
  // activity + handoff
  | {
      readonly type: 'handoff/toggle-picker';
      readonly eventId: string;
      readonly rateLimited: boolean;
    }
  | { readonly type: 'handoff/set-mode'; readonly mode: HandoffMode }
  | { readonly type: 'handoff/start'; readonly event: SimEvent }
  | { readonly type: 'handoff/finish'; readonly eventId: string; readonly patch: Partial<SimEvent> }
  | { readonly type: 'handoff/toggle-output'; readonly eventId: string }
  | { readonly type: 'handoff/set-copied'; readonly eventId: string | null }
  // ask
  | { readonly type: 'ask/set-route'; readonly route: SimState['ask']['route'] }
  | { readonly type: 'ask/set-input'; readonly input: string }
  | { readonly type: 'ask/clear-input' }
  | { readonly type: 'ask/reply'; readonly reply: string }
  // meet
  | { readonly type: 'meet/start' }
  | { readonly type: 'meet/tick' }
  | { readonly type: 'meet/line'; readonly line: SimTranscriptLine }
  | { readonly type: 'meet/mark-last' }
  | { readonly type: 'meet/stop'; readonly summary: string }
  // ports
  | { readonly type: 'ports/kill'; readonly port: number }
  | { readonly type: 'ports/restore' }
  // toast
  | { readonly type: 'toast/show'; readonly message: string }
  | { readonly type: 'toast/clear'; readonly message: string };

/* ---- small pure helpers shared by the compound actions ---- */

function resetDictation(d: DictationSimState): DictationSimState {
  return { ...d, active: false, phase: 'listening', text: '', wordCount: 0 };
}

function resetBattery(b: BatterySimState): BatterySimState {
  return { ...b, active: false, fillPercent: 0 };
}

function pulse(state: SimState): SimState {
  return state.haptics.on
    ? { ...state, haptics: { ...state.haptics, tick: state.haptics.tick + 1 } }
    : state;
}

function withUi(state: SimState, patch: Partial<SimState['ui']>): SimState {
  return { ...state, ui: { ...state.ui, ...patch } };
}

function withMusic(state: SimState, patch: Partial<SimState['music']>): SimState {
  return { ...state, music: { ...state.music, ...patch } };
}

function withPeek(state: SimState, patch: Partial<SimState['peek']>): SimState {
  return { ...state, peek: { ...state.peek, ...patch } };
}

function withActivity(state: SimState, patch: Partial<SimState['activity']>): SimState {
  return { ...state, activity: { ...state.activity, ...patch } };
}

function withMeet(state: SimState, patch: Partial<SimState['meet']>): SimState {
  return { ...state, meet: { ...state.meet, ...patch } };
}

function decisionEvent(decision: ApprovalDecision, id: string): SimEvent {
  return {
    id,
    source: 'Claude Code',
    accent: '#E07B54',
    status: 'done',
    title: decision === 'allow' ? 'Approved · Bash' : 'Denied · Bash',
    message:
      decision === 'allow'
        ? 'Subagent Explore ran swift test — 24/24 tests passed.'
        : 'Subagent Explore was blocked from Vela Notch.',
    timeLabel: 'just now',
  };
}

export function simReducer(state: SimState, action: SimAction): SimState {
  switch (action.type) {
    /* ---- ui / navigation ---- */
    case 'ui/set-mode':
      return withUi(state, { mode: action.mode });
    case 'ui/set-tab':
      return withUi(state, { activeTab: action.tab });
    case 'ui/select-tab':
      return withUi(state, { activeTab: action.tab, drawer: 'none' });
    case 'ui/toggle-drawer':
      return withUi(state, { drawer: state.ui.drawer === action.drawer ? 'none' : action.drawer });
    case 'ui/set-shape':
      return withUi(state, { shape: action.shape });
    case 'ui/set-size':
      return withUi(state, { size: action.size });
    case 'ui/toggle-dnd':
      return withUi(state, { isDnd: !state.ui.isDnd });
    case 'ui/toggle-bot-motion':
      return withUi(state, { botMotionEnabled: !state.ui.botMotionEnabled });
    case 'ui/toggle-plugin':
      return withUi(state, {
        plugins: { ...state.ui.plugins, [action.key]: !state.ui.plugins[action.key] },
      });

    /* ---- compound notch gestures ---- */
    case 'notch/toggle':
      return {
        ...state,
        dictation: resetDictation(state.dictation),
        battery: resetBattery(state.battery),
        music: { ...state.music, cardOpen: false, cardByHover: false },
        hover: { ...state.hover, byHover: false, interacted: true },
        ui: {
          ...state.ui,
          mode: state.ui.mode === 'expanded' ? 'collapsed' : 'expanded',
          drawer: 'none',
        },
      };
    case 'notch/escape':
      return {
        ...state,
        music: { ...state.music, cardOpen: false, cardByHover: false },
        hover: { ...state.hover, byHover: false },
        dictation: resetDictation(state.dictation),
        ui: { ...state.ui, mode: 'collapsed', drawer: 'none' },
      };
    case 'notch/open-hub': {
      const next: SimState = {
        ...state,
        battery: resetBattery(state.battery),
        music: { ...state.music, cardOpen: false, cardByHover: false },
        hover: { ...state.hover, byHover: false, interacted: true },
        peek: { ...state.peek, hover: false, preview: false },
      };
      return withUi(pulse(next), { mode: 'expanded' });
    }
    case 'notch/open-now-playing':
      return {
        ...state,
        dictation: resetDictation(state.dictation),
        battery: resetBattery(state.battery),
        music: { ...state.music, cardOpen: true, cardByHover: false },
        ui: { ...state.ui, mode: 'collapsed', drawer: 'none' },
      };
    case 'notch/open-appearance':
      return {
        ...state,
        music: { ...state.music, cardOpen: false },
        ui: { ...state.ui, mode: 'expanded', drawer: 'appearance' },
      };
    case 'notch/show-approval':
      return {
        ...state,
        dictation: resetDictation(state.dictation),
        battery: resetBattery(state.battery),
        approval: { ...state.approval, kind: action.kind },
        ui: { ...state.ui, mode: 'approval' },
      };

    /* ---- approvals ---- */
    case 'approval/set-style':
      return { ...state, approval: { ...state.approval, style: action.style } };
    case 'approval/decide': {
      const next = withUi(pulse(state), { mode: 'collapsed' });
      return withActivity(next, {
        events: [decisionEvent(action.decision, action.eventId), ...state.activity.events],
      });
    }

    /* ---- now playing ---- */
    case 'music/set-settings':
      return withMusic(state, { settings: action.settings });
    case 'music/set-desk':
      return withMusic(state, { desk: action.desk });
    case 'music/toggle-card':
      // Clicking while a hover-opened card is showing keeps it open instead of closing it.
      return withMusic(state, {
        cardOpen: state.music.cardByHover ? true : !state.music.cardOpen,
        cardByHover: false,
      });
    case 'music/close-card':
      return state.music.cardOpen
        ? withMusic(state, { cardOpen: false, cardByHover: false })
        : state;

    /* ---- battery ---- */
    case 'battery/start':
      return {
        ...state,
        dictation: resetDictation(state.dictation),
        battery: {
          active: true,
          level: action.level,
          isPluggedIn: action.isPluggedIn,
          fillPercent: 0,
        },
        ui: { ...state.ui, mode: 'collapsed', drawer: 'none' },
      };
    case 'battery/fill':
      return {
        ...state,
        battery: {
          active: true,
          level: action.level,
          isPluggedIn: action.isPluggedIn,
          fillPercent: action.level,
        },
      };
    case 'battery/end':
      return { ...state, battery: resetBattery(state.battery) };

    /* ---- dictation ---- */
    case 'dictation/start':
      return {
        ...state,
        battery: resetBattery(state.battery),
        dictation: { ...state.dictation, active: true, phase: 'listening', text: '', wordCount: 0 },
        ui: { ...state.ui, mode: 'collapsed', drawer: 'none' },
      };
    case 'dictation/words':
      return {
        ...state,
        dictation: { ...state.dictation, text: action.text, wordCount: action.wordCount },
      };
    case 'dictation/cancel':
      return { ...state, dictation: resetDictation(state.dictation) };
    case 'dictation/toggle-polish':
      return { ...state, dictation: { ...state.dictation, aiPolish: !state.dictation.aiPolish } };
    case 'dictation/polishing':
      return { ...state, dictation: { ...state.dictation, phase: 'polishing', text: action.text } };
    case 'dictation/typed':
      return {
        ...state,
        dictation: {
          ...state.dictation,
          phase: 'typed',
          text: action.text,
          wordCount: action.wordCount ?? state.dictation.wordCount,
        },
      };
    case 'dictation/end':
      return { ...state, dictation: { ...state.dictation, active: false, text: '', wordCount: 0 } };

    /* ---- hover peek + haptics ---- */
    case 'hover/set-mode': {
      const hover = { ...state.hover, mode: action.mode };
      return action.mode === 'peek'
        ? { ...withPeek(state, { on: true }), hover }
        : { ...withPeek(state, { on: false, hover: false, preview: false }), hover };
    }
    case 'hover/open': {
      const { ui, dictation, battery, hover } = state;
      if (
        hover.mode !== 'expand' ||
        ui.mode !== 'collapsed' ||
        dictation.active ||
        battery.active
      ) {
        return state;
      }
      // Same path as a click, minus the haptic and the "interacted" flag.
      return {
        ...state,
        music: { ...state.music, cardOpen: false, cardByHover: false },
        hover: { ...hover, byHover: true, interacted: false },
        ui: { ...ui, mode: 'expanded' },
      };
    }
    case 'hover/interact':
      return state.hover.byHover && !state.hover.interacted
        ? { ...state, hover: { ...state.hover, interacted: true } }
        : state;
    case 'hover/close': {
      const { hover, ui } = state;
      if (!hover.byHover || hover.interacted || ui.mode !== 'expanded' || ui.drawer !== 'none') {
        return state;
      }
      return {
        ...state,
        hover: { ...hover, byHover: false },
        ui: { ...ui, mode: 'collapsed' },
      };
    }
    case 'music/hover-open':
      return state.music.cardOpen || state.ui.mode === 'expanded'
        ? state
        : withMusic(state, { cardOpen: true, cardByHover: true });
    case 'music/hover-keep':
      return state.music.cardByHover ? withMusic(state, { cardByHover: false }) : state;
    case 'music/hover-close':
      return state.music.cardByHover
        ? withMusic(state, { cardOpen: false, cardByHover: false })
        : state;

    /* ---- system stats ---- */
    case 'stats/set-refresh':
      return { ...state, stats: { ...state.stats, refreshSec: action.refreshSec } };
    case 'stats/toggle-card':
      return {
        ...state,
        stats: {
          ...state.stats,
          hidden: state.stats.hidden.includes(action.id)
            ? state.stats.hidden.filter((id) => id !== action.id)
            : [...state.stats.hidden, action.id],
        },
      };
    case 'stats/move':
      return {
        ...state,
        stats: {
          ...state.stats,
          order: moveStatsCard(state.stats.order, action.id, action.targetId),
        },
      };
    case 'stats/nudge':
      return {
        ...state,
        stats: {
          ...state.stats,
          order: nudgeStatsCard(state.stats.order, action.id, action.delta),
        },
      };
    case 'stats/reset':
      return { ...state, stats: { ...state.stats, order: DEFAULT_STATS_ORDER, hidden: [] } };
    case 'peek/set-hover':
      return state.peek.hover === action.hover ? state : withPeek(state, { hover: action.hover });
    case 'peek/set-wing':
      return state.peek.wingPx === action.wingPx
        ? state
        : withPeek(state, { wingPx: action.wingPx });
    case 'peek/preview':
      return {
        ...state,
        music: { ...state.music, cardOpen: false },
        peek: {
          ...state.peek,
          scenario: action.scenario ?? state.peek.scenario,
          preview: true,
        },
        ui: { ...state.ui, mode: 'collapsed' },
      };
    case 'peek/preview-end':
      return withPeek(state, { preview: false });
    case 'haptics/set':
      return { ...state, haptics: { ...state.haptics, on: action.on } };

    /* ---- alerts ---- */
    case 'alerts/snooze':
      return { ...pulse(state), alerts: { ...state.alerts, snoozeUntil: action.until } };
    case 'alerts/resume':
      return { ...state, alerts: { ...state.alerts, snoozeUntil: null } };
    case 'alerts/repeat':
      return { ...state, alerts: { ...state.alerts, count: state.alerts.count + 1 } };

    /* ---- activity + handoff ---- */
    case 'handoff/toggle-picker': {
      const open = state.activity.handoffCardId === action.eventId;
      return withActivity(state, {
        handoffMode: action.rateLimited ? 'continue' : state.activity.handoffMode,
        handoffCardId: open ? null : action.eventId,
      });
    }
    case 'handoff/set-mode':
      return withActivity(state, { handoffMode: action.mode });
    case 'handoff/start':
      return withActivity(state, {
        handoffCardId: null,
        events: [action.event, ...state.activity.events],
      });
    case 'handoff/finish':
      return withActivity(state, {
        events: state.activity.events.map((item) =>
          item.id === action.eventId ? { ...item, ...action.patch } : item,
        ),
        expandedOutputIds: [...state.activity.expandedOutputIds, action.eventId],
      });
    case 'handoff/toggle-output':
      return withActivity(state, {
        expandedOutputIds: state.activity.expandedOutputIds.includes(action.eventId)
          ? state.activity.expandedOutputIds.filter((id) => id !== action.eventId)
          : [...state.activity.expandedOutputIds, action.eventId],
      });
    case 'handoff/set-copied':
      return withActivity(state, { copiedId: action.eventId });

    /* ---- ask ---- */
    case 'ask/set-route':
      return { ...state, ask: { ...state.ask, route: action.route } };
    case 'ask/set-input':
      return { ...state, ask: { ...state.ask, input: action.input } };
    case 'ask/clear-input':
      return { ...state, ask: { ...state.ask, input: '' } };
    case 'ask/reply':
      return { ...state, ask: { ...state.ask, input: '', reply: action.reply } };

    /* ---- meet ---- */
    case 'meet/start':
      return withMeet(state, {
        savedNoteSummary: null,
        transcript: [],
        seconds: 0,
        isRecording: true,
      });
    case 'meet/tick':
      return withMeet(state, { seconds: state.meet.seconds + 1 });
    case 'meet/line':
      return withMeet(state, { transcript: [...state.meet.transcript, action.line] });
    case 'meet/mark-last':
      return withMeet(state, {
        transcript: state.meet.transcript.map((line, idx, all) =>
          idx === all.length - 1 ? { ...line, starred: true } : line,
        ),
      });
    case 'meet/stop':
      return withMeet(state, { isRecording: false, savedNoteSummary: action.summary });

    /* ---- ports ---- */
    case 'ports/kill':
      return { ...state, ports: state.ports.filter((p) => p.port !== action.port) };
    case 'ports/restore':
      return { ...state, ports: INITIAL_PORTS };

    /* ---- toast ---- */
    case 'toast/show':
      return { ...state, toast: action.message };
    case 'toast/clear':
      return state.toast === action.message ? { ...state, toast: null } : state;
  }
}

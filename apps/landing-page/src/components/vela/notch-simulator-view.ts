import type { NowPlayingController } from '@/components/vela/now-playing';
import {
  SIM_SESSIONS,
  sessionStatus,
  CAMERA_WIDTH_PX,
  type PeekText,
} from '@/components/vela/vela-v19';

import { IDLE_PEEK_TEXT, type SimTabDef } from './notch-simulator-config';
import type { SimState, SimTabId } from './notch-simulator-types';

/** Everything the notch UI derives from state, the music player and the demo clock. Never stored. */
export interface SimView {
  readonly isLight: boolean;
  readonly isDemoOverlay: boolean;
  readonly musicShown: boolean;
  readonly cardVisible: boolean;
  readonly wingsInNotch: boolean;
  readonly bubbleVisible: boolean;
  readonly bubbleSide: 'left' | 'right';
  readonly trackProgress: number;
  readonly peekVisible: boolean;
  readonly peekText: PeekText;
  readonly peekWidth: number;
  readonly snoozeLeft: number;
  readonly expandedWidthClass: string;
  readonly notchRadiusClass: string;
  // Pass-throughs of inputs that live outside the reducer.
  readonly clock: number;
  readonly installedSize: string;
  readonly nowPlaying: NowPlayingController;
  readonly visibleTabs: readonly SimTabDef[];
  readonly effectiveTab: SimTabId;
}

export interface SimViewInputs {
  readonly nowPlaying: NowPlayingController;
  readonly clock: number;
  readonly installedSize: string;
  readonly visibleTabs: readonly SimTabDef[];
  readonly effectiveTab: SimTabId;
}

const EXPANDED_WIDTH_CLASS = {
  compact: 'w-[min(94vw,510px)]',
  default: 'w-[min(95vw,590px)]',
  wide: 'w-[min(96vw,680px)]',
} as const;

const RADIUS_CLASS = {
  notch: 'rounded-b-3xl',
  square: 'rounded-b-md',
  pill: 'mt-2 rounded-2xl',
} as const;

function derivePeekText(
  state: SimState,
  nowPlaying: NowPlayingController,
  clock: number,
): PeekText {
  switch (state.peek.scenario) {
    case 'approval':
      return { left: 'Approve Bash?', right: 'subagent: Explore' };
    case 'working': {
      const claudeSession = SIM_SESSIONS[0];
      return {
        left: 'Claude Code',
        right: claudeSession ? sessionStatus(claudeSession, clock) : 'working',
      };
    }
    case 'music':
      return { left: nowPlaying.track.title, right: nowPlaying.track.artist };
    case 'last': {
      const lastEvent = state.activity.events[0];
      return {
        left: lastEvent?.source ?? 'Claude Code',
        right: lastEvent?.title ?? 'No events yet',
      };
    }
    default:
      return IDLE_PEEK_TEXT;
  }
}

export function deriveSimView(state: SimState, inputs: SimViewInputs): SimView {
  const { nowPlaying, clock } = inputs;
  const { mode, size, shape } = state.ui;
  const { settings, cardOpen, desk } = state.music;
  const isDemoOverlay = state.dictation.active || state.battery.active;
  const musicShown = !nowPlaying.wingsHidden || cardOpen;
  const cardVisible = cardOpen && mode === 'collapsed' && !isDemoOverlay;
  const wingsInNotch =
    musicShown &&
    settings.style === 'wings' &&
    mode === 'collapsed' &&
    !isDemoOverlay &&
    !state.meet.isRecording;
  const bubbleVisible =
    musicShown &&
    settings.style === 'bubble' &&
    (mode === 'collapsed' || mode === 'approval') &&
    !isDemoOverlay;
  const peekVisible =
    state.peek.on &&
    (state.peek.hover || state.peek.preview) &&
    mode === 'collapsed' &&
    !isDemoOverlay &&
    !cardVisible;
  const snoozeUntil = state.alerts.snoozeUntil;

  return {
    isLight: desk === 'light',
    isDemoOverlay,
    musicShown,
    cardVisible,
    wingsInNotch,
    bubbleVisible,
    bubbleSide: settings.layout === 'left' ? 'left' : 'right',
    trackProgress: nowPlaying.position / nowPlaying.track.durationSec,
    peekVisible,
    peekText: derivePeekText(state, nowPlaying, clock),
    peekWidth: 2 * state.peek.wingPx + CAMERA_WIDTH_PX,
    snoozeLeft: snoozeUntil === null ? 0 : Math.max(0, snoozeUntil - clock),
    expandedWidthClass: EXPANDED_WIDTH_CLASS[size],
    notchRadiusClass: RADIUS_CLASS[shape],
    ...inputs,
  };
}

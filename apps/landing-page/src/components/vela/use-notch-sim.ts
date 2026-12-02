'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type Dispatch,
  type RefObject,
} from 'react';

import type { ApprovalKind, PeekScenario } from '@/components/vela/vela-v19';

import {
  DICTATION_DEMO_WORDS,
  DICTATION_POLISHED_TEXT,
  HANDOFF_TARGETS,
  HOVER_CLOSE_MS,
  HOVER_COOLDOWN_MS,
  HOVER_OPEN_MS,
  SAMPLE_MEETING_LINES,
  getVisibleTabs,
  handoffVerb,
  type SimTabDef,
} from './notch-simulator-config';
import { initialSimState, simReducer, type SimAction } from './notch-simulator-state';
import type {
  ApprovalDecision,
  HandoffMode,
  HandoffTargetId,
  SimEvent,
  SimState,
  SimTabId,
} from './notch-simulator-types';

const PEEK_DELAY_MS = 350;
const PEEK_PREVIEW_MS = 4000;
const TOAST_MS = 3200;
const BATTERY_DEMO_MS = 4500;

/** Imperative operations that need timers, refs or several dispatches. */
export interface SimOperations {
  readonly showToast: (message: string) => void;
  readonly toggleNotch: () => void;
  readonly cancelDictation: () => void;
  readonly startDictation: () => void;
  readonly finishDictation: () => void;
  readonly toggleDictation: () => void;
  readonly startBattery: (level: number, isPluggedIn: boolean) => void;
  readonly openNowPlaying: () => void;
  readonly showApproval: (kind: ApprovalKind, toast?: string) => void;
  readonly decide: (decision: ApprovalDecision) => void;
  readonly runHandoff: (source: SimEvent, mode: HandoffMode, target: HandoffTargetId) => void;
  readonly submitAsk: (promptOverride?: string) => void;
  readonly stopMeeting: () => void;
  readonly copyOutput: (eventId: string) => void;
  readonly startPeekPreview: (scenario?: PeekScenario) => void;
  /** `card` only cancels a pending close, so moving from the notch onto the card keeps it open. */
  readonly hoverEnter: (pointerType: string, target: HoverTarget) => void;
  readonly hoverLeave: () => void;
}

export type HoverTarget = 'notch' | 'music' | 'card';

export interface NotchSim {
  readonly state: SimState;
  readonly dispatch: Dispatch<SimAction>;
  readonly ops: SimOperations;
  readonly visibleTabs: readonly SimTabDef[];
  readonly effectiveTab: SimTabId;
}

function clearTimer(ref: RefObject<number | null>, kind: 'timeout' | 'interval'): void {
  if (ref.current === null) return;
  if (kind === 'timeout') window.clearTimeout(ref.current);
  else window.clearInterval(ref.current);
  ref.current = null;
}

/**
 * Owns the simulator's single reducer plus every timer, listener and imperative flow.
 * Timer ids live in refs; all visible data lives in `state`.
 */
export function useNotchSim(stageRef: RefObject<HTMLDivElement | null>): NotchSim {
  const [state, dispatch] = useReducer(simReducer, initialSimState);

  // Latest committed state for callbacks that must not close over stale values.
  const stateRef = useRef<SimState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const batteryTimerRef = useRef<number | null>(null);
  const dictationIntervalRef = useRef<number | null>(null);
  const dictationTimeoutRef = useRef<number | null>(null);
  const peekTimerRef = useRef<number | null>(null);
  const peekPreviewTimerRef = useRef<number | null>(null);
  const hoverOpenTimerRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const lastCollapseRef = useRef<number>(0);
  const prevModeRef = useRef<SimState['ui']['mode']>(state.ui.mode);
  const toastTimersRef = useRef<Set<number>>(new Set());
  const meetingLineIndexRef = useRef<number>(0);

  const visibleTabs = useMemo(() => getVisibleTabs(state.ui.plugins), [state.ui.plugins]);
  const effectiveTab: SimTabId = visibleTabs.some((t) => t.id === state.ui.activeTab)
    ? state.ui.activeTab
    : 'activity';

  const showToast = useCallback((message: string) => {
    dispatch({ type: 'toast/show', message });
    const id = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      dispatch({ type: 'toast/clear', message });
    }, TOAST_MS);
    toastTimersRef.current.add(id);
  }, []);

  const clearDictationTimers = useCallback(() => {
    clearTimer(dictationIntervalRef, 'interval');
    clearTimer(dictationTimeoutRef, 'timeout');
  }, []);

  const cancelDictation = useCallback(() => {
    clearDictationTimers();
    dispatch({ type: 'dictation/cancel' });
  }, [clearDictationTimers]);

  const toggleNotch = useCallback(() => {
    clearDictationTimers();
    clearTimer(batteryTimerRef, 'timeout');
    dispatch({ type: 'notch/toggle' });
  }, [clearDictationTimers]);

  const startBattery = useCallback(
    (level: number, isPluggedIn: boolean) => {
      clearDictationTimers();
      clearTimer(batteryTimerRef, 'timeout');
      dispatch({ type: 'battery/start', level, isPluggedIn });
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          dispatch({ type: 'battery/fill', level, isPluggedIn });
        });
      });
      showToast(
        isPluggedIn
          ? `Charger plugged in · ${level}% Full-Notch Fill (4.5s)`
          : `Low battery alert · ${level}% (4.5s)`,
      );
      batteryTimerRef.current = window.setTimeout(() => {
        dispatch({ type: 'battery/end' });
        batteryTimerRef.current = null;
      }, BATTERY_DEMO_MS);
    },
    [clearDictationTimers, showToast],
  );

  const startDictation = useCallback(() => {
    clearTimer(dictationIntervalRef, 'interval');
    clearTimer(dictationTimeoutRef, 'timeout');
    dispatch({ type: 'dictation/start' });

    let idx = 0;
    const collected: string[] = [];
    dictationIntervalRef.current = window.setInterval(() => {
      if (idx >= DICTATION_DEMO_WORDS.length) {
        clearTimer(dictationIntervalRef, 'interval');
        return;
      }
      collected.push(DICTATION_DEMO_WORDS[idx] ?? '');
      idx += 1;
      dispatch({ type: 'dictation/words', text: collected.join(' '), wordCount: collected.length });
    }, 150);
  }, []);

  const finishDictation = useCallback(() => {
    clearTimer(dictationIntervalRef, 'interval');
    const { dictation } = stateRef.current;
    const spoken = dictation.text.trim() || DICTATION_DEMO_WORDS.slice(0, 14).join(' ');
    if (dictation.aiPolish) {
      dispatch({ type: 'dictation/polishing', text: spoken });
      dictationTimeoutRef.current = window.setTimeout(() => {
        dispatch({
          type: 'dictation/typed',
          text: DICTATION_POLISHED_TEXT,
          wordCount: DICTATION_POLISHED_TEXT.split(/\s+/).length,
        });
        showToast('Polished with Apple Intelligence & auto-pasted');
        dictationTimeoutRef.current = window.setTimeout(() => {
          dispatch({ type: 'dictation/end' });
        }, 2600);
      }, 650);
      return;
    }
    dispatch({ type: 'dictation/typed', text: spoken });
    showToast('Typed raw Neural Speech into focused app');
    dictationTimeoutRef.current = window.setTimeout(() => {
      dispatch({ type: 'dictation/end' });
    }, 2400);
  }, [showToast]);

  const toggleDictation = useCallback(() => {
    const { dictation } = stateRef.current;
    if (dictation.active && dictation.phase === 'listening') finishDictation();
    else startDictation();
  }, [finishDictation, startDictation]);

  const openNowPlaying = useCallback(() => {
    clearDictationTimers();
    clearTimer(batteryTimerRef, 'timeout');
    dispatch({ type: 'notch/open-now-playing' });
  }, [clearDictationTimers]);

  const showApproval = useCallback(
    (kind: ApprovalKind, toast?: string) => {
      clearDictationTimers();
      clearTimer(batteryTimerRef, 'timeout');
      dispatch({ type: 'notch/show-approval', kind });
      if (toast) showToast(toast);
    },
    [clearDictationTimers, showToast],
  );

  const decide = useCallback(
    (decision: ApprovalDecision) => {
      dispatch({ type: 'approval/decide', decision, eventId: `appr-${Date.now()}` });
      showToast(
        decision === 'allow'
          ? 'Approved Claude Code command (⌘↩)'
          : 'Denied Claude Code command (⌘⌫)',
      );
    },
    [showToast],
  );

  const runHandoff = useCallback(
    (source: SimEvent, mode: HandoffMode, targetId: HandoffTargetId) => {
      const target = HANDOFF_TARGETS.find((t) => t.id === targetId);
      if (!target) return;

      const runId = `handoff-${Date.now()}`;
      dispatch({
        type: 'handoff/start',
        event: {
          id: runId,
          source: `${target.name} Handoff`,
          accent: target.color,
          status: 'working',
          title: `${handoffVerb(mode)} · ${source.source} → ${target.name}`,
          message:
            mode === 'continue'
              ? `Writing ~/.vela/handoffs/vela/latest.md & opening ${target.name}…`
              : `Running read-only ${mode} in ${target.name} (secrets redacted)…`,
          timeLabel: 'running',
        },
      });

      window.setTimeout(() => {
        const output =
          mode === 'verify'
            ? `Read-only review complete (${target.name}):\n• Auth refresh path handles expired JWTs cleanly (src/auth/refresh.ts:42).\n• Edge case: guard concurrent 401 retries with a shared refresh promise.\n• Secrets check: 0 tokens leaked in diff.`
            : mode === 'explain'
              ? `Summary (${target.name}):\n• Refactored token refresh into a single-flight helper.\n• Preserved existing session cookies and added 24 regression tests.\n• No breaking API changes.`
              : `Interactive handoff ready:\n• Saved secret-redacted brief to ~/.vela/handoffs/vela-a1b2/latest.md\n• Copied transient pointer to clipboard — press ⌘V ↩ in ${target.name}.`;
        dispatch({
          type: 'handoff/finish',
          eventId: runId,
          patch: {
            status: 'done',
            title: `${handoffVerb(mode)} ready · ${target.name}`,
            message: output.split('\n')[1] ?? output,
            timeLabel: 'just now',
            handoffOutput: output,
            handoffTarget: target.name,
          },
        });
      }, 900);
    },
    [],
  );

  const submitAsk = useCallback(
    (promptOverride?: string) => {
      const { ask } = stateRef.current;
      const prompt = (promptOverride ?? ask.input).trim();
      if (!prompt) return;
      const lower = prompt.toLowerCase();

      if (ask.route === 'apple') {
        let reply: string;
        if (lower.includes('localhost') || lower.includes('open')) {
          reply = `Apple Intelligence → Opened ${prompt.includes('3000') ? 'http://localhost:3000' : 'URL'} in Brave Browser (on-device).`;
        } else if (lower.includes('focus')) {
          reply = 'Apple Intelligence → Focused Claude Code window.';
        } else {
          reply = `Apple Intelligence (on-device) → Processed "${prompt}" with zero cloud API calls.`;
        }
        dispatch({ type: 'ask/reply', reply });
        return;
      }

      dispatch({ type: 'ask/clear-input' });
      const routedTarget: HandoffTargetId =
        ask.route === 'auto'
          ? lower.includes('fix') || lower.includes('test')
            ? 'codex'
            : 'claude'
          : ask.route;
      const routedMode: HandoffMode = lower.includes('explain')
        ? 'explain'
        : lower.includes('fix')
          ? 'continue'
          : 'verify';
      dispatch({ type: 'ui/set-tab', tab: 'activity' });
      runHandoff(
        {
          id: 'direct',
          source: 'Ask Dispatch',
          accent: '#34D399',
          status: 'done',
          title: prompt,
          message: prompt,
          timeLabel: 'now',
        },
        routedMode,
        routedTarget,
      );
    },
    [runHandoff],
  );

  const stopMeeting = useCallback(() => {
    const turns = stateRef.current.meet.transcript.length;
    dispatch({
      type: 'meet/stop',
      summary: `Saved to Apple Notes (Vela Meetings): ${turns} turns captured on-device. Action item: Ship interactive Vela Notch Demo & hero link.`,
    });
  }, []);

  const copyOutput = useCallback((eventId: string) => {
    dispatch({ type: 'handoff/set-copied', eventId });
    window.setTimeout(() => dispatch({ type: 'handoff/set-copied', eventId: null }), 1400);
  }, []);

  const startPeekPreview = useCallback((scenario?: PeekScenario) => {
    clearTimer(peekPreviewTimerRef, 'timeout');
    dispatch({ type: 'peek/preview', scenario });
    peekPreviewTimerRef.current = window.setTimeout(() => {
      dispatch({ type: 'peek/preview-end' });
      peekPreviewTimerRef.current = null;
    }, PEEK_PREVIEW_MS);
  }, []);

  const hoverEnter = useCallback((pointerType: string, target: HoverTarget) => {
    if (pointerType !== 'mouse') return;
    clearTimer(hoverCloseTimerRef, 'timeout');
    if (target === 'card') return;
    const { hover, ui } = stateRef.current;
    if (hover.mode === 'off') return;

    if (target === 'music') {
      clearTimer(hoverOpenTimerRef, 'timeout');
      hoverOpenTimerRef.current = window.setTimeout(() => {
        dispatch({ type: 'music/hover-open' });
        hoverOpenTimerRef.current = null;
      }, HOVER_OPEN_MS);
      return;
    }
    if (ui.mode !== 'collapsed') return;
    clearTimer(peekTimerRef, 'timeout');
    clearTimer(hoverOpenTimerRef, 'timeout');
    if (hover.mode === 'peek') {
      peekTimerRef.current = window.setTimeout(() => {
        dispatch({ type: 'peek/set-hover', hover: true });
        peekTimerRef.current = null;
      }, PEEK_DELAY_MS);
      return;
    }
    // Expand: ignored briefly after a collapse so Esc with the pointer on the notch stays closed.
    if (Date.now() - lastCollapseRef.current < HOVER_COOLDOWN_MS) return;
    hoverOpenTimerRef.current = window.setTimeout(() => {
      dispatch({ type: 'hover/open' });
      hoverOpenTimerRef.current = null;
    }, HOVER_OPEN_MS);
  }, []);

  const hoverLeave = useCallback(() => {
    clearTimer(peekTimerRef, 'timeout');
    clearTimer(hoverOpenTimerRef, 'timeout');
    clearTimer(hoverCloseTimerRef, 'timeout');
    dispatch({ type: 'peek/set-hover', hover: false });
    const { hover, music } = stateRef.current;
    if (!hover.byHover && !music.cardByHover) return;
    hoverCloseTimerRef.current = window.setTimeout(() => {
      dispatch({ type: 'hover/close' });
      dispatch({ type: 'music/hover-close' });
      hoverCloseTimerRef.current = null;
    }, HOVER_CLOSE_MS);
  }, []);

  // Remember when the hub last collapsed (for the hover cooldown).
  const uiMode = state.ui.mode;
  useEffect(() => {
    if (prevModeRef.current === 'expanded' && uiMode !== 'expanded') {
      lastCollapseRef.current = Date.now();
    }
    prevModeRef.current = uiMode;
  }, [uiMode]);

  // Clear every pending timer on unmount.
  useEffect(() => {
    const toastTimers = toastTimersRef.current;
    return () => {
      clearTimer(batteryTimerRef, 'timeout');
      clearTimer(dictationIntervalRef, 'interval');
      clearTimer(dictationTimeoutRef, 'timeout');
      clearTimer(peekTimerRef, 'timeout');
      clearTimer(peekPreviewTimerRef, 'timeout');
      clearTimer(hoverOpenTimerRef, 'timeout');
      clearTimer(hoverCloseTimerRef, 'timeout');
      toastTimers.forEach((id) => window.clearTimeout(id));
      toastTimers.clear();
    };
  }, []);

  // Keyboard shortcuts matching the real macOS app.
  const { mode } = state.ui;
  const approvalKind = state.approval.kind;
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent): void {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;

      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        toggleNotch();
        return;
      }
      if (e.altKey && e.code === 'KeyD') {
        e.preventDefault();
        toggleDictation();
        return;
      }
      if (e.key === 'Escape') {
        clearDictationTimers();
        dispatch({ type: 'notch/escape' });
        return;
      }
      if (
        mode === 'approval' &&
        approvalKind === 'subagent' &&
        (e.metaKey || e.ctrlKey) &&
        e.key === 'Enter'
      ) {
        e.preventDefault();
        decide('allow');
        return;
      }
      if (
        mode === 'approval' &&
        approvalKind === 'subagent' &&
        (e.metaKey || e.ctrlKey) &&
        e.key === 'Backspace'
      ) {
        e.preventDefault();
        decide('deny');
        return;
      }
      if (mode !== 'expanded' || isTyping) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const idx = visibleTabs.findIndex((t) => t.id === effectiveTab);
        if (idx === -1) return;
        const nextIdx =
          e.key === 'ArrowRight'
            ? (idx + 1) % visibleTabs.length
            : (idx - 1 + visibleTabs.length) % visibleTabs.length;
        const nextTab = visibleTabs[nextIdx];
        if (nextTab) dispatch({ type: 'ui/set-tab', tab: nextTab.id });
        return;
      }

      const num = Number(e.key);
      if (num >= 1 && num <= visibleTabs.length) {
        const picked = visibleTabs[num - 1];
        if (picked) dispatch({ type: 'ui/set-tab', tab: picked.id });
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    approvalKind,
    visibleTabs,
    effectiveTab,
    toggleNotch,
    toggleDictation,
    clearDictationTimers,
    decide,
  ]);

  // Simulated meeting recording timer and live transcript feed.
  const { isRecording } = state.meet;
  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => dispatch({ type: 'meet/tick' }), 1000);
    const feed = window.setInterval(() => {
      const idx = meetingLineIndexRef.current;
      const sample = SAMPLE_MEETING_LINES[idx % SAMPLE_MEETING_LINES.length];
      if (!sample) return;
      meetingLineIndexRef.current += 1;
      dispatch({
        type: 'meet/line',
        line: {
          id: `line-${Date.now()}-${idx}`,
          speaker: sample.speaker,
          text: sample.text,
          starred: false,
        },
      });
    }, 2400);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(feed);
    };
  }, [isRecording]);

  // Click anywhere else on the simulated desktop closes the Now Playing card.
  const { cardOpen } = state.music;
  useEffect(() => {
    if (!cardOpen) return;
    function onPointerDown(e: PointerEvent): void {
      const target = e.target as HTMLElement | null;
      if (!target || !stageRef.current?.contains(target)) return;
      if (target.closest('[data-np-keep]')) return;
      dispatch({ type: 'music/close-card' });
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [cardOpen, stageRef]);

  const ops = useMemo<SimOperations>(
    () => ({
      showToast,
      toggleNotch,
      cancelDictation,
      startDictation,
      finishDictation,
      toggleDictation,
      startBattery,
      openNowPlaying,
      showApproval,
      decide,
      runHandoff,
      submitAsk,
      stopMeeting,
      copyOutput,
      startPeekPreview,
      hoverEnter,
      hoverLeave,
    }),
    [
      showToast,
      toggleNotch,
      cancelDictation,
      startDictation,
      finishDictation,
      toggleDictation,
      startBattery,
      openNowPlaying,
      showApproval,
      decide,
      runHandoff,
      submitAsk,
      stopMeeting,
      copyOutput,
      startPeekPreview,
      hoverEnter,
      hoverLeave,
    ],
  );

  return { state, dispatch, ops, visibleTabs, effectiveTab };
}

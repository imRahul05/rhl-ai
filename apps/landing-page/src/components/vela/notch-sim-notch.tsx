'use client';

import { useCallback } from 'react';

import { MusicBubble } from '@/components/vela/now-playing';
import { HapticPulse, PeekMeasurer } from '@/components/vela/vela-v19';

import {
  ApprovalCompact,
  ApprovalExpanded,
  CollapsedNotchButton,
  DictationHud,
} from './notch-sim-modes';
import { ExpandedHub } from './notch-sim-hub';
import type { NotchSimProps } from './notch-sim-props';
import type { SimState } from './notch-simulator-types';
import type { SimView } from './notch-simulator-view';

function notchWidthClass(state: SimState, view: SimView): string {
  const { mode } = state.ui;
  if (mode === 'collapsed') {
    return state.dictation.active
      ? 'w-[min(94vw,472px)]'
      : state.battery.active
        ? 'w-[304px]'
        : 'w-[280px]';
  }
  if (mode === 'approval') {
    return state.approval.style === 'compact'
      ? `w-[min(350px,calc(100vw-48px))] ${view.bubbleVisible ? 'max-sm:w-[calc(100vw-108px)]' : ''}`
      : 'w-[min(94vw,450px)]';
  }
  return view.expandedWidthClass;
}

function notchBorderClass(state: SimState): string {
  const { dictation, battery } = state;
  const collapsed = state.ui.mode === 'collapsed';
  if (collapsed && dictation.active) {
    return dictation.phase === 'polishing'
      ? 'border-violet-400/65 shadow-[0_10px_28px_rgba(167,139,250,0.28)]'
      : dictation.phase === 'typed'
        ? 'border-emerald-400/70 shadow-[0_10px_28px_rgba(52,211,153,0.28)]'
        : 'border-white/20 shadow-[0_14px_36px_rgba(0,0,0,0.75)]';
  }
  if (collapsed && battery.active) {
    return !battery.isPluggedIn && battery.level <= 20
      ? 'border-red-400/75 shadow-[0_6px_22px_rgba(248,113,113,0.32)]'
      : battery.level >= 50
        ? 'border-emerald-400/75 shadow-[0_6px_22px_rgba(52,211,153,0.32)]'
        : 'border-amber-400/75 shadow-[0_6px_22px_rgba(251,191,36,0.28)]';
  }
  return 'border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.85)]';
}

/** The floating Vela notch: music bubble, haptic ring, peek measurer and the mode-specific body. */
export function SimNotch(props: NotchSimProps): React.JSX.Element {
  const { state, view, dispatch, ops } = props;
  const { mode, shape } = state.ui;
  const { dictation } = state;
  const { approval } = state;
  const { nowPlaying } = view;
  const onWing = useCallback(
    (wingPx: number) => dispatch({ type: 'peek/set-wing', wingPx }),
    [dispatch],
  );

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center px-2">
      <div className="relative">
        <MusicBubble
          track={nowPlaying.track}
          progress={view.trackProgress}
          visible={view.bubbleVisible}
          side={view.bubbleSide}
          expanded={view.cardVisible}
          onClick={() => dispatch({ type: 'music/toggle-card' })}
          onHoverChange={(hovering, pointerType) =>
            hovering ? ops.hoverEnter(pointerType, 'music') : ops.hoverLeave()
          }
        />
        <HapticPulse tick={state.haptics.tick} radiusClass={view.notchRadiusClass} />
        {state.peek.on && <PeekMeasurer text={view.peekText} onWing={onWing} />}
        <div
          style={
            view.peekVisible ? { width: `min(calc(100vw - 16px), ${view.peekWidth}px)` } : undefined
          }
          onPointerEnter={(e) => ops.hoverEnter(e.pointerType, view.wingsInNotch ? 'music' : 'notch')}
          onPointerLeave={ops.hoverLeave}
          onPointerDownCapture={() => dispatch({ type: 'hover/interact' })}
          onKeyDownCapture={() => dispatch({ type: 'hover/interact' })}
          className={`pointer-events-auto relative overflow-hidden border bg-black text-white transition-all duration-300 motion-reduce:transition-none ${view.notchRadiusClass} ${notchWidthClass(state, view)} ${notchBorderClass(state)}`}
        >
          {/* Authentic Apple MacBook Pro Hardware Camera Cutout (hidden in detached Floating Pill mode) */}
          {shape !== 'pill' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 z-30 flex h-[26px] w-[138px] -translate-x-1/2 items-center justify-center rounded-b-xl bg-black"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
            >
              <span
                className="size-2 rounded-full"
                style={{
                  background: 'radial-gradient(circle at 35% 35%, #1e3a5f, #090d16 70%)',
                  border: '0.5px solid rgba(255,255,255,0.14)',
                }}
              />
            </div>
          )}

          {/* 1. COLLAPSED MODE (Universal Dictation HUD / Full-Notch Battery Fill / Idle) */}
          {mode === 'collapsed' && dictation.active && <DictationHud {...props} />}
          {mode === 'collapsed' && !dictation.active && <CollapsedNotchButton {...props} />}

          {view.peekVisible && (
            <span className="sr-only" role="status">
              {view.peekText.left}, {view.peekText.right}
            </span>
          )}

          {/* 2. APPROVAL TOAST MODE (subagent-aware, with an expired state) */}
          {mode === 'approval' && approval.style === 'compact' && <ApprovalCompact {...props} />}
          {mode === 'approval' && approval.style === 'expanded' && <ApprovalExpanded {...props} />}

          {/* 3. EXPANDED HUB MODE */}
          {mode === 'expanded' && <ExpandedHub {...props} />}
        </div>
      </div>
    </div>
  );
}

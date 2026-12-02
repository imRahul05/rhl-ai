'use client';

import { useMemo, useRef } from 'react';

import { NowPlayingCard, useNowPlaying } from '@/components/vela/now-playing';
import { NowPlayingOptions } from '@/components/vela/now-playing-options';
import { VelaV19Options, usePrefersReducedMotion, useSimClock } from '@/components/vela/vela-v19';

import { SimControlBar, SimDesktopWindows, SimMenuBar } from './notch-sim-chrome';
import { SimNotch } from './notch-sim-notch';
import { deriveSimView } from './notch-simulator-view';
import { useNotchSim } from './use-notch-sim';

export function NotchSimulator({
  installedSize,
}: {
  readonly installedSize: string;
}): React.JSX.Element {
  const stageRef = useRef<HTMLDivElement>(null);
  const { state, dispatch, ops, visibleTabs, effectiveTab } = useNotchSim(stageRef);
  const nowPlaying = useNowPlaying();
  const clock = useSimClock();
  const reducedMotion = usePrefersReducedMotion();

  const view = useMemo(
    () => deriveSimView(state, { nowPlaying, clock, installedSize, visibleTabs, effectiveTab }),
    [state, nowPlaying, clock, installedSize, visibleTabs, effectiveTab],
  );
  const props = { state, view, dispatch, ops };
  const { isLight } = view;
  const { desk } = state.music;

  return (
    <div className="space-y-4">
      {/* macOS Desktop Simulation Viewport */}
      <div
        ref={stageRef}
        data-desk={desk}
        className={`relative flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-border shadow-2xl ${
          isLight ? '' : 'bg-gradient-to-br from-[#0b1020] via-[#090d16] to-[#120e1c]'
        }`}
        style={
          isLight
            ? {
                background:
                  'radial-gradient(60% 70% at 18% 20%, #9cc4ff 0, transparent 60%), radial-gradient(50% 60% at 85% 30%, #ffb8d9 0, transparent 60%), radial-gradient(70% 70% at 60% 95%, #ffd89b 0, transparent 60%), #dfe7f5',
              }
            : undefined
        }
      >
        <SimMenuBar
          isLight={isLight}
          batteryLevel={state.battery.level}
          onToggleNotch={ops.toggleNotch}
        />
        <SimNotch {...props} />
        <SimDesktopWindows
          isLight={isLight}
          track={nowPlaying.track}
          trackProgress={view.trackProgress}
        />

        {/* Liquid Glass Now Playing card, dropping from the notch */}
        <NowPlayingCard
          open={view.cardVisible}
          desk={desk}
          controller={nowPlaying}
          onSourceClick={() =>
            ops.showToast(`In the app this brings ${nowPlaying.track.hostApp} to the front`)
          }
          onHoverChange={(hovering, pointerType) =>
            hovering ? ops.hoverEnter(pointerType, 'card') : ops.hoverLeave()
          }
          onInteract={() => dispatch({ type: 'music/hover-keep' })}
        />

        <SimControlBar {...props} />
      </div>

      <VelaV19Options
        hoverMode={state.hover.mode}
        scenario={state.peek.scenario}
        haptics={state.haptics.on}
        reducedMotion={reducedMotion}
        onHoverMode={(mode) => dispatch({ type: 'hover/set-mode', mode })}
        onScenario={(scenario) => ops.startPeekPreview(scenario)}
        onHaptics={(on) => dispatch({ type: 'haptics/set', on })}
        onPreview={() => ops.startPeekPreview()}
      />

      <NowPlayingOptions
        settings={state.music.settings}
        desk={desk}
        approvalStyle={state.approval.style}
        playing={nowPlaying.playing}
        onSettingsChange={(settings) => dispatch({ type: 'music/set-settings', settings })}
        onDeskChange={(next) => dispatch({ type: 'music/set-desk', desk: next })}
        onApprovalStyleChange={(style) => dispatch({ type: 'approval/set-style', style })}
        onTogglePause={() => {
          nowPlaying.setPlaying(!nowPlaying.playing);
          if (nowPlaying.playing) ops.showToast('Paused. The wings hide in 5 s (30 s in the app).');
        }}
      />
    </div>
  );
}

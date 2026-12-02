'use client';

import { ShieldAlert, Sparkles, X } from 'lucide-react';

import { HoverPeekRow } from '@/components/vela/vela-v19';
import { MusicWings } from '@/components/vela/now-playing';

import { formatTimer } from './notch-simulator-config';

import type { NotchSimProps } from './notch-sim-props';

export function DictationHud({ state, dispatch, ops }: NotchSimProps): React.JSX.Element {
  const dictationSim = state.dictation;
  const { finishDictation: finishDictationDemo, cancelDictation: cancelDictationDemo } = ops;
  return (
    <div className="flex flex-col text-left">
      {/* Camera-safe top wings */}
      <div className="flex h-8 items-center justify-between px-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/45 bg-red-500/20 px-2 py-0.5">
            <span className="size-1.5 rounded-full bg-red-400" />
            <span className="font-mono text-[9.5px] font-semibold text-red-200">||||</span>
          </span>
          <span className="text-[10.5px] font-semibold text-emerald-300">
            {dictationSim.phase === 'polishing'
              ? 'Polishing'
              : dictationSim.phase === 'typed'
                ? 'Typed'
                : 'Neural'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {dictationSim.phase === 'listening' && (
            <>
              <button
                type="button"
                onClick={finishDictationDemo}
                className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-black transition-colors hover:bg-white/90"
              >
                Done · ⌥D
              </button>
              <button
                type="button"
                onClick={cancelDictationDemo}
                className="flex size-5 items-center justify-center rounded-full bg-white/10 text-white/65 transition-colors hover:text-white"
                aria-label="Cancel dictation"
              >
                <X className="size-3" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Auto-growing multi-line transcript */}
      <div className="px-4 py-2 text-xs leading-relaxed">
        {dictationSim.phase === 'polishing' ? (
          <span className="text-violet-300">
            ✦ Refining punctuation &amp; formatting with on-device Apple Intelligence…
          </span>
        ) : dictationSim.phase === 'typed' ? (
          <span className="text-emerald-300">✓ Typed: “{dictationSim.text}”</span>
        ) : (
          <span className={dictationSim.text ? 'text-white/95' : 'text-white/45'}>
            {dictationSim.text || 'Listening… speak naturally, press ⌥D when done'}
          </span>
        )}
      </div>

      {/* Dedicated bottom AI Polish bar */}
      <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] px-3.5 py-2">
        <button
          type="button"
          onClick={() => dispatch({ type: 'dictation/toggle-polish' })}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors ${
            dictationSim.aiPolish
              ? 'bg-emerald-400 text-black'
              : 'bg-white/10 text-white/75 hover:text-white'
          }`}
        >
          <Sparkles className="size-3" />
          {dictationSim.aiPolish ? 'AI Polish: On' : 'AI Polish: Off'}
        </button>
        <span className="font-mono text-[10px] text-white/45">
          {dictationSim.phase === 'typed'
            ? `${dictationSim.aiPolish ? 'Polished' : 'Raw'} · Auto-pasted`
            : `${dictationSim.wordCount} ${dictationSim.wordCount === 1 ? 'word' : 'words'} · On-device`}
        </span>
      </div>
    </div>
  );
}

export function CollapsedNotchButton({ state, view, dispatch }: NotchSimProps): React.JSX.Element {
  const batterySim = state.battery;
  const { botMotionEnabled } = state.ui;
  const { isRecording, seconds: recordingSeconds } = state.meet;
  const npSettings = state.music.settings;
  const { wingsInNotch, cardVisible, peekVisible, peekText } = view;
  const nowPlaying = view.nowPlaying;
  return (
    <button
      type="button"
      data-np-keep={wingsInNotch ? '' : undefined}
      onClick={() =>
        dispatch(wingsInNotch ? { type: 'music/toggle-card' } : { type: 'notch/open-hub' })
      }
      className={`relative flex w-full flex-col justify-between text-left transition-all duration-300 ${
        batterySim.active ? 'h-[50px]' : 'h-9 hover:bg-white/[0.04]'
      }`}
      aria-label={
        wingsInNotch
          ? `Now Playing: ${nowPlaying.track.title} by ${nowPlaying.track.artist}. ${cardVisible ? 'Close' : 'Open'} the Now Playing card`
          : 'Open Vela Notch Hub'
      }
      aria-expanded={wingsInNotch ? cardVisible : undefined}
    >
      {peekVisible ? (
        <HoverPeekRow text={peekText} />
      ) : wingsInNotch ? (
        <MusicWings
          track={nowPlaying.track}
          layout={npSettings.layout}
          indicator={npSettings.indicator}
          playing={nowPlaying.playing}
        />
      ) : batterySim.active ? (
        <>
          {/* Edge-to-edge liquid fill sweeping left-to-right */}
          <div
            className={`absolute inset-y-0 left-0 transition-all duration-[850ms] ease-out ${
              !batterySim.isPluggedIn && batterySim.level <= 20 ? 'animate-pulse' : ''
            }`}
            style={{
              width: `${batterySim.fillPercent}%`,
              background:
                !batterySim.isPluggedIn && batterySim.level <= 20
                  ? 'linear-gradient(90deg, #991B1B 0%, #DC2626 55%, #F87171 100%)'
                  : batterySim.level >= 50
                    ? 'linear-gradient(90deg, #047857 0%, #10B981 55%, #34D399 100%)'
                    : batterySim.level > 20
                      ? 'linear-gradient(90deg, #B45309 0%, #D97706 55%, #FBBF24 100%)'
                      : 'linear-gradient(90deg, #991B1B 0%, #DC2626 55%, #F87171 100%)',
            }}
          />
          {/* Top row: crisp % on right wing (no lightning logo) */}
          <div className="relative z-10 flex h-8 w-full items-center justify-end px-3.5">
            <span className="font-mono text-[11px] font-bold text-white drop-shadow">
              {batterySim.level}%
            </span>
          </div>
          {/* Subtle bottom caption */}
          <div className="relative z-10 flex h-[18px] w-full items-center justify-center pb-0.5">
            <span className="text-[10px] font-semibold tracking-wide text-white/95 drop-shadow">
              {!batterySim.isPluggedIn && batterySim.level <= 20
                ? 'Low Battery · Connect Charger'
                : batterySim.level >= 100
                  ? 'Fully Charged'
                  : batterySim.level <= 20
                    ? 'Charging · Low'
                    : 'Charging'}
            </span>
          </div>
        </>
      ) : (
        <div className="flex h-9 w-full items-center justify-between px-3.5">
          <span className="flex items-center gap-1.5">
            <span
              className={`size-2 rounded-full bg-orange-400 ${botMotionEnabled ? 'animate-pulse' : ''}`}
            />
            <span className="size-2 rounded-full bg-sky-400" />
            <span className="size-2 rounded-full bg-emerald-400" />
          </span>
          <span className="font-mono text-[10px] text-white/55">
            {isRecording ? `● REC ${formatTimer(recordingSeconds)}` : 'Hover or ⌥Space'}
          </span>
        </div>
      )}
    </button>
  );
}

export function ApprovalCompact({ state, ops }: NotchSimProps): React.JSX.Element {
  const approvalKind = state.approval.kind;
  const handleApprovalDecision = ops.decide;
  const { showToast } = ops;
  return (
    <div title="Claude Code · Approve Bash? · subagent: Explore · session 2 of 3 (vela)">
      <div className="flex h-9 w-full items-center justify-between px-3 max-sm:px-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-orange-300 max-sm:text-[10px]">
          <span
            aria-hidden="true"
            className="size-[7px] rounded-full bg-orange-500 max-sm:hidden"
          />
          Claude Code
        </span>
        {approvalKind === 'subagent' && (
          <span className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Deny Bash from subagent Explore (⌘⌫)"
              onClick={() => handleApprovalDecision('deny')}
              className="grid size-5 place-items-center rounded-full bg-white/10 text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Allow Bash from subagent Explore (⌘↩)"
              onClick={() => handleApprovalDecision('allow')}
              className="rounded-full bg-emerald-400 px-2.5 py-0.5 text-[11px] font-bold text-black transition-colors hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 max-sm:px-2 max-sm:text-[10px]"
            >
              Allow<span className="max-sm:hidden"> ⌘↩</span>
            </button>
          </span>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 px-3 pb-2 text-[10.5px] max-sm:px-2">
        {approvalKind === 'subagent' ? (
          <>
            <span className="min-w-0 truncate font-medium text-white/85">
              Approve Bash? <span className="text-white/50">· subagent: Explore</span>
            </span>
            <span className="shrink-0 font-mono text-[9.5px] text-white/40">#2 vela</span>
          </>
        ) : (
          <button
            type="button"
            onClick={() => showToast('Simulated: jumped to the Claude Code terminal session')}
            className="w-full rounded-full bg-white/10 px-2.5 py-1 text-center font-semibold text-white/80 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            Expired · Open terminal
          </button>
        )}
      </div>
    </div>
  );
}

export function ApprovalExpanded({ state, ops }: NotchSimProps): React.JSX.Element {
  const approvalKind = state.approval.kind;
  const { shape } = state.ui;
  const handleApprovalDecision = ops.decide;
  const { showToast } = ops;
  return (
    <div className={shape !== 'pill' ? 'px-3.5 pb-3.5 pt-8' : 'p-3.5'}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-4 text-amber-400" />
          <span className="font-mono text-[11px] font-semibold text-orange-400">
            Claude Code · #2 vela
          </span>
        </div>
        <span className="font-mono text-[10px] text-white/45">
          {approvalKind === 'subagent' ? '⌘↩ / ⌘⌫' : 'expired'}
        </span>
      </div>
      <p className="mt-1.5 text-xs font-medium text-white">
        Approve Bash? <span className="text-white/55">· subagent: Explore</span>
      </p>
      <div
        className={`mt-2 rounded-md border border-white/10 bg-white/[0.06] px-2.5 py-1.5 font-mono text-[11px] text-slate-200 ${
          approvalKind === 'expired' ? 'opacity-50' : ''
        }`}
      >
        swift test --filter VelaSelfTest
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        {approvalKind === 'subagent' ? (
          <>
            <button
              type="button"
              onClick={() => handleApprovalDecision('deny')}
              className="rounded-full bg-red-500/20 px-3 py-1 text-[11px] font-semibold text-red-300 transition-colors hover:bg-red-500/30"
            >
              Deny
            </button>
            <button
              type="button"
              onClick={() => handleApprovalDecision('allow')}
              className="rounded-full bg-emerald-400 px-3.5 py-1 text-[11px] font-semibold text-black transition-colors hover:bg-emerald-300"
            >
              Allow
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => showToast('Simulated: jumped to the Claude Code terminal session')}
            className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/15"
          >
            Expired · Open terminal
          </button>
        )}
      </div>
    </div>
  );
}

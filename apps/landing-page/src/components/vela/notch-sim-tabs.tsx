'use client';

import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Folder,
  Globe,
  Mic,
  Network,
  Sparkles,
  Square,
  Star,
  Terminal,
  Trash2,
  WandSparkles,
} from 'lucide-react';

import { AlertGroup, SNOOZE_SECONDS, SessionsPanel } from '@/components/vela/vela-v19';

import {
  ASK_CHIPS,
  ASK_ROUTES,
  HANDOFF_MODES,
  HANDOFF_TARGETS,
  formatTimer,
} from './notch-simulator-config';

import type { NotchSimProps } from './notch-sim-props';

export function ActivityTab({ state, view, dispatch, ops }: NotchSimProps): React.JSX.Element {
  const { plugins } = state.ui;
  const { events, handoffCardId, handoffMode, expandedOutputIds, copiedId } = state.activity;
  const { showToast, runHandoff: handleRunHandoff } = ops;
  const { snoozeLeft } = view;
  const { clock } = view;
  const alertCount = state.alerts.count;
  return (
    <div className="mt-2.5 max-h-[330px] space-y-2 overflow-y-auto pr-0.5">
      <SessionsPanel clock={clock} />
      <AlertGroup
        count={alertCount}
        snoozeLeftSeconds={snoozeLeft}
        onSnooze={() => {
          dispatch({ type: 'alerts/snooze', until: clock + SNOOZE_SECONDS });
          showToast('Snoozed for 10m. Repeats are counted, not shown.');
        }}
        onResume={() => dispatch({ type: 'alerts/resume' })}
        onRepeat={() => {
          dispatch({ type: 'alerts/repeat' });
          if (snoozeLeft > 0) showToast('Snoozed: repeat counted silently');
        }}
      />
      {events.map((ev) => {
        const isPickerOpen = handoffCardId === ev.id;
        const isOutputOpen = expandedOutputIds.includes(ev.id);
        const isRateLimited = ev.status === 'error';
        return (
          <div key={ev.id} className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="font-semibold" style={{ color: ev.accent }}>
                    {ev.source}
                  </span>
                  <span className="text-white/40">{ev.timeLabel}</span>
                </div>
                <div className="mt-0.5 truncate text-xs font-semibold text-white">{ev.title}</div>
                <div className="truncate text-[11px] text-white/60">{ev.message}</div>
              </div>

              {plugins.handoff && ev.status !== 'working' && (
                <button
                  type="button"
                  onClick={() => {
                    dispatch({
                      type: 'handoff/toggle-picker',
                      eventId: ev.id,
                      rateLimited: isRateLimited,
                    });
                  }}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                    isRateLimited
                      ? 'bg-amber-400/20 text-amber-300'
                      : isPickerOpen
                        ? 'bg-sky-400/20 text-sky-300'
                        : 'bg-white/10 text-white/80 hover:bg-white/15'
                  }`}
                >
                  <ArrowLeftRight className="size-2.5" />
                  {isRateLimited ? 'Continue ↗' : 'Hand Off'}
                </button>
              )}
            </div>

            {/* Handoff Output Bar */}
            {ev.handoffOutput && (
              <div className="mt-2 border-t border-white/10 pt-2">
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'handoff/toggle-output', eventId: ev.id })}
                    className="inline-flex items-center gap-1 font-semibold text-sky-300"
                  >
                    {isOutputOpen ? (
                      <ChevronUp className="size-3" />
                    ) : (
                      <ChevronDown className="size-3" />
                    )}
                    {isOutputOpen ? 'Hide Output' : 'View Full Output'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          `Simulated: Opened Terminal with ${ev.handoffTarget ?? 'Claude'} --resume`,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 font-semibold text-emerald-300"
                    >
                      <Terminal className="size-2.5" />
                      Resume in {ev.handoffTarget ?? 'Claude'} ↗
                    </button>
                    <button
                      type="button"
                      onClick={() => ops.copyOutput(ev.id)}
                      className="inline-flex items-center gap-1 text-white/60 hover:text-white"
                    >
                      {copiedId === ev.id ? (
                        <Check className="size-3 text-emerald-400" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      {copiedId === ev.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                {isOutputOpen && (
                  <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-black/50 p-2 font-mono text-[10px] leading-relaxed text-slate-200">
                    {ev.handoffOutput}
                  </pre>
                )}
              </div>
            )}

            {/* Inline Handoff Mode + Target Picker */}
            {plugins.handoff && isPickerOpen && (
              <div className="mt-2 space-y-2 rounded-lg border border-white/10 bg-black/55 p-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1">
                    {HANDOFF_MODES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => dispatch({ type: 'handoff/set-mode', mode: m })}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                          handoffMode === m
                            ? 'bg-sky-400/25 text-white'
                            : 'bg-white/[0.06] text-white/60 hover:text-white'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[9.5px] text-sky-300">
                    <Folder className="size-2.5" />
                    Vela · {handoffMode === 'continue' ? 'Interactive' : 'Read-only'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  <span className="text-white/45">Send to:</span>
                  {HANDOFF_TARGETS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleRunHandoff(ev, handoffMode, t.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-white transition-colors hover:bg-white/20"
                    >
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: t.color }}
                      />
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function AskTab({ state, dispatch, ops }: NotchSimProps): React.JSX.Element {
  const { plugins } = state.ui;
  const { route: askRoute, input: askInput, reply: askReply } = state.ask;
  return (
    <div className="mt-2.5 space-y-2.5">
      {plugins.handoff && (
        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          {ASK_ROUTES.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => dispatch({ type: 'ask/set-route', route: opt.id })}
              className={`rounded-full px-2.5 py-0.5 font-semibold transition-colors ${
                askRoute === opt.id
                  ? 'bg-emerald-400/20 text-emerald-300'
                  : 'bg-white/[0.07] text-white/60 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ops.submitAsk();
        }}
        className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-3 py-2"
      >
        <Sparkles className="size-3.5 text-sky-300" />
        <input
          type="text"
          value={askInput}
          onChange={(e) => dispatch({ type: 'ask/set-input', input: e.target.value })}
          placeholder={
            askRoute === 'apple'
              ? 'Ask Vela (e.g. "Open localhost:3000 in Brave")…'
              : 'Dispatch task (e.g. "Verify auth diff")…'
          }
          className="w-full bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-sky-400 px-2.5 py-0.5 text-[10px] font-bold text-black"
        >
          Run
        </button>
      </form>

      {askReply ? (
        <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
          {askReply}
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {ASK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => ops.submitAsk(chip)}
              className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MeetTab({ state, dispatch, ops }: NotchSimProps): React.JSX.Element {
  const { isRecording, seconds: recordingSeconds, transcript, savedNoteSummary } = state.meet;
  return (
    <div className="mt-2.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`size-2 rounded-full ${
              isRecording ? 'animate-pulse bg-red-500' : 'bg-white/30'
            }`}
          />
          <span className="font-mono text-xs font-semibold text-white">
            {isRecording ? `Recording · ${formatTimer(recordingSeconds)}` : 'Google Meet detected'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {isRecording && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'meet/mark-last' })}
              className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-semibold text-amber-300"
            >
              <Star className="size-2.5" />
              Mark
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isRecording) {
                ops.stopMeeting();
              } else {
                dispatch({ type: 'meet/start' });
              }
            }}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold ${
              isRecording ? 'bg-red-500 text-white' : 'bg-emerald-400 text-black'
            }`}
          >
            {isRecording ? <Square className="size-2.5" /> : <Mic className="size-2.5" />}
            {isRecording ? 'Stop & Save' : 'Transcribe'}
          </button>
        </div>
      </div>

      {transcript.length > 0 && (
        <div className="max-h-[140px] space-y-1.5 overflow-y-auto rounded-lg bg-white/[0.04] p-2 text-[11px]">
          {transcript.map((line) => (
            <div key={line.id} className="flex items-start gap-2">
              <span
                className={`shrink-0 font-mono text-[10px] font-semibold ${
                  line.speaker === 'You' ? 'text-sky-400' : 'text-emerald-400'
                }`}
              >
                {line.starred ? `★ ${line.speaker}` : line.speaker}
              </span>
              <span className="text-white/80">{line.text}</span>
            </div>
          ))}
        </div>
      )}

      {savedNoteSummary && (
        <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-2.5 text-[11px] text-amber-100">
          {savedNoteSummary}
        </div>
      )}
    </div>
  );
}

export function PortsTab({ state, dispatch, ops }: NotchSimProps): React.JSX.Element {
  const { ports } = state;
  const { showToast } = ops;
  return (
    <div className="mt-2.5 space-y-1.5">
      {ports.length === 0 ? (
        <div className="rounded-lg bg-white/[0.04] p-4 text-center text-xs text-white/50">
          No listening dev ports.{' '}
          <button
            type="button"
            onClick={() => dispatch({ type: 'ports/restore' })}
            className="text-sky-300 underline"
          >
            Restore demo ports
          </button>
        </div>
      ) : (
        ports.map((p) => (
          <div
            key={p.port}
            className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2 text-xs"
          >
            <div className="flex items-center gap-2.5">
              <Network className="size-3.5 text-emerald-400" />
              <span className="font-mono font-bold text-white">:{p.port}</span>
              <span className="text-white/70">{p.framework}</span>
              <span className="font-mono text-[10px] text-white/40">{p.process}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => showToast(`Opened http://localhost:${p.port} in Brave`)}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-white/20"
              >
                <Globe className="size-2.5" />
                Open
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'ports/kill', port: p.port })}
                className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-300 hover:bg-red-500/30"
              >
                <Trash2 className="size-2.5" />
                Kill
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function CleanTab({ view, ops }: NotchSimProps): React.JSX.Element {
  const { showToast } = ops;
  const installedSize = view.installedSize;
  return (
    <div className="mt-2.5 space-y-2">
      <div className="flex items-center justify-between text-[10px]">
        <span className="inline-flex items-center gap-1 font-semibold text-white">
          <WandSparkles className="size-3 text-emerald-400" />
          Storage Heatmap · Safe Trash Preview
        </span>
        <span className="font-mono text-white/50">Vela footprint: {installedSize}</span>
      </div>
      <div className="grid grid-cols-6 gap-1.5 font-mono text-[10px] text-white">
        <button
          type="button"
          onClick={() => showToast('Xcode DerivedData (4.1 GB) — Safe to move to Trash')}
          className="col-span-3 rounded-lg border border-emerald-400/40 bg-emerald-700/80 p-3 text-left transition-opacity hover:opacity-90"
        >
          <div className="text-white/75">Xcode DerivedData</div>
          <div className="mt-1 text-xs font-bold">4.1 GB · Safe</div>
        </button>
        <div className="col-span-3 grid gap-1.5">
          <button
            type="button"
            onClick={() => showToast('Desktop recordings (1.8 GB) — Review before Trash')}
            className="rounded-lg border border-amber-400/40 bg-amber-700/75 px-2.5 py-2 text-left transition-opacity hover:opacity-90"
          >
            Desktop · 1.8 GB
          </button>
          <button
            type="button"
            onClick={() => showToast('npm / pnpm cache (840 MB) — Safe to move to Trash')}
            className="rounded-lg border border-emerald-400/40 bg-emerald-800/75 px-2.5 py-2 text-left transition-opacity hover:opacity-90"
          >
            npm cache · 840 MB
          </button>
        </div>
      </div>
    </div>
  );
}

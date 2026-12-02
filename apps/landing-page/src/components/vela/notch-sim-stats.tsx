'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

import type { NotchSimProps } from './notch-sim-props';
import {
  STATS_CARD_LABEL,
  STATS_COMPACT_ROW,
  STATS_REFRESH_OPTIONS,
  STATS_TOP_ROW,
  sampleStats,
  splitColumns,
  type StatsCardId,
} from './vela-stats-data';
import { StatsCardBody, useVisibleTick } from './vela-stats-ui';

interface DragState {
  readonly id: StatsCardId;
  readonly overId: StatsCardId | null;
}

/** Stats hub tab: self-usage first, Bluetooth + Battery, then balanced two-column cards. */
export function StatsTab({
  state,
  dispatch,
}: Pick<NotchSimProps, 'state' | 'dispatch'>): React.JSX.Element {
  const { order, hidden, refreshSec } = state.stats;
  const rootRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  // Timers run only while this tab is mounted, on screen and the document is visible.
  const tick = useVisibleTick(refreshSec * 1000, true, rootRef);
  const snap = useMemo(() => sampleStats(tick + 40), [tick]);

  const shown = (ids: readonly StatsCardId[]): StatsCardId[] =>
    ids.filter((id) => !hidden.includes(id));
  const [leftCol, rightCol] = splitColumns(shown(order));

  function renderCard(id: StatsCardId, reorderable: boolean): React.JSX.Element {
    const idx = order.indexOf(id);
    const label = STATS_CARD_LABEL[id];
    const dragging = drag?.id === id;
    const isOver = drag?.overId === id && !dragging;
    return (
      <section
        key={id}
        data-stats-card={id}
        aria-label={label}
        className={`rounded-xl border p-2 transition-[opacity,box-shadow,border-color] duration-200 motion-reduce:transition-none ${
          id === 'vela'
            ? 'border-emerald-400/55 bg-emerald-400/[0.07]'
            : isOver
              ? 'border-sky-400/70 bg-sky-400/10'
              : 'border-white/10 bg-white/[0.05]'
        } ${dragging ? 'opacity-50' : ''}`}
      >
        <div className="mb-1.5 flex items-center gap-1">
          {reorderable && (
            <button
              type="button"
              aria-label={`Drag ${label} to reorder`}
              title="Drag to reorder"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag({ id, overId: null });
              }}
              onPointerMove={(e) => {
                if (!dragging) return;
                // Nudge the scroll area when the pointer nears its top or bottom edge.
                const area = rootRef.current?.getBoundingClientRect();
                if (area) {
                  if (e.clientY > area.bottom - 28) rootRef.current?.scrollBy({ top: 14 });
                  else if (e.clientY < area.top + 28) rootRef.current?.scrollBy({ top: -14 });
                }
                const over = document
                  .elementFromPoint(e.clientX, e.clientY)
                  ?.closest<HTMLElement>('[data-stats-card]')?.dataset.statsCard as
                  StatsCardId | undefined;
                setDrag({ id, overId: over && order.includes(over) ? over : null });
              }}
              onPointerUp={() => {
                if (drag?.overId && drag.overId !== id) {
                  dispatch({ type: 'stats/move', id, targetId: drag.overId });
                }
                setDrag(null);
              }}
              onPointerCancel={() => setDrag(null)}
              className="-ml-0.5 grid size-4 shrink-0 cursor-grab touch-none place-items-center rounded text-white/40 hover:text-white active:cursor-grabbing"
            >
              <GripVertical className="size-3" aria-hidden="true" />
            </button>
          )}
          <h4 className="min-w-0 flex-1 truncate text-[10px] font-semibold uppercase tracking-wide text-white/60">
            {id === 'vela' ? 'Vela itself · self usage' : label}
          </h4>
          {reorderable && (
            <>
              <button
                type="button"
                aria-label={`Move ${label} earlier`}
                disabled={idx <= 0}
                onClick={() => dispatch({ type: 'stats/nudge', id, delta: -1 })}
                className="grid size-4 place-items-center rounded text-white/40 hover:text-white disabled:opacity-25"
              >
                <ArrowUp className="size-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Move ${label} later`}
                disabled={idx === order.length - 1}
                onClick={() => dispatch({ type: 'stats/nudge', id, delta: 1 })}
                className="grid size-4 place-items-center rounded text-white/40 hover:text-white disabled:opacity-25"
              >
                <ArrowDown className="size-3" aria-hidden="true" />
              </button>
            </>
          )}
          <button
            type="button"
            aria-label={`Hide ${label}`}
            onClick={() => dispatch({ type: 'stats/toggle-card', id })}
            className="grid size-4 place-items-center rounded text-white/40 hover:text-white"
          >
            <EyeOff className="size-3" aria-hidden="true" />
          </button>
        </div>
        <StatsCardBody id={id} snap={snap} />
      </section>
    );
  }

  return (
    <div ref={rootRef} className="mt-2.5 max-h-[330px] space-y-2 overflow-y-auto pr-0.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
        <div role="group" aria-label="Refresh interval" className="flex items-center gap-1">
          <span className="font-semibold text-white/50">Refresh</span>
          {STATS_REFRESH_OPTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              aria-pressed={refreshSec === sec}
              onClick={() => dispatch({ type: 'stats/set-refresh', refreshSec: sec })}
              className={`rounded-full px-2 py-0.5 font-mono font-medium transition-colors ${
                refreshSec === sec
                  ? 'border border-sky-400/50 bg-sky-400/20 text-white'
                  : 'bg-white/[0.07] text-white/65 hover:text-white'
              }`}
            >
              {sec} s
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => dispatch({ type: 'stats/reset' })}
          className="rounded-full bg-white/[0.07] px-2 py-0.5 font-medium text-white/65 transition-colors hover:text-white"
        >
          Reset layout
        </button>
      </div>

      {shown(STATS_TOP_ROW).map((id) => renderCard(id, false))}

      {shown(STATS_COMPACT_ROW).length > 0 && (
        <div className="grid grid-cols-2 items-start gap-2">
          {shown(STATS_COMPACT_ROW).map((id) => renderCard(id, false))}
        </div>
      )}

      <div className="grid grid-cols-2 items-start gap-2">
        <div className="flex min-w-0 flex-col gap-2">
          {leftCol.map((id) => renderCard(id, true))}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          {rightCol.map((id) => renderCard(id, true))}
        </div>
      </div>

      {hidden.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 text-[10px] text-white/50">
          <span>Hidden:</span>
          {hidden.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => dispatch({ type: 'stats/toggle-card', id })}
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.07] px-2 py-0.5 text-white/70 hover:text-white"
            >
              <Eye className="size-2.5" aria-hidden="true" />
              {STATS_CARD_LABEL[id]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

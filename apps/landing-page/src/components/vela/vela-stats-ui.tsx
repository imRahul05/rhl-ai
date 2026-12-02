'use client';

import { Bluetooth, Headphones, Keyboard, Mouse, TabletSmartphone } from 'lucide-react';
import { useEffect, useState, type RefObject } from 'react';

import {
  BT_DEVICES,
  BT_TONE_BG,
  BT_TONE_TEXT,
  btTone,
  type BtKind,
  type StatsCardId,
  type StatsSnapshot,
} from './vela-stats-data';

/* ------------------------------------------------------------------ */
/* Visibility-driven tick: runs only while on screen and tab visible    */
/* ------------------------------------------------------------------ */

/**
 * Integer tick that advances every `intervalMs` while `enabled`, the root element is on screen
 * and the document is visible. Nothing runs otherwise.
 */
export function useVisibleTick(
  intervalMs: number,
  enabled: boolean,
  rootRef: RefObject<Element | null>,
): number {
  const [tick, setTick] = useState<number>(0);
  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;
    let onScreen = true;
    let timer: number | null = null;
    const stop = (): void => {
      if (timer !== null) window.clearInterval(timer);
      timer = null;
    };
    const sync = (): void => {
      const shouldRun = onScreen && document.visibilityState === 'visible';
      if (shouldRun && timer === null) {
        timer = window.setInterval(() => setTick((t) => t + 1), intervalMs);
      } else if (!shouldRun) {
        stop();
      }
    };
    const observer = new IntersectionObserver((entries) => {
      onScreen = entries.some((entry) => entry.isIntersecting);
      sync();
    });
    observer.observe(root);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      stop();
    };
  }, [intervalMs, enabled, rootRef]);
  return tick;
}

/* ------------------------------------------------------------------ */
/* Sparkline (SVG only, no canvas)                                      */
/* ------------------------------------------------------------------ */

const SPARK_W = 100;
const SPARK_H = 24;

function sparkPath(values: readonly number[], min: number, max: number): string {
  const span = Math.max(1e-6, max - min);
  const step = SPARK_W / Math.max(1, values.length - 1);
  return values
    .map((v, i) => {
      const x = (i * step).toFixed(2);
      const y = (SPARK_H - 2 - ((v - min) / span) * (SPARK_H - 4)).toFixed(2);
      return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
    })
    .join(' ');
}

export function Sparkline({
  values,
  color,
  min,
  max,
  draw = 1,
  className = 'h-6 w-full',
}: {
  readonly values: readonly number[];
  readonly color: string;
  readonly min?: number;
  readonly max?: number;
  /** 0..1 portion of the line drawn, used by the scroll scene. */
  readonly draw?: number;
  readonly className?: string;
}): React.JSX.Element {
  const lo = min ?? Math.min(...values);
  const hi = max ?? Math.max(...values);
  const d = sparkPath(values, lo, hi);
  return (
    <svg
      viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d={`${d} L${SPARK_W} ${SPARK_H} L0 ${SPARK_H} Z`}
        fill={color}
        opacity={0.14 * draw}
        stroke="none"
      />
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={color}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={1}
        className="transition-[stroke-dashoffset] duration-[1200ms] ease-out motion-reduce:transition-none"
        style={{ strokeDashoffset: 1 - draw }}
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Card bodies                                                          */
/* ------------------------------------------------------------------ */

const BT_ICON: Readonly<Record<BtKind, typeof Bluetooth>> = {
  airpods: Headphones,
  mouse: Mouse,
  keyboard: Keyboard,
  trackpad: TabletSmartphone,
};

export function BtIcon({
  kind,
  className,
}: {
  readonly kind: BtKind;
  readonly className?: string;
}): React.JSX.Element {
  const Icon = BT_ICON[kind];
  return <Icon className={className} aria-hidden="true" />;
}

function Stat({
  label,
  value,
  accent,
}: {
  readonly label: string;
  readonly value: string;
  readonly accent?: string;
}): React.JSX.Element {
  return (
    <div className="min-w-0">
      <div className="text-[8.5px] uppercase tracking-wide text-white/40">{label}</div>
      <div className={`truncate font-mono text-[11px] font-semibold ${accent ?? 'text-white'}`}>
        {value}
      </div>
    </div>
  );
}

function CoreBars({
  label,
  values,
  color,
}: {
  readonly label: string;
  readonly values: readonly number[];
  readonly color: string;
}): React.JSX.Element {
  return (
    <div className="flex items-end gap-1">
      <span className="w-3 pb-px font-mono text-[8px] text-white/40">{label}</span>
      <div className="flex h-6 flex-1 items-end gap-[3px]">
        {values.map((v, i) => (
          <span
            // Cores are positional; the index is the identity.
            key={i}
            className="flex h-full flex-1 items-end rounded-sm bg-white/10"
          >
            <span
              className="block w-full rounded-sm transition-[height] duration-500 motion-reduce:transition-none"
              style={{ height: `${Math.max(6, v)}%`, background: color }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

function ProcRow({
  name,
  value,
}: {
  readonly name: string;
  readonly value: string;
}): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2 text-[10px] text-white/60">
      <span className="truncate">{name}</span>
      <span className="font-mono text-white/80">{value}</span>
    </div>
  );
}

export function BluetoothCardBody(): React.JSX.Element {
  return (
    <ul className="space-y-1">
      {BT_DEVICES.map((d) => {
        const tone = btTone(d.level);
        return (
          <li key={d.id} className="flex items-center gap-1.5 text-[10px]">
            <BtIcon kind={d.kind} className="size-3 shrink-0 text-white/60" />
            <span className="min-w-0 flex-1 truncate text-white/75">{d.name}</span>
            <span className="h-1 w-6 overflow-hidden rounded-full bg-white/10">
              <span
                className={`block h-full rounded-full ${BT_TONE_BG[tone]}`}
                style={{ width: `${d.level}%` }}
              />
            </span>
            <span className={`w-7 text-right font-mono font-semibold ${BT_TONE_TEXT[tone]}`}>
              {d.level}%
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function StatsCardBody({
  id,
  snap,
  draw = 1,
  compact = false,
}: {
  readonly id: StatsCardId;
  readonly snap: StatsSnapshot;
  readonly draw?: number;
  /** Hides secondary rows (top processes) for tight layouts such as the scroll scene. */
  readonly compact?: boolean;
}): React.JSX.Element {
  switch (id) {
    case 'vela':
      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-4 gap-2">
            <Stat
              label="Vela CPU"
              value={`${snap.vela.cpu.toFixed(1)}%`}
              accent="text-emerald-300"
            />
            <Stat label="Memory" value={`${snap.vela.memMb.toFixed(0)} MB`} />
            <Stat label="GPU" value={`${snap.vela.gpu.toFixed(1)}%`} />
            <Stat label="Threads" value={String(snap.vela.threads)} />
          </div>
          <Sparkline values={snap.vela.spark} color="#34d399" min={0} max={3} draw={draw} />
          <div className="text-[9.5px] text-white/45">
            Now Playing helper {snap.vela.helperCpu.toFixed(1)}% · sampled only while Stats is open
          </div>
        </div>
      );
    case 'bluetooth':
      return <BluetoothCardBody />;
    case 'battery':
      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-x-2 gap-y-1">
            <Stat label="Charge" value={`${snap.battery.pct}%`} accent="text-emerald-300" />
            <Stat label="Health" value={`${snap.battery.health}%`} />
            <Stat label="Cycles" value={String(snap.battery.cycles)} />
            <Stat label="Adapter" value={`${snap.battery.adapterW} W`} />
          </div>
          <div className="text-[9.5px] text-white/45">{snap.battery.timeLeft} left</div>
        </div>
      );
    case 'cpu':
      return (
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-sm font-semibold text-white">
              {snap.cpu.total.toFixed(0)}%
            </span>
            <span className="text-[9px] text-white/45">
              user {snap.cpu.user.toFixed(0)}% · sys {snap.cpu.system.toFixed(0)}%
            </span>
          </div>
          <CoreBars label="P" values={snap.cpu.pCores} color="#38bdf8" />
          <CoreBars label="E" values={snap.cpu.eCores} color="#a78bfa" />
          <div className={`space-y-0.5 border-t border-white/10 pt-1 ${compact ? 'hidden' : ''}`}>
            {snap.cpu.top.map((p) => (
              <ProcRow key={p.name} name={p.name} value={`${p.pct.toFixed(1)}%`} />
            ))}
          </div>
        </div>
      );
    case 'memory':
      return (
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-sm font-semibold text-white">
              {snap.memory.usedGb.toFixed(1)}
              <span className="text-[10px] text-white/50"> / {snap.memory.totalGb} GB</span>
            </span>
            <span className="rounded-full bg-emerald-400/15 px-1.5 text-[9px] font-semibold text-emerald-300">
              {snap.memory.pressure}
            </span>
          </div>
          <Sparkline values={snap.memory.spark} color="#f59e0b" min={8} max={15} draw={draw} />
          <div className="space-y-0.5">
            <ProcRow name="Swap" value={`${snap.memory.swapGb.toFixed(1)} GB`} />
            {snap.memory.top.slice(0, compact ? 0 : 2).map((p) => (
              <ProcRow key={p.name} name={p.name} value={`${p.gb.toFixed(1)} GB`} />
            ))}
          </div>
        </div>
      );
    case 'gpu':
      return (
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-sm font-semibold text-white">
              {snap.gpu.pct.toFixed(0)}%
            </span>
            <span className="text-[9px] text-white/45">{snap.gpu.memGb.toFixed(1)} GB mem</span>
          </div>
          <Sparkline values={snap.gpu.spark} color="#f472b6" min={0} max={70} draw={draw} />
        </div>
      );
    case 'disk':
      return (
        <div className="space-y-1.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-sky-400"
              style={{ width: `${(snap.disk.usedGb / snap.disk.totalGb) * 100}%` }}
            />
          </div>
          <div className="text-[9.5px] text-white/55">
            {snap.disk.usedGb} of {snap.disk.totalGb} GB used
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Read" value={`${snap.disk.readMb.toFixed(0)} MB/s`} />
            <Stat label="Write" value={`${snap.disk.writeMb.toFixed(0)} MB/s`} />
          </div>
        </div>
      );
    case 'network':
      return (
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-2">
            <Stat
              label="Down"
              value={`${snap.network.downMb.toFixed(1)} MB/s`}
              accent="text-sky-300"
            />
            <Stat label="Up" value={`${snap.network.upMb.toFixed(1)} MB/s`} />
          </div>
          <Sparkline values={snap.network.spark} color="#38bdf8" min={0} max={20} draw={draw} />
          <div className="font-mono text-[9.5px] text-white/45">
            {snap.network.ip} · public IP hidden
          </div>
        </div>
      );
    case 'sensors':
      return (
        <div className="grid grid-cols-2 gap-x-2 gap-y-1">
          <Stat label="CPU temp" value={`${snap.sensors.cpuC.toFixed(0)}°C`} />
          <Stat label="Fan" value={`${snap.sensors.fanRpm} rpm`} />
          <Stat label="Power" value={`${snap.sensors.powerW.toFixed(1)} W`} />
          <Stat label="Thermal" value={snap.sensors.thermal} accent="text-emerald-300" />
        </div>
      );
  }
}

/** Plain, non-interactive card frame shared by the scroll scene. */
export function StatsCardFrame({
  title,
  highlight = false,
  children,
}: {
  readonly title: string;
  readonly highlight?: boolean;
  readonly children: React.ReactNode;
}): React.JSX.Element {
  return (
    <section
      aria-label={title}
      className={`rounded-xl border p-2.5 ${
        highlight
          ? 'border-emerald-400/60 bg-emerald-400/[0.07] shadow-[0_0_24px_rgba(52,211,153,0.15)]'
          : 'border-white/10 bg-white/[0.05]'
      }`}
    >
      <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-white/60">
        {title}
      </h4>
      {children}
    </section>
  );
}

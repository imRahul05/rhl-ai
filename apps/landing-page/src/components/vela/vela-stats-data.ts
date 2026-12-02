/**
 * Mock, deterministic data for the System Stats plugin demos (simulator + scroll scene).
 * Every reading is a pure function of an integer tick, so renders are repeatable and no
 * state has to be stored for sparkline history.
 */

export type StatsCardId =
  'vela' | 'bluetooth' | 'battery' | 'cpu' | 'memory' | 'gpu' | 'disk' | 'network' | 'sensors';

export type StatsRefreshSec = 1 | 2 | 5;

export interface StatsCardDef {
  readonly id: StatsCardId;
  readonly label: string;
  /** Relative card height, used to balance the two columns. */
  readonly weight: number;
}

export const STATS_CARDS: readonly StatsCardDef[] = [
  { id: 'vela', label: 'Vela itself', weight: 3 },
  { id: 'bluetooth', label: 'Bluetooth', weight: 2 },
  { id: 'battery', label: 'Battery', weight: 2 },
  { id: 'cpu', label: 'CPU', weight: 4 },
  { id: 'memory', label: 'Memory', weight: 3 },
  { id: 'gpu', label: 'GPU', weight: 2 },
  { id: 'disk', label: 'Disk', weight: 2 },
  { id: 'network', label: 'Network', weight: 3 },
  { id: 'sensors', label: 'Sensors', weight: 3 },
];

export const STATS_CARD_LABEL: Readonly<Record<StatsCardId, string>> = Object.fromEntries(
  STATS_CARDS.map((card) => [card.id, card.label]),
) as Record<StatsCardId, string>;

/** Vela card sits alone on the first row; Bluetooth and Battery share the second row. */
export const STATS_TOP_ROW: readonly StatsCardId[] = ['vela'];
export const STATS_COMPACT_ROW: readonly StatsCardId[] = ['bluetooth', 'battery'];
/** The reorderable cards, split across two balanced columns. */
export const DEFAULT_STATS_ORDER: readonly StatsCardId[] = [
  'cpu',
  'memory',
  'gpu',
  'disk',
  'network',
  'sensors',
];

export const STATS_REFRESH_OPTIONS: readonly StatsRefreshSec[] = [1, 2, 5];

const WEIGHT: Readonly<Record<StatsCardId, number>> = Object.fromEntries(
  STATS_CARDS.map((card) => [card.id, card.weight]),
) as Record<StatsCardId, number>;

/** Greedy balance: each card goes to whichever column is currently shorter. */
export function splitColumns(
  ids: readonly StatsCardId[],
): readonly [readonly StatsCardId[], readonly StatsCardId[]] {
  const left: StatsCardId[] = [];
  const right: StatsCardId[] = [];
  let leftH = 0;
  let rightH = 0;
  for (const id of ids) {
    if (leftH <= rightH) {
      left.push(id);
      leftH += WEIGHT[id];
    } else {
      right.push(id);
      rightH += WEIGHT[id];
    }
  }
  return [left, right];
}

/** Move `id` to the position currently held by `targetId`. */
export function moveStatsCard(
  order: readonly StatsCardId[],
  id: StatsCardId,
  targetId: StatsCardId,
): readonly StatsCardId[] {
  if (id === targetId) return order;
  const from = order.indexOf(id);
  const to = order.indexOf(targetId);
  if (from === -1 || to === -1) return order;
  const next = order.filter((item) => item !== id);
  next.splice(to, 0, id);
  return next;
}

/** Move `id` one step earlier (-1) or later (+1). */
export function nudgeStatsCard(
  order: readonly StatsCardId[],
  id: StatsCardId,
  delta: -1 | 1,
): readonly StatsCardId[] {
  const from = order.indexOf(id);
  const to = from + delta;
  if (from === -1 || to < 0 || to >= order.length) return order;
  const next = [...order];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return order;
  next.splice(to, 0, moved);
  return next;
}

/* ---- deterministic signals ---- */

function wave(tick: number, seed: number, base: number, amp: number, min = 0, max = 100): number {
  const v =
    base + amp * (Math.sin(tick * 0.62 + seed) * 0.6 + Math.sin(tick * 1.73 + seed * 2.1) * 0.4);
  return Math.min(max, Math.max(min, v));
}

function series(tick: number, length: number, sample: (t: number) => number): readonly number[] {
  return Array.from({ length }, (_, i) => sample(tick - (length - 1 - i)));
}

export type BtKind = 'airpods' | 'mouse' | 'keyboard' | 'trackpad';

export interface BtDevice {
  readonly id: string;
  readonly name: string;
  readonly kind: BtKind;
  readonly level: number;
}

export const BT_DEVICES: readonly BtDevice[] = [
  { id: 'keyboard', name: 'Magic Keyboard', kind: 'keyboard', level: 82 },
  { id: 'trackpad', name: 'Magic Trackpad', kind: 'trackpad', level: 67 },
  { id: 'mouse', name: 'MX Master 3S', kind: 'mouse', level: 34 },
  { id: 'airpods', name: 'AirPods Pro', kind: 'airpods', level: 12 },
];

export type BtTone = 'green' | 'yellow' | 'red';

/** Green above 50 %, yellow 20-50 %, red below 20 %. */
export function btTone(level: number): BtTone {
  return level > 50 ? 'green' : level >= 20 ? 'yellow' : 'red';
}

export const BT_TONE_TEXT: Readonly<Record<BtTone, string>> = {
  green: 'text-emerald-300',
  yellow: 'text-amber-300',
  red: 'text-red-400',
};

export const BT_TONE_BG: Readonly<Record<BtTone, string>> = {
  green: 'bg-emerald-400',
  yellow: 'bg-amber-300',
  red: 'bg-red-400',
};

/** Header chips: lowest battery first, at most three. */
export function headerBatteryChips(devices: readonly BtDevice[]): readonly BtDevice[] {
  return [...devices].sort((a, b) => a.level - b.level).slice(0, 3);
}

export interface StatsSnapshot {
  readonly vela: {
    readonly cpu: number;
    readonly helperCpu: number;
    readonly memMb: number;
    readonly gpu: number;
    readonly threads: number;
    readonly spark: readonly number[];
  };
  readonly battery: {
    readonly pct: number;
    readonly health: number;
    readonly cycles: number;
    readonly adapterW: number;
    readonly timeLeft: string;
  };
  readonly cpu: {
    readonly total: number;
    readonly user: number;
    readonly system: number;
    readonly pCores: readonly number[];
    readonly eCores: readonly number[];
    readonly top: readonly { readonly name: string; readonly pct: number }[];
    readonly spark: readonly number[];
  };
  readonly memory: {
    readonly pressure: 'Normal' | 'Warning';
    readonly usedGb: number;
    readonly totalGb: number;
    readonly swapGb: number;
    readonly top: readonly { readonly name: string; readonly gb: number }[];
    readonly spark: readonly number[];
  };
  readonly gpu: { readonly pct: number; readonly memGb: number; readonly spark: readonly number[] };
  readonly disk: {
    readonly usedGb: number;
    readonly totalGb: number;
    readonly readMb: number;
    readonly writeMb: number;
  };
  readonly network: {
    readonly downMb: number;
    readonly upMb: number;
    readonly ip: string;
    readonly spark: readonly number[];
  };
  readonly sensors: {
    readonly cpuC: number;
    readonly fanRpm: number;
    readonly powerW: number;
    readonly thermal: 'Nominal' | 'Fair';
  };
}

const SPARK_LEN = 24;

function velaCpu(t: number): number {
  return wave(t, 0.4, 1.0, 0.55, 0.3, 2.4);
}

export function sampleStats(tick: number): StatsSnapshot {
  const cpuTotal = wave(tick, 1.1, 24, 14, 4, 90);
  const cores = (seed: number, count: number, base: number): readonly number[] =>
    Array.from({ length: count }, (_, i) => Math.round(wave(tick, seed + i * 1.3, base, 28)));
  return {
    vela: {
      cpu: velaCpu(tick),
      helperCpu: wave(tick, 2.6, 0.2, 0.1, 0, 0.6),
      memMb: 38 + wave(tick, 0.9, 3, 3, 0, 7),
      gpu: wave(tick, 3.3, 0.3, 0.25, 0, 1),
      threads: 17 + Math.round(wave(tick, 5.2, 1, 1.5, 0, 3)),
      spark: series(tick, SPARK_LEN, velaCpu),
    },
    battery: { pct: 78, health: 94, cycles: 212, adapterW: 67, timeLeft: '6 h 12 m' },
    cpu: {
      total: cpuTotal,
      user: cpuTotal * 0.68,
      system: cpuTotal * 0.32,
      pCores: cores(0.5, 6, 30),
      eCores: cores(4.2, 4, 14),
      top: [
        { name: 'node', pct: wave(tick, 0.7, 9, 5, 1, 30) },
        { name: 'Xcode', pct: wave(tick, 1.9, 6, 4, 1, 20) },
        { name: 'WindowServer', pct: wave(tick, 2.4, 3, 2, 0.5, 9) },
      ],
      spark: series(tick, SPARK_LEN, (t) => wave(t, 1.1, 24, 14, 4, 90)),
    },
    memory: {
      pressure: 'Normal',
      usedGb: wave(tick, 0.3, 11.4, 0.5, 9, 14),
      totalGb: 16,
      swapGb: 0.6,
      top: [
        { name: 'Chrome', gb: 2.8 },
        { name: 'Xcode', gb: 2.1 },
        { name: 'Claude Code', gb: 0.9 },
      ],
      spark: series(tick, SPARK_LEN, (t) => wave(t, 0.3, 11.4, 0.5, 9, 14)),
    },
    gpu: {
      pct: wave(tick, 2.2, 14, 10, 1, 60),
      memGb: wave(tick, 1.4, 1.8, 0.2, 1, 3),
      spark: series(tick, SPARK_LEN, (t) => wave(t, 2.2, 14, 10, 1, 60)),
    },
    disk: {
      usedGb: 412,
      totalGb: 994,
      readMb: wave(tick, 0.8, 38, 30, 0, 160),
      writeMb: wave(tick, 1.6, 22, 18, 0, 120),
    },
    network: {
      downMb: wave(tick, 0.2, 4.2, 3.4, 0.1, 18),
      upMb: wave(tick, 3.1, 0.9, 0.7, 0, 5),
      ip: '192.168.1.24',
      spark: series(tick, SPARK_LEN, (t) => wave(t, 0.2, 4.2, 3.4, 0.1, 18)),
    },
    sensors: {
      cpuC: wave(tick, 0.6, 52, 6, 38, 78),
      fanRpm: Math.round(wave(tick, 1.2, 1800, 220, 1200, 3200)),
      powerW: wave(tick, 2.8, 9.5, 3, 3, 30),
      thermal: 'Nominal',
    },
  };
}

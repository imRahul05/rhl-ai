'use client';

import { Bell, BellOff, Plus, SlidersHorizontal, X } from 'lucide-react';

import { HOVER_OPTIONS, PLUGIN_ITEMS, SHAPE_OPTIONS, SIZE_OPTIONS } from './notch-simulator-config';
import {
  BT_DEVICES,
  BT_TONE_TEXT,
  btTone,
  headerBatteryChips,
} from './vela-stats-data';
import { BtIcon } from './vela-stats-ui';

import type { NotchSimProps } from './notch-sim-props';
import { StatsTab } from './notch-sim-stats';
import { ActivityTab, AskTab, CleanTab, MeetTab, PortsTab } from './notch-sim-tabs';

/** Header chips come from the lowest-first Bluetooth batteries; they work without the Stats plugin. */
const HEADER_CHIPS = headerBatteryChips(BT_DEVICES);

function BatteryChips({ className }: { readonly className?: string }): React.JSX.Element {
  return (
    <ul
      aria-label="Bluetooth device batteries"
      className={`flex items-center gap-1 ${className ?? ''}`}
    >
      {HEADER_CHIPS.map((d) => {
        const tone = btTone(d.level);
        return (
          <li
            key={d.id}
            title={`${d.name} ${d.level}%`}
            className="flex items-center gap-0.5 rounded-full bg-white/10 px-1.5 py-0.5"
          >
            <BtIcon kind={d.kind} className="size-2.5 text-white/60" />
            <span className={`font-mono text-[9.5px] font-semibold ${BT_TONE_TEXT[tone]}`}>
              {d.level}%
            </span>
            <span className="sr-only">{d.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function HubHeader({ state, dispatch }: NotchSimProps): React.JSX.Element {
  const { drawer, isDnd } = state.ui;
  return (
    <>
      <div className="flex items-center justify-between gap-2 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-400" />
          <span className="text-xs font-semibold tracking-tight text-white">Vela</span>
        <BatteryChips className="max-sm:hidden" />
        </div>

        <div className="flex items-center gap-1.5">
            <button
            type="button"
            onClick={() => dispatch({ type: 'ui/toggle-drawer', drawer: 'appearance' })}
            className={`flex size-6 items-center justify-center rounded-full transition-colors ${
              drawer === 'appearance'
                ? 'bg-sky-500 text-white'
                : 'bg-white/10 text-white/70 hover:text-white'
            }`}
            title="Customize Notch Shape & Size"
          >
            <SlidersHorizontal className="size-3" />
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'ui/toggle-dnd' })}
            aria-pressed={isDnd}
            className={`flex size-6 items-center justify-center rounded-full transition-colors ${
              isDnd ? 'bg-red-400/20 text-red-400' : 'bg-emerald-400/20 text-emerald-300'
            }`}
            title={isDnd ? 'Do Not Disturb is on' : 'Alerts are on. Toggle Do Not Disturb'}
          >
            {isDnd ? <BellOff className="size-3" /> : <Bell className="size-3" />}
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'ui/set-mode', mode: 'collapsed' })}
            className="flex size-6 items-center justify-center rounded-full bg-white/10 text-white/70 transition-colors hover:text-white"
            title="Collapse Notch (Esc)"
          >
            <X className="size-3" />
          </button>
        </div>
      </div>
      <BatteryChips className="mb-2 sm:hidden" />
    </>
  );
}

export function HubTabBar({ state, view, dispatch }: NotchSimProps): React.JSX.Element {
  const { drawer } = state.ui;
  const { visibleTabs, effectiveTab } = view;
  return (
    <div className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-1">
      {visibleTabs.map((tab) => {
        const active = effectiveTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => dispatch({ type: 'ui/select-tab', tab: tab.id })}
            className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${
              active ? 'bg-white/15 font-semibold text-white' : 'text-white/60 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => dispatch({ type: 'ui/toggle-drawer', drawer: 'plugins' })}
        className={`flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
          drawer === 'plugins'
            ? 'bg-emerald-400/20 text-emerald-300'
            : 'bg-white/[0.07] text-white/70 hover:text-white'
        }`}
        title="Install or remove opt-in plugins"
      >
        {drawer === 'plugins' ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
      </button>
    </div>
  );
}

export function PluginsDrawer({
  state,
  dispatch,
}: Pick<NotchSimProps, 'state' | 'dispatch'>): React.JSX.Element {
  const { plugins } = state.ui;
  return (
    <div className="mt-2.5 space-y-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-semibold text-white">Opt-In Plugins (0% CPU when off)</span>
        <span className="font-mono text-white/45">5 of 13 in this demo</span>
      </div>
      {PLUGIN_ITEMS.map((item) => {
        const installed = plugins[item.key];
        return (
          <div
            key={item.key}
            className="flex items-center justify-between gap-2 rounded-lg bg-black/40 px-2.5 py-1.5"
          >
            <div>
              <div className="text-[11px] font-semibold text-white">{item.name}</div>
              <div className="text-[9.5px] text-white/50">{item.desc}</div>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'ui/toggle-plugin', key: item.key })}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors ${
                installed ? 'bg-emerald-400/20 text-emerald-300' : 'bg-white text-black'
              }`}
            >
              {installed ? 'Installed' : 'Install'}
            </button>
          </div>
        );
      })}
    </div>
  );
}

const OPTION_ACTIVE = 'border border-sky-400/50 bg-sky-400/20 text-white';
const OPTION_IDLE = 'bg-white/[0.07] text-white/65 hover:text-white';

export function AppearanceDrawer({
  state,
  dispatch,
}: Pick<NotchSimProps, 'state' | 'dispatch'>): React.JSX.Element {
  const { shape, size, botMotionEnabled } = state.ui;
  const hoverMode = state.hover.mode;
  return (
    <div className="mt-2.5 space-y-2 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-[10px]">
      <div className="flex items-center gap-2">
        <span className="w-11 font-semibold text-white/50">Shape</span>
        {SHAPE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => dispatch({ type: 'ui/set-shape', shape: opt.id })}
            className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
              shape === opt.id ? OPTION_ACTIVE : OPTION_IDLE
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-11 font-semibold text-white/50">On Hover</span>
        {HOVER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={hoverMode === opt.id}
            onClick={() => dispatch({ type: 'hover/set-mode', mode: opt.id })}
            className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
              hoverMode === opt.id ? OPTION_ACTIVE : OPTION_IDLE
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="w-11 font-semibold text-white/50">Size</span>
        {SIZE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => dispatch({ type: 'ui/set-size', size: opt.id })}
            className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
              size === opt.id ? OPTION_ACTIVE : OPTION_IDLE
            }`}
          >
            {opt.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => dispatch({ type: 'ui/toggle-bot-motion' })}
          className={`ml-auto rounded-full px-2.5 py-1 font-medium transition-colors ${
            botMotionEnabled
              ? 'bg-emerald-400/15 text-emerald-300'
              : 'bg-white/[0.08] text-white/65 hover:text-white'
          }`}
        >
          {botMotionEnabled ? 'Bot Motion: On' : 'Bot Motion: Still'}
        </button>
      </div>
    </div>
  );
}

/** Expanded hub: header, segmented tabs, optional drawer and the active tab body. */
export function ExpandedHub(props: NotchSimProps): React.JSX.Element {
  const { state, view } = props;
  const { drawer } = state.ui;
  return (
    <div className="p-3.5">
      {/* Notch Header Wings */}
      <HubHeader {...props} />
      {/* Segmented Tab Bar + `+` Plugins Button */}
      <HubTabBar {...props} />
      {drawer === 'plugins' && <PluginsDrawer state={state} dispatch={props.dispatch} />}
      {drawer === 'appearance' && <AppearanceDrawer state={state} dispatch={props.dispatch} />}
      {view.effectiveTab === 'activity' && <ActivityTab {...props} />}
      {view.effectiveTab === 'ask' && <AskTab {...props} />}
      {view.effectiveTab === 'meet' && <MeetTab {...props} />}
      {view.effectiveTab === 'ports' && <PortsTab {...props} />}
      {view.effectiveTab === 'clean' && <CleanTab {...props} />}
      {view.effectiveTab === 'stats' && <StatsTab state={state} dispatch={props.dispatch} />}
    </div>
  );
}

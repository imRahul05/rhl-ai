'use client';

import type {
  DesktopAppearance,
  NowPlayingSettings,
  NowPlayingStyle,
  PlayingIndicator,
  WingLayout,
} from '@/components/vela/now-playing';

export type ApprovalStyle = 'compact' | 'expanded';

interface SegmentOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  readonly label: string;
  readonly value: T;
  readonly options: readonly SegmentOption<T>[];
  readonly onChange: (next: T) => void;
}): React.JSX.Element {
  return (
    <div role="group" aria-label={label} className="flex gap-0.5 rounded-lg bg-muted p-0.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 rounded-md px-1.5 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${
            value === opt.value
              ? 'bg-background font-semibold text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function OptionCard({
  title,
  note,
  children,
}: {
  readonly title: string;
  readonly note: string;
  readonly children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-3">
      <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      {children}
      <p className="text-xs leading-snug text-muted-foreground">{note}</p>
    </div>
  );
}

export function NowPlayingOptions({
  settings,
  desk,
  approvalStyle,
  playing,
  onSettingsChange,
  onDeskChange,
  onApprovalStyleChange,
  onTogglePause,
}: {
  readonly settings: NowPlayingSettings;
  readonly desk: DesktopAppearance;
  readonly approvalStyle: ApprovalStyle;
  readonly playing: boolean;
  readonly onSettingsChange: (next: NowPlayingSettings) => void;
  readonly onDeskChange: (next: DesktopAppearance) => void;
  readonly onApprovalStyleChange: (next: ApprovalStyle) => void;
  readonly onTogglePause: () => void;
}): React.JSX.Element {
  return (
    <section aria-label="Now Playing options" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <OptionCard
        title="Music style"
        note="The bubble keeps the notch its normal size, so agents keep the notch to themselves."
      >
        <Segmented<NowPlayingStyle>
          label="Music style"
          value={settings.style}
          onChange={(style) => onSettingsChange({ ...settings, style })}
          options={[
            { value: 'wings', label: 'In notch' },
            { value: 'bubble', label: 'Separate bubble' },
          ]}
        />
      </OptionCard>
      <OptionCard title="Wing layout" note="Where the music shows while the notch is closed.">
        <Segmented<WingLayout>
          label="Wing layout"
          value={settings.layout}
          onChange={(layout) => onSettingsChange({ ...settings, layout })}
          options={[
            { value: 'split', label: 'Art + bars' },
            { value: 'left', label: 'Left only' },
            { value: 'right', label: 'Right only' },
          ]}
        />
      </OptionCard>
      <OptionCard
        title="Playing indicator"
        note="Moving bars are the only animation in the closed notch. Reduced-motion users get still bars."
      >
        <Segmented<PlayingIndicator>
          label="Playing indicator"
          value={settings.indicator}
          onChange={(indicator) => onSettingsChange({ ...settings, indicator })}
          options={[
            { value: 'moving', label: 'Moving bars' },
            { value: 'still', label: 'Still bars' },
            { value: 'glyph', label: '♪ icon' },
          ]}
        />
      </OptionCard>
      <OptionCard
        title="Desktop appearance"
        note="The glass card picks up the wallpaper and artwork colour in both modes."
      >
        <Segmented<DesktopAppearance>
          label="Desktop appearance"
          value={desk}
          onChange={onDeskChange}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
        />
      </OptionCard>
      <OptionCard
        title="Approval style"
        note="Compact only widens the notch: agent name on the left, Allow on the right. Expanded shows the command."
      >
        <Segmented<ApprovalStyle>
          label="Approval style"
          value={approvalStyle}
          onChange={onApprovalStyleChange}
          options={[
            { value: 'compact', label: 'Compact' },
            { value: 'expanded', label: 'Expanded' },
          ]}
        />
      </OptionCard>
      <OptionCard
        title="Try it"
        note="In the app the wings hide 30 s after pausing. Here it takes 5 s."
      >
        <button
          type="button"
          onClick={onTogglePause}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-left text-xs transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
        >
          {playing ? 'Pause and watch the wings hide' : 'Resume playback'}
        </button>
      </OptionCard>
    </section>
  );
}

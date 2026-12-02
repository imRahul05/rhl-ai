'use client';

import * as React from 'react';
import { Check, ChevronDown, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FIRST_LAUNCH_COMMAND, FIRST_LAUNCH_WHY } from './steps';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }
}

export interface TerminalAlternativeProps {
  defaultOpen?: boolean;
  className?: string;
}

/** Collapsible "Prefer Terminal?" block with a copyable command. Shared by the modal and the page section. */
export function TerminalAlternative({
  defaultOpen = false,
  className,
}: TerminalAlternativeProps): React.JSX.Element {
  const [open, setOpen] = React.useState<boolean>(defaultOpen);
  const [copied, setCopied] = React.useState<'idle' | 'ok' | 'fail'>('idle');
  const timer = React.useRef<number | null>(null);
  const panelId = React.useId();

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  async function handleCopy(): Promise<void> {
    const ok = await copyText(FIRST_LAUNCH_COMMAND);
    setCopied(ok ? 'ok' : 'fail');
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied('idle'), 2000);
  }

  return (
    <div className={cn('rounded-lg border border-border bg-card/60', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-medium text-foreground"
      >
        Prefer Terminal?
        <ChevronDown
          className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>
      <div id={panelId} hidden={!open} className="space-y-2.5 px-3.5 pb-3.5">
        <div className="flex items-stretch gap-2">
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-md border border-border bg-background px-3 py-2 font-mono text-xs text-foreground [scrollbar-width:thin]">
            {FIRST_LAUNCH_COMMAND}
          </code>
          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label="Copy terminal command"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-foreground/40"
          >
            {copied === 'ok' ? (
              <Check className="size-3.5 text-success" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            {copied === 'ok' ? 'Copied' : copied === 'fail' ? 'Press ⌘C' : 'Copy'}
          </button>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{FIRST_LAUNCH_WHY}</p>
        <span className="sr-only" aria-live="polite">
          {copied === 'ok' ? 'Command copied to clipboard' : ''}
        </span>
      </div>
    </div>
  );
}


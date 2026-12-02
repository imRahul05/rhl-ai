import * as React from 'react';
import Image from 'next/image';
import { Fingerprint, Folder, Settings2, ShieldCheck } from 'lucide-react';
import { VELA } from '@/content/vela';
import type { FirstLaunchStep } from './steps';

function VelaIcon({ className }: { className?: string }): React.JSX.Element {
  return (
    <Image
      src={VELA.logo}
      alt=""
      width={64}
      height={64}
      className={`rounded-[14px] ring-1 ring-white/10 ${className ?? ''}`}
    />
  );
}

function Cursor({ className }: { className: string }): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 22"
      className={`fl-cursor absolute size-5 drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] ${className}`}
    >
      <path d="M1 1v17l4.5-4 3 6.5 2.5-1.2-3-6.3H14z" fill="#fff" stroke="#000" strokeWidth="1.2" />
    </svg>
  );
}

function Window({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-white/10 bg-[#1f1f22] shadow-2xl ${className ?? ''}`}
    >
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 truncate font-mono text-[10px] text-white/50">{title}</span>
      </div>
      {children}
    </div>
  );
}

function InstallScene(): React.JSX.Element {
  return (
    <Window title="Vela" className="w-[min(100%,24rem)]">
      <div className="relative flex h-44 items-center justify-between px-8 sm:px-12">
        <div className="flex w-16 flex-col items-center gap-1.5">
          <div className="fl-drag relative z-10">
            <VelaIcon className="size-14" />
          </div>
          <span className="text-[11px] text-white/70">Vela</span>
        </div>
        <span aria-hidden="true" className="font-mono text-xs text-white/30">
          ········›
        </span>
        <div className="fl-folder flex w-16 flex-col items-center gap-1.5 rounded-lg p-1">
          <Folder className="size-14 fill-sky-500/80 stroke-sky-300/60" strokeWidth={1} aria-hidden="true" />
          <span className="text-[11px] text-white/70">Applications</span>
        </div>
        <Cursor className="fl-cursor-drag left-[3.4rem] top-[5.6rem] sm:left-[4.6rem]" />
      </div>
    </Window>
  );
}

function BlockedScene(): React.JSX.Element {
  return (
    <div className="relative flex h-52 w-[min(100%,24rem)] items-center justify-center">
      <div className="w-64 rounded-2xl border border-white/10 bg-[#2a2a2e]/95 px-4 pb-3 pt-4 text-center shadow-2xl backdrop-blur">
        <VelaIcon className="mx-auto size-10" />
        <p className="mt-2 text-[12px] font-semibold text-white">“Vela.app” Not Opened</p>
        <p className="mt-1 text-[10px] leading-snug text-white/60">
          Apple could not verify “Vela.app” is free of malware that may harm your Mac or compromise
          your privacy.
        </p>
        <div className="mt-3 space-y-1.5">
          <div className="fl-done rounded-md bg-sky-500 py-1 text-[11px] font-medium text-white">
            Done
          </div>
          <div className="rounded-md bg-white/10 py-1 text-[11px] text-white/80">Move to Bin</div>
        </div>
      </div>
      <Cursor className="fl-cursor-done left-[55%] top-[78%]" />
    </div>
  );
}

function AllowScene(): React.JSX.Element {
  return (
    <Window title="System Settings · Privacy & Security" className="relative w-[min(100%,26rem)]">
      <div className="grid h-48 grid-cols-[6.5rem_1fr] text-[10px]">
        <div className="space-y-1 border-r border-white/10 bg-white/[0.03] p-2 text-white/60">
          <p className="flex items-center gap-1.5 rounded px-1.5 py-1">
            <Settings2 className="size-3" aria-hidden="true" /> General
          </p>
          <p className="flex items-center gap-1.5 rounded bg-sky-500/80 px-1.5 py-1 text-white">
            <ShieldCheck className="size-3" aria-hidden="true" /> Privacy &amp; Security
          </p>
        </div>
        <div className="relative overflow-hidden">
          <div className="fl-scroll space-y-2.5 p-3 text-white/55">
            <p>Location Services</p>
            <p>Camera</p>
            <p>Microphone</p>
            <p>Full Disk Access</p>
            <div className="rounded-lg border border-white/10 bg-white/[0.05] p-2.5">
              <p className="font-medium text-white/90">Security</p>
              <p className="mt-1 text-white/70">“Vela” was blocked to protect your Mac.</p>
              <span className="fl-open mt-2 inline-block rounded-md bg-sky-500 px-2 py-1 font-medium text-white">
                Open Anyway
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="fl-sheet absolute inset-x-8 top-14 rounded-xl border border-white/10 bg-[#2a2a2e]/95 p-3 text-center shadow-2xl backdrop-blur">
        <Fingerprint className="mx-auto size-7 text-sky-400" aria-hidden="true" />
        <p className="mt-1 text-[11px] font-medium text-white">Touch ID or enter your password</p>
        <p className="text-[9px] text-white/55">to allow opening “Vela”.</p>
      </div>
    </Window>
  );
}

function RunningScene(): React.JSX.Element {
  return (
    <div className="relative h-44 w-[min(100%,26rem)] overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-slate-700 to-slate-900 shadow-2xl">
      <div className="absolute inset-x-0 top-0 flex h-5 items-center justify-end gap-2 bg-black/30 px-3 font-mono text-[9px] text-white/60">
        <span>Tue 9:41</span>
      </div>
      <div className="fl-notch absolute left-1/2 top-0 flex h-7 -translate-x-1/2 items-center justify-center gap-2 overflow-hidden rounded-b-2xl bg-black px-3 text-white shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
        <VelaIcon className="fl-notch-icon size-4 rounded-[4px]" />
        <span className="fl-notch-label whitespace-nowrap text-[10px]">Vela is running</span>
      </div>
      <p className="absolute inset-x-0 bottom-4 text-center font-mono text-[10px] text-white/50">
        Press {VELA.shortcut} to expand
      </p>
    </div>
  );
}

export function FirstLaunchScene({ step }: { step: FirstLaunchStep }): React.JSX.Element {
  switch (step.id) {
    case 'install':
      return <InstallScene />;
    case 'blocked':
      return <BlockedScene />;
    case 'allow':
      return <AllowScene />;
    case 'running':
      return <RunningScene />;
  }
}

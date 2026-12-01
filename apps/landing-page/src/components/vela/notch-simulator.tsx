'use client';

import {
  ArrowLeftRight,
  Bell,
  BellOff,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Folder,
  Globe,
  Mic,
  Music,
  Network,
  Plus,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Square,
  Star,
  Terminal,
  Trash2,
  WandSparkles,
  Wifi,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  MusicBubble,
  MusicWings,
  NowPlayingCard,
  useNowPlaying,
  type DesktopAppearance,
  type NowPlayingSettings,
} from '@/components/vela/now-playing';
import { NowPlayingOptions, type ApprovalStyle } from '@/components/vela/now-playing-options';
import {
  AlertGroup,
  CAMERA_WIDTH_PX,
  HapticPulse,
  HoverPeekRow,
  PeekMeasurer,
  SessionsPanel,
  SIM_SESSIONS,
  SNOOZE_SECONDS,
  VelaV19Options,
  sessionStatus,
  usePrefersReducedMotion,
  useSimClock,
  type ApprovalKind,
  type PeekScenario,
  type PeekText,
} from '@/components/vela/vela-v19';

type NotchMode = 'collapsed' | 'approval' | 'expanded';
type NotchShape = 'notch' | 'square' | 'pill';
type NotchSize = 'compact' | 'default' | 'wide';
type SimTabId = 'activity' | 'ask' | 'meet' | 'ports' | 'clean';
type InlineDrawer = 'none' | 'plugins' | 'appearance';
type HandoffMode = 'verify' | 'explain' | 'continue';
type HandoffTargetId = 'claude' | 'codex' | 'opencode' | 'antigravity';

interface SimEvent {
  readonly id: string;
  readonly source: string;
  readonly accent: string;
  readonly status: 'done' | 'working' | 'error';
  readonly title: string;
  readonly message: string;
  readonly timeLabel: string;
  readonly handoffOutput?: string;
  readonly handoffTarget?: string;
}

interface SimPort {
  readonly port: number;
  readonly process: string;
  readonly framework: string;
}

interface SimTranscriptLine {
  readonly id: string;
  readonly speaker: 'You' | 'Speaker 1';
  readonly text: string;
  readonly starred: boolean;
}

interface PluginFlags {
  readonly handoff: boolean;
  readonly meet: boolean;
  readonly ports: boolean;
  readonly clean: boolean;
}

interface BatterySimState {
  readonly active: boolean;
  readonly level: number;
  readonly isPluggedIn: boolean;
  readonly fillPercent: number;
}

interface DictationSimState {
  readonly active: boolean;
  readonly phase: 'listening' | 'polishing' | 'typed';
  readonly text: string;
  readonly wordCount: number;
  readonly aiPolish: boolean;
}

const DICTATION_DEMO_WORDS: readonly string[] = [
  'hey', 'bro', 'ngl', 'the', 'new', 'vela', 'dictation', 'in', 'the', 'notch',
  'works', 'fr', 'um', 'can', 'we', 'ship', 'pr', 'eleven', 'tonight', 'and',
  'test', 'it', 'inside', 'whatsapp', 'and', 'apple', 'notes', 'too',
];

const DICTATION_POLISHED_TEXT =
  'Hey bro, ngl the new Vela dictation in the notch works fr! Can we ship PR #11 tonight and test it inside WhatsApp and Apple Notes too?';

const INITIAL_EVENTS: readonly SimEvent[] = [
  {
    id: 'ag-1',
    source: 'Antigravity',
    accent: '#6EA8FF',
    status: 'done',
    title: 'Auth middleware refactor finished',
    message: 'Updated token refresh & 24 unit tests passing in Vela.',
    timeLabel: 'just now',
  },
  {
    id: 'cc-1',
    source: 'Claude Code',
    accent: '#E07B54',
    status: 'done',
    title: 'PR #28 visual showcase ready',
    message: 'Added Agent Handoff and Notch Customization preview cards.',
    timeLabel: '2m ago',
  },
  {
    id: 'cx-1',
    source: 'Codex',
    accent: '#34D399',
    status: 'error',
    title: 'Rate limit reached (HTTP 429)',
    message: 'Usage cap hit mid-refactor — continue in another agent.',
    timeLabel: '5m ago',
  },
];

const INITIAL_PORTS: readonly SimPort[] = [
  { port: 3000, process: 'node', framework: 'Next.js 16' },
  { port: 5432, process: 'postgres', framework: 'PostgreSQL' },
  { port: 8000, process: 'uvicorn', framework: 'FastAPI' },
];

const SAMPLE_MEETING_LINES: readonly Omit<SimTranscriptLine, 'id' | 'starred'>[] = [
  { speaker: 'Speaker 1', text: 'Can we ship the new Notch simulator before the v1.6 release?' },
  { speaker: 'You', text: 'Yes — it runs right in the browser with keyboard shortcuts and live handoffs.' },
  { speaker: 'Speaker 1', text: 'Awesome, let us add a Try Live Demo button in the hero too.' },
];

const HANDOFF_TARGETS: readonly { readonly id: HandoffTargetId; readonly name: string; readonly color: string }[] = [
  { id: 'claude', name: 'Claude', color: '#E07B54' },
  { id: 'codex', name: 'Codex', color: '#34D399' },
  { id: 'opencode', name: 'OpenCode', color: '#F59E0B' },
  { id: 'antigravity', name: 'Antigravity', color: '#6EA8FF' },
];

const ASK_CHIPS: readonly string[] = [
  'Open localhost:3000 in Brave',
  'Verify auth diff for edge cases',
  'Focus Claude Code',
];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const PEEK_DELAY_MS = 350;

export function NotchSimulator({
  installedSize,
}: {
  readonly installedSize: string;
}): React.JSX.Element {
  const [mode, setMode] = useState<NotchMode>('expanded');
  const [shape, setShape] = useState<NotchShape>('notch');
  const [size, setSize] = useState<NotchSize>('default');
  const [activeTab, setActiveTab] = useState<SimTabId>('activity');
  const [drawer, setDrawer] = useState<InlineDrawer>('none');
  const [isDnd, setIsDnd] = useState<boolean>(false);
  const [botMotionEnabled, setBotMotionEnabled] = useState<boolean>(true);
  const [batterySim, setBatterySim] = useState<BatterySimState>({
    active: false,
    level: 100,
    isPluggedIn: true,
    fillPercent: 0,
  });
  const batteryTimerRef = useRef<number | null>(null);
  const [dictationSim, setDictationSim] = useState<DictationSimState>({
    active: false,
    phase: 'listening',
    text: '',
    wordCount: 0,
    aiPolish: false,
  });
  const dictationIntervalRef = useRef<number | null>(null);
  const dictationTimeoutRef = useRef<number | null>(null);
  const [plugins, setPlugins] = useState<PluginFlags>({
    handoff: true,
    meet: true,
    ports: true,
    clean: true,
  });

  // Now Playing state
  const nowPlaying = useNowPlaying();
  const [npSettings, setNpSettings] = useState<NowPlayingSettings>({
    style: 'wings',
    layout: 'split',
    indicator: 'moving',
  });
  const [cardOpen, setCardOpen] = useState<boolean>(false);
  const [desk, setDesk] = useState<DesktopAppearance>('dark');
  const [approvalStyle, setApprovalStyle] = useState<ApprovalStyle>('compact');
  const stageRef = useRef<HTMLDivElement>(null);

  // v1.9: Hover Peek, subagent approvals, haptic stand-in, Snooze
  const clock = useSimClock();
  const reducedMotion = usePrefersReducedMotion();
  const [peekOn, setPeekOn] = useState<boolean>(true);
  const [peekScenario, setPeekScenario] = useState<PeekScenario>('working');
  const [peekHover, setPeekHover] = useState<boolean>(false);
  const [peekPreview, setPeekPreview] = useState<boolean>(false);
  const [peekWing, setPeekWing] = useState<number>(90);
  const peekTimerRef = useRef<number | null>(null);
  const peekPreviewTimerRef = useRef<number | null>(null);
  const [hapticsOn, setHapticsOn] = useState<boolean>(true);
  const [hapticTick, setHapticTick] = useState<number>(0);
  const [approvalKind, setApprovalKind] = useState<ApprovalKind>('subagent');
  const [alertCount, setAlertCount] = useState<number>(1);
  const [snoozeUntil, setSnoozeUntil] = useState<number | null>(null);
  const snoozeLeft = snoozeUntil === null ? 0 : Math.max(0, snoozeUntil - clock);

  // Activity + Handoff state
  const [events, setEvents] = useState<readonly SimEvent[]>(INITIAL_EVENTS);
  const [handoffCardId, setHandoffCardId] = useState<string | null>(null);
  const [handoffMode, setHandoffMode] = useState<HandoffMode>('verify');
  const [expandedOutputIds, setExpandedOutputIds] = useState<readonly string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastFeedback, setToastFeedback] = useState<string | null>(null);

  // Ask / Auto-Route state
  const [askRoute, setAskRoute] = useState<'apple' | 'auto' | 'claude' | 'codex'>('apple');
  const [askInput, setAskInput] = useState<string>('');
  const [askReply, setAskReply] = useState<string | null>(null);

  // Meet state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [transcript, setTranscript] = useState<readonly SimTranscriptLine[]>([]);
  const [savedNoteSummary, setSavedNoteSummary] = useState<string | null>(null);
  const meetingLineIndexRef = useRef<number>(0);

  // Ports state
  const [ports, setPorts] = useState<readonly SimPort[]>(INITIAL_PORTS);

  const visibleTabs = useMemo(() => {
    const list: { readonly id: SimTabId; readonly label: string }[] = [
      { id: 'activity', label: 'Activity' },
      { id: 'ask', label: 'Ask' },
    ];
    if (plugins.meet) list.push({ id: 'meet', label: 'Meet' });
    if (plugins.ports) list.push({ id: 'ports', label: 'Ports' });
    if (plugins.clean) list.push({ id: 'clean', label: 'Clean' });
    return list;
  }, [plugins]);

  const effectiveTab: SimTabId = useMemo(() => {
    return visibleTabs.some((t) => t.id === activeTab) ? activeTab : 'activity';
  }, [visibleTabs, activeTab]);

  const showToast = useCallback((msg: string) => {
    setToastFeedback(msg);
    window.setTimeout(() => {
      setToastFeedback((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const cancelDictationDemo = useCallback(() => {
    if (dictationIntervalRef.current !== null) {
      window.clearInterval(dictationIntervalRef.current);
      dictationIntervalRef.current = null;
    }
    if (dictationTimeoutRef.current !== null) {
      window.clearTimeout(dictationTimeoutRef.current);
      dictationTimeoutRef.current = null;
    }
    setDictationSim((prev) => ({ ...prev, active: false, phase: 'listening', text: '', wordCount: 0 }));
  }, []);

  const clearBatteryDemo = useCallback(() => {
    if (batteryTimerRef.current !== null) {
      window.clearTimeout(batteryTimerRef.current);
      batteryTimerRef.current = null;
    }
    setBatterySim((prev) => ({ ...prev, active: false, fillPercent: 0 }));
  }, []);

  const handleToggleNotch = useCallback(() => {
    cancelDictationDemo();
    clearBatteryDemo();
    setCardOpen(false);
    setMode((prev) => (prev === 'expanded' ? 'collapsed' : 'expanded'));
    setDrawer('none');
  }, [cancelDictationDemo, clearBatteryDemo]);

  const triggerBatteryFill = useCallback(
    (level: number, isPluggedIn: boolean) => {
      cancelDictationDemo();
      if (batteryTimerRef.current !== null) {
        window.clearTimeout(batteryTimerRef.current);
      }
      setMode('collapsed');
      setDrawer('none');
      setBatterySim({ active: true, level, isPluggedIn, fillPercent: 0 });
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setBatterySim({ active: true, level, isPluggedIn, fillPercent: level });
        });
      });
      showToast(
        isPluggedIn
          ? `Charger plugged in · ${level}% Full-Notch Fill (4.5s)`
          : `Low battery alert · ${level}% (4.5s)`,
      );
      batteryTimerRef.current = window.setTimeout(() => {
        setBatterySim((prev) => ({ ...prev, active: false, fillPercent: 0 }));
        batteryTimerRef.current = null;
      }, 4500);
    },
    [cancelDictationDemo, showToast],
  );

  const finishDictationDemo = useCallback(() => {
    if (dictationIntervalRef.current !== null) {
      window.clearInterval(dictationIntervalRef.current);
      dictationIntervalRef.current = null;
    }
    setDictationSim((prev) => {
      const spoken = prev.text.trim() || DICTATION_DEMO_WORDS.slice(0, 14).join(' ');
      if (prev.aiPolish) {
        dictationTimeoutRef.current = window.setTimeout(() => {
          setDictationSim((curr) => ({
            ...curr,
            phase: 'typed',
            text: DICTATION_POLISHED_TEXT,
            wordCount: DICTATION_POLISHED_TEXT.split(/\s+/).length,
          }));
          showToast('Polished with Apple Intelligence & auto-pasted');
          dictationTimeoutRef.current = window.setTimeout(() => {
            setDictationSim((curr) => ({ ...curr, active: false, text: '', wordCount: 0 }));
          }, 2600);
        }, 650);
        return { ...prev, phase: 'polishing', text: spoken };
      }

      showToast('Typed raw Neural Speech into focused app');
      dictationTimeoutRef.current = window.setTimeout(() => {
        setDictationSim((curr) => ({ ...curr, active: false, text: '', wordCount: 0 }));
      }, 2400);
      return { ...prev, phase: 'typed', text: spoken };
    });
  }, [showToast]);

  const startDictationDemo = useCallback(() => {
    if (dictationIntervalRef.current !== null) {
      window.clearInterval(dictationIntervalRef.current);
    }
    if (dictationTimeoutRef.current !== null) {
      window.clearTimeout(dictationTimeoutRef.current);
    }
    setBatterySim((prev) => ({ ...prev, active: false, fillPercent: 0 }));
    setMode('collapsed');
    setDrawer('none');
    setDictationSim((prev) => ({ ...prev, active: true, phase: 'listening', text: '', wordCount: 0 }));

    let idx = 0;
    const collected: string[] = [];
    dictationIntervalRef.current = window.setInterval(() => {
      if (idx >= DICTATION_DEMO_WORDS.length) {
        if (dictationIntervalRef.current !== null) {
          window.clearInterval(dictationIntervalRef.current);
          dictationIntervalRef.current = null;
        }
        return;
      }
      collected.push(DICTATION_DEMO_WORDS[idx] ?? '');
      idx += 1;
      setDictationSim((prev) => ({
        ...prev,
        text: collected.join(' '),
        wordCount: collected.length,
      }));
    }, 150);
  }, []);

  useEffect(() => {
    return () => {
      if (batteryTimerRef.current !== null) {
        window.clearTimeout(batteryTimerRef.current);
      }
      if (dictationIntervalRef.current !== null) {
        window.clearInterval(dictationIntervalRef.current);
      }
      if (dictationTimeoutRef.current !== null) {
        window.clearTimeout(dictationTimeoutRef.current);
      }
    };
  }, []);

  const pulseHaptic = useCallback(() => {
    if (hapticsOn) setHapticTick((t) => t + 1);
  }, [hapticsOn]);

  const clearPeekTimers = useCallback(() => {
    if (peekTimerRef.current !== null) {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
  }, []);

  const startPeekPreview = useCallback(() => {
    if (peekPreviewTimerRef.current !== null) window.clearTimeout(peekPreviewTimerRef.current);
    setPeekPreview(true);
    peekPreviewTimerRef.current = window.setTimeout(() => {
      setPeekPreview(false);
      peekPreviewTimerRef.current = null;
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (peekTimerRef.current !== null) window.clearTimeout(peekTimerRef.current);
      if (peekPreviewTimerRef.current !== null) window.clearTimeout(peekPreviewTimerRef.current);
    };
  }, []);

  const handleApprovalDecision = useCallback(
    (decision: 'allow' | 'deny') => {
      pulseHaptic();
      setMode('collapsed');
      const nextEvent: SimEvent = {
        id: `appr-${Date.now()}`,
        source: 'Claude Code',
        accent: '#E07B54',
        status: 'done',
        title: decision === 'allow' ? 'Approved · Bash' : 'Denied · Bash',
        message:
          decision === 'allow'
            ? 'Subagent Explore ran swift test — 24/24 tests passed.'
            : 'Subagent Explore was blocked from Vela Notch.',
        timeLabel: 'just now',
      };
      setEvents((prev) => [nextEvent, ...prev]);
      showToast(decision === 'allow' ? 'Approved Claude Code command (⌘↩)' : 'Denied Claude Code command (⌘⌫)');
    },
    [showToast, pulseHaptic],
  );

  // Keyboard shortcuts matching the real macOS app
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent): void {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;

      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        handleToggleNotch();
        return;
      }
      if (e.altKey && e.code === 'KeyD') {
        e.preventDefault();
        if (dictationSim.active && dictationSim.phase === 'listening') {
          finishDictationDemo();
        } else {
          startDictationDemo();
        }
        return;
      }
      if (e.key === 'Escape') {
        setCardOpen(false);
        cancelDictationDemo();
        setMode('collapsed');
        setDrawer('none');
        return;
      }
      if (mode === 'approval' && approvalKind === 'subagent' && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleApprovalDecision('allow');
        return;
      }
      if (mode === 'approval' && approvalKind === 'subagent' && (e.metaKey || e.ctrlKey) && e.key === 'Backspace') {
        e.preventDefault();
        handleApprovalDecision('deny');
        return;
      }
      if (mode !== 'expanded' || isTyping) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const idx = visibleTabs.findIndex((t) => t.id === effectiveTab);
        if (idx === -1) return;
        const nextIdx =
          e.key === 'ArrowRight'
            ? (idx + 1) % visibleTabs.length
            : (idx - 1 + visibleTabs.length) % visibleTabs.length;
        const nextTab = visibleTabs[nextIdx];
        if (nextTab) setActiveTab(nextTab.id);
        return;
      }

      const num = Number(e.key);
      if (num >= 1 && num <= visibleTabs.length) {
        const picked = visibleTabs[num - 1];
        if (picked) setActiveTab(picked.id);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    approvalKind,
    visibleTabs,
    effectiveTab,
    handleToggleNotch,
    handleApprovalDecision,
    dictationSim.active,
    dictationSim.phase,
    finishDictationDemo,
    startDictationDemo,
    cancelDictationDemo,
  ]);

  // Simulated meeting recording timer & live transcript feed
  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setRecordingSeconds((sec) => sec + 1);
    }, 1000);
    const feed = window.setInterval(() => {
      const idx = meetingLineIndexRef.current;
      const sample = SAMPLE_MEETING_LINES[idx % SAMPLE_MEETING_LINES.length];
      if (!sample) return;
      meetingLineIndexRef.current += 1;
      setTranscript((prev) => [
        ...prev,
        { id: `line-${Date.now()}-${idx}`, speaker: sample.speaker, text: sample.text, starred: false },
      ]);
    }, 2400);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(feed);
    };
  }, [isRecording]);

  const handleRunHandoff = useCallback(
    (sourceEvent: SimEvent, selectedMode: HandoffMode, targetId: HandoffTargetId) => {
      const targetMeta = HANDOFF_TARGETS.find((t) => t.id === targetId);
      if (!targetMeta) return;
      setHandoffCardId(null);

      const runId = `handoff-${Date.now()}`;
      const workingCard: SimEvent = {
        id: runId,
        source: `${targetMeta.name} Handoff`,
        accent: targetMeta.color,
        status: 'working',
        title: `${selectedMode === 'verify' ? 'Verify' : selectedMode === 'explain' ? 'Explain' : 'Continue'} · ${sourceEvent.source} → ${targetMeta.name}`,
        message:
          selectedMode === 'continue'
            ? `Writing ~/.vela/handoffs/vela/latest.md & opening ${targetMeta.name}…`
            : `Running read-only ${selectedMode} in ${targetMeta.name} (secrets redacted)…`,
        timeLabel: 'running',
      };
      setEvents((prev) => [workingCard, ...prev]);

      window.setTimeout(() => {
        const output =
          selectedMode === 'verify'
            ? `Read-only review complete (${targetMeta.name}):\n• Auth refresh path handles expired JWTs cleanly (src/auth/refresh.ts:42).\n• Edge case: guard concurrent 401 retries with a shared refresh promise.\n• Secrets check: 0 tokens leaked in diff.`
            : selectedMode === 'explain'
              ? `Summary (${targetMeta.name}):\n• Refactored token refresh into a single-flight helper.\n• Preserved existing session cookies and added 24 regression tests.\n• No breaking API changes.`
              : `Interactive handoff ready:\n• Saved secret-redacted brief to ~/.vela/handoffs/vela-a1b2/latest.md\n• Copied transient pointer to clipboard — press ⌘V ↩ in ${targetMeta.name}.`;

        setEvents((prev) =>
          prev.map((item) =>
            item.id === runId
              ? {
                  ...item,
                  status: 'done',
                  title: `${selectedMode === 'verify' ? 'Verify' : selectedMode === 'explain' ? 'Explain' : 'Continue'} ready · ${targetMeta.name}`,
                  message: output.split('\n')[1] ?? output,
                  timeLabel: 'just now',
                  handoffOutput: output,
                  handoffTarget: targetMeta.name,
                }
              : item,
          ),
        );
        setExpandedOutputIds((prev) => [...prev, runId]);
      }, 900);
    },
    [],
  );

  const handleAskSubmit = useCallback(
    (promptOverride?: string) => {
      const prompt = (promptOverride ?? askInput).trim();
      if (!prompt) return;
      setAskInput('');

      if (askRoute === 'apple') {
        const lower = prompt.toLowerCase();
        if (lower.includes('localhost') || lower.includes('open')) {
          setAskReply(`Apple Intelligence → Opened ${prompt.includes('3000') ? 'http://localhost:3000' : 'URL'} in Brave Browser (on-device).`);
        } else if (lower.includes('focus')) {
          setAskReply('Apple Intelligence → Focused Claude Code window.');
        } else {
          setAskReply(`Apple Intelligence (on-device) → Processed "${prompt}" with zero cloud API calls.`);
        }
        return;
      }

      const routedTarget: HandoffTargetId =
        askRoute === 'auto'
          ? prompt.toLowerCase().includes('fix') || prompt.toLowerCase().includes('test')
            ? 'codex'
            : 'claude'
          : askRoute;
      const routedMode: HandoffMode = prompt.toLowerCase().includes('explain')
        ? 'explain'
        : prompt.toLowerCase().includes('fix')
          ? 'continue'
          : 'verify';
      setActiveTab('activity');
      handleRunHandoff(
        {
          id: 'direct',
          source: 'Ask Dispatch',
          accent: '#34D399',
          status: 'done',
          title: prompt,
          message: prompt,
          timeLabel: 'now',
        },
        routedMode,
        routedTarget,
      );
    },
    [askInput, askRoute, handleRunHandoff],
  );

  const handleStopMeeting = useCallback(() => {
    setIsRecording(false);
    setSavedNoteSummary(
      `Saved to Apple Notes (Vela Meetings): ${transcript.length} turns captured on-device. Action item: Ship interactive Vela Notch Demo & hero link.`,
    );
  }, [transcript.length]);

  const isLight = desk === 'light';
  const isDemoOverlay = dictationSim.active || batterySim.active;
  const musicShown = !nowPlaying.wingsHidden || cardOpen;
  const cardVisible = cardOpen && mode === 'collapsed' && !isDemoOverlay;
  const wingsInNotch =
    musicShown && npSettings.style === 'wings' && mode === 'collapsed' && !isDemoOverlay && !isRecording;
  const bubbleVisible =
    musicShown && npSettings.style === 'bubble' && (mode === 'collapsed' || mode === 'approval') && !isDemoOverlay;
  const bubbleSide = npSettings.layout === 'left' ? 'left' : 'right';
  const trackProgress = nowPlaying.position / nowPlaying.track.durationSec;

  const peekVisible =
    peekOn && (peekHover || peekPreview) && mode === 'collapsed' && !isDemoOverlay && !cardVisible;
  const claudeSession = SIM_SESSIONS[0];
  const lastEvent = events[0];
  const peekText: PeekText = useMemo(() => {
    switch (peekScenario) {
      case 'approval':
        return { left: 'Approve Bash?', right: 'subagent: Explore' };
      case 'working':
        return {
          left: 'Claude Code',
          right: claudeSession ? sessionStatus(claudeSession, clock) : 'working',
        };
      case 'music':
        return { left: nowPlaying.track.title, right: nowPlaying.track.artist };
      case 'last':
        return {
          left: lastEvent?.source ?? 'Claude Code',
          right: lastEvent?.title ?? 'No events yet',
        };
      default:
        return { left: 'All quiet', right: '6 adapters ready' };
    }
  }, [peekScenario, clock, claudeSession, nowPlaying.track.title, nowPlaying.track.artist, lastEvent]);
  const peekWidth = 2 * peekWing + CAMERA_WIDTH_PX;

  const openNowPlaying = useCallback(() => {
    cancelDictationDemo();
    clearBatteryDemo();
    setMode('collapsed');
    setDrawer('none');
    setCardOpen(true);
  }, [cancelDictationDemo, clearBatteryDemo]);

  // Click anywhere else on the simulated desktop closes the card.
  useEffect(() => {
    if (!cardOpen) return;
    function onPointerDown(e: PointerEvent): void {
      const target = e.target as HTMLElement | null;
      if (!target || !stageRef.current?.contains(target)) return;
      if (target.closest('[data-np-keep]')) return;
      setCardOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [cardOpen]);

  const expandedWidthClass =
    size === 'compact'
      ? 'w-[min(94vw,510px)]'
      : size === 'wide'
        ? 'w-[min(96vw,680px)]'
        : 'w-[min(95vw,590px)]';

  const notchRadiusClass =
    shape === 'square'
      ? 'rounded-b-md'
      : shape === 'pill'
        ? 'mt-2 rounded-2xl'
        : 'rounded-b-3xl';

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
        {/* Authentic macOS Menu Bar */}
        <div
          className={`flex h-8 shrink-0 items-center justify-between border-b px-4 font-mono text-[11px] backdrop-blur-md ${
            isLight
              ? 'border-black/10 bg-white/45 text-[#1b1d22]'
              : 'border-white/10 bg-black/55 text-white/80'
          }`}
        >
          <div className="flex items-center gap-4">
            <span className="font-sans text-sm font-semibold text-white"></span>
            <span className={`font-semibold ${isLight ? 'text-[#1b1d22]' : 'text-white'}`}>Vela</span>
            <span className={`hidden sm:inline ${isLight ? 'text-black/50' : 'text-white/50'}`}>File</span>
            <span className={`hidden sm:inline ${isLight ? 'text-black/50' : 'text-white/50'}`}>Edit</span>
            <span className={`hidden sm:inline ${isLight ? 'text-black/50' : 'text-white/50'}`}>View</span>
          </div>
          <div className={`flex items-center gap-3 ${isLight ? 'text-black/70' : 'text-white/70'}`}>
            <button
              type="button"
              onClick={handleToggleNotch}
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                isLight ? 'text-sky-700 hover:bg-black/10' : 'text-sky-300 hover:bg-white/10'
              }`}
              title="Toggle Vela Hub (⌥Space)"
            >
              <Sparkles className="size-3" />
              <span className="hidden sm:inline">Vela</span>
            </button>
            <Wifi className="size-3" />
            <span>{batterySim.level}%</span>
            <span className="hidden sm:inline">Mon 16:30</span>
          </div>
        </div>

        {/* Floating Vela Notch */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center px-2">
          <div className="relative">
            <MusicBubble
              track={nowPlaying.track}
              progress={trackProgress}
              visible={bubbleVisible}
              side={bubbleSide}
              expanded={cardVisible}
              onClick={() => setCardOpen((v) => !v)}
            />
            <HapticPulse tick={hapticTick} radiusClass={notchRadiusClass} />
            {peekOn && <PeekMeasurer text={peekText} onWing={setPeekWing} />}
          <div
            style={peekVisible ? { width: `min(calc(100vw - 16px), ${peekWidth}px)` } : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse' || !peekOn || mode !== 'collapsed') return;
              clearPeekTimers();
              peekTimerRef.current = window.setTimeout(() => {
                setPeekHover(true);
                peekTimerRef.current = null;
              }, PEEK_DELAY_MS);
            }}
            onPointerLeave={() => {
              clearPeekTimers();
              setPeekHover(false);
            }}
            className={`pointer-events-auto relative overflow-hidden border bg-black text-white transition-all duration-300 motion-reduce:transition-none ${notchRadiusClass} ${
              mode === 'collapsed'
                ? dictationSim.active
                  ? 'w-[min(94vw,472px)]'
                  : batterySim.active
                    ? 'w-[304px]'
                    : 'w-[280px]'
                : mode === 'approval'
                  ? approvalStyle === 'compact'
                    ? `w-[min(350px,calc(100vw-48px))] ${bubbleVisible ? 'max-sm:w-[calc(100vw-108px)]' : ''}`
                    : 'w-[min(94vw,450px)]'
                  : expandedWidthClass
            } ${
              mode === 'collapsed' && dictationSim.active
                ? dictationSim.phase === 'polishing'
                  ? 'border-violet-400/65 shadow-[0_10px_28px_rgba(167,139,250,0.28)]'
                  : dictationSim.phase === 'typed'
                    ? 'border-emerald-400/70 shadow-[0_10px_28px_rgba(52,211,153,0.28)]'
                    : 'border-white/20 shadow-[0_14px_36px_rgba(0,0,0,0.75)]'
                : mode === 'collapsed' && batterySim.active
                  ? !batterySim.isPluggedIn && batterySim.level <= 20
                    ? 'border-red-400/75 shadow-[0_6px_22px_rgba(248,113,113,0.32)]'
                    : batterySim.level >= 50
                      ? 'border-emerald-400/75 shadow-[0_6px_22px_rgba(52,211,153,0.32)]'
                      : 'border-amber-400/75 shadow-[0_6px_22px_rgba(251,191,36,0.28)]'
                  : 'border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.85)]'
            }`}
          >
            {/* Authentic Apple MacBook Pro Hardware Camera Cutout (hidden in detached Floating Pill mode) */}
            {shape !== 'pill' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 z-30 flex h-[26px] w-[138px] -translate-x-1/2 items-center justify-center rounded-b-xl bg-black"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
              >
                <span
                  className="size-2 rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 35% 35%, #1e3a5f, #090d16 70%)',
                    border: '0.5px solid rgba(255,255,255,0.14)',
                  }}
                />
              </div>
            )}

            {/* 1. COLLAPSED MODE (Universal Dictation HUD / Full-Notch Battery Fill / Idle) */}
            {mode === 'collapsed' && dictationSim.active && (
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
                    onClick={() =>
                      setDictationSim((prev) => ({ ...prev, aiPolish: !prev.aiPolish }))
                    }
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
            )}

            {mode === 'collapsed' && !dictationSim.active && (
              <button
                type="button"
                data-np-keep={wingsInNotch ? '' : undefined}
                onClick={() => {
                  if (wingsInNotch) {
                    setCardOpen((v) => !v);
                    return;
                  }
                  setBatterySim((prev) => ({ ...prev, active: false, fillPercent: 0 }));
                  setCardOpen(false);
                  setPeekHover(false);
                  setPeekPreview(false);
                  pulseHaptic();
                  setMode('expanded');
                }}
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
                      {isRecording ? `● REC ${formatTimer(recordingSeconds)}` : 'Click or ⌥Space'}
                    </span>
                  </div>
                )}
              </button>
            )}

            {peekVisible && (
              <span className="sr-only" role="status">
                {peekText.left}, {peekText.right}
              </span>
            )}

            {/* 2. APPROVAL TOAST MODE (subagent-aware, with an expired state) */}
            {mode === 'approval' && approvalStyle === 'compact' && (
              <div title="Claude Code · Approve Bash? · subagent: Explore · session 2 of 3 (vela)">
                <div className="flex h-9 w-full items-center justify-between px-3 max-sm:px-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-orange-300 max-sm:text-[10px]">
                    <span aria-hidden="true" className="size-[7px] rounded-full bg-orange-500 max-sm:hidden" />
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
            )}
            {mode === 'approval' && approvalStyle === 'expanded' && (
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
            )}

            {/* 3. EXPANDED HUB MODE */}
            {mode === 'expanded' && (
              <div className="p-3.5">
                {/* Notch Header Wings */}
                <div className="flex items-center justify-between gap-2 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold tracking-tight text-white">Vela</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9.5px] text-white/60">
                      Interactive Demo
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDrawer((d) => (d === 'appearance' ? 'none' : 'appearance'))}
                      className={`flex size-6 items-center justify-center rounded-full transition-colors ${
                        drawer === 'appearance'
                          ? 'bg-sky-400/25 text-sky-300'
                          : 'bg-white/10 text-white/70 hover:text-white'
                      }`}
                      title="Customize Notch Shape & Size"
                    >
                      <SlidersHorizontal className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsDnd((v) => !v)}
                      className={`flex size-6 items-center justify-center rounded-full transition-colors ${
                        isDnd ? 'bg-amber-400/20 text-amber-300' : 'bg-white/10 text-white/70 hover:text-white'
                      }`}
                      title="Toggle Do Not Disturb"
                    >
                      {isDnd ? <BellOff className="size-3" /> : <Bell className="size-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('collapsed')}
                      className="flex size-6 items-center justify-center rounded-full bg-white/10 text-white/70 transition-colors hover:text-white"
                      title="Collapse Notch (Esc)"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                </div>

                {/* Segmented Tab Bar + `+` Plugins Button */}
                <div className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-1">
                  {visibleTabs.map((tab) => {
                    const active = effectiveTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setDrawer('none');
                        }}
                        className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${
                          active
                            ? 'bg-white/15 font-semibold text-white'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setDrawer((d) => (d === 'plugins' ? 'none' : 'plugins'))}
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

                {/* Inline Plugins Drawer */}
                {drawer === 'plugins' && (
                  <div className="mt-2.5 space-y-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-white">Opt-In Plugins (0% CPU when off)</span>
                      <span className="font-mono text-white/45">+~10 KB total</span>
                    </div>
                    {(
                      [
                        { key: 'handoff', name: 'Agent Handoff', desc: '1-click Verify / Explain / Continue' },
                        { key: 'meet', name: 'Meeting Transcriber', desc: 'On-device You + Meeting → Apple Notes' },
                        { key: 'ports', name: 'Local Dev Ports', desc: 'Open or kill localhost dev servers' },
                        { key: 'clean', name: 'Storage Heatmap Cleaner', desc: 'Finviz-style macOS disk treemap' },
                      ] as const
                    ).map((item) => {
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
                            onClick={() =>
                              setPlugins((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                            }
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors ${
                              installed
                                ? 'bg-emerald-400/20 text-emerald-300'
                                : 'bg-white text-black'
                            }`}
                          >
                            {installed ? 'Installed' : 'Install'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Inline Appearance Drawer */}
                {drawer === 'appearance' && (
                  <div className="mt-2.5 space-y-2 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-[10px]">
                    <div className="flex items-center gap-2">
                      <span className="w-11 font-semibold text-white/50">Shape</span>
                      {(
                        [
                          { id: 'notch', label: 'Notch' },
                          { id: 'square', label: 'Square' },
                          { id: 'pill', label: 'Floating Pill' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setShape(opt.id)}
                          className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                            shape === opt.id
                              ? 'border border-sky-400/50 bg-sky-400/20 text-white'
                              : 'bg-white/[0.07] text-white/65 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-11 font-semibold text-white/50">Size</span>
                      {(
                        [
                          { id: 'compact', label: 'Compact' },
                          { id: 'default', label: 'Default' },
                          { id: 'wide', label: 'Wide' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSize(opt.id)}
                          className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                            size === opt.id
                              ? 'border border-sky-400/50 bg-sky-400/20 text-white'
                              : 'bg-white/[0.07] text-white/65 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setBotMotionEnabled((v) => !v)}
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
                )}

                {/* TAB 1: ACTIVITY + AGENT HANDOFF */}
                {effectiveTab === 'activity' && (
                  <div className="mt-2.5 max-h-[330px] space-y-2 overflow-y-auto pr-0.5">
                    <SessionsPanel clock={clock} />
                    <AlertGroup
                      count={alertCount}
                      snoozeLeftSeconds={snoozeLeft}
                      onSnooze={() => {
                        pulseHaptic();
                        setSnoozeUntil(clock + SNOOZE_SECONDS);
                        showToast('Snoozed for 10m. Repeats are counted, not shown.');
                      }}
                      onResume={() => setSnoozeUntil(null)}
                      onRepeat={() => {
                        setAlertCount((n) => n + 1);
                        if (snoozeLeft > 0) showToast('Snoozed: repeat counted silently');
                      }}
                    />
                    {events.map((ev) => {
                      const isPickerOpen = handoffCardId === ev.id;
                      const isOutputOpen = expandedOutputIds.includes(ev.id);
                      const isRateLimited = ev.status === 'error';
                      return (
                        <div
                          key={ev.id}
                          className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 text-[10px]">
                                <span className="font-semibold" style={{ color: ev.accent }}>
                                  {ev.source}
                                </span>
                                <span className="text-white/40">{ev.timeLabel}</span>
                              </div>
                              <div className="mt-0.5 truncate text-xs font-semibold text-white">
                                {ev.title}
                              </div>
                              <div className="truncate text-[11px] text-white/60">{ev.message}</div>
                            </div>

                            {plugins.handoff && ev.status !== 'working' && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (isRateLimited) setHandoffMode('continue');
                                  setHandoffCardId(isPickerOpen ? null : ev.id);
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
                                  onClick={() =>
                                    setExpandedOutputIds((prev) =>
                                      prev.includes(ev.id)
                                        ? prev.filter((id) => id !== ev.id)
                                        : [...prev, ev.id],
                                    )
                                  }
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
                                    onClick={() => {
                                      setCopiedId(ev.id);
                                      window.setTimeout(() => setCopiedId(null), 1400);
                                    }}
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
                                  {(['verify', 'explain', 'continue'] as const).map((m) => (
                                    <button
                                      key={m}
                                      type="button"
                                      onClick={() => setHandoffMode(m)}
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
                )}

                {/* TAB 2: ASK / AUTO-ROUTE */}
                {effectiveTab === 'ask' && (
                  <div className="mt-2.5 space-y-2.5">
                    {plugins.handoff && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        {(
                          [
                            { id: 'apple', label: 'Apple AI' },
                            { id: 'auto', label: 'Auto Route' },
                            { id: 'claude', label: 'Claude' },
                            { id: 'codex', label: 'Codex' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setAskRoute(opt.id)}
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
                        handleAskSubmit();
                      }}
                      className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-3 py-2"
                    >
                      <Sparkles className="size-3.5 text-sky-300" />
                      <input
                        type="text"
                        value={askInput}
                        onChange={(e) => setAskInput(e.target.value)}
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
                            onClick={() => handleAskSubmit(chip)}
                            className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: MEETING TRANSCRIBER */}
                {effectiveTab === 'meet' && (
                  <div className="mt-2.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`size-2 rounded-full ${
                            isRecording ? 'animate-pulse bg-red-500' : 'bg-white/30'
                          }`}
                        />
                        <span className="font-mono text-xs font-semibold text-white">
                          {isRecording
                            ? `Recording · ${formatTimer(recordingSeconds)}`
                            : 'Google Meet detected'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {isRecording && (
                          <button
                            type="button"
                            onClick={() =>
                              setTranscript((prev) =>
                                prev.map((line, idx) =>
                                  idx === prev.length - 1 ? { ...line, starred: true } : line,
                                ),
                              )
                            }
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
                              handleStopMeeting();
                            } else {
                              setSavedNoteSummary(null);
                              setTranscript([]);
                              setRecordingSeconds(0);
                              setIsRecording(true);
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold ${
                            isRecording
                              ? 'bg-red-500 text-white'
                              : 'bg-emerald-400 text-black'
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
                )}

                {/* TAB 4: LOCAL DEV PORTS */}
                {effectiveTab === 'ports' && (
                  <div className="mt-2.5 space-y-1.5">
                    {ports.length === 0 ? (
                      <div className="rounded-lg bg-white/[0.04] p-4 text-center text-xs text-white/50">
                        No listening dev ports.{' '}
                        <button
                          type="button"
                          onClick={() => setPorts(INITIAL_PORTS)}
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
                              onClick={() => setPorts((prev) => prev.filter((x) => x.port !== p.port))}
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
                )}

                {/* TAB 5: STORAGE HEATMAP CLEANER */}
                {effectiveTab === 'clean' && (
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
                )}
              </div>
            )}
          </div>
          </div>
        </div>

        {/* Simulated desktop: a browser tab playing the current track, plus a code window */}
        <div className="mx-auto mt-12 grid w-full max-w-5xl flex-1 content-start grid-cols-[minmax(0,1fr)] gap-4 px-4 pb-6 pt-16 sm:px-8 lg:grid-cols-2">
          <div
            aria-hidden="true"
            className={`overflow-hidden rounded-xl border shadow-xl backdrop-blur-sm ${
              isLight ? 'border-black/10 bg-white/75 text-[#2a2d34]' : 'border-white/10 bg-[#1d2028]/80 text-slate-200'
            }`}
          >
            <div className={`flex h-8 items-center gap-1.5 px-3 text-[11px] ${isLight ? 'bg-[#f1f2f5]' : 'bg-[#262a33]'}`}>
              <span className="size-2.5 rounded-full bg-red-500/80" />
              <span className="size-2.5 rounded-full bg-amber-400/80" />
              <span className="size-2.5 rounded-full bg-emerald-500/80" />
              <span className="ml-2 min-w-0 flex-1 truncate rounded-md bg-black/10 px-2.5 py-0.5 font-mono">
                {nowPlaying.track.pageUrl}
              </span>
            </div>
            <div
              className="relative aspect-video max-h-44 w-full"
              style={{ background: nowPlaying.track.videoGradient }}
            >
              <div
                className="absolute inset-x-0 bottom-0 h-1 bg-white/30"
                style={{
                  background: `linear-gradient(90deg, #ef4444 ${trackProgress * 100}%, rgba(255,255,255,0.3) 0)`,
                }}
              />
            </div>
            <div className="truncate px-3 py-2 text-xs">
              {nowPlaying.track.title} · {nowPlaying.track.artist}
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 shadow-xl backdrop-blur-sm ${
              isLight ? 'border-black/10 bg-white/75' : 'border-white/10 bg-[#0d1117]/80'
            }`}
          >
            <div className={`flex items-center justify-between border-b pb-2.5 ${isLight ? 'border-black/10' : 'border-white/10'}`}>
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="size-2.5 shrink-0 rounded-full bg-red-500/80" />
                <span className="size-2.5 shrink-0 rounded-full bg-amber-400/80" />
                <span className="size-2.5 shrink-0 rounded-full bg-emerald-500/80" />
                <span className={`ml-2 truncate font-mono text-[11px] ${isLight ? 'text-black/60' : 'text-white/55'}`}>
                  VelaStore.swift
                </span>
              </div>
              <span className={`shrink-0 font-mono text-[10px] ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                47/47 passing
              </span>
            </div>
            <pre
              className={`mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed ${
                isLight ? 'text-slate-700' : 'text-slate-300/85'
              }`}
            >
{`// Try the Vela Notch at the top of this screen ↑
// • ⌥Space (or click the notch) expands / collapses it
// • Click the music wings (or "Now Playing") for the card
// • ⌥D tests on-device Voice Dictation + AI Polish
// • "Plug In Charger" / "Low Battery" test Full-Notch Fill`}
            </pre>
          </div>
        </div>

        {/* Liquid Glass Now Playing card, dropping from the notch */}
        <NowPlayingCard
          open={cardVisible}
          desk={desk}
          controller={nowPlaying}
          onSourceClick={() =>
            showToast(`In the app this brings ${nowPlaying.track.hostApp} to the front`)
          }
        />

        {/* Bottom Interactive Trigger Controls + Live Feedback Toast */}
        <div className="relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/65 px-4 py-2.5 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleNotch}
              className="rounded-md border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-white transition-colors hover:bg-white/20"
            >
              {mode === 'expanded' ? 'Collapse Notch (Esc)' : 'Open Notch (⌥Space)'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (dictationSim.active && dictationSim.phase === 'listening') {
                  finishDictationDemo();
                } else {
                  startDictationDemo();
                }
              }}
              className="inline-flex items-center gap-1 rounded-md border border-violet-400/35 bg-violet-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-violet-200 transition-colors hover:bg-violet-400/25"
            >
              <Mic className="size-3" />
              {dictationSim.active && dictationSim.phase === 'listening'
                ? 'Finish Dictation (⌥D)'
                : 'Voice Dictation (⌥D)'}
            </button>
            <button
              type="button"
              onClick={() => {
                cancelDictationDemo();
                clearBatteryDemo();
                setApprovalKind('subagent');
                setMode('approval');
                if (musicShown) {
                  showToast(
                    npSettings.style === 'bubble'
                      ? 'The agent gets the notch. Music stays in its bubble.'
                      : 'Agent alerts take over the notch. Music comes back afterwards.',
                  );
                }
              }}
              className="rounded-md border border-amber-400/35 bg-amber-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-400/25"
            >
              Subagent Approval
            </button>
            <button
              type="button"
              onClick={() => {
                cancelDictationDemo();
                clearBatteryDemo();
                setApprovalKind('expired');
                setMode('approval');
              }}
              className="rounded-md border border-white/25 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-white/80 transition-colors hover:bg-white/20"
            >
              Expired Approval
            </button>
            <button
              type="button"
              onClick={openNowPlaying}
              data-np-keep=""
              className="inline-flex items-center gap-1 rounded-md border border-pink-400/35 bg-pink-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-pink-200 transition-colors hover:bg-pink-400/25"
            >
              <Music className="size-3" aria-hidden="true" />
              Now Playing
            </button>
            <button
              type="button"
              onClick={() => triggerBatteryFill(100, true)}
              className="rounded-md border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-200 transition-colors hover:bg-emerald-400/25"
            >
              Plug In Charger (100%)
            </button>
            <button
              type="button"
              onClick={() => triggerBatteryFill(14, false)}
              className="rounded-md border border-red-400/35 bg-red-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-red-200 transition-colors hover:bg-red-400/25"
            >
              Low Battery (14%)
            </button>
            <button
              type="button"
              onClick={() => {
                setCardOpen(false);
                setMode('expanded');
                setDrawer('appearance');
              }}
              className="rounded-md border border-sky-400/35 bg-sky-400/15 px-2.5 py-1 font-mono text-[11px] font-medium text-sky-200 transition-colors hover:bg-sky-400/25"
            >
              Test Shapes &amp; Resize
            </button>
          </div>

          {toastFeedback ? (
            <span className="font-mono text-[11px] text-emerald-300">{toastFeedback}</span>
          ) : (
            <span className="font-mono text-[10.5px] text-white/45">
              Hover the closed notch for Hover Peek · ⌥Space Toggle · ←/→ Tabs · ⌘↩/⌘⌫ Approve/Deny · Esc Close
            </span>
          )}
        </div>
      </div>

      <VelaV19Options
        peekOn={peekOn}
        scenario={peekScenario}
        haptics={hapticsOn}
        reducedMotion={reducedMotion}
        onPeekOn={(next) => {
          setPeekOn(next);
          if (!next) {
            setPeekHover(false);
            setPeekPreview(false);
          }
        }}
        onScenario={(next) => {
          setPeekScenario(next);
          setMode('collapsed');
          setCardOpen(false);
          startPeekPreview();
        }}
        onHaptics={setHapticsOn}
        onPreview={() => {
          setMode('collapsed');
          setCardOpen(false);
          startPeekPreview();
        }}
      />

      <NowPlayingOptions
        settings={npSettings}
        desk={desk}
        approvalStyle={approvalStyle}
        playing={nowPlaying.playing}
        onSettingsChange={setNpSettings}
        onDeskChange={setDesk}
        onApprovalStyleChange={setApprovalStyle}
        onTogglePause={() => {
          nowPlaying.setPlaying(!nowPlaying.playing);
          if (nowPlaying.playing) showToast('Paused. The wings hide in 5 s (30 s in the app).');
        }}
      />
    </div>
  );
}

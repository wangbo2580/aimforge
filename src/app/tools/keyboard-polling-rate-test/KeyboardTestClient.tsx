'use client';

import { useMemo, useRef, useState } from 'react';
import { median } from '@/lib/tool-math';
import { trackToolComplete, trackToolStart } from '@/lib/tool-analytics';
import { ToolPanel, ToolStat } from '@/components/tools/ToolControls';
import ToolAffiliateLink from '@/components/tools/ToolAffiliateLink';

const KEY_ROWS = [
  ['Escape', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal', 'Backspace'],
  ['Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
  ['CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Enter'],
  ['ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'ShiftRight'],
  ['ControlLeft', 'MetaLeft', 'AltLeft', 'Space', 'AltRight', 'ControlRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'],
];

const KEY_LABELS: Record<string, string> = {
  Escape: 'Esc', Backspace: 'Backspace', Tab: 'Tab', CapsLock: 'Caps', Enter: 'Enter', ShiftLeft: 'Shift', ShiftRight: 'Shift',
  ControlLeft: 'Ctrl', ControlRight: 'Ctrl', MetaLeft: 'Win', AltLeft: 'Alt', AltRight: 'Alt', Space: 'Space',
  ArrowLeft: '←', ArrowUp: '↑', ArrowDown: '↓', ArrowRight: '→', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']',
  Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
};

function keyLabel(code: string) {
  if (KEY_LABELS[code]) return KEY_LABELS[code];
  return code.replace(/^Key/, '').replace(/^Digit/, '');
}

interface KeyLogEntry {
  id: number;
  code: string;
  action: 'down' | 'up' | 'repeat';
  time: number;
}

export default function KeyboardTestClient() {
  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const [seenKeys, setSeenKeys] = useState<string[]>([]);
  const [eventCount, setEventCount] = useState(0);
  const [repeatIntervals, setRepeatIntervals] = useState<number[]>([]);
  const [maxSimultaneous, setMaxSimultaneous] = useState(0);
  const [log, setLog] = useState<KeyLogEntry[]>([]);
  const startedRef = useRef(false);
  const completedRef = useRef(false);
  const lastRepeatRef = useRef<number | null>(null);
  const entryIdRef = useRef(0);
  const maxHeldRef = useRef(0);

  const repeatMs = median(repeatIntervals);
  const repeatHz = repeatMs > 0 ? 1000 / repeatMs : 0;
  const activeSet = useMemo(() => new Set(activeKeys), [activeKeys]);
  const seenSet = useMemo(() => new Set(seenKeys), [seenKeys]);

  const record = (code: string, action: KeyLogEntry['action'], time: number) => {
    setEventCount((count) => {
      const next = count + 1;
      if (!completedRef.current && next >= 20) {
        completedRef.current = true;
        const bucket = maxHeldRef.current >= 6 ? 'high' : maxHeldRef.current >= 3 ? 'medium' : 'low';
        trackToolComplete('keyboard-polling-rate-test', bucket, next);
      }
      return next;
    });
    setLog((entries) => [{ id: ++entryIdRef.current, code, action, time }, ...entries].slice(0, 12));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (!startedRef.current) {
      startedRef.current = true;
      trackToolStart('keyboard-polling-rate-test', 'browser_keyboard_events_and_rollover');
    }

    if (event.repeat) {
      if (lastRepeatRef.current !== null) {
        const interval = event.timeStamp - lastRepeatRef.current;
        if (interval > 0 && interval < 1000) setRepeatIntervals((values) => [...values, interval].slice(-100));
      }
      lastRepeatRef.current = event.timeStamp;
      record(event.code, 'repeat', event.timeStamp);
      return;
    }

    lastRepeatRef.current = null;
    setActiveKeys((keys) => {
      if (keys.includes(event.code)) return keys;
      const next = [...keys, event.code];
      maxHeldRef.current = Math.max(maxHeldRef.current, next.length);
      setMaxSimultaneous((maximum) => Math.max(maximum, next.length));
      return next;
    });
    setSeenKeys((keys) => keys.includes(event.code) ? keys : [...keys, event.code]);
    record(event.code, 'down', event.timeStamp);
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    setActiveKeys((keys) => keys.filter((code) => code !== event.code));
    lastRepeatRef.current = null;
    record(event.code, 'up', event.timeStamp);
  };

  const reset = () => {
    setActiveKeys([]);
    setSeenKeys([]);
    setEventCount(0);
    setRepeatIntervals([]);
    setMaxSimultaneous(0);
    setLog([]);
    startedRef.current = false;
    completedRef.current = false;
    lastRepeatRef.current = null;
    maxHeldRef.current = 0;
  };

  return (
    <ToolPanel>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Keyboard Event & Rollover Lab</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">Click the board, then test WASD combinations, modifiers, or hold one key to inspect the repeat cadence delivered by your OS and browser.</p>
        </div>
        <button onClick={reset} className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800">Reset session</button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ToolStat label="Keys seen" value={seenKeys.length} detail="Unique browser key codes" tone="blue" />
        <ToolStat label="Max held together" value={maxSimultaneous || '—'} detail="Observed rollover in this session" tone="green" />
        <ToolStat label="Repeat cadence" value={repeatHz ? `${repeatHz.toFixed(1)} Hz` : '—'} detail={repeatIntervals.length ? `${repeatMs.toFixed(1)} ms median` : 'Hold one key'} tone="purple" />
        <ToolStat label="Events received" value={eventCount} detail="Key down, up and repeat" tone="amber" />
      </div>

      <div
        role="application"
        aria-label="Keyboard event test area"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={() => setActiveKeys([])}
        className="mt-6 rounded-2xl border-2 border-dashed border-blue-500/40 bg-gray-950/70 p-4 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 md:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-blue-300">Click here to focus, then press keys</p>
          <p className="text-xs text-gray-400">Nothing is sent to a server</p>
        </div>
        <div className="space-y-2 overflow-x-auto pb-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-400" role="region" tabIndex={0} aria-label="Scrollable keyboard layout">
          {KEY_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex min-w-max gap-1.5">
              {row.map((code) => {
                const isActive = activeSet.has(code);
                const wasSeen = seenSet.has(code);
                const wide = ['Backspace', 'Tab', 'CapsLock', 'Enter', 'ShiftLeft', 'ShiftRight', 'Space'].includes(code);
                return (
                  <div
                    key={code}
                    className={`flex h-11 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors ${wide ? code === 'Space' ? 'w-52' : 'w-20' : 'w-11'} ${isActive ? 'border-green-300 bg-green-500 text-gray-950 shadow-lg shadow-green-500/20' : wasSeen ? 'border-blue-500/60 bg-blue-500/15 text-blue-200' : 'border-gray-700 bg-gray-900 text-gray-300'}`}
                  >
                    {keyLabel(code)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="rounded-xl border border-gray-800 bg-gray-950/60 p-4">
          <h3 className="text-sm font-semibold text-white">How to test ghosting and rollover</h3>
          <ol className="mt-3 space-y-2 text-sm leading-6 text-gray-400">
            <li>1. Hold <strong className="text-gray-200">W + A + Shift + Space</strong>, a common CS2 movement combination.</li>
            <li>2. Confirm every held key turns green and remains visible.</li>
            <li>3. Add more keys one at a time. “Max held together” records the largest combination the browser actually received.</li>
            <li>4. A missing key can indicate matrix ghosting, but also test in another app before blaming hardware.</li>
          </ol>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-950/60 p-4">
          <h3 className="text-sm font-semibold text-white">Latest browser events</h3>
          <div className="mt-3 min-h-36 space-y-1 font-mono text-xs">
            {log.length ? log.map((entry) => (
              <div key={entry.id} className="flex justify-between gap-4 rounded bg-gray-900 px-2 py-1.5">
                <span className="text-gray-300">{entry.code}</span>
                <span className={entry.action === 'down' ? 'text-green-400' : entry.action === 'repeat' ? 'text-purple-400' : 'text-gray-500'}>{entry.action}</span>
              </div>
            )) : <p className="text-gray-400">Waiting for input…</p>}
          </div>
        </div>
      </div>

      {eventCount >= 20 ? (
        <div className="mt-5">
          <ToolAffiliateLink toolSlug="keyboard-polling-rate-test" query="gaming keyboard n-key rollover" label="Need to compare true rollover specifications?" placement="after_keyboard_result" description="This browser test shows received keys. Manufacturer documentation and independent hardware tests are still needed for USB polling and NKRO claims." />
        </div>
      ) : null}
    </ToolPanel>
  );
}

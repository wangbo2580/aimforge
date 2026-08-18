'use client';

import { useMemo, useRef, useState } from 'react';
import ToolAffiliateLink from '@/components/tools/ToolAffiliateLink';
import { RangeField, ToolPanel, ToolStat } from '@/components/tools/ToolControls';
import { trackToolComplete, trackToolStart } from '@/lib/tool-analytics';

const TOOL_SLUG = 'mouse-double-click-test';
const BUTTON_NAMES: Record<number, string> = { 0: 'Left', 1: 'Middle', 2: 'Right' };

interface ClickRecord {
  id: number;
  button: number;
  interval: number | null;
  suspicious: boolean;
}

export default function MouseDoubleClickTestClient() {
  const [threshold, setThreshold] = useState(80);
  const [records, setRecords] = useState<ClickRecord[]>([]);
  const [started, setStarted] = useState(false);
  const lastClickRef = useRef<Record<number, number>>({});
  const sequenceRef = useRef(0);

  const reset = (nextThreshold = threshold) => {
    setThreshold(nextThreshold);
    setRecords([]);
    setStarted(false);
    lastClickRef.current = {};
    sequenceRef.current = 0;
  };

  const recordClick = (button: number, time: number) => {
    if (!(button in BUTTON_NAMES)) return;
    if (!started) {
      setStarted(true);
      trackToolStart(TOOL_SLUG, 'pointer_down_intervals');
    }
    const previous = lastClickRef.current[button];
    const interval = previous === undefined ? null : time - previous;
    const suspicious = interval !== null && interval <= threshold;
    lastClickRef.current[button] = time;
    sequenceRef.current += 1;
    const record = { id: sequenceRef.current, button, interval, suspicious };
    setRecords((current) => {
      const next = [record, ...current].slice(0, 100);
      if (next.length === 20) {
        const hasSuspicious = next.some((item) => item.suspicious);
        trackToolComplete(TOOL_SLUG, hasSuspicious ? 'review' : 'clear', next.length);
      }
      return next;
    });
  };

  const stats = useMemo(() => {
    const counts = [0, 1, 2].map((button) => {
      const buttonRecords = records.filter((record) => record.button === button);
      const intervals = buttonRecords.flatMap((record) => record.interval === null ? [] : [record.interval]);
      return {
        button,
        count: buttonRecords.length,
        suspicious: buttonRecords.filter((record) => record.suspicious).length,
        shortest: intervals.length ? Math.min(...intervals) : null,
      };
    });
    return { counts, suspicious: records.filter((record) => record.suspicious).length };
  }, [records]);

  const enoughClicks = records.length >= 20;

  return (
    <ToolPanel>
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white">Unintended repeat-click check</h2>
            <p className="mt-2 text-sm leading-6 text-gray-400">Deliberately make slow, separate single clicks. The tool flags same-button events that arrive inside your selected threshold.</p>
          </div>
          <RangeField label="Suspicious interval threshold" value={threshold} onChange={(value) => reset(value)} min={40} max={200} step={10} valueLabel={`${threshold} ms`} />
          <div className="rounded-xl border border-gray-800 bg-gray-950/70 p-4 text-sm leading-6 text-gray-400">
            <p className="font-semibold text-gray-200">Test protocol</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Use normal single clicks, roughly one per second.</li>
              <li>Collect at least 20 clicks on the button you suspect.</li>
              <li>Repeat on another USB port or computer before blaming hardware.</li>
            </ol>
          </div>
          <button type="button" onClick={() => reset()} className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:border-gray-500 hover:text-white">Clear test</button>
        </div>

        <div>
          <div
            role="button"
            tabIndex={0}
            aria-label="Mouse click test area"
            onPointerDown={(event) => { event.preventDefault(); recordClick(event.button, event.timeStamp); }}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') recordClick(0, event.timeStamp); }}
            className="flex min-h-64 cursor-pointer select-none flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-700 bg-gray-950 p-6 text-center outline-none transition-colors hover:border-blue-500/70 active:bg-blue-500/10 focus-visible:border-blue-400"
          >
            <div className={`text-5xl font-black tabular-nums ${stats.suspicious ? 'text-amber-300' : 'text-white'}`}>{records.length}</div>
            <p className="mt-2 font-semibold text-gray-200">Click this area</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-gray-400">Left, middle, and right buttons are counted separately. Keyboard activation is recorded as a left click for accessibility testing.</p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {stats.counts.map((item) => (
              <ToolStat key={item.button} label={`${BUTTON_NAMES[item.button]} button`} value={item.count} detail={item.shortest === null ? 'No interval yet' : `${item.suspicious} flagged · min ${item.shortest.toFixed(0)} ms`} tone={item.suspicious ? 'amber' : 'green'} />
            ))}
          </div>
        </div>
      </div>

      {records.length > 0 ? (
        <div className="mt-7 border-t border-gray-800 pt-6">
          <div className={`rounded-xl border p-4 ${stats.suspicious ? 'border-amber-500/25 bg-amber-500/10' : enoughClicks ? 'border-green-500/25 bg-green-500/10' : 'border-gray-700 bg-gray-950'}`}>
            <h3 className="font-semibold text-white">{stats.suspicious ? `${stats.suspicious} suspicious repeat ${stats.suspicious === 1 ? 'event' : 'events'}` : enoughClicks ? 'No short repeat events in this sample' : 'Keep collecting deliberate single clicks'}</h3>
            <p className="mt-1 text-sm leading-6 text-gray-400">{stats.suspicious ? `A same-button event arrived within ${threshold} ms. Retest under the same protocol; intentional fast clicking and browser scheduling can also produce short intervals.` : enoughClicks ? `None of the recorded same-button intervals were at or below ${threshold} ms. This is useful evidence, but not a lifetime guarantee.` : `${20 - records.length} more clicks will complete the first sample.`}</p>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-120 text-left text-sm">
              <thead className="text-xs uppercase text-gray-500"><tr><th className="pb-2">Event</th><th className="pb-2">Button</th><th className="pb-2">Since previous</th><th className="pb-2">Assessment</th></tr></thead>
              <tbody className="divide-y divide-gray-800 text-gray-300">
                {records.slice(0, 12).map((record) => <tr key={record.id}><td className="py-3">#{record.id}</td><td className="py-3">{BUTTON_NAMES[record.button]}</td><td className="py-3">{record.interval === null ? 'First click' : `${record.interval.toFixed(0)} ms`}</td><td className={`py-3 font-semibold ${record.suspicious ? 'text-amber-300' : 'text-green-300'}`}>{record.suspicious ? 'Review' : 'Separated'}</td></tr>)}
              </tbody>
            </table>
          </div>

          {enoughClicks && stats.suspicious > 0 ? (
            <div className="mt-6">
              <ToolAffiliateLink toolSlug={TOOL_SLUG} query="reliable gaming mouse optical switches" label="Compare gaming mice with optical switches" placement="after_flagged_clicks" />
            </div>
          ) : null}
        </div>
      ) : null}
    </ToolPanel>
  );
}

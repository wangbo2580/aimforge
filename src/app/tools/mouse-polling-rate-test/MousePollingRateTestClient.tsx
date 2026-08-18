'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ToolAffiliateLink from '@/components/tools/ToolAffiliateLink';
import { RangeField, ToolPanel, ToolStat } from '@/components/tools/ToolControls';
import { median, percentile, standardDeviation } from '@/lib/tool-math';
import { trackToolComplete, trackToolStart } from '@/lib/tool-analytics';

const TOOL_SLUG = 'mouse-polling-rate-test';

interface Trial {
  hz: number;
  medianInterval: number;
  p95Interval: number;
  jitter: number;
  samples: number;
  dropouts: number;
  eventType: string;
}

function analyzeTrial(timestamps: number[], eventType: string): Trial | null {
  if (timestamps.length < 3) return null;
  const intervals = timestamps.slice(1).map((time, index) => time - timestamps[index]).filter((value) => value > 0);
  if (intervals.length < 2) return null;
  const elapsed = (timestamps.at(-1)! - timestamps[0]) / 1000;
  const middle = median(intervals);
  return {
    hz: elapsed > 0 ? intervals.length / elapsed : 0,
    medianInterval: middle,
    p95Interval: percentile(intervals, 0.95),
    jitter: standardDeviation(intervals),
    samples: timestamps.length,
    dropouts: intervals.filter((value) => value > middle * 2.5).length,
    eventType,
  };
}

function resultBucket(trial: Trial) {
  if (trial.samples < 50 || trial.hz < 100) return 'low' as const;
  if (trial.jitter > trial.medianInterval || trial.dropouts > Math.max(4, trial.samples * 0.04)) return 'review' as const;
  if (trial.hz >= 750) return 'high' as const;
  if (trial.hz >= 350) return 'medium' as const;
  return 'stable' as const;
}

export default function MousePollingRateTestClient() {
  const [duration, setDuration] = useState(5);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [liveSamples, setLiveSamples] = useState(0);
  const [trials, setTrials] = useState<Trial[]>([]);
  const [notice, setNotice] = useState('Move the mouse continuously in fast circles inside the test area.');
  const timestampsRef = useRef<number[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const eventTypeRef = useRef('pointermove');

  const finish = useCallback(() => {
    if (!startedAtRef.current) return;
    setRunning(false);
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    const trial = analyzeTrial(timestampsRef.current, eventTypeRef.current);
    startedAtRef.current = 0;
    if (document.pointerLockElement) document.exitPointerLock();
    if (!trial) {
      setNotice('Not enough movement events were captured. Try again and keep the mouse moving for the full test.');
      return;
    }
    setTrials((current) => [trial, ...current].slice(0, 3));
    setNotice('Trial complete. Repeat it twice before comparing the result with a mouse specification.');
    trackToolComplete(TOOL_SLUG, resultBucket(trial), trial.samples);
  }, []);

  useEffect(() => {
    if (!running) return;
    const eventName = 'onpointerrawupdate' in window ? 'pointerrawupdate' : 'pointermove';
    eventTypeRef.current = eventName;
    const record = (event: Event) => {
      const pointerEvent = event as PointerEvent;
      if (pointerEvent.movementX === 0 && pointerEvent.movementY === 0) return;
      timestampsRef.current.push(event.timeStamp);
    };
    window.addEventListener(eventName, record, { passive: true });
    return () => window.removeEventListener(eventName, record);
  }, [running]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
  }, []);

  const start = async (target: HTMLDivElement) => {
    timestampsRef.current = [];
    startedAtRef.current = performance.now();
    setElapsed(0);
    setLiveSamples(0);
    setRunning(true);
    setNotice('Testing now — keep the mouse moving until the timer ends. Press Esc to leave pointer lock.');
    trackToolStart(TOOL_SLUG, 'browser_pointer_events');

    try {
      await target.requestPointerLock({ unadjustedMovement: true });
    } catch {
      try {
        await target.requestPointerLock();
      } catch {
        setNotice('Pointer lock was unavailable. Keep the pointer inside the test area and continue moving.');
      }
    }

    timerRef.current = window.setInterval(() => {
      const nextElapsed = (performance.now() - startedAtRef.current) / 1000;
      setElapsed(nextElapsed);
      setLiveSamples(timestampsRef.current.length);
      if (nextElapsed >= duration) finish();
    }, 100);
  };

  const latest = trials[0];
  const trialSpread = useMemo(() => {
    if (trials.length < 2) return null;
    const rates = trials.map((trial) => trial.hz);
    return ((Math.max(...rates) - Math.min(...rates)) / median(rates)) * 100;
  }, [trials]);

  return (
    <ToolPanel>
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white">Browser mouse event test</h2>
            <p className="mt-2 text-sm leading-6 text-gray-400">This measures events delivered to this tab, not the USB descriptor reported by mouse firmware.</p>
          </div>
          <RangeField label="Test duration" value={duration} onChange={setDuration} min={3} max={10} step={1} valueLabel={`${duration} seconds`} />
          <div className="rounded-xl border border-gray-800 bg-gray-950/70 p-4 text-sm leading-6 text-gray-400">
            <p className="font-semibold text-gray-200">Before testing</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Close downloads and CPU-heavy tabs.</li>
              <li>Use quick, continuous circles instead of a slow straight line.</li>
              <li>Run three trials in the same browser.</li>
            </ol>
          </div>
        </div>

        <div>
          <div
            role="button"
            tabIndex={0}
            aria-label={running ? 'Mouse polling test running' : 'Start mouse polling test'}
            onClick={(event) => { if (!running) void start(event.currentTarget); }}
            onKeyDown={(event) => { if (!running && (event.key === 'Enter' || event.key === ' ')) void start(event.currentTarget); }}
            className={`flex min-h-64 cursor-crosshair select-none flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center outline-none transition-colors focus-visible:border-blue-400 ${running ? 'border-blue-400 bg-blue-500/10' : 'border-gray-700 bg-gray-950 hover:border-blue-500/70'}`}
          >
            <div className="text-5xl font-black tabular-nums text-white">{running ? `${Math.max(0, duration - elapsed).toFixed(1)}s` : latest ? `${Math.round(latest.hz)} Hz` : 'Start'}</div>
            <p className="mt-3 max-w-md text-sm leading-6 text-gray-400">{notice}</p>
            {running ? <p className="mt-3 text-xs text-blue-300">{liveSamples.toLocaleString()} movement events captured</p> : null}
          </div>

          {latest ? (
            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              <ToolStat label="Observed rate" value={`${Math.round(latest.hz)} Hz`} detail={latest.eventType} tone="blue" />
              <ToolStat label="Median gap" value={`${latest.medianInterval.toFixed(2)} ms`} detail={`${latest.samples} samples`} tone="green" />
              <ToolStat label="P95 gap" value={`${latest.p95Interval.toFixed(2)} ms`} detail="slower tail" tone="purple" />
              <ToolStat label="Timing jitter" value={`${latest.jitter.toFixed(2)} ms`} detail={`${latest.dropouts} large gaps`} tone={latest.dropouts > 4 ? 'amber' : 'green'} />
            </div>
          ) : null}
        </div>
      </div>

      {trials.length > 0 ? (
        <div className="mt-7 border-t border-gray-800 pt-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">Recent trials</h3>
              <p className="mt-1 text-sm text-gray-500">Compare repeats; a single peak is not a reliable polling-rate claim.</p>
            </div>
            {trialSpread !== null ? <span className="text-sm text-gray-400">Across-trial spread: <strong className={trialSpread > 15 ? 'text-amber-300' : 'text-green-300'}>{trialSpread.toFixed(1)}%</strong></span> : null}
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-130 text-left text-sm">
              <thead className="text-xs uppercase text-gray-500"><tr><th className="pb-2">Trial</th><th className="pb-2">Observed Hz</th><th className="pb-2">Median interval</th><th className="pb-2">Samples</th><th className="pb-2">Large gaps</th></tr></thead>
              <tbody className="divide-y divide-gray-800 text-gray-300">
                {trials.map((trial, index) => <tr key={`${trial.hz}-${index}`}><td className="py-3">#{trials.length - index}</td><td className="py-3 font-semibold text-white">{Math.round(trial.hz)}</td><td className="py-3">{trial.medianInterval.toFixed(2)} ms</td><td className="py-3">{trial.samples}</td><td className="py-3">{trial.dropouts}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="mt-6">
            <ToolAffiliateLink toolSlug={TOOL_SLUG} query="gaming mouse high polling rate" label="Compare high-polling gaming mice" placement="after_polling_results" />
          </div>
        </div>
      ) : null}
    </ToolPanel>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { median, relativeSpread } from '@/lib/tool-math';
import { trackToolComplete, trackToolStart } from '@/lib/tool-analytics';
import { NumberField, ToolPanel, ToolStat } from '@/components/tools/ToolControls';
import ToolAffiliateLink from '@/components/tools/ToolAffiliateLink';

type Unit = 'cm' | 'in';
type RawPointerElement = HTMLDivElement & {
  requestPointerLock(options?: { unadjustedMovement?: boolean }): Promise<void> | void;
};

export default function MouseDpiTestClient() {
  const targetRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(false);
  const totalXRef = useRef(0);
  const startedAtRef = useRef(0);
  const startedRef = useRef(false);
  const [unit, setUnit] = useState<Unit>('cm');
  const [distance, setDistance] = useState(5);
  const [active, setActive] = useState(false);
  const [displayDelta, setDisplayDelta] = useState(0);
  const [rawRequested, setRawRequested] = useState(false);
  const [trials, setTrials] = useState<number[]>([]);

  useEffect(() => {
    if (!active) return;
    activeRef.current = true;

    const handleMove = (event: MouseEvent) => {
      if (!activeRef.current) return;
      totalXRef.current += event.movementX;
    };
    const refresh = window.setInterval(() => setDisplayDelta(Math.abs(totalXRef.current)), 80);
    document.addEventListener('mousemove', handleMove);

    return () => {
      activeRef.current = false;
      window.clearInterval(refresh);
      document.removeEventListener('mousemove', handleMove);
    };
  }, [active]);

  const startTrial = async () => {
    totalXRef.current = 0;
    setDisplayDelta(0);
    setRawRequested(false);
    startedAtRef.current = performance.now();

    if (!startedRef.current) {
      startedRef.current = true;
      trackToolStart('mouse-dpi-test', 'physical_distance_pointer_movement');
    }

    const target = targetRef.current as RawPointerElement | null;
    if (target) {
      try {
        await target.requestPointerLock({ unadjustedMovement: true });
        setRawRequested(true);
      } catch {
        try {
          await target.requestPointerLock();
        } catch {
          // movementX still works while the pointer remains over the target.
        }
      }
    }
    setActive(true);
  };

  const finishTrial = () => {
    const inches = unit === 'cm' ? distance / 2.54 : distance;
    const pixels = Math.abs(totalXRef.current);
    const estimate = inches > 0 ? pixels / inches : 0;
    setActive(false);
    if (document.pointerLockElement) document.exitPointerLock();

    if (estimate >= 10 && performance.now() - startedAtRef.current >= 400) {
      const nextTrials = [...trials, Math.round(estimate)].slice(-5);
      setTrials(nextTrials);
      const bucket = nextTrials.length >= 3 && relativeSpread(nextTrials) <= 8 ? 'stable' : 'review';
      trackToolComplete('mouse-dpi-test', bucket, nextTrials.length);
    }
  };

  const result = median(trials);
  const spread = relativeSpread(trials);
  const confidence = trials.length < 3 ? 'Run 3 trials' : spread <= 8 ? 'Consistent' : spread <= 18 ? 'Mixed' : 'Recalibrate';

  return (
    <ToolPanel>
      <div className="grid gap-7 lg:grid-cols-[320px_1fr]">
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-white">Calibrate the movement</h2>
            <p className="mt-2 text-sm leading-6 text-gray-400">Place a ruler beside your mouse. Use a longer distance for a more stable estimate.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-950 p-1">
            {(['cm', 'in'] as Unit[]).map((option) => (
              <button key={option} onClick={() => setUnit(option)} className={`rounded-lg px-3 py-2 text-sm font-semibold ${unit === option ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                {option === 'cm' ? 'Centimeters' : 'Inches'}
              </button>
            ))}
          </div>
          <NumberField
            label="Physical mouse distance"
            value={distance}
            onChange={(value) => setDistance(Math.min(unit === 'cm' ? 30 : 12, Math.max(0, value)))}
            min={0.5}
            max={unit === 'cm' ? 30 : 12}
            step={0.1}
            suffix={unit}
            help="5–10 cm or 2–4 inches usually gives a better result than a tiny movement."
          />
          <ol className="space-y-2 text-sm leading-6 text-gray-400">
            <li><span className="mr-2 font-bold text-blue-400">1.</span>Put the mouse at the ruler&apos;s zero mark.</li>
            <li><span className="mr-2 font-bold text-blue-400">2.</span>Start, then move steadily to the right by exactly {distance} {unit}.</li>
            <li><span className="mr-2 font-bold text-blue-400">3.</span>Finish without reversing direction. Repeat three times.</li>
          </ol>
        </div>

        <div>
          <div
            ref={targetRef}
            className={`relative flex min-h-64 select-none flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-6 text-center transition-colors ${active ? 'border-green-400 bg-green-500/10' : 'border-blue-500/40 bg-blue-500/5'}`}
          >
            <div className="pointer-events-none absolute inset-x-8 top-1/2 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />
            <div className="relative z-10">
              <p className={`text-sm font-semibold uppercase tracking-wide ${active ? 'text-green-300' : 'text-blue-300'}`}>
                {active ? 'Measurement active' : 'Ready for a trial'}
              </p>
              <p className="mt-3 text-4xl font-bold tabular-nums text-white">{displayDelta.toFixed(0)} <span className="text-base font-normal text-gray-500">browser units</span></p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-400">
                {active ? 'Move the mouse the exact ruler distance, then press Finish. Press Esc if pointer lock feels wrong.' : 'Starting may hide and lock the pointer so the screen edge does not cut off the sample.'}
              </p>
              <button
                onClick={active ? finishTrial : startTrial}
                className={`mt-5 min-w-44 rounded-xl px-5 py-3 font-semibold text-white ${active ? 'bg-green-600 hover:bg-green-500' : 'bg-blue-600 hover:bg-blue-500'}`}
              >
                {active ? 'Finish this trial' : 'Start measurement'}
              </button>
              {active ? <p className="mt-2 text-xs text-gray-500">Mode: {rawRequested ? 'unadjusted movement requested' : 'standard browser movement'}</p> : null}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <ToolStat label="Median estimate" value={trials.length ? `${Math.round(result)} DPI` : '—'} detail={`${trials.length}/3 recommended trials`} tone="green" />
            <ToolStat label="Trial spread" value={trials.length >= 2 ? `${spread.toFixed(1)}%` : '—'} detail="Lower is more repeatable" tone={spread <= 8 ? 'blue' : 'amber'} />
            <ToolStat label="Confidence" value={confidence} detail="Measurement repeatability only" tone={confidence === 'Consistent' ? 'green' : 'amber'} />
          </div>

          {trials.length ? (
            <div className="mt-4 rounded-xl border border-gray-800 bg-gray-950/70 p-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-semibold text-white">Recent trials</p>
                <button onClick={() => setTrials([])} className="text-xs text-gray-500 hover:text-white">Reset</button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {trials.map((trial, index) => <span key={`${trial}-${index}`} className="rounded-full bg-gray-800 px-3 py-1 text-sm tabular-nums text-gray-300">#{index + 1}: {trial} DPI</span>)}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href="/tools/edpi-calculator" className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-500">Use this in the eDPI calculator</Link>
              </div>
            </div>
          ) : null}

          {trials.length >= 3 && spread > 18 ? (
            <div className="mt-4">
              <ToolAffiliateLink toolSlug="mouse-dpi-test" query="gaming mouse accurate sensor" label="Large variation can also come from scaling, acceleration, or technique" placement="high_variation_result" description="Recheck OS acceleration and repeat the ruler method before considering a replacement mouse." />
            </div>
          ) : null}
        </div>
      </div>
    </ToolPanel>
  );
}

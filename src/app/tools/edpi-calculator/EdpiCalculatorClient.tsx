'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { calculateCm360 } from '@/lib/sensitivity-converter';
import { trackToolComplete, trackToolCopy, trackToolStart } from '@/lib/tool-analytics';
import { NumberField, ToolPanel, ToolStat } from '@/components/tools/ToolControls';

export interface EdpiBenchmark {
  slug: string;
  name: string;
  dpi: number;
  sensitivity: number;
  edpi: number;
  lastUpdated?: string;
}

function formatOrdinal(value: number) {
  const remainder100 = value % 100;
  if (remainder100 >= 11 && remainder100 <= 13) return `${value}th`;
  if (value % 10 === 1) return `${value}st`;
  if (value % 10 === 2) return `${value}nd`;
  if (value % 10 === 3) return `${value}rd`;
  return `${value}th`;
}

export default function EdpiCalculatorClient({ benchmarks }: { benchmarks: EdpiBenchmark[] }) {
  const [dpi, setDpi] = useState(800);
  const [sensitivity, setSensitivity] = useState(1.0);
  const [targetEdpi, setTargetEdpi] = useState(800);
  const [copied, setCopied] = useState(false);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  const edpi = Math.max(0, dpi) * Math.max(0, sensitivity);
  const cm360 = dpi > 0 && sensitivity > 0 ? calculateCm360(sensitivity, dpi, 'cs2') : 0;
  const targetSensitivity = dpi > 0 ? targetEdpi / dpi : 0;

  const sortedEdpis = useMemo(
    () => benchmarks.map((player) => player.edpi).sort((a, b) => a - b),
    [benchmarks],
  );
  const percentileRank = sortedEdpis.length > 0
    ? Math.round((sortedEdpis.filter((value) => value <= edpi).length / sortedEdpis.length) * 100)
    : 0;
  const nearest = useMemo(
    () => [...benchmarks]
      .sort((a, b) => Math.abs(a.edpi - edpi) - Math.abs(b.edpi - edpi))
      .slice(0, 3),
    [benchmarks, edpi],
  );

  const markInteraction = (nextEdpi: number) => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackToolStart('edpi-calculator', 'dpi_times_sensitivity');
    }
    if (!completedRef.current) {
      completedRef.current = true;
      const bucket = nextEdpi < 600 ? 'low' : nextEdpi <= 1200 ? 'medium' : 'high';
      trackToolComplete('edpi-calculator', bucket);
    }
  };

  const updateDpi = (value: number) => {
    const nextDpi = Math.min(32000, Math.max(0, value));
    setDpi(nextDpi);
    markInteraction(nextDpi * sensitivity);
  };
  const updateSensitivity = (value: number) => {
    const nextSensitivity = Math.min(20, Math.max(0, value));
    setSensitivity(nextSensitivity);
    markInteraction(dpi * nextSensitivity);
  };

  const copySetup = async () => {
    const output = `CS2 sensitivity ${sensitivity} @ ${dpi} DPI = ${Math.round(edpi)} eDPI (${cm360.toFixed(1)} cm/360)`;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    trackToolCopy('edpi-calculator', 'setup_summary');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <ToolPanel>
      <div className="grid gap-7 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="text-xl font-bold text-white">Your CS2 setup</h2>
          <p className="mt-2 text-sm leading-6 text-gray-400">
            Enter the DPI from your mouse software and the sensitivity shown in CS2.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <NumberField
              label="Mouse DPI"
              value={dpi}
              onChange={updateDpi}
              min={1}
              max={32000}
              suffix="DPI"
              help="Use the active DPI stage, not the mouse's advertised maximum."
            />
            <NumberField
              label="CS2 sensitivity"
              value={sensitivity}
              onChange={updateSensitivity}
              min={0.01}
              max={20}
              step={0.01}
              help="Settings → Keyboard / Mouse → Mouse Sensitivity."
            />
          </div>

          <div className="mt-7 rounded-xl border border-gray-800 bg-gray-950/80 p-4">
            <p className="text-sm font-semibold text-gray-200">Reverse calculator</p>
            <p className="mt-1 text-xs leading-5 text-gray-500">Choose a target eDPI to see the matching CS2 sensitivity at your current DPI.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <NumberField label="Target eDPI" value={targetEdpi} onChange={(value) => setTargetEdpi(Math.min(10000, Math.max(0, value)))} min={1} max={10000} />
              <div className="rounded-xl border border-purple-500/25 bg-purple-500/10 p-4">
                <p className="text-xs uppercase tracking-wide text-purple-300">Set CS2 sensitivity to</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-white">{targetSensitivity.toFixed(3)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-br from-blue-500/15 to-purple-500/10 p-5 md:p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Calculated result</p>
          <div className="mt-2 flex flex-wrap items-end gap-x-3 gap-y-1">
            <p className="text-5xl font-bold tabular-nums text-white">{Math.round(edpi)}</p>
            <p className="pb-1 text-lg text-gray-400">eDPI</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-gray-400">
            Formula: {dpi} DPI × {sensitivity} sensitivity. This is a comparison number, not a recommendation.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ToolStat label="Physical turn distance" value={`${cm360.toFixed(1)} cm`} detail="Approximate cm per 360° in CS2" tone="green" />
            <ToolStat label="Pro snapshot percentile" value={formatOrdinal(percentileRank)} detail={`Compared with ${benchmarks.length} profiles on this site`} tone="purple" />
          </div>

          <div className="mt-5 rounded-xl border border-gray-700 bg-gray-950/70 p-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-white">Closest pro database entries</p>
              <Link href="/pro" className="text-xs text-blue-400 hover:underline">View all</Link>
            </div>
            <div className="mt-3 space-y-2">
              {nearest.map((player) => (
                <Link key={player.slug} href={`/pro/${player.slug}`} className="flex items-center justify-between rounded-lg bg-gray-900 px-3 py-2 text-sm hover:bg-gray-800">
                  <span className="font-medium text-white">{player.name}</span>
                  <span className="tabular-nums text-gray-400">{player.edpi} eDPI</span>
                </Link>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-4 text-gray-400">Player settings are a dated reference snapshot and can change. Open a profile to check its last-reviewed context.</p>
          </div>

          <button onClick={copySetup} className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-500">
            {copied ? 'Copied setup summary' : 'Copy setup summary'}
          </button>
        </div>
      </div>
    </ToolPanel>
  );
}

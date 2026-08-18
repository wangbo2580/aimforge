import type { ReactNode } from 'react';

export function ToolPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-gray-800 bg-gray-900/80 p-5 shadow-2xl shadow-black/20 md:p-7 ${className}`}>
      {children}
    </div>
  );
}

export function ToolStat({
  label,
  value,
  detail,
  tone = 'blue',
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: 'blue' | 'green' | 'amber' | 'purple' | 'red';
}) {
  const tones = {
    blue: 'border-blue-500/25 bg-blue-500/10 text-blue-300',
    green: 'border-green-500/25 bg-green-500/10 text-green-300',
    amber: 'border-amber-500/25 bg-amber-500/10 text-amber-300',
    purple: 'border-purple-500/25 bg-purple-500/10 text-purple-300',
    red: 'border-red-500/25 bg-red-500/10 text-red-300',
  };

  return (
    <div className={`rounded-xl border p-4 ${tones[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-75">{label}</p>
      <div className="mt-1 text-2xl font-bold tabular-nums text-white">{value}</div>
      {detail ? <p className="mt-1 text-xs opacity-75">{detail}</p> : null}
    </div>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
  help,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  help?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-gray-200">{label}</span>
      <div className="mt-2 flex items-center rounded-xl border border-gray-700 bg-gray-950 focus-within:border-blue-500">
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={Number.isFinite(value) ? value : ''}
          onChange={(event) => onChange(Number(event.target.value))}
          className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-lg font-semibold text-white outline-none"
        />
        {suffix ? <span className="pr-4 text-sm text-gray-500">{suffix}</span> : null}
      </div>
      {help ? <span className="mt-2 block text-xs leading-5 text-gray-500">{help}</span> : null}
    </label>
  );
}

export function RangeField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  valueLabel,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  valueLabel?: string;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-4 text-sm text-gray-300">
        <span>{label}</span>
        <span className="font-semibold tabular-nums text-white">{valueLabel ?? value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 w-full accent-blue-500"
      />
      <span className="mt-1 flex justify-between text-xs text-gray-400"><span>{min}</span><span>{max}</span></span>
    </label>
  );
}

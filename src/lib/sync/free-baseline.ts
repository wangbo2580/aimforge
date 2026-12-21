// The free baseline is three records per mode, not the last three events.
// Keep the latest useful comparison group, with an earlier day where possible.
export const PER_MODE_LIMIT = 3;
export const BASELINE_LIMIT = 3 * PER_MODE_LIMIT;

type Row = {
  training_type?: string | null;
  performed_at: string;
  client_run_id: string;
  run_validity: string | null;
  comparison_key: string | null;
  sensitivity_dpi: number | null;
  scoring_version: string | null;
};

export function selectBaseline<T extends Row>(input: readonly T[]): T[] {
  const ordered = [...input].filter(row => Number.isFinite(Date.parse(row.performed_at)))
    .sort((a,b) => Date.parse(b.performed_at) - Date.parse(a.performed_at) ||
      b.client_run_id.localeCompare(a.client_run_id));
  const chosen = new Set<T>();
  for (const mode of ['gridshot','tracking','flicking']) {
    const rows = ordered.filter(r => r.training_type === mode);
    const valid = rows.filter(r => r.run_validity === 'valid' && r.comparison_key && r.sensitivity_dpi);
    const anchor = valid.find(r => r.scoring_version === mode + '-v2') ?? valid[0] ?? rows[0];
    if (!anchor) continue;
    const group = valid.filter(r => r.comparison_key === anchor.comparison_key &&
      r.sensitivity_dpi === anchor.sensitivity_dpi && r.scoring_version === anchor.scoring_version);
    const day = (row: T) => new Date(row.performed_at).toISOString().slice(0,10);
    const previousDay = group.find(r => day(r) !== day(anchor));
    const keep = new Map<string,T>();
    for (const row of [anchor, previousDay, ...group, ...valid, ...rows]) {
      if (row && !keep.has(row.client_run_id)) keep.set(row.client_run_id, row);
      if (keep.size === PER_MODE_LIMIT) break;
    }
    keep.forEach(r => chosen.add(r));
  }
  return ordered.filter(r => chosen.has(r));
}

// Old history may have relied on engine defaults. Only recover them when
// the recorded version and comparison key independently agree.
export function recordedLifetime(mode: string | null | undefined, value: number | null | undefined,
  engine: string | null | undefined, score: string | null | undefined, key: string | null | undefined) {
  if (value != null) return value;
  if (mode !== 'gridshot' && mode !== 'flicking') return null;
  const ms = mode === 'gridshot' ? 3000 : 2000;
  if (engine !== 'angular-v2' || (score !== mode+'-v1' && score !== mode+'-v2') ||
      !key?.startsWith(mode+'|') || !key.includes('|engine:'+engine+'|score:'+score+'|') ||
      !key.endsWith('|lifetime:'+ms)) return null;
  return ms;
}

// Minimize what leaves the browser. The API independently enforces the same limit.
type LocalRun = {
  timestamp: number;
  trainingType: string;
  runValidity?: string;
  comparisonKey?: string;
  sensitivityProfile?: { dpi?: number };
  scoringVersion?: string;
};

export function localBaseline<T extends LocalRun>(history: readonly T[], perMode: boolean): T[] {
  const latest = Date.now() + 5 * 60 * 1000;
  const rows = history.filter(run => run && Number.isFinite(run.timestamp) &&
    run.timestamp >= Date.UTC(2020, 0, 1) && run.timestamp <= latest &&
    ['gridshot', 'tracking', 'flicking'].includes(run.trainingType));
  if (!perMode) return rows.sort((a,b) => b.timestamp - a.timestamp).slice(0, PER_MODE_LIMIT);
  return selectBaseline(rows.map(run => ({
    run,
    client_run_id: String(run.timestamp),
    performed_at: new Date(run.timestamp).toISOString(),
    training_type: run.trainingType,
    run_validity: run.runValidity ?? null,
    comparison_key: run.comparisonKey ?? null,
    scoring_version: run.scoringVersion ?? null,
    sensitivity_dpi: run.sensitivityProfile?.dpi ?? null,
  }))).map(row => row.run);
}

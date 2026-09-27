import type { ProgramTask } from './personal-program';

// UTC matches the server's task-credit contract. Never turn an overdue row
// into today's task: that requires the explicit reschedule action.
export function programNextAction(tasks: ProgramTask[], finished: boolean, now = Date.now()) {
  const today = new Date(now).toISOString().slice(0, 10);
  if (finished) return { state: 'review' as const, task: null };
  const pending = tasks.filter(t => t.kind !== 'rest' && t.completed < t.required)
    .sort((a, b) => a.date.localeCompare(b.date));
  const current = pending.find(t => t.date === today);
  if (current) return { state: 'train' as const, task: current };
  if (pending.some(t => t.date < today)) return { state: 'missed' as const, task: null };
  const next = pending.find(t => t.date > today);
  if (next) return { state: 'scheduled' as const, task: next };
  return { state: 'complete' as const, task: null };
}

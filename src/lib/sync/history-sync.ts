import { localBaseline } from './free-baseline';
import { PER_MODE_CONSENT_KEY } from './preference';
// 读取本地训练历史（zustand persist）并 POST 到 /api/sync/runs。登录后调用。

export type SyncResult = {
  synced: number;
  existing: number;
  failed: number;
  cloudTotal: number;
  scope: 'baseline' | 'full_history';
  limit: number;
} | { error: string };

export async function syncLocalHistory(isPro: boolean): Promise<SyncResult> {
  try {
    const raw = localStorage.getItem('aimforge-storage');
    if (!raw) return { synced: 0, existing: 0, failed: 0, cloudTotal: 0, scope: 'baseline', limit: 3 };
    const parsed = JSON.parse(raw);
    // zustand persist 结构：{ state: { trainingHistory: [...] }, version }
    const history = parsed?.state?.trainingHistory ?? [];
    if (!Array.isArray(history) || history.length === 0) return { synced: 0, existing: 0, failed: 0, cloudTotal: 0, scope: 'baseline', limit: 3 };

    const baselineScope = localStorage.getItem(PER_MODE_CONSENT_KEY);
    const runs = isPro ? history : localBaseline(history, baselineScope === 'per-mode');
    const res = await fetch('/api/sync/runs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ runs, baselineScope }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { error: data?.error ?? `sync failed: ${res.status}` };
    }
    return await res.json();
  } catch (e) {
    return { error: String(e) };
  }
}

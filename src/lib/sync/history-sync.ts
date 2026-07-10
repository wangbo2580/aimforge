// 读取本地训练历史（zustand persist）并 POST 到 /api/sync/runs。登录后调用。

export type SyncResult = { synced: number } | { error: string };

export async function syncLocalHistory(): Promise<SyncResult> {
  try {
    const raw = localStorage.getItem('aimforge-storage');
    if (!raw) return { synced: 0 };
    const parsed = JSON.parse(raw);
    // zustand persist 结构：{ state: { trainingHistory: [...] }, version }
    const history = parsed?.state?.trainingHistory ?? [];
    if (!Array.isArray(history) || history.length === 0) return { synced: 0 };

    const res = await fetch('/api/sync/runs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ runs: history }),
    });
    if (!res.ok) return { error: `sync failed: ${res.status}` };
    return await res.json();
  } catch (e) {
    return { error: String(e) };
  }
}

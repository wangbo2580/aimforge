import CopyButton from '@/components/ui/CopyButton';

export default function PracticeWorksheet({kind, zh}: {kind: 'aim' | 'prefire'; zh: boolean}) {
  const lines = zh
    ? ['私人地图练习记录', '日期 / CS2 版本：', '地图 / Workshop ID：', '武器 / DPI / 灵敏度 / 分辨率：', '起点与练习设置：', kind === 'aim' ? '任务：单发停稳后射击' : '任务：固定路线，先报位置再清角', kind === 'aim' ? '第一轮抢枪或修正的观察：' : '第一轮遗漏的位置：', '只调整的一项：', '原条件复练的观察：', '下次保持的条件：', '下次日期：']
    : ['Private-map practice record', 'Date / CS2 build:', 'Map / Workshop ID:', 'Weapon / DPI / sensitivity / resolution:', 'Starting position and settings:', kind === 'aim' ? 'Task: settle before each single shot' : 'Task: fixed route; name each position before clearing', kind === 'aim' ? 'First-pass rushed shots or corrections observed:' : 'Positions missed on first pass:', 'One variable changed:', 'Original-condition retest observations:', 'Conditions to retain next time:', 'Next session date:'];
  const template = lines.join('\n');
  return <section className="space-y-3 rounded-xl border border-blue-500/30 p-5">
    <h2 className="text-xl font-bold text-white">{zh ? '带进游戏的练习记录模板' : 'Take a practice worksheet into CS2'}</h2>
    <p>{zh ? '复制到自己的笔记。只记录实际观察，不上传游戏数据，也不将手记当成自动测量或已证实的进步。下次用相同条件复练。' : 'Copy into your own notes. Record observations, not invented scores. This does not upload game data or turn manual notes into automatic measurement or proven improvement. Repeat under matching conditions next time.'}</p>
    <pre className="whitespace-pre-wrap rounded-lg bg-gray-950 p-4 text-sm text-gray-300">{template}</pre>
    <CopyButton text={template} label={zh ? '复制记录模板' : 'Copy worksheet'} trackingEvent="practice_worksheet_copy" trackingParams={{source: 'maps_' + kind, task: kind}} />
  </section>;
}

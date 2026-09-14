'use client';

import { useState } from 'react';
import { buildPracticeConfig, PRACTICE_PRESETS, type PracticePreset } from '@/lib/practice-config';
import { trackEvent } from '@/lib/analytics';
import Link from 'next/link';

export default function PracticeConfigWorkbench({ zh }: { zh: boolean }) {
  const [preset, setPreset] = useState<PracticePreset>('combined');
  const [restart, setRestart] = useState(false);
  const [status, setStatus] = useState('');
  const config = buildPracticeConfig(preset, restart);
  const labels = zh ? { aim: '弹着点练习', grenades: '投掷物练习', combined: '组合练习' } : { aim: 'Impact feedback', grenades: 'Grenade practice', combined: 'Combined practice' };
  async function copy(text: string, kind: 'setup' | 'disable') {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(zh ? '已复制。请在私人服务器中运行。' : 'Copied. Run only on your private server.');
      trackEvent('copy_command', { command: `practice-config-${kind}`, preset, config_version: 'v1' });
    } catch {
      setStatus(zh ? '无法访问剪贴板，请手动选择下方代码复制，或下载文件。' : 'Clipboard unavailable. Select the code to copy manually, or download the file.');
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([config.setup], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = config.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus(zh ? '已请求下载；请确认浏览器保存了 .cfg 文件。' : 'Download requested; check that your browser saved the .cfg file.');
    trackEvent('practice_config_download', { preset, config_version: 'v1' });
  }
  const button = 'rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
  return <div className="mt-5 space-y-5">
    <section id="smoke-practice-workflow" className="scroll-mt-24 rounded-lg border border-gray-700 p-4 space-y-3"><h3 className="font-bold text-white">{zh?'烟雾练习：先确认配置生效，再练一个落点':'Smoke practice: verify the setup, then repeat one landing'}</h3><ol className="list-decimal space-y-2 pl-5 text-sm text-gray-300"><li>{zh?'进入你控制的私人练习环境，选择下方“投掷物练习”，保留原配置备份。':'Open a private practice environment you control, select Grenade practice below, and keep a backup of your original settings.'}</li><li>{zh?'应用后先投掷一次，检查预览是否出现；指令报错时先核对原始错误，不要把复制成功当成游戏内生效。':'After applying, throw once and check the preview. If a command errors, inspect that exact error; a successful copy is not in-game verification.'}</li><li>{zh?'固定起点和一个目标落点，重复五次，记录自己观察到的结果；不要把练习辅助带进官方匹配。':'Fix one starting point and landing goal, repeat five throws, and note what you observed. Do not use practice-only helpers in official matchmaking.'}</li><li>{zh?'结束后使用关闭辅助代码，恢复个人配置请用备份。此工具不提供经过实测的烟雾点位，也不自动验证命中。':'Finish with the disable block; restore personal values from your backup. This tool does not supply game-tested lineups or automatically verify landings.'}</li></ol><Link className="text-blue-400 underline text-sm" href="/commands/config-troubleshooter">{zh?'autoexec 没生效？按文件、指令、覆盖三层排查':'Autoexec not working? Separate file loading, command errors and later overrides'}</Link></section>
    <label className="block text-sm text-gray-200">{zh ? '选择练习目的' : 'Choose your practice task'}
      <select value={preset} onChange={event => { setPreset(event.target.value as PracticePreset); setStatus(''); }} className="mt-2 block w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-white">
        {PRACTICE_PRESETS.map(item => <option key={item} value={item}>{labels[item]}</option>)}
      </select>
    </label>
    <label className="flex items-start gap-3 text-sm text-gray-300"><input type="checkbox" checked={restart} onChange={event => { setRestart(event.target.checked); setStatus(''); }} className="mt-1" />{zh ? '同时结束热身并重开当前回合（会中断当前练习，默认关闭）' : 'Also end warmup and restart the current round (interrupts practice; off by default)'}</label>
    <p className="text-sm text-amber-200">{zh ? '先备份配置。只用于你控制的私人服务器；不会载入地图、给予权限或修改按键。未在当前游戏客户端逐项实测。' : 'Back up your config first. Private servers you control only: this does not load a map, grant permissions or change bindings. Not individually tested in the current game client.'}</p>
    <pre aria-label={zh ? '生成的训练配置' : 'Generated practice config'} tabIndex={0} className="overflow-x-auto rounded-lg border border-gray-700 bg-gray-950 p-4 text-sm text-green-300">{config.setup}</pre>
    <div className="flex flex-wrap gap-3"><button type="button" className={button} onClick={() => copy(config.setup, 'setup')}>{zh ? '复制配置' : 'Copy config'}</button><button type="button" className={button} onClick={download}>{zh ? '下载 .cfg' : 'Download .cfg'}</button></div>
    <p role="status" aria-live="polite" className="min-h-6 text-sm text-gray-300">{status}</p>
    <details className="rounded-lg border border-gray-700 p-4"><summary className="cursor-pointer font-semibold text-white">{zh ? '如何使用、排错和关闭辅助功能' : 'Apply, troubleshoot and disable helpers'}</summary>
      <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-gray-300">
        <li>{zh ? '进入自己的私人练习地图，启用开发者控制台。复制代码后粘贴执行；不要在官方匹配中尝试。' : 'Open your own private practice map and enable the developer console. Paste the copied code there, not in official matchmaking.'}</li>
        <li>{zh ? '若使用下载文件：Steam → CS2 → 管理 → 浏览本地文件，放入 game/csgo/cfg。不要覆盖已有同名文件，先备份。' : 'For a downloaded file: Steam → CS2 → Manage → Browse local files, then use game/csgo/cfg. Back up any existing same-name file before replacing it.'} <code>{`exec ${config.filename.replace('.cfg', '')}`}</code></li>
        <li>{zh ? 'exec 找不到文件：检查实际扩展名是否为 .cfg 而非 .cfg.txt。权限或指令报错：确认在自己控制的服务器，保留原始错误；不要尝试绕过服务器限制。' : 'If exec cannot find the file, check for a hidden .txt extension. For permission or command errors, confirm server ownership and keep the original error; do not bypass server restrictions.'}</li>
        <li>{zh ? '下方代码只关闭辅助功能，不会恢复你之前的自定义值或撤销回合重启。恢复个人设置请使用自己的备份。' : 'The block below disables helpers; it cannot restore your previous custom values or undo a round restart. Restore personal settings from your own backup.'}</li>
      </ol>
      <pre tabIndex={0} className="my-4 overflow-x-auto rounded-lg bg-gray-950 p-4 text-sm text-green-300">{config.disable}</pre>
      <button type="button" className={button} onClick={() => copy(config.disable, 'disable')}>{zh ? '复制关闭代码' : 'Copy disable block'}</button>
    </details>
  </div>;
}

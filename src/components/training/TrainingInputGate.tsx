'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { readTrainingCapability, type TrainingCapability } from '@/lib/training-capability';
import { trackEvent } from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';

export default function TrainingInputGate({ mode }: { mode: string }) {
  const [capability, setCapability] = useState<TrainingCapability>('mouse-ready');
  const [copied, setCopied] = useState<'idle'|'copied'|'error'>('idle');
  const observed = useRef(new Set<string>());
  const { locale } = useI18n();
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;
  useEffect(() => {
    const fine = window.matchMedia('(any-pointer: fine)');
    const coarse = window.matchMedia('(any-pointer: coarse)');
    const check = () => {
      const next = readTrainingCapability();
      setCapability(next);
      if (next !== 'mouse-ready' && !observed.current.has(next)) {
        observed.current.add(next);
        trackEvent('training_input_unavailable', { mode, capability: next, measurement_version: 'pointer_lock_v3' });
      }
    };
    const timer = window.setTimeout(check, 0);
    fine.addEventListener('change', check);
    coarse.addEventListener('change', check);
    return () => { window.clearTimeout(timer); fine.removeEventListener('change', check); coarse.removeEventListener('change', check); };
  }, [mode]);
  if (capability === 'mouse-ready') return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/play/${mode}`);
      setCopied('copied');
      trackEvent('training_desktop_link_copy', { mode, capability, measurement_version: 'pointer_lock_v3' });
    } catch { setCopied('error'); }
  };
  return <section className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-gray-950/95 p-5" aria-label={text('Mouse input requirements', '鼠标输入要求')}>
    <div className="my-auto max-w-lg space-y-4 rounded-xl border border-amber-400/30 bg-gray-900 p-6">
      <h2 className="text-xl font-bold text-white">{text('Open this drill with a desktop mouse', '请使用桌面鼠标打开训练')}</h2>
      <p className="text-sm leading-6 text-gray-300">{capability === 'touch-only'
        ? text('This device currently reports touch-only input. This trainer measures mouse movement, not touch aiming. No failed training attempt has been recorded.', '当前设备只报告触控输入。本训练测量鼠标移动，不支持触控瞄准；这不会被记为训练失败。')
        : text('Mouse capture is unavailable in this browser. Open the link in a desktop browser with Pointer Lock support. This is a capability limit, not a poor training result.', '当前浏览器没有鼠标锁定功能。请在支持 Pointer Lock 的桌面浏览器打开链接。这是能力限制，不是训练表现差。')}</p>
      <button type="button" onClick={copy} className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-500">{text('Copy desktop drill link', '复制桌面训练链接')}</button>
      <p role="status" className="text-sm text-gray-300">{copied === 'copied' ? text('Link copied. Your local history stays on this device.', '链接已复制。本地历史仍保留在当前设备。') : copied === 'error' ? text('Copy was blocked. Use your browser share menu.', '复制受限，请使用浏览器分享菜单。') : text('Connecting a mouse updates this check automatically if the browser supports it.', '浏览器支持时，连接鼠标后会自动重新检查。')}</p>
      <div className="flex flex-wrap gap-4 text-sm text-blue-300"><Link href="/maps">{text('Browse map practice', '浏览地图练习')}</Link><Link href="/tools/viewmodel-generator">{text('Use configuration tools', '使用配置工具')}</Link></div>
    </div>
  </section>;
}

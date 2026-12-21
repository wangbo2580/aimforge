'use client';

import AuthButton from '@/components/auth/AuthButton';
import type { AuthIntent } from '@/lib/auth-flow';
import { useI18n } from '@/lib/i18n';

interface AuthEntryContentProps {
  variant: 'login' | 'account';
  source: string;
  intent: AuthIntent;
  nextPath: string;
}

export default function AuthEntryContent({
  variant,
  source,
  intent,
  nextPath,
}: AuthEntryContentProps) {
  const { locale } = useI18n();
  const zh = locale === 'zh';

  if (variant === 'account') {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="mb-4 text-2xl font-bold text-white">
          {zh ? '使用 Google 登录' : 'Sign in with Google'}
        </h1>
        <p className="mb-3 leading-7 text-gray-400">
          {zh
            ? '核心训练无需账号。Google 是目前唯一的登录方式；只有你主动保存基线时，免费账号才会保留每种模式至多 3 次训练。'
            : 'Core training works without an account. Google is the only sign-in method; a free account keeps up to three runs per mode only when you choose to save a baseline.'}
        </p>
        <p className="mb-6 text-sm leading-6 text-gray-500">
          {zh
            ? 'Pro 提供完整跨设备历史、长期趋势、个性化计划、每周报告和无广告体验。'
            : 'Pro adds complete cross-device history, long-term trends, personal plans, weekly reports, and an ad-free site.'}
        </p>
        <AuthButton
          source={source}
          intent={intent}
          nextPath={nextPath}
          label={{ en: 'Continue with Google', zh: '使用 Google 继续' }}
        />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <section className="rounded-2xl border border-blue-500/30 bg-gray-900 p-7 shadow-2xl shadow-black/30">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
          {zh ? '可选的账号基线' : 'Optional account baseline'}
        </p>
        <h1 className="mt-3 text-3xl font-black text-white">
          {zh ? '保存这次成绩，下次直接比较。' : 'Keep this result. Compare the next one.'}
        </h1>
        <p className="mt-3 leading-7 text-gray-300">
          {zh
            ? '核心训练无需账号。如果你选择保存这次成绩，请使用 Google（目前唯一的登录方式）继续；免费账号会把你主动保存的每种模式至多 3 次训练作为基线。'
            : 'Core training works without an account. If you choose to save this result, continue with Google, our only sign-in method; a free account keeps up to three runs per mode as a baseline.'}
        </p>
        <ul className="mt-5 space-y-2 text-sm text-gray-300">
          <li>• {zh ? '训练与本地记录默认留在当前浏览器。' : 'Training and local records stay in this browser by default.'}</li>
          <li>• {zh ? '是否保存到账号由你主动决定。' : 'You decide when a result is saved to your account.'}</li>
          <li>• {zh ? 'Pro 提供完整跨设备历史、长期趋势、计划、每周报告和无广告体验。' : 'Pro adds complete cross-device history, long-term trends, plans, weekly reports, and an ad-free site.'}</li>
        </ul>
        <div className="mt-7">
          <AuthButton
            source={source}
            intent={intent}
            nextPath={nextPath}
            label={{ en: 'Continue with Google', zh: '使用 Google 继续' }}
            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60"
          />
        </div>
        <p className="mt-4 text-center text-xs leading-5 text-gray-500">
          {zh
            ? '我们只将账号用于身份验证及你主动启用的训练功能。'
            : 'We use your account only for authentication and the training features you enable.'}
        </p>
      </section>
    </main>
  );
}

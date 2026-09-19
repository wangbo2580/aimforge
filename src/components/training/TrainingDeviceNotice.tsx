'use client';

import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';
import { buildCommunityDesktopLink } from '@/lib/community-attribution';

const DEVICE_QUERY = '(any-pointer: coarse)';
const DISMISSED_SESSION_KEY = 'cs2practice:training-device-notice-dismissed:v1';
const DEVICE_FORMAT = 'mobile_coarse';

type TrainingDeviceNoticeProps = {
  routineId: string;
};

export default function TrainingDeviceNotice({ routineId }: TrainingDeviceNoticeProps) {
  const { locale } = useI18n();
  const [isVisible, setIsVisible] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const viewTrackedRef = useRef(false);
  const text = (en: string, zh: string) => locale === 'zh' ? zh : en;

  useEffect(() => {
    const media = window.matchMedia(DEVICE_QUERY);
    const fine = window.matchMedia('(any-pointer: fine)');
    const updateVisibility = () => {
      let dismissed = false;
      try {
        dismissed = window.sessionStorage.getItem(DISMISSED_SESSION_KEY) === '1';
      } catch {
        // A blocked session store should not block access to training.
      }
      setIsVisible(media.matches && !fine.matches && !dismissed);
    };
    const timerId = window.setTimeout(updateVisibility, 0);
    media.addEventListener('change', updateVisibility);
    fine.addEventListener('change', updateVisibility);

    return () => {
      window.clearTimeout(timerId);
      media.removeEventListener('change', updateVisibility);
      fine.removeEventListener('change', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isVisible || viewTrackedRef.current) return;
    viewTrackedRef.current = true;
    trackEvent('training_device_notice_view', {
      routine_id: routineId,
      page_path: window.location.pathname,
      device_format: DEVICE_FORMAT,
    });
  }, [isVisible, routineId]);

  if (!isVisible) return null;

  const copyDesktopLink = async () => {
    const desktopLink = buildCommunityDesktopLink(new URL(window.location.href));
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard_unavailable');
      await navigator.clipboard.writeText(desktopLink);
      setCopyStatus('copied');
      trackEvent('training_device_link_copy', {
        routine_id: routineId,
        page_path: window.location.pathname,
        device_format: DEVICE_FORMAT,
        copy_status: 'success',
      });
    } catch {
      setCopyStatus('error');
      trackEvent('training_device_link_copy', {
        routine_id: routineId,
        page_path: window.location.pathname,
        device_format: DEVICE_FORMAT,
        copy_status: 'error',
      });
    }
  };

  const continueTraining = () => {
    try {
      window.sessionStorage.setItem(DISMISSED_SESSION_KEY, '1');
    } catch {
      // Continue remains available even when session storage is blocked.
    }
    trackEvent('training_device_continue', {
      routine_id: routineId,
      page_path: window.location.pathname,
      device_format: DEVICE_FORMAT,
    });
    setIsVisible(false);
  };

  return (
    <section
      aria-labelledby="training-device-notice-title"
      className="sticky top-0 z-50 border-b border-amber-400/30 bg-gray-950/95 px-4 py-4 shadow-xl backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
            {text('Desktop recommended', '建议使用桌面端')}
          </p>
          <h2 id="training-device-notice-title" className="mt-1 text-lg font-bold text-white">
            {text('Mouse drills require a mouse and browser capture support.', '鼠标训练需要鼠标和浏览器锁定支持。')}
          </h2>
          <p className="mt-1 text-sm text-gray-300">
            {text('Copy this routine for your desktop. You can still browse the setup here; touch-only input cannot start a mouse drill.', '复制训练链接，在桌面端打开。当前设备仍可浏览配置，但仅触控输入不能开始鼠标训练。')}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyDesktopLink}
              className="rounded-lg border border-gray-600 bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-gray-400 hover:bg-gray-800"
            >
              {text('Copy desktop link', '复制桌面端链接')}
            </button>
            <button
              type="button"
              onClick={continueTraining}
              className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-black text-gray-950 transition-colors hover:bg-amber-300"
            >
              {text('Browse the setup', '继续浏览配置')}
            </button>
          </div>
          <p
            aria-live="polite"
            className={`min-h-5 text-xs ${copyStatus === 'error' ? 'text-red-300' : 'text-green-300'}`}
          >
            {copyStatus === 'copied'
              ? text('Desktop link copied.', '桌面端链接已复制。')
              : copyStatus === 'error'
              ? text('Could not copy. Use your browser share menu instead.', '复制失败，请改用浏览器的分享菜单。')
              : ''}
          </p>
        </div>
      </div>
    </section>
  );
}

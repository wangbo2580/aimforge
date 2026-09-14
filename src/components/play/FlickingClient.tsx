'use client';

import { useState } from 'react';
import Link from 'next/link';
import GameCanvas from '@/components/game/GameCanvas';
import TrainingConfig from '@/components/training/TrainingConfig';
import SensitivityConfig from '@/components/game/SensitivityConfig';
import { useTranslation } from '@/lib/i18n';
import PracticeMethod from '@/components/training/PracticeMethod';

export default function FlickingClient() {
  const [showSettings, setShowSettings] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="h-screen flex flex-col bg-gray-950">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-4">
          <Link
            href="/play"
            className="text-gray-400 hover:text-white transition-colors"
          >
            ← {t('play_back')}
          </Link>
          <h1 className="text-xl font-bold">
            <span className="text-purple-500">⚡</span> CS2 Flick Trainer Online
          </h1>
        </div>
        <button
          type="button"
          aria-expanded={showSettings}
          aria-controls="flicking-settings"
          onClick={() => setShowSettings(!showSettings)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            showSettings
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          {showSettings ? t('play_hide_settings') : t('play_show_settings')}
        </button>
      </header>
      <PracticeMethod mode="flicking" />

      {/* Main Content */}
      <div className="relative min-h-0 flex-1 flex overflow-hidden">
        {/* Game Area */}
        <div className="flex-1 relative">
          <GameCanvas trainingType="flicking" />
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div id="flicking-settings" className="absolute inset-y-0 right-0 z-20 w-full max-w-80 bg-gray-900 border-l border-gray-800 overflow-y-auto p-4 space-y-4 md:static md:shrink-0">
            <TrainingConfig trainingType="flicking" />
            <SensitivityConfig />
          </div>
        )}
      </div>
    </div>
  );
}

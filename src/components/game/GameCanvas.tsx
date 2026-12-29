'use client';

// 游戏画布组件

import { useRef, useEffect, useCallback, useMemo, useState } from 'react';
import { usePointerLock } from '@/hooks/usePointerLock';
import { useGameInput } from '@/hooks/useGameInput';
import { useGameStore } from '@/store/game-store';
import { GameEngine } from '@/lib/game/engine';
import { TrackingEngine } from '@/lib/game/tracking-engine';
import { FlickingEngine } from '@/lib/game/flicking-engine';
import { TrainingType, TrainingResult, GameState } from '@/types/game';
import { sensitivityToAngularDegrees } from '@/lib/sensitivity';
import { useI18n } from '@/lib/i18n';
import { soundManager } from '@/lib/sound-manager';
import { trackEvent } from '@/lib/analytics';
import ResultScreen from './ResultScreen';
import { resizeCanvasToDisplaySize } from '@/lib/game/canvas';
import { AIM_ENGINE_VERSION, FrameQualitySampler, SCORING_VERSION } from '@/lib/game/runtime';
import { buildTrainingComparisonKey } from '@/lib/training-comparison';
import { evaluateRunValidity } from '@/lib/run-validity';
import { resolveTrainingConfigForMode } from '@/lib/training-difficulty';
import { observeActivity, trainingOutcomeEvent } from '@/lib/activity-measurement';
import { buildSensitivityProfile } from '@/lib/sensitivity-coach';
import { matchingRetestContext } from '@/lib/retest-measurement';
import TrainingInputGate from '@/components/training/TrainingInputGate';
import { readTrainingCapability, pointerLockOutcomeEvent } from '@/lib/training-capability';
import { MIN_FIRST_SHOTS, type FirstShot } from '@/lib/game/first-shot';

interface GameCanvasProps {
  flickPreset?: 'close' | 'far';
  trainingType: TrainingType;
  onComplete?: (result: TrainingResult) => void;
  renderResultScreen?: boolean;
  routineContext?: {
    routineId: string;
    stepId: string;
    stepName: string;
    label: string;
    isLastStep: boolean;
    onContinue: () => void;
  };
}

type AnyEngine = GameEngine | TrackingEngine | FlickingEngine;
type InputMode = 'unknown' | 'raw' | 'pointer-lock' | 'browser-fallback';

export default function GameCanvas({
  trainingType,
  onComplete,
  renderResultScreen = true,
  flickPreset,
  routineContext,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<AnyEngine | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const resumePendingRef = useRef(false);
  const lockRequestPendingRef = useRef(false);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const frameQualityRef = useRef(new FrameQualitySampler());

  const [gameState, setGameState] = useState<GameState>('idle');
  const [countdown, setCountdown] = useState(3);
  const consent=useRef<HTMLInputElement>(null);
  const recordNext=useRef(false);
  const [firstShots, setFirstShots] = useState<FirstShot[]>([]);
  const [result, setResult] = useState<TrainingResult | null>(null);
  const [inputMode, setInputMode] = useState<InputMode>('unknown');
  const [showFallbackPrompt, setShowFallbackPrompt] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  const { settings, trainingConfig, addTrainingResult } = useGameStore();
  const effectiveTrainingConfig = useMemo(
    () => flickPreset && trainingType === 'flicking'
      ? { ...trainingConfig, difficultyLevel: 'custom' as const, duration: 60,
          targetSize: 'medium' as const, targetLifetimeMs: 2000, targetDistance: flickPreset }
      : resolveTrainingConfigForMode(trainingConfig, trainingType),
    [trainingConfig, trainingType, flickPreset]
  );
  const {
    isLocked,
    lockMode,
    rawInputSupported,
    requestLock,
    exitLock,
    error: pointerLockError,
    failureReason,
  } = usePointerLock(canvasRef);
  const { t, locale } = useI18n();

  // 计算敏感度因子
  const getSensitivityFactor = useCallback(() => {
    return sensitivityToAngularDegrees(settings.sensitivity);
  }, [settings.sensitivity]);

  // 初始化引擎
  const initEngine = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const canvasMetrics = resizeCanvasToDisplaySize(canvas);
    frameQualityRef.current = new FrameQualitySampler();

    // 根据训练类型创建引擎
    let engine: AnyEngine;
    switch (trainingType) {
      case 'tracking':
        engine = new TrackingEngine(canvas, effectiveTrainingConfig);
        break;
      case 'flicking':
        engine = new FlickingEngine(canvas, effectiveTrainingConfig, locale);
        if (recordNext.current) engine.enablePaths();
        recordNext.current=false;
        break;
      case 'gridshot':
      default:
        engine = new GameEngine(canvas, effectiveTrainingConfig);
        break;
    }

    engine.setSensitivity(getSensitivityFactor());
    engine.setCrosshair(settings.crosshairColor, settings.crosshairSize);

    // 初始化声音管理器
    soundManager.setEnabled(settings.soundEnabled);
    soundManager.setPreset(settings.soundPreset ?? 'pistol');
    soundManager.setVolume(settings.soundVolume ?? 0.5);

    engine.setCallbacks({
      onGameStateChange: (state: GameState) => {
        setGameState(state);
        if (state === 'playing') {
          soundManager.play('start');
          trackEvent('start_training', {
            mode: trainingType,
            duration: effectiveTrainingConfig.duration,
            game: settings.sensitivity.game,
            sensitivity: settings.sensitivity.sensitivity,
            dpi: settings.sensitivity.dpi,
            routine_id: routineContext?.routineId,
            routine_step_id: routineContext?.stepId,
          });
        }
        if (state === 'finished') {
          soundManager.play('finish');
          const results = engine.getResults();
          const resolvedInputMode =
            inputMode === 'raw'
              ? 'raw'
              : inputMode === 'pointer-lock'
              ? 'pointer-lock'
              : 'browser-fallback';
          const scoringVersion = SCORING_VERSION[trainingType];
          const sensitivityFactor = getSensitivityFactor();
          const comparisonKey = buildTrainingComparisonKey({
            trainingType,
            duration: effectiveTrainingConfig.duration,
            config: effectiveTrainingConfig,
            inputMode: resolvedInputMode,
            aimEngine: 'angular',
            engineVersion: AIM_ENGINE_VERSION,
            scoringVersion,
            sensitivityProfile: buildSensitivityProfile(settings.sensitivity),
            sensitivityFactor,
          });
          const frameQuality = frameQualityRef.current.summarize();
          const draftResult: TrainingResult = {
            trainingType,
            ...results,
            duration: effectiveTrainingConfig.duration,
            timestamp: Date.now(),
            config: effectiveTrainingConfig,
            inputMode: resolvedInputMode,
            calibrationMultiplier: settings.sensitivity.calibrationMultiplier ?? 1,
            sensitivityFactor,
            sensitivityProfile: buildSensitivityProfile(settings.sensitivity),
            aimEngine: 'angular',
            routineId: routineContext?.routineId,
            routineStepId: routineContext?.stepId,
            routineStepName: routineContext?.stepName,
            engineVersion: AIM_ENGINE_VERSION,
            scoringVersion,
            comparisonKey,
            ...frameQuality,
            viewportWidth: canvasMetrics.width,
            viewportHeight: canvasMetrics.height,
            devicePixelRatio: canvasMetrics.devicePixelRatio,
          };
          const trainingResult: TrainingResult = {
            ...draftResult,
            ...evaluateRunValidity(draftResult),
          };
          const shots = engine instanceof FlickingEngine ? engine.takeFirstShots() : [];
          if(shots.length<MIN_FIRST_SHOTS)for(const shot of shots)delete shot.path;
          setFirstShots(trainingResult.runValidity === 'incomplete' ? [] : shots);
          setResult(trainingResult);
          if (trainingResult.runValidity !== 'incomplete') {
            try { addTrainingResult(trainingResult); }
            catch (error) {
              // Zustand already updated memory. A blocked/full store must not prevent
              // lock release, onComplete or access to the in-memory result.
              if (!(error instanceof DOMException && ['QuotaExceededError','SecurityError'].includes(error.name))) throw error;
            }
            onComplete?.(trainingResult);
            try {
              for (const event of observeActivity(window.localStorage, 'training', trainingResult.timestamp)) {
                trackEvent(event.name, { ...event.params, mode: trainingType, run_validity: trainingResult.runValidity });
              }
            } catch { /* Measurement must never interrupt a completed run. */ }
          }
          exitLock();
          if (trainingResult.runValidity === 'valid') {
            trackEvent('valid_training_completed', {
              measurement_version: 'valid_training_v1', mode: trainingType,
              run_validity: 'valid', input_mode: inputMode,
            });
            const retest=matchingRetestContext(trainingResult,useGameStore.getState().trainingHistory);
            if(retest)trackEvent('matching_retest_completed',{
              ...retest,measurement_version:'valid_training_v1',mode:trainingType,
              run_validity:'valid',input_mode:inputMode,
            });
          }
          trackEvent(trainingOutcomeEvent(trainingResult.runValidity), {
            measurement_version: 'activity_v2',
            mode: trainingType,
            score: results.score,
            accuracy: results.accuracy,
            input_mode: inputMode,
            calibration_multiplier: settings.sensitivity.calibrationMultiplier ?? 1,
            aim_engine: 'angular',
            engine_version: AIM_ENGINE_VERSION,
            scoring_version: scoringVersion,
            comparison_key: comparisonKey,
            frame_p95_ms: frameQuality.frameDeltaP95Ms,
            frames_over_50_ms: frameQuality.framesOver50Ms,
            run_validity: trainingResult.runValidity,
            difficulty_level: effectiveTrainingConfig.difficultyLevel,
            routine_id: routineContext?.routineId,
            routine_step_id: routineContext?.stepId,
          });
        }
      },
      onTargetHit: () => {
        soundManager.play('hit');
      },
      onTargetMiss: () => {
        soundManager.play('miss');
      },
      onTargetExpire: () => {
        soundManager.play('miss');
      },
      onTick: (deltaTime: number) => {
        frameQualityRef.current.record(deltaTime);
      },
    });

    engineRef.current = engine;
  }, [trainingType, effectiveTrainingConfig, getSensitivityFactor, settings, addTrainingResult, onComplete, exitLock, inputMode, routineContext, locale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => resizeCanvasToDisplaySize(canvas);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    window.addEventListener('resize', resize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  // 开始游戏（带倒计时）
  const startGame = useCallback(() => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    recordNext.current=consent.current?.checked===true;
    setFirstShots([]);
    setResult(null);
    setGameState('countdown');
    setCountdown(3);

    // 初始化声音（用于倒计时）
    soundManager.setEnabled(settings.soundEnabled);
    soundManager.setPreset(settings.soundPreset ?? 'pistol');
    soundManager.setVolume(settings.soundVolume ?? 0.5);
    soundManager.play('countdown');

    let count = 3;
    countdownTimerRef.current = setInterval(() => {
      count--;
      setCountdown(count);
      if (count > 0) {
        soundManager.play('countdown');
      }
      if (count <= 0) {
        if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
        initEngine();
        engineRef.current?.start();
      }
    }, 1000);
  }, [initEngine, settings.soundEnabled, settings.soundPreset, settings.soundVolume]);

  // 处理点击开始
  const handleStart = useCallback(async (force = false) => {
    if (!force && gameState !== 'idle') return;
    if (lockRequestPendingRef.current) return;
    if (readTrainingCapability() !== 'mouse-ready') return;
    lockRequestPendingRef.current = true;

    setShowFallbackPrompt(false);
    const mode = await requestLock();
    lockRequestPendingRef.current = false;
    if (failureReason.current === 'cancelled') return;

    trackEvent('pointer_lock_request', {
      mode,
      raw_input_supported: mode === 'raw',
      training_mode: trainingType,
      source: 'start',
      measurement_version: 'pointer_lock_v3',
    });

    if (mode === 'raw') {
      setInputMode('raw');
    } else if (mode === 'standard') {
      setInputMode('pointer-lock');
    } else {
      setInputMode('browser-fallback');
      setShowFallbackPrompt(true);
      trackEvent(pointerLockOutcomeEvent(failureReason.current), {
        training_mode: trainingType,
        failure_reason: failureReason.current,
        source: 'start',
        measurement_version: 'pointer_lock_v3',
      });
    }
  }, [gameState, requestLock, trainingType, failureReason]);

  const handleFallbackStart = useCallback(() => {
    if (gameState !== 'idle') return;
    setInputMode('browser-fallback');
    setShowFallbackPrompt(false);
    trackEvent('pointer_lock_fallback_start', {
      training_mode: trainingType,
    });
    startGame();
  }, [gameState, startGame, trainingType]);

  // 处理锁定状态变化
  useEffect(() => {
    let transitionTimer: ReturnType<typeof setTimeout> | undefined;

    if (isLocked && gameState === 'idle') {
      // Pointer Lock 的状态由浏览器事件驱动；延后到下一轮任务，避免在 effect
      // 同步派发状态更新导致级联渲染。
      transitionTimer = setTimeout(() => {
        setInputMode(lockMode === 'raw' ? 'raw' : 'pointer-lock');
        startGame();
      }, 0);
    } else if (!isLocked && gameState === 'countdown' && inputMode !== 'browser-fallback') {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
      transitionTimer = setTimeout(() => {
        setGameState('idle');
        trackEvent('training_countdown_cancelled', { mode: trainingType, pause_reason: 'capture_released', measurement_version: 'pointer_lock_v3' });
      }, 0);
    } else if (!isLocked && gameState === 'playing' && inputMode !== 'browser-fallback') {
      engineRef.current?.pause();
      trackEvent('training_paused', { mode: trainingType, pause_reason: document.visibilityState === 'hidden' ? 'tab_hidden' : 'capture_released', measurement_version: 'pointer_lock_v3' });
      transitionTimer = setTimeout(() => {
        setGameState('paused');
      }, 0);
    }

    return () => {
      if (transitionTimer) clearTimeout(transitionTimer);
    };
  }, [isLocked, lockMode, gameState, startGame, inputMode, trainingType]);

  const resumeTraining = useCallback(async () => {
    if (gameState !== 'paused') return;
    if (lockRequestPendingRef.current) return;

    if (inputMode === 'browser-fallback') {
      engineRef.current?.resume();
      setGameState('playing');
      return;
    }

    resumePendingRef.current = true;
    setResumeError(null);
    lockRequestPendingRef.current = true;
    const mode = await requestLock();
    lockRequestPendingRef.current = false;
    if (failureReason.current === 'cancelled') { resumePendingRef.current = false; return; }
    trackEvent('pointer_lock_request', { mode, training_mode: trainingType, source: 'resume', measurement_version: 'pointer_lock_v3' });

    // A run must keep its original input contract; never silently downgrade mid-run.
    const resumedInput = mode === 'raw' ? 'raw' : mode === 'standard' ? 'pointer-lock' : null;
    if (resumedInput !== inputMode) {
      resumePendingRef.current = false;
      setResumeError('Mouse capture could not resume with the original input mode. Click to retry, or leave and start a new run. This run remains paused to keep its results comparable.');
      if (mode !== 'none') exitLock();
      trackEvent(pointerLockOutcomeEvent(mode === 'none' ? failureReason.current : 'input_mode_changed'), {
        training_mode: trainingType, source: 'resume',
        failure_reason: mode === 'none' ? failureReason.current : 'input_mode_changed',
        measurement_version: 'pointer_lock_v3',
      });
      return;
    }

    if (mode === 'raw') {
      setInputMode('raw');
    } else if (mode === 'standard') {
      setInputMode('pointer-lock');
    } else {
      resumePendingRef.current = false;
      setInputMode('browser-fallback');
      setShowFallbackPrompt(false);
      trackEvent('pointer_lock_failed', {
        training_mode: trainingType,
        source: 'resume',
        failure_reason: failureReason.current,
        measurement_version: 'pointer_lock_v3',
      });
      engineRef.current?.resume();
      setGameState('playing');
      return;
    }

    if (document.pointerLockElement === canvasRef.current) {
      resumePendingRef.current = false;
      engineRef.current?.resume();
      setGameState('playing');
    }
  }, [gameState, inputMode, requestLock, trainingType, failureReason, exitLock]);

  useEffect(() => {
    if (gameState !== 'paused') return;

    const handlePausedKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        resumeTraining();
      }
    };

    document.addEventListener('keydown', handlePausedKeyDown);
    return () => document.removeEventListener('keydown', handlePausedKeyDown);
  }, [gameState, resumeTraining]);

  useEffect(() => {
    const pauseOnFocusLoss = () => {
      if (gameState !== 'playing') return;
      resumePendingRef.current = false;
      engineRef.current?.pause();
      setGameState('paused');
      exitLock();
    };

    const pauseWhenHidden = () => { if (document.hidden) pauseOnFocusLoss(); };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    window.addEventListener('blur', pauseOnFocusLoss);
    return () => {
      document.removeEventListener('visibilitychange', pauseWhenHidden);
      window.removeEventListener('blur', pauseOnFocusLoss);
    };
  }, [gameState, exitLock]);

  // 输入处理 - 始终启用（不仅仅是锁定时）
  useGameInput(
    canvasRef,
    {
      onMouseMove: (mx, my) => {
        if (gameState === 'playing') {
          engineRef.current?.onMouseMove(mx, my);
        }
      },
      onClick: () => {
        if (gameState === 'playing' && trainingType !== 'tracking') {
          const engine = engineRef.current;
          if (engine && 'onClick' in engine) {
            (engine as GameEngine | FlickingEngine).onClick();
          }
        }
      },
      onMouseDown: () => {
        if (gameState === 'playing' && trainingType === 'tracking' && engineRef.current instanceof TrackingEngine) {
          engineRef.current.onMouseDown();
        }
      },
      onMouseUp: () => {
        if (gameState === 'playing' && trainingType === 'tracking' && engineRef.current instanceof TrackingEngine) {
          engineRef.current.onMouseUp();
        }
      },
      onKeyDown: (key) => {
        if (key === 'Escape') {
          resumePendingRef.current = false;
          if (gameState === 'playing') {
            engineRef.current?.pause();
            setGameState('paused');
          }
          exitLock();
        } else if (key === ' ' && gameState === 'paused') {
          resumeTraining();
        }
      },
    },
    isLocked || inputMode === 'browser-fallback'
  );

  // Discard recordings on pagehide, including entry into the back-forward cache.
  useEffect(() => {
    const discard=()=>{
      setFirstShots([]);
      if(engineRef.current instanceof FlickingEngine)engineRef.current.discardPaths();
      if(consent.current)consent.current.checked=false;
      recordNext.current=false;
    };
    window.addEventListener('pagehide',discard);
    return () => {
      window.removeEventListener('pagehide',discard);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      engineRef.current?.destroy();
    };
  }, []);

  // 重新开始
  const handleRestart = () => {
    setFirstShots([]);
    setResult(null);
    setInputMode('unknown');
    setShowFallbackPrompt(false);
    setGameState('idle');
    // Keep the pointer-lock request inside the real user activation, not a timer.
    void handleStart(true);
  };

  // 返回
  const handleBack = () => {
    setFirstShots([]);
    window.history.back();
  };

  // 恢复游戏
  const getModeTitle = () => {
    switch (trainingType) {
      case 'gridshot': return t('mode_gridshot');
      case 'tracking': return t('mode_tracking');
      case 'flicking': return t('mode_flicking');
      default: return '';
    }
  };

  const getInputStatus = () => {
    if (inputMode === 'raw') {
      return {
        label: 'Raw input',
        detail: 'Highest browser confidence for CS2-style mouse movement',
        color: 'border-green-500/40 bg-green-500/15 text-green-200',
      };
    }

    if (inputMode === 'pointer-lock') {
      return {
        label: 'Pointer lock',
        detail: 'Mouse is captured, but OS/browser acceleration may still apply',
        color: 'border-yellow-500/40 bg-yellow-500/15 text-yellow-100',
      };
    }

    if (inputMode === 'browser-fallback') {
      return {
        label: 'Browser fallback',
        detail: 'Not CS2-like. Use only if pointer lock is blocked',
        color: 'border-red-500/40 bg-red-500/15 text-red-100',
      };
    }

    return {
      label: 'Input check',
      detail:
        rawInputSupported === false
          ? 'Raw input unavailable; pointer lock will still be requested'
          : 'Click start to request raw mouse input',
      color: 'border-blue-500/40 bg-blue-500/15 text-blue-100',
    };
  };

  const inputStatus = getInputStatus();
  const showCompactInputStatus =
    Boolean(result) || gameState === 'playing' || gameState === 'paused' || gameState === 'countdown';

  return (
    <div ref={containerRef} className="relative w-full h-full bg-gray-900">
      {gameState === 'idle' && !result && <TrainingInputGate mode={trainingType} />}
      <div
        className={`pointer-events-none absolute z-10 border text-xs shadow-lg backdrop-blur ${
          showCompactInputStatus
            ? `bottom-4 left-4 rounded-full px-3 py-1.5 ${inputStatus.color}`
            : `left-4 top-4 max-w-xs rounded-lg px-3 py-2 ${inputStatus.color}`
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
          <span className="font-semibold">{inputStatus.label}</span>
        </div>
        {!showCompactInputStatus && <div className="mt-0.5 opacity-90">{inputStatus.detail}</div>}
      </div>

      {/* 游戏画布 */}
      <canvas
        ref={canvasRef}
        className={`w-full h-full ${
          gameState === 'playing' && inputMode !== 'browser-fallback' ? 'cursor-none' : 'cursor-crosshair'
        }`}
        onClick={() => {
          if (gameState === 'idle' && !result && !showFallbackPrompt) {
            handleStart();
          }
        }}
      />

      {trainingType==='flicking' && renderResultScreen && gameState==='idle' && !result && (
        <label data-clarity-mask="true" className="absolute bottom-2 left-1/2 z-20 flex w-[96%] max-w-xl -translate-x-1/2 cursor-pointer items-center gap-3 rounded-xl border border-violet-400/60 bg-slate-950 px-4 py-3 text-sm text-white">
          <input ref={consent} type="checkbox" className="size-5 shrink-0 accent-violet-500"/>
          {locale==='zh'?'开启本轮轨迹回看。仅采样训练画布内的移动与点击，留在本机内存，离开或再练时清除。':'Enable replay for this round. Only movements and presses on the training canvas stay in memory. Leaving or restarting clears them.'}
        </label>
      )}
      {/* 开始提示 */}
      {gameState === 'idle' && !result && !showFallbackPrompt && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/50 cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label={t('game_click_to_start')}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); void handleStart(); }
          }}
          onClick={() => handleStart()}
        >
          <div className="text-center text-white pointer-events-none">
            <h2 className="text-3xl font-bold mb-4">{getModeTitle()}</h2>
            <p className="text-gray-300 mb-2">{t('game_click_to_start')}</p>
            <p className="mx-auto mb-6 max-w-md text-sm text-gray-400">
              {locale === 'zh' ? '优先请求原始鼠标输入。如果浏览器拒绝，会提示备用方式。' : 'Raw mouse input will be requested first. If your browser blocks it, you will see a clear fallback warning.'}
            </p>
            <div className="text-sm text-gray-400">
              <p>{t('game_esc_pause')}</p>
              <p>{t('game_space_continue')}</p>
            </div>
          </div>
        </div>
      )}

      {gameState === 'idle' && !result && showFallbackPrompt && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/75">
          <div className="mx-4 max-w-lg rounded-lg border border-red-500/40 bg-gray-900 p-6 text-white shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-300">
              Pointer lock failed
            </p>
            <h2 className="mt-2 text-2xl font-bold">CS2-style mouse input is not active</h2>
            <p className="mt-3 text-sm text-gray-300">
              The trainer could not capture raw mouse movement. Browser fallback mode uses standard cursor movement, so it will not feel like CS2.
            </p>
            {pointerLockError && (
              <p className="mt-3 rounded-lg bg-gray-800 px-3 py-2 text-xs text-gray-400">
                Browser message: {pointerLockError}
              </p>
            )}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setShowFallbackPrompt(false);
                  setInputMode('unknown');
                  handleStart(true);
                }}
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={handleFallbackStart}
                className="rounded-lg bg-gray-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-600"
              >
                Start fallback mode
              </button>
              <a className="text-sm text-sky-300 underline sm:col-span-2" href="/guides/mouse-lock-fix" target="_blank" rel="noopener noreferrer">
                {locale==='zh'?'在新标签页检查鼠标锁定':'Check mouse lock in a new tab'}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 倒计时 */}
      {gameState === 'countdown' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 pointer-events-none">
          <div className="text-9xl font-bold text-white animate-pulse">{countdown}</div>
        </div>
      )}

      {/* 暂停提示 */}
      {gameState === 'paused' && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/70 cursor-pointer"
          onClick={resumeTraining}
        >
          <div className="text-center text-white pointer-events-none">
            <h2 className="text-4xl font-bold mb-4">{t('game_paused')}</h2>
            <p className="text-gray-300">{t('game_click_continue')}</p>
            {resumeError && <p role="status" className="mx-auto mt-4 max-w-md px-4 text-sm text-amber-300">{resumeError}</p>}
          </div>
        </div>
      )}

      {/* 结果屏幕 */}
      {result?.runValidity === 'incomplete' && !renderResultScreen && (
        <section className="absolute inset-0 z-20 grid place-items-center bg-slate-950/95 p-4 text-center" role="alert">
          <div className="max-w-md space-y-4">
            <h2 className="text-2xl font-bold text-white">{locale === 'zh' ? '请补练这一段' : 'Repeat this step'}</h2>
            <p className="text-slate-300">
              {result.invalidReason === 'no_tracking_input'
                ? (locale === 'zh' ? '请按住鼠标左键跟随目标，至少覆盖一半练习时间。' : 'Hold the left mouse button while following the target for at least half the round.')
                : (locale === 'zh' ? '本段有效点击不足。请在倒计时结束后持续点击目标。' : 'Too few attempts. Click the targets after the countdown and keep going until time runs out.')}
            </p>
            <p className="text-sm text-slate-400">{locale === 'zh' ? '之前完成的分段已保留。' : 'Your earlier steps are still here.'}</p>
            <button type="button" onClick={handleRestart} className="rounded-lg bg-blue-600 px-5 py-3 font-bold text-white">{locale === 'zh' ? '重试本段' : 'Retry this step'}</button>
          </div>
        </section>
      )}
      {result && renderResultScreen && (
        <ResultScreen
          fixedPreset={Boolean(flickPreset)}
          firstShots={firstShots}
          clearPaths={()=>setFirstShots(rows=>rows.map(row=>{const next={...row};delete next.path;return next;}))}
          result={result}
          onRestart={handleRestart}
          onBack={handleBack}
          routineAction={
            routineContext
              ? {
                  label: routineContext.isLastStep ? 'Finish warm-up' : 'Continue warm-up',
                  description: routineContext.label,
                  onClick: routineContext.onContinue,
                }
              : undefined
          }
          hideRoutineRecommendation={Boolean(routineContext)}
        />
      )}
    </div>
  );
}

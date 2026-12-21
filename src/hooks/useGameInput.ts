// 游戏输入处理 Hook

import { useEffect, useCallback, useRef, RefObject } from 'react';

interface GameInputCallbacks {
  onMouseMove?: (movementX: number, movementY: number) => void;
  onClick?: () => void;
  onMouseDown?: () => void;
  onMouseUp?: () => void;
  onKeyDown?: (key: string) => void;
  onKeyUp?: (key: string) => void;
}

export function useGameInput(
  elementRef: RefObject<HTMLElement | null>,
  callbacks: GameInputCallbacks,
  enabled: boolean = true
) {
  // Guard only the first motion at a lock transition. Real fast flicks may be
  // delivered in large, coalesced packets throughout the rest of a run.
  const lockChangedAt = useRef(-Infinity);
  useEffect(() => {
    const markLock = () => { lockChangedAt.current = performance.now(); };
    document.addEventListener('pointerlockchange', markLock);
    return () => document.removeEventListener('pointerlockchange', markLock);
  }, []);
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!enabled) return;
      const target = elementRef.current;
      if (!target || (document.pointerLockElement !== target && e.target !== target)) return;
      const justLocked = performance.now() - lockChangedAt.current < 50;
      lockChangedAt.current = -Infinity;
      if (justLocked && Math.max(Math.abs(e.movementX), Math.abs(e.movementY)) > 200) return;
      callbacks.onMouseMove?.(e.movementX, e.movementY);
    },
    [callbacks, enabled, elementRef]
  );

  const handleMouseDown = useCallback((e: MouseEvent) => {
    if (!enabled || e.button !== 0) return;
    const target = elementRef.current;
    if (!target || (document.pointerLockElement !== target && e.target !== target)) return;
    // Score exactly once at trigger press, never at release or on a UI click.
    callbacks.onMouseDown?.();
    callbacks.onClick?.();
  }, [callbacks, enabled, elementRef]);

  const handleMouseUp = useCallback((e: MouseEvent) => {
    if (enabled && e.button === 0) callbacks.onMouseUp?.();
  }, [callbacks, enabled]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;
      // 防止默认行为
      if (['Escape', ' ', 'Tab'].includes(e.key)) {
        e.preventDefault();
      }
      callbacks.onKeyDown?.(e.key);
    },
    [callbacks, enabled]
  );

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;
      callbacks.onKeyUp?.(e.key);
    },
    [callbacks, enabled]
  );

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !enabled) return;

    // 鼠标事件绑定到 document（Pointer Lock 模式下）
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    elementRef,
    enabled,
    handleMouseMove,
    handleMouseDown,
    handleMouseUp,
    handleKeyDown,
    handleKeyUp,
  ]);
}

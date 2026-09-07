import { useEffect, useRef, useState, useCallback } from 'react';
import { useSettingsContext } from '../context/SettingsContext';

/**
 * useAutoLock — Tracks user activity and triggers lock after inactivity.
 */
export function useAutoLock(onLock: () => void) {
  const { autoLockMinutes } = useSettingsContext();
  const [isLocked, setIsLocked] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    // autoLockMinutes of 0 means "never"
    if (autoLockMinutes <= 0) return;

    timerRef.current = setTimeout(() => {
      setIsLocked(true);
      onLock();
    }, autoLockMinutes * 60 * 1000);
  }, [autoLockMinutes, onLock]);

  const unlock = useCallback(() => {
    setIsLocked(false);
    resetTimer();
  }, [resetTimer]);

  const lockNow = useCallback(() => {
    setIsLocked(true);
    onLock();
  }, [onLock]);

  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll'];

    const handleActivity = () => {
      if (!isLocked) resetTimer();
    };

    events.forEach((event) => window.addEventListener(event, handleActivity, { passive: true }));
    resetTimer();

    return () => {
      events.forEach((event) => window.removeEventListener(event, handleActivity));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [resetTimer, isLocked]);

  return { isLocked, unlock, lockNow, resetTimer };
}

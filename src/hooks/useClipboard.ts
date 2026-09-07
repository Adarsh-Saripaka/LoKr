import { useState, useCallback, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useSettingsContext } from '../context/SettingsContext';

/**
 * useClipboard — copies text to clipboard, shows toast, auto-clears after timeout.
 */
export function useClipboard() {
  const { clipboardTimeoutSeconds } = useSettingsContext();
  const [isCopied, setIsCopied] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsCopied(false);
    setSecondsRemaining(0);
  }, []);

  const copy = useCallback(
    async (text: string, label = 'Password') => {
      try {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setSecondsRemaining(clipboardTimeoutSeconds);

        toast.success(`${label} copied to clipboard`, {
          icon: '📋',
          duration: 3000,
        });

        // Clear any existing timer
        if (timerRef.current) clearInterval(timerRef.current);

        // Start countdown
        timerRef.current = setInterval(() => {
          setSecondsRemaining((prev) => {
            if (prev <= 1) {
              // Clear clipboard
              navigator.clipboard.writeText('').catch(() => {});
              clearTimer();
              toast('Clipboard cleared', {
                icon: '🔒',
                duration: 2000,
              });
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } catch {
        toast.error('Failed to copy to clipboard');
      }
    },
    [clipboardTimeoutSeconds, clearTimer]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return { copy, isCopied, secondsRemaining, clearTimer };
}

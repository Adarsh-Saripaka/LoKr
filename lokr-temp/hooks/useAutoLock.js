import { useEffect } from 'react';
import { useVault } from './useVault';
import { useSettingsContext } from '../context/SettingsContext';
export function useAutoLock() {
    const { lockVault } = useVault();
    const { settings } = useSettingsContext();
    useEffect(() => {
        const minutes = settings.autoLockMinutes;
        if (!minutes || minutes <= 0)
            return;
        let timeout;
        const resetTimer = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                lockVault();
            }, minutes * 60 * 1000);
        };
        const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];
        events.forEach(e => window.addEventListener(e, resetTimer));
        resetTimer();
        return () => {
            clearTimeout(timeout);
            events.forEach(e => window.removeEventListener(e, resetTimer));
        };
    }, [settings.autoLockMinutes, lockVault]);
}

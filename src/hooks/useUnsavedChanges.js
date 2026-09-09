import { useState, useCallback, useEffect, useRef } from 'react';
/**
 * useUnsavedChanges — tracks form dirty state and prompts on navigation/close.
 */
export function useUnsavedChanges(isDirty) {
    const [showPrompt, setShowPrompt] = useState(false);
    const pendingCallbackRef = useRef(null);
    // Browser beforeunload handler
    useEffect(() => {
        const handler = (e) => {
            if (isDirty) {
                e.preventDefault();
            }
        };
        if (isDirty) {
            window.addEventListener('beforeunload', handler);
        }
        return () => window.removeEventListener('beforeunload', handler);
    }, [isDirty]);
    /**
     * Call this instead of direct navigation when there might be unsaved changes.
     * If dirty, shows a prompt. If clean, executes the callback immediately.
     */
    const guardNavigation = useCallback((callback) => {
        if (isDirty) {
            pendingCallbackRef.current = callback;
            setShowPrompt(true);
        }
        else {
            callback();
        }
    }, [isDirty]);
    const confirmDiscard = useCallback(() => {
        setShowPrompt(false);
        if (pendingCallbackRef.current) {
            pendingCallbackRef.current();
            pendingCallbackRef.current = null;
        }
    }, []);
    const cancelDiscard = useCallback(() => {
        setShowPrompt(false);
        pendingCallbackRef.current = null;
    }, []);
    return { showPrompt, guardNavigation, confirmDiscard, cancelDiscard };
}

import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
export function useClipboard() {
    const [copied, setCopied] = useState(false);
    const copyToClipboard = useCallback((text, label = 'Secret') => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success(`${label} copied to clipboard`);
        setTimeout(() => setCopied(false), 2000);
    }, []);
    return { copied, copyToClipboard };
}

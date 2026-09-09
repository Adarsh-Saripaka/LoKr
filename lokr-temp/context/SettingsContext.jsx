import React, { createContext, useContext, useState } from 'react';
const defaultSettings = {
    autoLockMinutes: 5,
    clipboardPurgeSeconds: 30,
    activePartition: 'personal',
    showEntropyTelemetry: true,
    hardwareEnclaveEnabled: true,
    zeroTelemetryEnforced: true,
    soundFeedback: false,
};
const SettingsContext = createContext(null);
export function SettingsProvider({ children }) {
    const [settings, setSettings] = useState(defaultSettings);
    const updateSettings = (partial) => {
        setSettings(prev => ({ ...prev, ...partial }));
    };
    return (<SettingsContext.Provider value={{
            settings,
            updateSettings,
            clipboardTimeoutSeconds: settings.clipboardPurgeSeconds,
        }}>
      {children}
    </SettingsContext.Provider>);
}
export function useSettingsContext() {
    const ctx = useContext(SettingsContext);
    if (!ctx)
        throw new Error('useSettingsContext must be used within SettingsProvider');
    return ctx;
}

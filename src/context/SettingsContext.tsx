import React, { createContext, useContext, useState } from 'react';
import type { AppSettings } from '../types';

interface SettingsContextValue {
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  clipboardTimeoutSeconds: number;
}

const defaultSettings: AppSettings = {
  autoLockMinutes: 5,
  clipboardPurgeSeconds: 30,
  activePartition: 'personal',
  showEntropyTelemetry: true,
  hardwareEnclaveEnabled: true,
  zeroTelemetryEnforced: true,
  soundFeedback: false,
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...partial }));
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        clipboardTimeoutSeconds: settings.clipboardPurgeSeconds,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettingsContext(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettingsContext must be used within SettingsProvider');
  return ctx;
}

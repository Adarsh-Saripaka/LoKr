import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Toaster } from 'react-hot-toast';
import { VaultProvider } from './context/VaultContext';

// Pages
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { UnlockPage } from './pages/UnlockPage';
import { SetupPage } from './pages/SetupPage';
import { AuditPage } from './pages/AuditPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  return (
    <VaultProvider>
      <BrowserRouter>
        <Routes>
          {/* Sovereign Web Platform Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/vault" element={<DashboardPage />} />
          <Route path="/unlock" element={<UnlockPage />} />
          <Route path="/setup" element={<SetupPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/generator" element={<GeneratorPage />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* Catch-all redirect to Landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* High-Contrast Technical Brutalist Notification Toaster */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#11141D',
              color: '#F8FAFC',
              border: '1px solid #38445D',
              borderRadius: '4px',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '12px',
              letterSpacing: '0.03em',
              boxShadow: '0 0 20px -3px rgba(0, 0, 0, 0.8), 0 0 12px -2px rgba(0, 240, 255, 0.25)',
            },
            success: {
              iconTheme: {
                primary: '#00F0FF',
                secondary: '#040507',
              },
            },
            error: {
              iconTheme: {
                primary: '#FF3366',
                secondary: '#040507',
              },
            },
          }}
        />
      </BrowserRouter>
    </VaultProvider>
  );
};

export default App;

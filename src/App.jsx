import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Toaster } from 'react-hot-toast';
import { VaultProvider } from './context/VaultContext';
// Pages
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { UnlockPage } from './pages/UnlockPage';
import { SetupPage } from './pages/SetupPage';
import { RecoveryPage } from './pages/RecoveryPage';
import { AuditPage } from './pages/AuditPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { SettingsPage } from './pages/SettingsPage';

export const App = () => {
    return (
      <VaultProvider>
        <BrowserRouter>
          <Routes>
            {/* Sovereign Web Platform Routes */}
            <Route path="/" element={<LandingPage />}/>
            <Route path="/vault" element={<DashboardPage />}/>
            <Route path="/unlock" element={<UnlockPage />}/>
            <Route path="/setup" element={<SetupPage />}/>
            <Route path="/recover" element={<RecoveryPage />}/>
            <Route path="/audit" element={<AuditPage />}/>
            <Route path="/generator" element={<GeneratorPage />}/>
            <Route path="/settings" element={<SettingsPage />}/>

            {/* Catch-all redirect to Landing */}
            <Route path="*" element={<Navigate to="/" replace/>}/>
          </Routes>

          {/* High-Contrast Technical Brutalist Notification Toaster */}
          <Toaster position="bottom-right" toastOptions={{
              duration: 3000,
              style: {
                  background: '#14171D',
                  color: '#F1F3F7',
                  border: '1px solid #212530',
                  borderRadius: '6px',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '12px',
                  letterSpacing: '0.03em',
                  boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.6)',
              },
              success: {
                  iconTheme: {
                      primary: '#22C55E',
                      secondary: '#14171D',
                  },
              },
              error: {
                  iconTheme: {
                      primary: '#EF4444',
                      secondary: '#14171D',
                  },
              },
          }}/>
        </BrowserRouter>
      </VaultProvider>
    );
};
export default App;

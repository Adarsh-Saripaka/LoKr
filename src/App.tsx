import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Toaster } from 'react-hot-toast';
import { VaultProvider } from './context/VaultContext';
import { SettingsProvider } from './context/SettingsContext';

// Layout
import { VaultLayout } from './components/VaultLayout';

// Pages
import { SplashPage } from './pages/SplashPage';
import { SetupPage } from './pages/SetupPage';
import { UnlockPage } from './pages/UnlockPage';
import { DashboardPage } from './pages/DashboardPage';
import { CredentialDetailPage } from './pages/CredentialDetailPage';
import { AddEditPage } from './pages/AddEditPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  return (
    <SettingsProvider>
      <VaultProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Entry Routes */}
            <Route path="/" element={<SplashPage />} />
            <Route path="/setup" element={<SetupPage />} />
            <Route path="/unlock" element={<UnlockPage />} />

            {/* Authenticated Vault Section with Persistent Sidebar Layout */}
            <Route path="/vault" element={<VaultLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="add" element={<AddEditPage />} />
              <Route path="favorites" element={<FavoritesPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="generator" element={<GeneratorPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path=":id" element={<CredentialDetailPage />} />
              <Route path=":id/edit" element={<AddEditPage />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Toast Notification System matching dark theme design tokens */}
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 2500,
              style: {
                background: '#22262f',
                color: '#f1f5f9',
                border: '1px solid #2d3140',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 500,
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
              },
              success: {
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#22262f',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#22262f',
                },
              },
            }}
          />
        </BrowserRouter>
      </VaultProvider>
    </SettingsProvider>
  );
};

export default App;

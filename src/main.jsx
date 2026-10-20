import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/geist-sans/400.css";
import "@fontsource/geist-sans/600.css";
createRoot(document.getElementById('root')).render(<StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>);
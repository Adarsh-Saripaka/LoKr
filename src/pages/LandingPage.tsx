import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Shield,
  Lock,
  KeyRound,
  Zap,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Server,
  Coins,
  Globe,
  Terminal,
} from 'lucide-react';
import {
  generatePassword,
  calculateEntropy,
  generateTOTP,
} from '../services/webCryptoService';
import toast from 'react-hot-toast';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  // Interactive Demo State
  const [demoSecret, setDemoSecret] = useState('Sovereign-Vault-2025!');
  const [showAdvancedCrypto, setShowAdvancedCrypto] = useState(false);
  const [copiedDemo, setCopiedDemo] = useState(false);

  const entropy = calculateEntropy(demoSecret);

  const handleCopyDemo = () => {
    navigator.clipboard.writeText(demoSecret);
    setCopiedDemo(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedDemo(false), 500);
  };

  return (
    <div className="min-h-screen bg-[#040507] text-[#e3e1e9] font-sans antialiased selection:bg-[#00F0FF] selection:text-[#040507]">
      {/* ─── Top Web Header Navigation ─── */}
      <header className="sticky top-0 z-50 bg-[#040507]/90 backdrop-blur-md border-b border-[#222938]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-[6px] bg-[#11141D] border border-[#00F0FF] flex items-center justify-center text-[#00F0FF] font-mono font-bold text-sm shadow-[0_0_12px_rgba(0,240,255,0.3)]">
              lK
            </div>
            <span className="type-headline-sm font-semibold tracking-tight text-[#F8FAFC]">loKr</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#b9cacb]">
            <a href="#features" className="hover:text-[#00F0FF] transition-colors">Features</a>
            <a href="#sandbox" className="hover:text-[#00F0FF] transition-colors">Live Demo</a>
            <a href="#security" className="hover:text-[#00F0FF] transition-colors">Security</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/unlock')}
              className="px-4 py-2 text-xs font-medium text-[#b9cacb] hover:text-[#F8FAFC] transition-colors"
            >
              Unlock
            </button>
            <button
              type="button"
              onClick={() => navigate('/vault')}
              className="px-4 py-2 bg-[#00F0FF] text-[#040507] text-xs font-semibold rounded-[4px] hover:bg-[#7DF4FF] transition-all shadow-[0_0_16px_rgba(0,240,255,0.3)] flex items-center gap-1.5"
            >
              <span>Launch Vault</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ─── Clean Hero Section ─── */}
      <section className="py-24 text-center px-6 max-w-4xl mx-auto space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11141D] border border-[#222938] text-[#00F0FF] text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
          <span>Local-First Sovereign Storage</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold text-[#F8FAFC] tracking-tight leading-tight">
          Sovereign Security.<br />
          <span className="text-[#00F0FF]">Absolute Ownership.</span>
        </h1>

        <p className="type-body-lg text-[#b9cacb] max-w-2xl mx-auto leading-relaxed">
          An impenetrable digital vault operating directly in your browser. Encrypted client-side with AES-256-GCM. Zero cloud tracking, zero network backdoors.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/vault')}
            className="w-full sm:w-auto px-7 py-3.5 bg-[#00F0FF] text-[#040507] font-semibold text-sm rounded-[6px] hover:bg-[#7DF4FF] transition-all shadow-[0_0_24px_rgba(0,240,255,0.35)] flex items-center justify-center gap-2"
          >
            <span>Open Vault</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="#sandbox"
            className="w-full sm:w-auto px-7 py-3.5 bg-[#11141D] border border-[#222938] hover:border-[#38445D] text-[#F8FAFC] text-sm font-medium rounded-[6px] transition-all"
          >
            Try Live Demo
          </a>
        </div>
      </section>

      {/* ─── Spacious Live Demo Sandbox (Progressive Disclosure) ─── */}
      <section id="sandbox" className="py-20 bg-[#090A0F] border-t border-[#222938]">
        <div className="max-w-4xl mx-auto px-6 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="type-headline-lg text-[#F8FAFC]">Live Entropy & Cryptographic Demo</h2>
            <p className="type-body-sm text-[#849495]">
              Experience client-side secret generation with real-time strength calculation.
            </p>
          </div>

          <div className="bg-[#11141D] border border-[#222938] rounded-[10px] p-6 space-y-6 shadow-xl">
            {/* Input field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#849495]">
                <label className="font-mono uppercase text-[#00F0FF]">Secret Payload</label>
                <button
                  type="button"
                  onClick={() => setDemoSecret(generatePassword({ length: 24, symbols: true, digits: true }))}
                  className="text-[#00F0FF] hover:underline flex items-center gap-1 font-mono"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Generate Random</span>
                </button>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={demoSecret}
                  onChange={e => setDemoSecret(e.target.value)}
                  className="w-full px-4 py-3 bg-[#090A0F] border border-[#222938] focus:border-[#00F0FF] text-sm font-mono text-[#F8FAFC] rounded-[6px]"
                />
                <button
                  type="button"
                  onClick={handleCopyDemo}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#849495] hover:text-[#00F0FF]"
                >
                  {copiedDemo ? <Check className="w-4 h-4 text-[#00F0FF]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Simple Clean Entropy Meter */}
            <div className="space-y-2 bg-[#090A0F] p-4 rounded-[6px] border border-[#222938]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#849495]">Password Strength:</span>
                <span className="text-[#10B981] font-bold">{entropy.label} ({entropy.bits} bits)</span>
              </div>

              <div className="h-2 bg-[#181C28] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#10B981] transition-all duration-300"
                  style={{ width: `${Math.min(100, (entropy.bits / 128) * 100)}%` }}
                />
              </div>

              <div className="text-[11px] font-mono text-[#849495] text-right">
                Estimated crack resistance: <span className="text-[#F8FAFC]">{entropy.crackTime}</span>
              </div>
            </div>

            {/* Progressive Disclosure Toggle for Advanced Technical Telemetry */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowAdvancedCrypto(!showAdvancedCrypto)}
                className="flex items-center gap-1.5 text-xs font-mono text-[#849495] hover:text-[#00F0FF] transition-colors"
              >
                {showAdvancedCrypto ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                <span>{showAdvancedCrypto ? 'Hide Technical Details' : 'Show Advanced Cryptographic Telemetry'}</span>
              </button>

              {showAdvancedCrypto && (
                <div className="mt-4 p-4 bg-[#090A0F] border border-[#222938] rounded-[6px] space-y-3 text-xs font-mono">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <div className="text-[#849495] text-[10px]">CIPHER SUITE</div>
                      <div className="text-[#00F0FF] font-semibold">AES-256-GCM</div>
                    </div>
                    <div>
                      <div className="text-[#849495] text-[10px]">KEY DERIVATION</div>
                      <div className="text-[#10B981] font-semibold">PBKDF2-SHA256 (600,000 rounds)</div>
                    </div>
                    <div>
                      <div className="text-[#849495] text-[10px]">STORAGE LOCATION</div>
                      <div className="text-[#548DFF] font-semibold">Client IndexedDB (Zero Sockets)</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Clean Feature Pillars ─── */}
      <section id="features" className="py-20 max-w-6xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="type-headline-lg text-[#F8FAFC]">Engineered for Simplicity & Control</h2>
          <p className="type-body-sm text-[#849495] max-w-xl mx-auto">
            Everything you need for password management without clutter or complex menus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-[#11141D] border border-[#222938] rounded-[8px] space-y-3">
            <div className="w-10 h-10 rounded-[6px] bg-[#181C28] border border-[#00F0FF] flex items-center justify-center text-[#00F0FF]">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="type-headline-sm text-[#F8FAFC]">Local-First Ownership</h3>
            <p className="type-body-sm text-[#849495] leading-relaxed">
              Your master key never leaves memory. Data is stored strictly on your device with zero cloud tracking.
            </p>
          </div>

          <div className="p-6 bg-[#11141D] border border-[#222938] rounded-[8px] space-y-3">
            <div className="w-10 h-10 rounded-[6px] bg-[#181C28] border border-[#10B981] flex items-center justify-center text-[#10B981]">
              <KeyRound className="w-5 h-5" />
            </div>
            <h3 className="type-headline-sm text-[#F8FAFC]">Instant Quick Access</h3>
            <p className="type-body-sm text-[#849495] leading-relaxed">
              Find any credential in milliseconds using intuitive search and one-click clipboard triggers.
            </p>
          </div>

          <div className="p-6 bg-[#11141D] border border-[#222938] rounded-[8px] space-y-3">
            <div className="w-10 h-10 rounded-[6px] bg-[#181C28] border border-[#548DFF] flex items-center justify-center text-[#548DFF]">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="type-headline-sm text-[#F8FAFC]">Hardware Enclave Ready</h3>
            <p className="type-body-sm text-[#849495] leading-relaxed">
              Optionally bind master unlock to YubiKey or Touch ID via WebAuthn for hardware-backed security.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="py-8 bg-[#090A0F] border-t border-[#222938] text-xs text-[#849495]">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-[2px] bg-[#11141D] border border-[#00F0FF] flex items-center justify-center text-[9px] font-bold text-[#00F0FF]">
              lK
            </div>
            <span>loKr Sovereign Vault</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#sandbox" className="hover:text-[#F8FAFC] transition-colors">Demo</a>
            <button onClick={() => navigate('/vault')} className="text-[#00F0FF] hover:underline">
              Launch Vault →
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

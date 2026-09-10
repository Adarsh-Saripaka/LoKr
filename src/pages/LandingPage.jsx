import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { 
  Shield, 
  Lock, 
  KeyRound, 
  Zap, 
  ArrowRight, 
  Copy, 
  Check, 
  Database, 
  Cpu 
} from 'lucide-react';
import { generatePassword, calculateEntropy } from '../services/webCryptoService';
import toast from 'react-hot-toast';

import { useVault } from '../context/VaultContext';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { isSetup, isUnlocked } = useVault();

  const handleVaultNavigate = () => {
    if (isSetup) {
      navigate('/vault');
    } else {
      navigate('/setup');
    }
  };

  // In-situ interactive demo state
  const [demoSecret, setDemoSecret] = useState('Sovereign-Vault-2025!');
  const [copiedDemo, setCopiedDemo] = useState(false);

  // Strength entropy calculation
  const entropy = calculateEntropy ? calculateEntropy(demoSecret) : {
    label: 'Very Strong',
    bits: 98,
    crackTime: '1.2 Trillion Years'
  };

  const handleCopyDemo = () => {
    navigator.clipboard.writeText(demoSecret);
    setCopiedDemo(true);
    toast.success('Password copied to clipboard');
    setTimeout(() => setCopiedDemo(false), 800);
  };

  const handleGenerate = () => {
    if (typeof generatePassword === 'function') {
      setDemoSecret(generatePassword({ length: 22, symbols: true, digits: true }));
    } else {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+';
      let res = '';
      for (let i = 0; i < 20; i++) {
        res += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      setDemoSecret(res);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased selection:bg-[#FFFFFF] selection:text-[#08090B]">
      {/* ─── Top Header Navigation ─── */}
      <header className="sticky top-0 z-50 bg-[#08090B]/95 backdrop-blur-md border-b border-[#212530]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-[6px] bg-[#14171D] border border-[#2A303E] flex items-center justify-center text-[#F1F3F7]">
              <Lock className="w-4 h-4" />
            </div>
            <span className="font-semibold text-lg tracking-tight text-white">Lokr</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#8E95A5]">
            <a href="#checker" className="hover:text-white transition-colors">Password Checker</a>
            <a href="#tools" className="hover:text-white transition-colors">Security Architecture</a>
            <a href="#overview" className="hover:text-white transition-colors">Vault Overview</a>
          </nav>

          <div className="flex items-center gap-3">
            <button 
              type="button" 
              onClick={() => navigate('/setup')} 
              className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium rounded-[4px] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <span>Create New Vault</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ─── Hero Section (Cleaned: No Redundant 'Check Password Strength' Button) ─── */}
      <section className="py-20 md:py-24 text-center px-6 max-w-4xl mx-auto space-y-7">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14171D] border border-[#212530] text-[#8E95A5] text-xs">
          <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
          <span>Local-First Sovereign Storage</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold text-white tracking-tight leading-[1.15]">
          Your pass***ds. <br className="hidden sm:inline" />
          Your device. <span className="text-[#8E95A5]">Your Control.</span>
        </h1>

        <p className="text-base sm:text-lg text-[#8E95A5] max-w-2xl mx-auto leading-relaxed">
          An encrypted vault operating strictly client-side within your browser memory. 
          Zero cloud telemetry, zero remote backdoors, zero subscription lock-in.
        </p>

        <div className="flex items-center justify-center pt-2">
          <button 
            type="button" 
            onClick={() => navigate('/setup')} 
            className="w-full sm:w-auto px-8 py-3 bg-white text-[#08090B] font-medium text-sm rounded-[6px] hover:bg-[#E2E5EB] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Create New Vault</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ─── In-Situ Password Strength Checker Feature ─── */}
      <section id="checker" className="py-16 bg-[#0D0F12] border-t border-b border-[#212530]">
        <div className="max-w-3xl mx-auto px-6 space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="text-2xl font-semibold text-white tracking-tight">Real-Time Password Evaluator</h2>
            <p className="text-sm text-[#8E95A5]">
              Verify entropy and mathematical resistance locally without sending keystrokes to any server.
            </p>
          </div>

          <div className="bg-[#14171D] border border-[#212530] rounded-[8px] p-6 space-y-5 shadow-lg">
            {/* Input & Generator */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#8E95A5]">
                <label className="font-mono uppercase text-[#F1F3F7]">Master String / Credential</label>
                <button 
                  type="button" 
                  onClick={handleGenerate} 
                  className="text-white hover:text-[#8E95A5] flex items-center gap-1 font-mono transition-colors"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Generate New</span>
                </button>
              </div>

              <div className="relative">
                <input 
                  type="text" 
                  value={demoSecret} 
                  onChange={e => setDemoSecret(e.target.value)} 
                  className="w-full px-4 py-3 bg-[#08090B] border border-[#212530] focus:border-white text-sm font-mono text-white rounded-[6px] transition-colors outline-none"
                  placeholder="Type or generate a password..."
                />
                <button 
                  type="button" 
                  onClick={handleCopyDemo} 
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#8E95A5] hover:text-white transition-colors"
                  title="Copy to clipboard"
                >
                  {copiedDemo ? <Check className="w-4 h-4 text-[#22C55E]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Simple Clean Entropy Meter */}
            <div className="space-y-2.5 bg-[#08090B] p-4 rounded-[6px] border border-[#212530]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#8E95A5]">Entropy Rating:</span>
                <span className="text-[#22C55E] font-medium">{entropy.label} ({entropy.bits} bits)</span>
              </div>

              <div className="h-1.5 bg-[#1C2028] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#22C55E] transition-all duration-300" 
                  style={{ width: `${Math.min(100, (entropy.bits / 128) * 100)}%` }}
                />
              </div>

              <div className="text-[11px] font-mono text-[#8E95A5] flex justify-between pt-1">
                <span>Brute Force Resistance</span>
                <span className="text-white">{entropy.crackTime}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Security Architecture & Tools ─── */}
      <section id="tools" className="py-20 max-w-6xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Cryptographic Architecture & Tools
          </h2>
          <p className="text-sm text-[#8E95A5] max-w-xl mx-auto">
            Rigorous client-side specifications powering your sovereign password enclave.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tool 1 */}
          <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4">
            <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-white">
              <Shield className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-white">AES-256-GCM</h3>
              <p className="text-xs font-mono text-[#8E95A5] uppercase tracking-wider">Cipher Suite</p>
            </div>
            <p className="text-xs text-[#8E95A5] leading-relaxed">
              Authenticated military-grade symmetric encryption guaranteeing both confidentiality and integrity of all stored payloads.
            </p>
          </div>

          {/* Tool 2 */}
          <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4">
            <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-white">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-white">PBKDF2-SHA256</h3>
              <p className="text-xs font-mono text-[#8E95A5] uppercase tracking-wider">Key Derivation Function</p>
            </div>
            <p className="text-xs text-[#8E95A5] leading-relaxed">
              Derived with 600,000 computation rounds to withstand hardware ASIC-based brute force and offline dictionary strikes.
            </p>
          </div>

          {/* Tool 3 */}
          <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4">
            <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-white">
              <Database className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-white">IndexedDB Storage</h3>
              <p className="text-xs font-mono text-[#8E95A5] uppercase tracking-wider">Local Enclave Sandbox</p>
            </div>
            <p className="text-xs text-[#8E95A5] leading-relaxed">
              Encrypted binary blobs reside strictly in local machine storage. Zero websocket sync, zero remote telemetry.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Available Vaults Section ─── */}
      <section id="vaults" className="py-16 max-w-4xl mx-auto px-6 space-y-6 border-t border-[#212530]">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight">Available Vaults</h2>
          <p className="text-xs text-[#8E95A5]">Your local sovereign enclaves</p>
        </div>

        <div className="bg-[#14171D] border border-[#212530] rounded-[8px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-white shadow-sm">
              <Database className="w-6 h-6 text-[#2563EB]" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-white">Local Enclave</h3>
              <div className="flex items-center gap-2 mt-1">
                {isSetup ? (
                  isUnlocked ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/20 text-[#22C55E] text-[10px] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444] text-[10px] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                      Locked
                    </span>
                  )
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#8E95A5]/10 border border-[#8E95A5]/20 text-[#8E95A5] text-[10px] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8E95A5]" />
                    Uninitialized
                  </span>
                )}
                <span className="text-[10px] font-mono text-[#8E95A5]">IndexedDB</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleVaultNavigate}
            className="px-5 py-2 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] hover:text-[#2563EB] text-xs font-medium text-white rounded-[4px] transition-colors cursor-pointer"
          >
            {!isSetup ? 'Initialize' : (isUnlocked ? 'Open' : 'Unlock')}
          </button>
        </div>
      </section>

      {/* ─── Vault Quick UI Preview ─── */}
      <section id="overview" className="py-16 bg-[#0D0F12] border-t border-[#212530]">
        <div className="max-w-4xl mx-auto px-6 space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-white">Vault Experience</h2>
            <p className="text-xs text-[#8E95A5]">Intuitive credential handling with instant clipboard triggers</p>
          </div>

          {/* Mini preview card matching the reference image layout */}
          <div className="bg-[#14171D] border border-[#212530] rounded-[8px] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#212530] pb-3 text-xs">
              {isUnlocked ? (
                <span className="text-[#22C55E] flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                  Vault unlocked
                </span>
              ) : (
                <span className="text-[#EF4444] flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                  Vault locked
                </span>
              )}
              <span className="text-[#8E95A5] font-mono">24 credentials stored</span>
            </div>

            <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 ${!isUnlocked ? 'opacity-30 blur-[2px] select-none pointer-events-none' : ''}`}>
              {[
                { name: 'Gmail', user: 'm.rodriguez@gmail.com' },
                { name: 'Netflix', user: 'maya.r@outlook.com' },
                { name: 'GitHub', user: 'mrod-dev' },
                { name: 'Figma', user: 'maya@studio.com' },
                { name: 'Spotify', user: 'maya.rod' },
                { name: 'AWS', user: 'm.rodriguez' }
              ].map(item => (
                <div key={item.name} className="p-3 bg-[#08090B] border border-[#212530] rounded-[6px] flex items-center gap-3">
                  <div className="w-7 h-7 rounded-[4px] bg-[#1E293B] flex items-center justify-center text-[10px] font-bold text-white">
                    {item.name[0]}
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-xs font-medium text-white">{item.name}</div>
                    <div className="text-[10px] text-[#8E95A5] truncate">{item.user}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

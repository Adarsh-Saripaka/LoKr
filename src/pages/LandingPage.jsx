import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  Lock, Plus, KeyRound, RefreshCw, Shield,
  Zap, Copy, Check, ArrowRight, Eye, EyeOff,
  Unlock, HardDrive, Calendar, AlertCircle, X, Loader2
} from 'lucide-react';
import { generatePassword, calculateEntropy } from '../services/webCryptoService';
import { useVault } from '../context/VaultContext';
import toast from 'react-hot-toast';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { isSetup, isLocked, vaults, unlockVault, loading, checkStatus } = useVault();
  const isUnlocked = Boolean(isSetup && !isLocked);

  useEffect(() => {
    checkStatus?.();
  }, [checkStatus]);

  // Password checker state
  const [demoSecret, setDemoSecret] = useState('MyVault@2025!');
  const [showDemo, setShowDemo] = useState(false);
  const [copiedDemo, setCopiedDemo] = useState(false);

  // Quick Unlock Modal state for landing page vault cards
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [selectedVault, setSelectedVault] = useState(null);
  const [modalPassphrase, setModalPassphrase] = useState('');
  const [showModalPass, setShowModalPass] = useState(false);
  const [isModalUnlocking, setIsModalUnlocking] = useState(false);
  const [modalError, setModalError] = useState('');

  const entropy = calculateEntropy ? calculateEntropy(demoSecret) : { label: 'Strong', bits: 80, crackTime: '∞' };

  const handleCopyDemo = () => {
    navigator.clipboard.writeText(demoSecret);
    setCopiedDemo(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedDemo(false), 1200);
  };

  const handleGenerate = () => {
    if (typeof generatePassword === 'function') {
      setDemoSecret(generatePassword({ length: 20, symbols: true, digits: true }));
    }
  };

  const strengthColor =
    entropy.bits >= 80 ? '#22C55E' :
    entropy.bits >= 50 ? '#F59E0B' : '#EF4444';

  const strengthLabel =
    entropy.bits >= 80 ? 'Very Strong 💪' :
    entropy.bits >= 50 ? 'Decent 👍' : 'Too Weak ⚠️';

  const handleOpenVaultCard = (vault) => {
    const isThisVaultUnlocked = Boolean(!isLocked && vault?.isUnlocked);
    if (isThisVaultUnlocked) {
      navigate('/vault');
      return;
    }
    setSelectedVault(vault || { name: 'Primary Device Vault' });
    setModalPassphrase('');
    setModalError('');
    setUnlockModalOpen(true);
  };

  const handleModalUnlockSubmit = async (e) => {
    e.preventDefault();
    if (!modalPassphrase.trim()) {
      setModalError('Please enter your master password');
      return;
    }

    setIsModalUnlocking(true);
    setModalError('');
    try {
      const success = await unlockVault(modalPassphrase, selectedVault?.id);
      if (success) {
        toast.success(`Vault unlocked: ${selectedVault?.name || 'Primary Device Vault'}`, {
          style: {
            background: '#14171D',
            color: '#22C55E',
            border: '1px solid #22C55E',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
        setUnlockModalOpen(false);
        navigate('/vault');
      } else {
        setModalError('Invalid master password. Please verify and try again.');
        toast.error('Invalid master password', {
          style: {
            background: '#14171D',
            color: '#EF4444',
            border: '1px solid #EF4444',
            fontFamily: 'JetBrains Mono',
            fontSize: '12px',
          },
        });
      }
    } catch (err) {
      setModalError(err.message || 'Unlock failed. Please try again.');
    } finally {
      setIsModalUnlocking(false);
    }
  };

  // Build list of display vaults
  const displayVaults = (vaults && vaults.length > 0)
    ? vaults.map((v) => ({
        ...v,
        isUnlocked: Boolean(!isLocked && v.isUnlocked),
      }))
    : isSetup
      ? [{
          id: 'primary-local-vault',
          name: 'Primary Device Vault',
          cipher: 'ASCON-128a AEAD',
          kdf: 'Argon2id (256 MiB RAM, 4 Passes)',
          createdAt: null,
          isUnlocked: isUnlocked
        }]
      : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090B] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-[#8E95A5]">Checking device for encrypted vaults…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-[#08090B]/95 backdrop-blur-md border-b border-[#1C2028]">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[6px] bg-[#14171D] border border-[#2A303E] flex items-center justify-center">
              <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
            </div>
            <span className="font-semibold text-white">LoKr</span>
            <span className="text-[10px] text-[#8E95A5] font-mono hidden sm:inline">— sovereign password vault</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-xs text-[#8E95A5]">
            <a href="#device-vaults" className="hover:text-white transition-colors">Vaults on Device</a>
            <a href="#try-it" className="hover:text-white transition-colors">Password Checker</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#your-vault" className="hover:text-white transition-colors">Actions</a>
          </nav>
          <button
            type="button"
            onClick={() => navigate(isSetup ? (isUnlocked ? '/vault' : '/unlock') : '/setup')}
            className="px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium rounded-[4px] transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            {!isSetup ? 'Get Started' : isUnlocked ? 'Open Vault' : 'Unlock Vault'}
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="pt-16 pb-12 text-center px-6 max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14171D] border border-[#212530] text-[#8E95A5] text-xs">
          <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
          <span>Stored only on your device — 100% offline & encrypted</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-tight">
          Keep all your passwords<br className="hidden sm:block" />
          <span className="text-[#2563EB]"> safe and in one place.</span>
        </h1>

        <p className="text-base text-[#8E95A5] max-w-xl mx-auto leading-relaxed">
          LoKr stores your passwords encrypted on your computer with NIST-standard cryptography.
          No account needed. No cloud sync. No monthly fees.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/setup')}
            className="w-full sm:w-auto px-6 py-3 bg-white text-[#08090B] font-semibold text-sm rounded-[6px] hover:bg-[#E2E5EB] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Plus className="w-4 h-4" />
            Create a new vault
          </button>
          {isSetup && (
            <button
              type="button"
              onClick={() => handleOpenVaultCard(displayVaults[0])}
              className="w-full sm:w-auto px-6 py-3 bg-[#14171D] border border-[#212530] hover:border-[#2563EB] text-white text-sm rounded-[6px] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Shield className={`w-4 h-4 ${isUnlocked ? 'text-[#22C55E]' : 'text-[#2563EB]'}`} />
              {isUnlocked ? 'Enter my vault' : 'Unlock my vault'}
            </button>
          )}
        </div>
      </section>

      {/* ── Section: Encrypted Vaults Present On This Device ── */}
      <section id="device-vaults" className="py-10 bg-[#0C0E12] border-t border-b border-[#1C2028]">
        <div className="max-w-4xl mx-auto px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1C2028] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#2563EB]" />
                <h2 className="text-lg font-semibold text-white">Vaults Found on This Device</h2>
              </div>
              <p className="text-xs text-[#8E95A5] mt-0.5">
                Encrypted databases detected on your local machine storage
              </p>
            </div>
            <div className="text-xs font-mono text-[#8E95A5]">
              {displayVaults.length} {displayVaults.length === 1 ? 'vault detected' : 'vaults detected'}
            </div>
          </div>

          {displayVaults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayVaults.map((vault, idx) => {
                const vaultUnlocked = Boolean(vault.isUnlocked);
                return (
                  <div
                    key={vault.id || idx}
                    onClick={() => handleOpenVaultCard(vault)}
                    className="p-5 bg-[#14171D] border border-[#212530] hover:border-[#2563EB] rounded-[8px] transition-all cursor-pointer group shadow-sm hover:shadow-md relative overflow-hidden flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      {/* Top status bar */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center">
                            {vaultUnlocked ? (
                              <Unlock className="w-4 h-4 text-[#22C55E]" />
                            ) : (
                              <Lock className="w-4 h-4 text-[#2563EB]" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold text-white group-hover:text-[#2563EB] transition-colors">
                              {vault.name || 'Primary Device Vault'}
                            </h3>
                            <span className="text-[10px] font-mono text-[#8E95A5]">
                              LOCAL STORAGE ENCLAVE
                            </span>
                          </div>
                        </div>

                        <span
                          className={`text-[9px] font-mono font-medium px-2 py-0.5 rounded-full border ${
                            vaultUnlocked
                              ? 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E]'
                              : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]'
                          }`}
                        >
                          {vaultUnlocked ? '● ACTIVE & UNLOCKED' : '🔒 ENCRYPTED & LOCKED'}
                        </span>
                      </div>

                      {/* Crypto specs */}
                      <div className="p-3 bg-[#08090B] rounded-[6px] border border-[#1C2028] space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#8E95A5]">Encryption:</span>
                          <span className="text-white font-mono">{vault.cipher || 'ASCON-128a AEAD'}</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#8E95A5]">Key Derivation:</span>
                          <span className="text-white font-mono">Argon2id (256 MiB)</span>
                        </div>
                        {vault.createdAt && (
                          <div className="flex items-center justify-between text-[11px] text-[#8E95A5]">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> Created:
                            </span>
                            <span className="font-mono text-gray-300">
                              {new Date(vault.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action prompt */}
                    <div className="pt-4 mt-2 border-t border-[#1C2028] flex items-center justify-between text-xs">
                      <span className="text-[#8E95A5] group-hover:text-white transition-colors">
                        {vaultUnlocked ? 'Click to enter vault' : 'Click to provide master key'}
                      </span>
                      <div className="flex items-center gap-1 text-[#2563EB] font-medium group-hover:translate-x-0.5 transition-transform">
                        <span>{vaultUnlocked ? 'Open Vault' : 'Unlock with Key'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 bg-[#14171D] border border-dashed border-[#212530] rounded-[8px] text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-[#08090B] border border-[#212530] flex items-center justify-center mx-auto text-[#8E95A5]">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">No Vaults Initialized Yet</h3>
                <p className="text-xs text-[#8E95A5] max-w-sm mx-auto mt-1">
                  No encrypted password databases were found on this computer. Initialize a new vault to get started.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/setup')}
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-[4px] transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Your First Vault</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── Try it out: Password Strength Checker ── */}
      <section id="try-it" className="py-14 max-w-2xl mx-auto px-6 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-xl font-semibold text-white">Is your password strong enough?</h2>
          <p className="text-sm text-[#8E95A5]">
            Type any password below — we evaluate entropy in your browser, nothing is transmitted over the network.
          </p>
        </div>

        <div className="bg-[#14171D] border border-[#212530] rounded-[8px] p-5 space-y-4">
          {/* Input row */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="text-[#8E95A5]">Your password</label>
              <button
                type="button"
                onClick={handleGenerate}
                className="flex items-center gap-1 text-[#2563EB] hover:text-white transition-colors cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Generate a strong one</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showDemo ? 'text' : 'password'}
                value={demoSecret}
                onChange={e => setDemoSecret(e.target.value)}
                className="w-full px-4 py-3 bg-[#08090B] border border-[#212530] focus:border-[#2563EB] text-sm font-mono text-white rounded-[6px] outline-none transition-colors"
                placeholder="Type a password to check…"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowDemo(v => !v)}
                  className="p-1.5 text-[#8E95A5] hover:text-white transition-colors cursor-pointer"
                >
                  {showDemo ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleCopyDemo}
                  className="p-1.5 text-[#8E95A5] hover:text-white transition-colors cursor-pointer"
                >
                  {copiedDemo ? <Check className="w-4 h-4 text-[#22C55E]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Strength bar */}
          <div className="space-y-2 bg-[#08090B] p-4 rounded-[6px] border border-[#1C2028]">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8E95A5]">Password strength</span>
              <span className="font-medium" style={{ color: strengthColor }}>{strengthLabel}</span>
            </div>
            <div className="h-2 bg-[#1C2028] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, (entropy.bits / 128) * 100)}%`,
                  backgroundColor: strengthColor
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-[#8E95A5]">
              <span>How long to crack:</span>
              <span className="text-white font-mono">{entropy.crackTime}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-16 max-w-5xl mx-auto px-6 space-y-10 border-t border-[#1C2028]">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold text-white">How LoKr keeps you safe</h2>
          <p className="text-sm text-[#8E95A5]">No cloud, no sync, no subscriptions — just your passwords, on your device.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center">
              <Lock className="w-4 h-4 text-[#2563EB]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Everything is encrypted</h3>
              <p className="text-xs text-[#8E95A5] mt-1 leading-relaxed">
                Your passwords are locked with NIST-standard ASCON-128a authenticated encryption before writing to disk.
              </p>
            </div>
          </div>

          <div className="p-5 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#22C55E]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Only you have the key</h3>
              <p className="text-xs text-[#8E95A5] mt-1 leading-relaxed">
                Your master passphrase never leaves your device unencrypted. We derive root keys with Argon2id (256 MiB).
              </p>
            </div>
          </div>

          <div className="p-5 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Recovery shares if you forget</h3>
              <p className="text-xs text-[#8E95A5] mt-1 leading-relaxed">
                When you create your vault, you receive 3 Asmuth-Bloom threshold shares. Any 2 reconstruct your vault keys.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Your Vault Actions ── */}
      <section id="your-vault" className="py-14 bg-[#0C0E12] border-t border-[#1C2028]">
        <div className="max-w-md mx-auto px-6 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
            <p className="text-xs text-[#8E95A5]">Select an option to proceed</p>
          </div>

          <div className="space-y-3">
            {/* Create */}
            <button
              type="button"
              onClick={() => navigate('/setup')}
              className="w-full p-4 bg-[#14171D] border border-[#212530] hover:border-[#2563EB] rounded-[8px] flex items-center gap-4 transition-all group cursor-pointer text-left"
            >
              <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#212530] group-hover:border-[#2563EB] flex items-center justify-center shrink-0 transition-colors">
                <Plus className="w-5 h-5 text-[#2563EB]" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white group-hover:text-[#2563EB] transition-colors">
                  Create a new vault
                </div>
                <div className="text-xs text-[#8E95A5] mt-0.5">Start fresh — set up your master password</div>
              </div>
            </button>

            {/* Open */}
            <button
              type="button"
              onClick={() => handleOpenVaultCard(displayVaults[0])}
              className="w-full p-4 bg-[#14171D] border border-[#212530] hover:border-[#22C55E] rounded-[8px] flex items-center gap-4 transition-all group cursor-pointer text-left"
            >
              <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#212530] group-hover:border-[#22C55E] flex items-center justify-center shrink-0 transition-colors">
                <Shield className={`w-5 h-5 ${isUnlocked ? 'text-[#22C55E]' : 'text-[#8E95A5]'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white group-hover:text-[#22C55E] transition-colors">
                    Open my vault
                  </span>
                  {isSetup && (
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full ${
                      isUnlocked
                        ? 'bg-[#22C55E]/10 border border-[#22C55E]/30 text-[#22C55E]'
                        : 'bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444]'
                    }`}>
                      {isUnlocked ? 'OPEN' : 'LOCKED'}
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#8E95A5] mt-0.5">
                  {!isSetup
                    ? 'No vault found — create one first'
                    : isUnlocked
                      ? 'Your vault is already open — go in'
                      : 'Enter your master password to unlock'}
                </div>
              </div>
            </button>

            {/* Recover */}
            <button
              type="button"
              onClick={() => navigate('/recover')}
              className="w-full p-4 bg-[#14171D] border border-[#212530] hover:border-[#F59E0B] rounded-[8px] flex items-center gap-4 transition-all group cursor-pointer text-left"
            >
              <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#212530] group-hover:border-[#F59E0B] flex items-center justify-center shrink-0 transition-colors">
                <KeyRound className="w-5 h-5 text-[#F59E0B]" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white group-hover:text-[#F59E0B] transition-colors">
                  Forgot my master password
                </div>
                <div className="text-xs text-[#8E95A5] mt-0.5">Use your 3 recovery codes to restore access</div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-8 border-t border-[#1C2028]">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#4A5163]">
          <span className="font-semibold text-[#8E95A5]">LoKr — your passwords, your device, your control.</span>
          <span className="font-mono">100% offline · Zero cloud · No telemetry</span>
        </div>
      </footer>

      {/* ── Master Key Prompt Modal (when clicking a vault card) ── */}
      {unlockModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#14171D] border border-[#212530] rounded-[8px] p-6 shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setUnlockModalOpen(false)}
              className="absolute top-4 right-4 text-[#8E95A5] hover:text-white p-1 rounded hover:bg-[#08090B] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 border-b border-[#212530] pb-3">
              <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#2563EB] flex items-center justify-center text-[#2563EB]">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Unlock Vault</h3>
                <p className="text-xs text-[#8E95A5] font-mono">
                  {selectedVault?.name || 'Primary Device Vault'}
                </p>
              </div>
            </div>

            <form onSubmit={handleModalUnlockSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[#8E95A5] flex items-center justify-between">
                  <span>Enter Master Passphrase / Key</span>
                  <span className="text-[10px] font-mono text-[#2563EB]">ZERO-KNOWLEDGE</span>
                </label>
                <div className="relative">
                  <input
                    type={showModalPass ? 'text' : 'password'}
                    autoFocus
                    required
                    value={modalPassphrase}
                    onChange={(e) => {
                      setModalPassphrase(e.target.value);
                      if (modalError) setModalError('');
                    }}
                    placeholder="Enter master password..."
                    className="w-full pl-3 pr-10 py-2.5 bg-[#08090B] border border-[#212530] focus:border-[#2563EB] outline-none text-xs font-mono text-white rounded-[4px] tracking-wider transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowModalPass(!showModalPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E95A5] hover:text-[#2563EB] cursor-pointer"
                  >
                    {showModalPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {modalError && (
                <div className="p-2.5 bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-[4px] flex items-center gap-2 text-xs text-[#EF4444]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {isModalUnlocking && (
                <div className="text-[11px] font-mono text-[#2563EB] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Deriving Argon2id (256 MiB) & Unwrapping DEK...</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUnlockModalOpen(false)}
                  className="flex-1 py-2.5 bg-[#08090B] border border-[#212530] hover:border-[#8E95A5] text-xs text-[#8E95A5] hover:text-white rounded-[4px] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isModalUnlocking || !modalPassphrase}
                  className="flex-1 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-[4px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isModalUnlocking ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Unlock & Enter</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="pt-2 border-t border-[#212530] text-center">
              <button
                type="button"
                onClick={() => {
                  setUnlockModalOpen(false);
                  navigate('/recover');
                }}
                className="text-[11px] text-[#3B82F6] hover:text-[#60A5FA] hover:underline cursor-pointer"
              >
                Forgot your master key? Use emergency recovery shares →
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};


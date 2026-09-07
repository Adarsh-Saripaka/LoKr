import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Shield,
  KeyRound,
  Lock,
  WifiOff,
  ArrowRight,
  ShieldCheck,
  Zap,
  HardDrive,
  CheckCircle2,
  Sparkles,
  Search,
  Eye,
  EyeOff,
  Copy,
  Check,
  Star,
  RefreshCw,
  FolderTree,
  Clock,
  Menu,
  X,
  Database,
  Terminal,
  ExternalLink,
} from 'lucide-react';
import { isFirstTimeSetup } from '../services/mockAuthService';
import { Button } from '../components/Button';
import toast from 'react-hot-toast';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const isFirstTime = isFirstTimeSetup();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Live Demo states
  const [demoVisible, setDemoVisible] = useState(false);
  const [demoCopied, setDemoCopied] = useState(false);
  const [demoSearch, setDemoSearch] = useState('');

  const demoItems = [
    { name: 'GitHub', user: 'johndoe-dev', pass: 'G1tHub_C0d3r!2024', cat: 'Development', fav: true },
    { name: 'Netflix', user: 'john.doe@gmail.com', pass: 'N3tfl!x_Binge#99', cat: 'Entertainment', fav: true },
    { name: 'Gmail', user: 'john.doe@gmail.com', pass: 'G!m@il_Secure#2024', cat: 'Logins', fav: false },
  ];

  const handleCopyDemo = (pass: string, name: string) => {
    navigator.clipboard.writeText(pass);
    setDemoCopied(true);
    toast.success(`Copied ${name} password!`, { icon: '📋' });
    setTimeout(() => setDemoCopied(false), 2500);
  };

  return (
    <div className="min-h-screen w-full bg-[#07090e] text-slate-100 flex flex-col justify-between relative overflow-x-hidden bg-mesh-dark">
      {/* Radiant Background Glows */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-blue-600/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-[40%] right-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[160px] pointer-events-none" />

      {/* ─── 1. TOP STICKY WEBSITE NAVBAR ─── */}
      <header className="sticky top-0 z-50 bg-[#07090e]/85 backdrop-blur-xl border-b border-white/10 px-6 sm:px-12 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 border border-white/20 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-black text-2xl text-white tracking-tight">
                loKr
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/20 text-blue-400 border border-blue-400/30">
                v1.0
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#demo" className="hover:text-white transition-colors">
              Live Demo
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#security" className="hover:text-white transition-colors">
              Security Model
            </a>
          </nav>

          {/* Top Actions */}
          <div className="hidden sm:flex items-center gap-3.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/unlock')}
            >
              Unlock Vault
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(isFirstTime ? '/setup' : '/vault')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Launch App
            </Button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pt-4 pb-2 border-t border-white/10 mt-3 space-y-3 animate-fade-in">
            <div className="flex flex-col gap-2.5 text-sm font-semibold text-slate-300 px-2">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-white"
              >
                Features
              </a>
              <a
                href="#demo"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-white"
              >
                Live Demo
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-white"
              >
                How It Works
              </a>
              <a
                href="#security"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-white"
              >
                Security Model
              </a>
            </div>
            <div className="pt-2 flex flex-col gap-2">
              <Button
                variant="secondary"
                size="md"
                className="w-full"
                onClick={() => navigate('/unlock')}
              >
                Unlock Vault
              </Button>
              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => navigate(isFirstTime ? '/setup' : '/vault')}
              >
                Launch App
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* ─── 2. HERO SECTION (EXPANSIVE & BEAUTIFUL) ─── */}
      <section className="max-w-7xl mx-auto w-full px-6 sm:px-12 py-16 sm:py-24 text-center space-y-10 z-10">
        <div className="space-y-6 max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 text-xs sm:text-sm font-bold text-blue-300 shadow-md">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>100% Offline • Zero-Cloud Architecture • Privacy First</span>
          </div>

          {/* Main Massive Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1]">
            The Password Manager That <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              Never Touches The Cloud
            </span>
          </h1>

          {/* Lead Description */}
          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Store, generate, and retrieve your credentials locally on your laptop or mobile device. Zero trackers, zero network traffic, and no cloud leaks.
          </p>
        </div>

        {/* 2 Primary Hero CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto pt-2">
          <Button
            size="lg"
            variant="primary"
            onClick={() => navigate(isFirstTime ? '/setup' : '/vault')}
            className="w-full sm:w-auto px-10 py-4 text-base font-extrabold shadow-2xl shadow-blue-500/35"
            rightIcon={<ArrowRight className="w-5 h-5" />}
          >
            {isFirstTime ? 'Create Your Free Vault' : 'Open Vault Dashboard'}
          </Button>

          <Button
            size="lg"
            variant="secondary"
            onClick={() => navigate('/unlock')}
            className="w-full sm:w-auto px-8 py-4 text-base font-bold"
          >
            Unlock Existing Vault
          </Button>
        </div>

        {/* Trust Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-10 text-left">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <p className="text-2xl font-black text-white">100%</p>
            <p className="text-xs text-slate-400 font-medium">Offline Storage</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <p className="text-2xl font-black text-emerald-400">0 Bytes</p>
            <p className="text-xs text-slate-400 font-medium">Network Data Sent</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <p className="text-2xl font-black text-blue-400">AES-256</p>
            <p className="text-xs text-slate-400 font-medium">Client Encryption</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md">
            <p className="text-2xl font-black text-amber-400">1-Click</p>
            <p className="text-xs text-slate-400 font-medium">Fast Retrieval</p>
          </div>
        </div>
      </section>

      {/* ─── 3. INTERACTIVE LIVE VAULT DEMO SECTION ─── */}
      <section id="demo" className="max-w-6xl mx-auto w-full px-6 sm:px-12 py-16 z-10">
        <div className="text-center space-y-3 pb-8">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Try The Live Interactive Vault
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Experience the clean speed of loKr right on this webpage before launching the full app.
          </p>
        </div>

        {/* Interactive Desktop Showcase Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#121627]/90 backdrop-blur-2xl border border-white/15 shadow-2xl space-y-6">
          {/* Top Mock Window Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="font-mono text-xs font-bold text-slate-400 pl-2">
                loKr-desktop-preview
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-400">
                <WifiOff className="w-3.5 h-3.5" />
                <span>Air-Gapped Sandbox</span>
              </div>
            </div>
          </div>

          {/* Search Bar in Demo */}
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
            <input
              type="text"
              value={demoSearch}
              onChange={(e) => setDemoSearch(e.target.value)}
              placeholder="Filter demo items (type 'github', 'netflix', etc.)..."
              className="w-full bg-white/5 border border-white/10 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium text-white placeholder:text-slate-400 shadow-inner"
            />
          </div>

          {/* Interactive Credential Cards in Demo */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {demoItems
              .filter((item) =>
                item.name.toLowerCase().includes(demoSearch.toLowerCase()) ||
                item.user.toLowerCase().includes(demoSearch.toLowerCase())
              )
              .map((item) => (
                <div
                  key={item.name}
                  className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-blue-500/40 space-y-4 transition-all shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
                        {item.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">{item.name}</h3>
                        <p className="text-xs text-slate-400 font-mono">{item.user}</p>
                      </div>
                    </div>
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </div>

                  {/* Password row with copy */}
                  <div className="p-3 rounded-xl bg-[#080b13] border border-white/10 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-white font-bold tracking-wider truncate">
                      {demoVisible ? item.pass : '••••••••••••'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setDemoVisible(!demoVisible)}
                        className="p-1 rounded text-slate-400 hover:text-white"
                        title={demoVisible ? 'Hide' : 'Reveal'}
                      >
                        {demoVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyDemo(item.pass, item.name)}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-sm flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <span>Ready for the full application experience?</span>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(isFirstTime ? '/setup' : '/vault')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Open Full Vault App
            </Button>
          </div>
        </div>
      </section>

      {/* ─── 4. FEATURES GRID SECTION (6 CARDS) ─── */}
      <section id="features" className="max-w-7xl mx-auto w-full px-6 sm:px-12 py-16 z-10">
        <div className="text-center space-y-3 pb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Designed for Speed, Simplicity & Privacy
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
            Everything you need in a modern password manager without the baggage of cloud vulnerabilities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-8 rounded-3xl bg-[#121627]/80 border border-white/10 hover:border-blue-500/40 transition-all space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-blue-400 shadow-md">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">100% Air-Gapped Privacy</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Your credentials never touch an external server or API. Complete zero-knowledge local storage.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#121627]/80 border border-white/10 hover:border-emerald-500/40 transition-all space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-md">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Instant 1-Click Copy</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Open your vault, search in milliseconds, and copy passwords immediately without needless clicks.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#121627]/80 border border-white/10 hover:border-purple-500/40 transition-all space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-400 shadow-md">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Password Generator</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Create cryptographically secure passwords up to 64 characters with custom character set rules.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#121627]/80 border border-white/10 hover:border-amber-500/40 transition-all space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-md">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Auto-Lock & Clipboard Guard</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Configurable inactivity locks protect your vault when you step away, and copied passwords auto-wipe.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#121627]/80 border border-white/10 hover:border-cyan-500/40 transition-all space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shadow-md">
              <FolderTree className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Schema-Driven Categories</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Organize logins, credit cards, social accounts, and developer API keys with custom dynamic field schemas.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#121627]/80 border border-white/10 hover:border-rose-500/40 transition-all space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-400 shadow-md">
              <HardDrive className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Full JSON Portability</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Export encrypted backups and restore your vault anytime. No proprietary lock-in.
            </p>
          </div>
        </div>
      </section>

      {/* ─── 5. HOW IT WORKS 3-STEP SECTION ─── */}
      <section id="how-it-works" className="max-w-7xl mx-auto w-full px-6 sm:px-12 py-16 z-10">
        <div className="text-center space-y-3 pb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            How loKr Works in 3 Simple Steps
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            No registration or email verification required. You're up and running in under a minute.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4 relative">
            <span className="text-4xl font-black text-blue-500/30">01</span>
            <h3 className="text-xl font-bold text-white">Set Master Password</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Choose your master password. This derives your local decryption key and is never sent over any network.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4 relative">
            <span className="text-4xl font-black text-blue-500/30">02</span>
            <h3 className="text-xl font-bold text-white">Add Your Passwords</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Store site logins, usernames, and notes, or generate secure random passwords with the built-in tool.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4 relative">
            <span className="text-4xl font-black text-blue-500/30">03</span>
            <h3 className="text-xl font-bold text-white">Instant 1-Click Access</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Unlock your vault anytime you need a password. Copy and go with automatic clipboard clearing.
            </p>
          </div>
        </div>
      </section>

      {/* ─── 6. SECURITY COMPARISON TABLE ─── */}
      <section id="security" className="max-w-5xl mx-auto w-full px-6 sm:px-12 py-16 z-10">
        <div className="text-center space-y-3 pb-10">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            loKr vs Cloud Password Managers
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            See why technical professionals choose offline data sovereignty.
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#121627]/90 shadow-2xl">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-white/5 text-xs uppercase font-bold text-slate-400 border-b border-white/10">
              <tr>
                <th className="p-4 sm:p-5">Security Feature</th>
                <th className="p-4 sm:p-5 text-blue-400">loKr (Offline)</th>
                <th className="p-4 sm:p-5 text-slate-500">Cloud Managers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs sm:text-sm">
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-white">Data Storage Location</td>
                <td className="p-4 sm:p-5 text-emerald-400 font-bold">100% On-Device</td>
                <td className="p-4 sm:p-5 text-slate-400">Third-Party Cloud Servers</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-white">Network Traffic & Telemetry</td>
                <td className="p-4 sm:p-5 text-emerald-400 font-bold">Zero (Air-Gapped)</td>
                <td className="p-4 sm:p-5 text-slate-400">Continuous Sync & Pings</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-white">Vulnerability to Server Breaches</td>
                <td className="p-4 sm:p-5 text-emerald-400 font-bold">Immune (No Server Exists)</td>
                <td className="p-4 sm:p-5 text-red-400 font-medium">Subject to Cloud Outages</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-white">Subscription & Account Lockout</td>
                <td className="p-4 sm:p-5 text-emerald-400 font-bold">Free & Forever Yours</td>
                <td className="p-4 sm:p-5 text-slate-400">Monthly/Yearly Fees</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ─── 7. FINAL CALL TO ACTION ─── */}
      <section className="max-w-5xl mx-auto w-full px-6 sm:px-12 py-16 z-10 text-center">
        <div className="p-10 sm:p-14 rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-purple-900/30 border-2 border-blue-500/40 shadow-2xl space-y-6">
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Take Control of Your Privacy Today
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Create your master vault in seconds. Completely offline, secure, and free.
          </p>
          <div className="pt-2">
            <Button
              size="lg"
              variant="primary"
              onClick={() => navigate(isFirstTime ? '/setup' : '/vault')}
              className="px-10 py-4 text-base font-extrabold shadow-2xl shadow-blue-500/30"
              rightIcon={<ArrowRight className="w-5 h-5" />}
            >
              {isFirstTime ? 'Launch Free Vault Setup' : 'Open Vault Dashboard'}
            </Button>
          </div>
        </div>
      </section>

      {/* ─── 8. FULL WEBSITE FOOTER ─── */}
      <footer className="w-full bg-[#05070a] border-t border-white/10 py-12 px-6 sm:px-12 z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-300 text-sm">loKr Vault</span>
            <span>•</span>
            <span>Open Source Desktop Web Application</span>
          </div>

          <div className="flex items-center gap-6 text-slate-400">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#demo" className="hover:text-white">Live Demo</a>
            <a href="#security" className="hover:text-white">Security</a>
            <button onClick={() => navigate('/vault/settings')} className="hover:text-white cursor-pointer">Settings</button>
          </div>

          <p>© 2026 loKr Project. Your passwords. Your device. Your control.</p>
        </div>
      </footer>
    </div>
  );
};

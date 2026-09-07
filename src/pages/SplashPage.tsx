import React from 'react';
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
} from 'lucide-react';
import { isFirstTimeSetup } from '../services/mockAuthService';
import { Button } from '../components/Button';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const isFirstTime = isFirstTimeSetup();

  return (
    <div className="min-h-screen w-full bg-[#080b13] text-slate-100 flex flex-col justify-between py-10 px-6 sm:px-12 lg:px-20 relative bg-mesh-dark select-none">
      {/* Background Ambient Glows */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-blue-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Header Bar */}
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between z-10 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 border border-white/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-2xl text-white tracking-tight">
                loKr
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-400 border border-blue-400/30">
                OFFLINE VAULT
              </span>
            </div>
          </div>
        </div>

        {/* Offline Badge */}
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10 text-xs font-semibold text-slate-200 backdrop-blur-md shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" />
          <WifiOff className="w-4 h-4 text-emerald-400" />
          <span>100% Offline & Private</span>
        </div>
      </header>

      {/* Center Hero: Customer-Friendly & Spacious */}
      <main className="max-w-5xl mx-auto w-full py-8 sm:py-12 z-10 flex-1 flex flex-col items-center text-center justify-center space-y-10">
        
        {/* Pitch Headline */}
        <div className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-xs font-bold text-blue-300 mb-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>Simple • Secure • On Your Device</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.15]">
            Your passwords. <br />
            <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              Your device.
            </span>{' '}
            Your control.
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal pt-2">
            A private password manager that lives entirely on your computer. No cloud sync, no tracking, and no external servers.
          </p>
        </div>

        {/* 2 Big Clear Action Cards (Customer-Friendly Choices) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl pt-2">
          
          {/* Action Card 1: Setup Vault */}
          <div
            onClick={() => navigate('/setup')}
            className="group p-8 rounded-3xl bg-gradient-to-b from-blue-900/30 to-indigo-900/20 hover:from-blue-900/45 hover:to-indigo-900/35 border-2 border-blue-500/40 hover:border-blue-400 rounded-3xl transition-all duration-200 cursor-pointer text-left shadow-xl hover:shadow-2xl hover:shadow-blue-500/20 hover:-translate-y-1 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
                <KeyRound className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                  New to loKr?
                </span>
                <h2 className="text-xl font-black text-white group-hover:text-blue-200 transition-colors">
                  Create New Vault
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Set up a master password in 30 seconds to start securing your credentials locally.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm font-bold text-blue-400 group-hover:text-blue-300 pt-2">
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Action Card 2: Unlock Vault */}
          <div
            onClick={() => navigate('/unlock')}
            className="group p-8 rounded-3xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-white/20 transition-all duration-200 cursor-pointer text-left shadow-lg hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <Lock className="w-7 h-7 text-slate-200" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Returning User
                </span>
                <h2 className="text-xl font-black text-white group-hover:text-slate-200 transition-colors">
                  Unlock Existing Vault
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Already created your master password? Enter it here to decrypt your stored passwords.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm font-bold text-slate-300 group-hover:text-white pt-2">
              <span>Enter Master Password</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>

        {/* 3 Spacious Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl text-left pt-6">
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
            <div className="flex items-center gap-2.5 text-blue-400 font-bold text-sm">
              <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0" />
              <span>Zero Cloud & Zero Tracking</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              No servers, no telemetry, no cloud database. Everything is air-gapped on your device.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
            <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm">
              <Zap className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Instant 1-Click Copy</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Designed for desktop speed. Search in milliseconds and copy passwords with auto-clear timers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
            <div className="flex items-center gap-2.5 text-indigo-400 font-bold text-sm">
              <HardDrive className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>Full Data Portability</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Export and restore your encrypted vault anytime as a single portable JSON file.
            </p>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto w-full text-center text-xs text-slate-500 z-10 pt-8 border-t border-white/5">
        <p>loKr Password Vault • Privacy-First Architecture • Open Source Desktop Application</p>
      </footer>
    </div>
  );
};

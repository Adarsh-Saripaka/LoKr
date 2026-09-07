import React from 'react';
import { NavLink, useNavigate } from 'react-router';
import {
  KeyRound,
  Star,
  FolderTree,
  Dices,
  Settings,
  Lock,
  Shield,
  WifiOff,
} from 'lucide-react';
import { lock as authLock } from '../services/mockAuthService';

interface SidebarProps {
  onLockVault: () => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ onLockVault, className = '' }) => {
  const navigate = useNavigate();

  const handleManualLock = () => {
    authLock();
    onLockVault();
  };

  const navItems = [
    { to: '/vault', label: 'All Vault Items', icon: KeyRound, end: true },
    { to: '/vault/favorites', label: 'Favorites', icon: Star },
    { to: '/vault/categories', label: 'Categories', icon: FolderTree },
    { to: '/vault/generator', label: 'Password Generator', icon: Dices },
    { to: '/vault/settings', label: 'Settings & Security', icon: Settings },
  ];

  return (
    <aside
      className={`w-[280px] h-screen bg-[#0d111d]/90 backdrop-blur-xl border-r border-white/10 flex flex-col justify-between p-5 shrink-0 select-none z-40 relative shadow-2xl ${className}`}
    >
      {/* Top Header / Brand */}
      <div className="space-y-7">
        <div
          onClick={() => navigate('/vault')}
          className="flex items-center gap-3.5 px-2 py-1.5 cursor-pointer group rounded-2xl hover:bg-white/5 transition-all"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl text-white tracking-tight">
                loKr
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-400/30">
                PRO
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Zero-Cloud Vault
            </p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="space-y-1.5">
          <p className="text-[11px] font-bold tracking-wider uppercase text-slate-500 px-3 pb-1">
            Vault Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 border border-blue-400/30 font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Status & Lock Button */}
      <div className="space-y-3 pt-5 border-t border-white/10">
        <div className="px-4 py-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300 font-medium">Air-Gapped Vault</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" />
            <span className="text-[11px] text-emerald-400 font-semibold">Active</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleManualLock}
          title="Lock Vault Now"
          className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 hover:border-red-500/40 transition-all cursor-pointer min-h-[46px] shadow-sm active:scale-[0.98]"
        >
          <Lock className="w-4 h-4" />
          <span>Lock Vault Session</span>
        </button>
      </div>
    </aside>
  );
};

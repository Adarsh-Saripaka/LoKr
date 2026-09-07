import React, { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router';
import {
  KeyRound,
  Star,
  FolderTree,
  Dices,
  Settings,
  Lock,
  Menu,
  X,
  Shield,
  WifiOff,
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { AutoLockOverlay } from './AutoLockOverlay';
import { useAutoLock } from '../hooks/useAutoLock';
import { lock as authLock } from '../services/mockAuthService';

export const VaultLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAutoLocked, setIsAutoLocked] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const { resetTimer } = useAutoLock(() => {
    setIsAutoLocked(true);
  });

  const handleManualLock = () => {
    authLock();
    setIsAutoLocked(true);
    setMobileDrawerOpen(false);
  };

  const handleUnlock = () => {
    setIsAutoLocked(false);
    resetTimer();
  };

  const getPageTitle = () => {
    if (location.pathname === '/vault/favorites') return 'Favorites';
    if (location.pathname === '/vault/categories') return 'Categories';
    if (location.pathname === '/vault/generator') return 'Password Generator';
    if (location.pathname === '/vault/settings') return 'Settings';
    if (location.pathname === '/vault/add') return 'Add Password';
    if (location.pathname.includes('/edit')) return 'Edit Password';
    if (location.pathname.startsWith('/vault/cred-')) return 'Credential Details';
    return 'All Vault Items';
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full overflow-hidden bg-[#07090e] text-slate-100 select-none">
      
      {/* ─── DESKTOP SIDEBAR (Visible on laptop/desktop: lg+) ─── */}
      <div className="hidden lg:flex shrink-0">
        <Sidebar onLockVault={handleManualLock} />
      </div>

      {/* ─── MOBILE TOP BAR (Visible on mobile/tablet: < lg) ─── */}
      <header className="lg:hidden flex items-center justify-between px-5 py-3.5 bg-[#0d111d] border-b border-white/10 z-40 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-bold text-base text-white truncate max-w-[160px]">
              {getPageTitle()}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleManualLock}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/25"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Lock</span>
        </button>
      </header>

      {/* ─── MOBILE SLIDE-OUT DRAWER ─── */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm animate-fade-in"
          />

          {/* Drawer Content */}
          <div className="relative w-[280px] max-w-[80vw] h-full bg-[#0d111d] border-r border-white/10 p-5 flex flex-col justify-between z-10 shadow-2xl animate-slide-up">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                    <Shield className="w-5 h-5" />
                  </div>
                  <span className="font-extrabold text-xl text-white">loKr</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Links */}
              <nav className="space-y-1.5 pt-2">
                {[
                  { to: '/vault', label: 'All Vault Items', icon: KeyRound, end: true },
                  { to: '/vault/favorites', label: 'Favorites', icon: Star },
                  { to: '/vault/categories', label: 'Categories', icon: FolderTree },
                  { to: '/vault/generator', label: 'Password Generator', icon: Dices },
                  { to: '/vault/settings', label: 'Settings & Security', icon: Settings },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-md font-bold'
                            : 'text-slate-300 hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleManualLock}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-red-400 bg-red-500/10 border border-red-500/20"
              >
                <Lock className="w-4 h-4" />
                <span>Lock Vault Session</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MAIN CONTENT VIEWPORT (Smooth scrolling on laptop & mobile) ─── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-mesh-dark relative pb-16 lg:pb-0">
        <Outlet />
      </main>

      {/* ─── MOBILE BOTTOM QUICK BAR (Sticky for quick thumb access on phone) ─── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0d111d]/95 backdrop-blur-xl border-t border-white/10 px-3 py-2 flex items-center justify-around">
        <NavLink
          to="/vault"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 p-1.5 rounded-lg text-[10px] font-bold ${
              isActive ? 'text-blue-400' : 'text-slate-400'
            }`
          }
        >
          <KeyRound className="w-5 h-5" />
          <span>Vault</span>
        </NavLink>

        <NavLink
          to="/vault/favorites"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 p-1.5 rounded-lg text-[10px] font-bold ${
              isActive ? 'text-amber-400' : 'text-slate-400'
            }`
          }
        >
          <Star className="w-5 h-5" />
          <span>Favorites</span>
        </NavLink>

        <NavLink
          to="/vault/generator"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 p-1.5 rounded-lg text-[10px] font-bold ${
              isActive ? 'text-blue-400' : 'text-slate-400'
            }`
          }
        >
          <Dices className="w-5 h-5" />
          <span>Generator</span>
        </NavLink>

        <NavLink
          to="/vault/settings"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 p-1.5 rounded-lg text-[10px] font-bold ${
              isActive ? 'text-blue-400' : 'text-slate-400'
            }`
          }
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </NavLink>
      </nav>

      {/* ─── RE-AUTH AUTO LOCK OVERLAY MODAL ─── */}
      <AutoLockOverlay
        isOpen={isAutoLocked}
        onUnlock={handleUnlock}
      />
    </div>
  );
};

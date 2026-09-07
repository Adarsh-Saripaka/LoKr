import React, { useState } from 'react';
import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';
import { AutoLockOverlay } from './AutoLockOverlay';
import { useAutoLock } from '../hooks/useAutoLock';

export const VaultLayout: React.FC = () => {
  const [isAutoLocked, setIsAutoLocked] = useState(false);

  const { resetTimer } = useAutoLock(() => {
    setIsAutoLocked(true);
  });

  const handleManualLock = () => {
    setIsAutoLocked(true);
  };

  const handleUnlock = () => {
    setIsAutoLocked(false);
    resetTimer();
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#080a0f] text-slate-100 select-none">
      {/* Persistent Left Sidebar */}
      <Sidebar onLockVault={handleManualLock} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-mesh-dark relative">
        <Outlet />
      </main>

      {/* Re-auth Auto Lock Modal */}
      <AutoLockOverlay
        isOpen={isAutoLocked}
        onUnlock={handleUnlock}
      />
    </div>
  );
};

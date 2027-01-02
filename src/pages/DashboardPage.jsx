import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router';
import { useVault } from '../hooks/useVault';
import { VaultMasterGrid } from '../components/VaultMasterGrid';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const {
    ciphers,
    addCipher,
    updateCipher,
    deleteCipher,
    toggleFavorite,
    isLocked,
    lockVault,
    unlockVault,
    auditSummary,
  } = useVault();

  const [activePartition, setActivePartition] = useState('personal');
  const [activeCategory, setActiveCategory] = useState('all');
  const [filterFavorites, setFilterFavorites] = useState(false);

  const handleLockVault = async () => {
    await lockVault();
    navigate('/unlock', { replace: true });
  };

  if (isLocked) {
    return <Navigate to="/unlock" replace />;
  }

  return (
    <VaultMasterGrid
      ciphers={ciphers}
      activePartition={activePartition}
      onSelectPartition={setActivePartition}
      activeCategory={activeCategory}
      onSelectCategory={setActiveCategory}
      filterFavorites={filterFavorites}
      onToggleFavorites={() => setFilterFavorites((prev) => !prev)}
      onAddCipher={addCipher}
      onUpdateCipher={updateCipher}
      onDeleteCipher={deleteCipher}
      onToggleFavorite={toggleFavorite}
      onLockVault={handleLockVault}
      isLocked={isLocked}
      onUnlock={unlockVault}
      onOpenAuditPage={() => navigate('/audit')}
      onOpenSettingsPage={() => navigate('/settings')}
      auditScore={auditSummary?.overallScore ?? 0}
    />
  );
};

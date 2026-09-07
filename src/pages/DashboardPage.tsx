import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useVault } from '../hooks/useVault';
import { VaultMasterGrid } from '../components/VaultMasterGrid';
import type { PartitionId, CategoryId } from '../types';

export const DashboardPage: React.FC = () => {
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

  const [activePartition, setActivePartition] = useState<PartitionId>('personal');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [filterFavorites, setFilterFavorites] = useState(false);

  return (
    <VaultMasterGrid
      ciphers={ciphers}
      activePartition={activePartition}
      onSelectPartition={setActivePartition}
      activeCategory={activeCategory}
      onSelectCategory={setActiveCategory}
      filterFavorites={filterFavorites}
      onToggleFavorites={() => setFilterFavorites(!filterFavorites)}
      onAddCipher={addCipher}
      onUpdateCipher={updateCipher}
      onDeleteCipher={deleteCipher}
      onToggleFavorite={toggleFavorite}
      onLockVault={lockVault}
      isLocked={isLocked}
      onUnlock={unlockVault}
      onOpenAuditPage={() => navigate('/audit')}
      onOpenSettingsPage={() => navigate('/settings')}
      auditScore={auditSummary.overallScore}
    />
  );
};

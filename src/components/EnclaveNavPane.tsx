import React from 'react';
import {
  Shield,
  Server,
  KeyRound,
  Lock,
  Grid,
  Globe,
  Cpu,
  Terminal,
  Coins,
  FileText,
  UserCheck,
  Star,
  Activity,
  Sliders,
  LogOut,
  RefreshCw,
  Plus,
  ChevronDown,
} from 'lucide-react';
import type { PartitionId, CategoryId } from '../types';
import { VAULT_PARTITIONS, VAULT_CATEGORIES } from '../services/mockVaultService';

interface EnclaveNavPaneProps {
  activePartition: PartitionId;
  onSelectPartition: (partition: PartitionId) => void;
  activeCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  filterFavorites: boolean;
  onToggleFavorites: () => void;
  onOpenAudit: () => void;
  onOpenGenerator: () => void;
  onOpenSettings: () => void;
  onLockVault: () => void;
  onNewCipher: () => void;
  auditScore?: number;
  className?: string;
}

export const EnclaveNavPane: React.FC<EnclaveNavPaneProps> = ({
  activePartition,
  onSelectPartition,
  activeCategory,
  onSelectCategory,
  filterFavorites,
  onToggleFavorites,
  onOpenAudit,
  onOpenGenerator,
  onOpenSettings,
  onLockVault,
  onNewCipher,
  auditScore = 96,
  className = '',
}) => {
  const [partitionMenuOpen, setPartitionMenuOpen] = React.useState(false);

  const partitionIcons: Record<string, React.ReactNode> = {
    Shield: <Shield className="w-4 h-4 text-[#00F0FF]" />,
    Server: <Server className="w-4 h-4 text-[#548DFF]" />,
    KeyRound: <KeyRound className="w-4 h-4 text-[#10B981]" />,
    Lock: <Lock className="w-4 h-4 text-[#FF3366]" />,
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    Grid: <Grid className="w-4 h-4" />,
    Globe: <Globe className="w-4 h-4" />,
    Cpu: <Cpu className="w-4 h-4" />,
    Terminal: <Terminal className="w-4 h-4" />,
    Coins: <Coins className="w-4 h-4" />,
    FileText: <FileText className="w-4 h-4" />,
    UserCheck: <UserCheck className="w-4 h-4" />,
  };

  const currentPartition = VAULT_PARTITIONS.find(p => p.id === activePartition) || VAULT_PARTITIONS[0];

  return (
    <aside
      className={`w-full h-full bg-[#040507] border-r border-[#222938] flex flex-col justify-between select-none ${className}`}
    >
      {/* ─── Top Brand & Partition Selector ─── */}
      <div className="p-4 border-b border-[#222938] space-y-3">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[4px] bg-[#11141D] border border-[#00F0FF] flex items-center justify-center">
              <span className="font-mono font-bold text-xs text-[#00F0FF]">lK</span>
            </div>
            <span className="type-headline-sm font-semibold tracking-tight text-[#F8FAFC]">loKr Vault</span>
          </div>

          <button
            type="button"
            onClick={onNewCipher}
            className="w-7 h-7 bg-[#00F0FF] text-[#040507] rounded-[4px] flex items-center justify-center hover:bg-[#7DF4FF] transition-all"
            title="New Item"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Partition Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setPartitionMenuOpen(!partitionMenuOpen)}
            className="w-full flex items-center justify-between p-2.5 bg-[#11141D] border border-[#222938] hover:border-[#38445D] rounded-[6px] transition-colors text-left"
          >
            <div className="flex items-center gap-2 min-w-0">
              {partitionIcons[currentPartition.icon]}
              <span className="text-xs font-semibold text-[#e3e1e9] truncate">{currentPartition.name}</span>
            </div>
            <ChevronDown className={`w-4 h-4 text-[#849495] transition-transform ${partitionMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {partitionMenuOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#11141D] border border-[#38445D] rounded-[6px] shadow-2xl z-50 py-1 overflow-hidden">
              {VAULT_PARTITIONS.map(partition => (
                <button
                  key={partition.id}
                  type="button"
                  onClick={() => {
                    onSelectPartition(partition.id);
                    setPartitionMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors ${
                    activePartition === partition.id
                      ? 'bg-[#181C28] text-[#00F0FF] font-medium'
                      : 'text-[#e3e1e9] hover:bg-[#181C28]'
                  }`}
                >
                  {partitionIcons[partition.icon]}
                  <span className="truncate">{partition.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ─── Category Navigation ─── */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        <div className="space-y-1">
          {VAULT_CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id && !filterFavorites;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  if (filterFavorites) onToggleFavorites();
                  onSelectCategory(cat.id);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs transition-all ${
                  isActive
                    ? 'bg-[#181C28] text-[#00F0FF] font-medium'
                    : 'text-[#b9cacb] hover:bg-[#11141D] hover:text-[#F8FAFC]'
                }`}
              >
                <span className={isActive ? 'text-[#00F0FF]' : 'text-[#849495]'}>
                  {categoryIcons[cat.icon]}
                </span>
                <span>{cat.name}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onToggleFavorites}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs transition-all mt-1 ${
              filterFavorites
                ? 'bg-[#181C28] text-[#F59E0B] font-medium'
                : 'text-[#b9cacb] hover:bg-[#11141D] hover:text-[#F8FAFC]'
            }`}
          >
            <Star className={`w-4 h-4 ${filterFavorites ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#849495]'}`} />
            <span>Starred Items</span>
          </button>
        </div>

        {/* Tools Section */}
        <div className="space-y-1 pt-3 border-t border-[#222938]">
          <button
            type="button"
            onClick={onOpenGenerator}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs text-[#b9cacb] hover:bg-[#11141D] hover:text-[#00F0FF] transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-[#00F0FF]" />
            <span>Generator</span>
          </button>

          <button
            type="button"
            onClick={onOpenAudit}
            className="w-full flex items-center justify-between px-3 py-2 rounded-[6px] text-xs text-[#b9cacb] hover:bg-[#11141D] hover:text-[#00F0FF] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-[#10B981]" />
              <span>Security Audit</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#10B981]/10 text-[#10B981] rounded-full">
              {auditScore}%
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs text-[#b9cacb] hover:bg-[#11141D] hover:text-[#00F0FF] transition-colors"
          >
            <Sliders className="w-4 h-4 text-[#849495]" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* ─── Footer: Lock ─── */}
      <div className="p-3 border-t border-[#222938] bg-[#040507]">
        <button
          type="button"
          onClick={onLockVault}
          className="w-full flex items-center justify-center gap-2 py-2 bg-[#11141D] border border-[#222938] hover:border-[#FF3366] text-[#b9cacb] hover:text-[#FF3366] rounded-[6px] text-xs transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Lock Vault</span>
        </button>
      </div>
    </aside>
  );
};

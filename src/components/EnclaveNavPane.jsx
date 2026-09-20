import React from 'react';
import { useNavigate } from 'react-router';
import { Shield, Server, KeyRound, Lock, Grid, Globe, Cpu, Terminal, Coins, FileText, UserCheck, Star, Activity, Sliders, LogOut, RefreshCw, Plus, ChevronDown, Home } from 'lucide-react';
import { VAULT_PARTITIONS, VAULT_CATEGORIES } from '../constants/vaultConstants';
export const EnclaveNavPane = ({ activePartition, onSelectPartition, activeCategory, onSelectCategory, filterFavorites, onToggleFavorites, onOpenAudit, onOpenGenerator, onOpenSettings, onLockVault, onNewCipher, auditScore = 96, className = '', }) => {
    const navigate = useNavigate();
    const [partitionMenuOpen, setPartitionMenuOpen] = React.useState(false);
    const partitionIcons = {
        Shield: <Shield className="w-4 h-4 text-[#2563EB]"/>,
        Server: <Server className="w-4 h-4 text-[#3B82F6]"/>,
        KeyRound: <KeyRound className="w-4 h-4 text-[#22C55E]"/>,
        Lock: <Lock className="w-4 h-4 text-[#EF4444]"/>,
    };
    const categoryIcons = {
        Grid: <Grid className="w-4 h-4"/>,
        Globe: <Globe className="w-4 h-4"/>,
        Cpu: <Cpu className="w-4 h-4"/>,
        Terminal: <Terminal className="w-4 h-4"/>,
        Coins: <Coins className="w-4 h-4"/>,
        FileText: <FileText className="w-4 h-4"/>,
        UserCheck: <UserCheck className="w-4 h-4"/>,
    };
    const currentPartition = VAULT_PARTITIONS.find(p => p.id === activePartition) || VAULT_PARTITIONS[0];
    return (<aside className={`w-full h-full bg-[#08090B] border-r border-[#212530] flex flex-col justify-between select-none ${className}`}>
      {/* ─── Top Brand & Partition Selector ─── */}
      <div className="p-4 border-b border-[#212530] space-y-3">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity"
            title="Go to Home / Landing Page"
          >
            <div className="w-7 h-7 rounded-[4px] bg-[#14171D] border border-[#212530] flex items-center justify-center">
              <span className="font-mono font-bold text-xs text-[#2563EB]">lK</span>
            </div>
            <span className="type-headline-sm font-semibold tracking-tight text-white">Lokr Vault</span>
          </div>

          <button type="button" onClick={onNewCipher} className="w-7 h-7 bg-[#2563EB] text-white rounded-[4px] flex items-center justify-center hover:bg-[#1D4ED8] transition-all cursor-pointer shadow-sm" title="New Item">
            <Plus className="w-4 h-4 stroke-[2.5]"/>
          </button>
        </div>

        {/* Partition Selector */}
        <div className="relative">
          <button type="button" onClick={() => setPartitionMenuOpen(!partitionMenuOpen)} className="w-full flex items-center justify-between p-2.5 bg-[#14171D] border border-[#212530] hover:border-[#2563EB] rounded-[6px] transition-colors text-left cursor-pointer">
            <div className="flex items-center gap-2 min-w-0">
              {partitionIcons[currentPartition.icon]}
              <span className="text-xs font-semibold text-[#F1F3F7] truncate">{currentPartition.name}</span>
            </div>
            <ChevronDown className={`w-4 h-4 text-[#8E95A5] transition-transform ${partitionMenuOpen ? 'rotate-180' : ''}`}/>
          </button>

          {partitionMenuOpen && (<div className="absolute top-full left-0 right-0 mt-1 bg-[#14171D] border border-[#212530] rounded-[6px] shadow-lg z-50 py-1 overflow-hidden">
              {VAULT_PARTITIONS.map(partition => (<button key={partition.id} type="button" onClick={() => {
                    onSelectPartition(partition.id);
                    setPartitionMenuOpen(false);
                }} className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors cursor-pointer ${activePartition === partition.id
                    ? 'bg-[#2563EB]/10 text-[#2563EB] font-medium'
                    : 'text-[#F1F3F7] hover:bg-[#08090B]'}`}>
                  {partitionIcons[partition.icon]}
                  <span className="truncate">{partition.name}</span>
                </button>))}
            </div>)}
        </div>
      </div>

      {/* ─── Category Navigation ─── */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        <div className="space-y-1">
          {VAULT_CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id && !filterFavorites;
            return (<button key={cat.id} type="button" onClick={() => {
                    if (filterFavorites)
                        onToggleFavorites();
                    onSelectCategory(cat.id);
                }} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs transition-all cursor-pointer ${isActive
                    ? 'bg-[#2563EB]/10 text-[#2563EB] font-medium'
                    : 'text-[#8E95A5] hover:bg-[#14171D] hover:text-white'}`}>
                <span className={isActive ? 'text-[#2563EB]' : 'text-[#8E95A5]'}>
                  {categoryIcons[cat.icon]}
                </span>
                <span>{cat.name}</span>
              </button>);
        })}

          <button type="button" onClick={onToggleFavorites} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs transition-all mt-1 cursor-pointer ${filterFavorites
            ? 'bg-[#F59E0B]/10 text-[#F59E0B] font-medium'
            : 'text-[#8E95A5] hover:bg-[#14171D] hover:text-white'}`}>
            <Star className={`w-4 h-4 ${filterFavorites ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#8E95A5]'}`}/>
            <span>Starred Items</span>
          </button>
        </div>

        {/* Tools Section */}
        <div className="space-y-1 pt-3 border-t border-[#212530]">
          <button type="button" onClick={onOpenGenerator} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs text-[#8E95A5] hover:bg-[#14171D] hover:text-[#2563EB] transition-colors cursor-pointer">
            <RefreshCw className="w-4 h-4 text-[#2563EB]"/>
            <span>Generator</span>
          </button>

          <button type="button" onClick={onOpenAudit} className="w-full flex items-center justify-between px-3 py-2 rounded-[6px] text-xs text-[#8E95A5] hover:bg-[#14171D] hover:text-[#22C55E] transition-colors cursor-pointer">
            <div className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-[#22C55E]"/>
              <span>Security Audit</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#22C55E]/10 text-[#22C55E] rounded-full">
              {auditScore}%
            </span>
          </button>

          <button type="button" onClick={onOpenSettings} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs text-[#8E95A5] hover:bg-[#14171D] hover:text-[#2563EB] transition-colors cursor-pointer">
            <Sliders className="w-4 h-4 text-[#8E95A5]"/>
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* ─── Footer: Lock ─── */}
      <div className="p-3 border-t border-[#212530] bg-[#08090B]">
        <button type="button" onClick={onLockVault} className="w-full flex items-center justify-center gap-2 py-2 bg-[#14171D] border border-[#212530] hover:border-[#EF4444] text-[#8E95A5] hover:text-[#EF4444] rounded-[6px] text-xs transition-colors cursor-pointer">
          <LogOut className="w-3.5 h-3.5"/>
          <span>Lock Vault</span>
        </button>
      </div>
    </aside>);
};

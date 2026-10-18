import React, { useState } from 'react';
import { Menu, ArrowLeft, Key, Activity, Sliders, RefreshCw, Plus, Lock, } from 'lucide-react';
import { EnclaveNavPane } from './EnclaveNavPane';
import { VaultFeedPane } from './VaultFeedPane';
import { CipherWorkspacePane } from './CipherWorkspacePane';
import { CipherEditModal } from './CipherEditModal';
import { GeneratorModal } from './GeneratorModal';
import { AutoLockOverlay } from './AutoLockOverlay';
import toast from 'react-hot-toast';
export const VaultMasterGrid = ({ ciphers, activePartition, onSelectPartition, activeCategory, onSelectCategory, filterFavorites, onToggleFavorites, onAddCipher, onUpdateCipher, onDeleteCipher, onToggleFavorite, onLockVault, isLocked, onUnlock, onOpenAuditPage, onOpenSettingsPage, auditScore = 96, }) => {
    const [selectedCipherId, setSelectedCipherId] = useState(ciphers.length > 0 ? ciphers[0].id : null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingCipher, setEditingCipher] = useState(null);
    const [isGeneratorModalOpen, setIsGeneratorModalOpen] = useState(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
    const [mobileView, setMobileView] = useState('feed');
    // Filter ciphers by active partition, category, favorites, and search
    const filteredCiphers = ciphers.filter(item => {
        if (item.partitionId && item.partitionId !== activePartition)
            return false;
        if (activeCategory !== 'all' && item.categoryId && item.categoryId !== activeCategory)
            return false;
        if (filterFavorites && !item.isFavorite)
            return false;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            const matchesName = item.name ? item.name.toLowerCase().includes(q) : false;
            const matchesDomain = item.domain ? item.domain.toLowerCase().includes(q) : false;
            const matchesUser = item.username ? item.username.toLowerCase().includes(q) : false;
            const matchesEmail = item.email ? item.email.toLowerCase().includes(q) : false;
            const matchesTags = item.tags?.some(t => t.toLowerCase().includes(q));
            return matchesName || matchesDomain || matchesUser || matchesEmail || matchesTags;
        }
        return true;
    });
    const selectedCipher = ciphers.find(c => c.id === selectedCipherId) || (filteredCiphers.length > 0 ? filteredCiphers[0] : null);
    const handleSelectCipher = (id) => {
        setSelectedCipherId(id);
        setMobileView('workspace');
    };
    const handleNewCipher = () => {
        setEditingCipher(null);
        setIsEditModalOpen(true);
    };
    const handleEditCipher = (cipher) => {
        setEditingCipher(cipher);
        setIsEditModalOpen(true);
    };
    const handleSaveCipher = async (data) => {
        try {
            if (editingCipher) {
                await onUpdateCipher(editingCipher.id, data);
                toast.success('Cipher updated & re-encrypted', {
                    style: {
                        background: '#14171D',
                        color: '#22C55E',
                        border: '1px solid #22C55E',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '12px',
                    },
                });
            }
            else {
                await onAddCipher(data);
                toast.success('New cipher sealed into enclave', {
                    style: {
                        background: '#14171D',
                        color: '#22C55E',
                        border: '1px solid #22C55E',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '12px',
                    },
                });
            }
        } catch (err) {
            toast.error(err.message || 'Failed to save cipher', {
                style: {
                    background: '#14171D',
                    color: '#EF4444',
                    border: '1px solid #EF4444',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                },
            });
        }
    };
    const handleRegenerateSecret = (cipher) => {
        setIsGeneratorModalOpen(true);
    };
    return (<div className="w-full h-screen bg-[#08090B] text-[#F1F3F7] flex flex-col overflow-hidden font-sans select-none">

      {/* ─── Mobile Header Bar (< 1024px) ─── */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#14171D] border-b border-[#212530] shrink-0 z-20">
        <div className="flex items-center gap-3">
          {mobileView === 'workspace' && selectedCipher ? (<button type="button" onClick={() => setMobileView('feed')} className="p-1.5 text-[#2563EB] bg-[#08090B] border border-[#212530] rounded-[4px]">
              <ArrowLeft className="w-4 h-4"/>
            </button>) : (<button type="button" onClick={() => setMobileDrawerOpen(true)} className="p-1.5 text-[#F1F3F7] bg-[#08090B] border border-[#212530] rounded-[4px]">
              <Menu className="w-4 h-4"/>
            </button>)}

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-[4px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-[11px] font-mono font-bold text-[#F1F3F7]">
              lK
            </div>
            <span className="font-semibold text-sm text-white">Lokr</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={handleNewCipher} className="p-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-[4px] shadow-sm transition-colors cursor-pointer" title="New Cipher">
            <Plus className="w-4 h-4 stroke-[2.5]"/>
          </button>
          <button type="button" onClick={onLockVault} className="p-1.5 bg-[#14171D] text-[#EF4444] border border-[#212530] rounded-[4px] hover:border-[#EF4444] transition-colors cursor-pointer" title="Lock Vault">
            <Lock className="w-4 h-4"/>
          </button>
        </div>
      </header>

      {/* ─── Main 3-Pane Operational Master Grid ─── */}
      <div className="flex-1 flex overflow-hidden relative">

        {/* Mobile drawer backdrop */}
        {mobileDrawerOpen && (<div className="fixed inset-0 bg-black/70 backdrop-blur-sm lg:hidden z-30" onClick={() => setMobileDrawerOpen(false)}/>)}

        {/* ═══ Pane 1: Enclave Navigation Sidebar (240px fixed on desktop) ═══ */}
        <div className={`fixed inset-y-0 left-0 z-40 lg:static lg:z-auto lg:flex lg:shrink-0 transition-transform duration-200 ${mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`} style={{ width: '240px' }}>
          <EnclaveNavPane activePartition={activePartition} onSelectPartition={p => {
            onSelectPartition(p);
            setMobileDrawerOpen(false);
        }} activeCategory={activeCategory} onSelectCategory={c => {
            onSelectCategory(c);
            setMobileDrawerOpen(false);
        }} filterFavorites={filterFavorites} onToggleFavorites={() => {
            onToggleFavorites();
            setMobileDrawerOpen(false);
        }} onOpenAudit={() => {
            setMobileDrawerOpen(false);
            onOpenAuditPage();
        }} onOpenGenerator={() => {
            setMobileDrawerOpen(false);
            setIsGeneratorModalOpen(true);
        }} onOpenSettings={() => {
            setMobileDrawerOpen(false);
            onOpenSettingsPage();
        }} onLockVault={onLockVault} onNewCipher={() => {
            setMobileDrawerOpen(false);
            handleNewCipher();
        }} auditScore={auditScore}/>
        </div>

        {/* ═══ Pane 2: Vault Feed List (320px fixed on desktop) ═══ */}
        <div className={`h-full shrink-0 ${mobileView === 'workspace' ? 'hidden lg:flex' : 'flex flex-1 lg:flex-none'}`} style={{ width: '320px' }}>
          <VaultFeedPane ciphers={filteredCiphers} selectedCipherId={selectedCipher?.id || null} onSelectCipher={handleSelectCipher} searchQuery={searchQuery} onSearchChange={setSearchQuery} onNewCipher={handleNewCipher} onToggleFavorite={onToggleFavorite}/>
        </div>

        {/* ═══ Pane 3: Cipher Workspace (fills all remaining space) ═══ */}
        <div className={`flex-1 h-full min-w-0 ${mobileView === 'feed' ? 'hidden lg:flex' : 'flex'}`}>
          <CipherWorkspacePane cipher={selectedCipher} onEdit={handleEditCipher} onDelete={onDeleteCipher} onToggleFavorite={onToggleFavorite} onRegenerateSecret={handleRegenerateSecret} onNewCipher={handleNewCipher}/>
        </div>
      </div>

      {/* ─── Mobile Bottom Navigation Quick-Bar (< 768px) ─── */}
      <nav className="md:hidden flex items-center justify-around py-2 px-4 bg-[#14171D] border-t border-[#212530] shrink-0 text-[10px] font-mono">
        <button type="button" onClick={() => setMobileView('feed')} className={`flex flex-col items-center gap-1 py-1.5 px-4 rounded-[4px] transition-colors ${mobileView === 'feed' ? 'text-[#2563EB] bg-[#08090B]' : 'text-[#8E95A5]'}`}>
          <Key className="w-4 h-4"/>
          <span>VAULT</span>
        </button>

        <button type="button" onClick={() => setIsGeneratorModalOpen(true)} className="flex flex-col items-center gap-1 py-1.5 px-4 rounded-[4px] text-[#8E95A5] hover:text-[#2563EB] transition-colors">
          <RefreshCw className="w-4 h-4"/>
          <span>GENERATOR</span>
        </button>

        <button type="button" onClick={onOpenAuditPage} className="flex flex-col items-center gap-1 py-1.5 px-4 rounded-[4px] text-[#8E95A5] hover:text-[#22C55E] transition-colors">
          <Activity className="w-4 h-4"/>
          <span>AUDIT</span>
        </button>

        <button type="button" onClick={onOpenSettingsPage} className="flex flex-col items-center gap-1 py-1.5 px-4 rounded-[4px] text-[#8E95A5] hover:text-[#2563EB] transition-colors">
          <Sliders className="w-4 h-4"/>
          <span>SETTINGS</span>
        </button>
      </nav>

      {/* ─── Edit / Create Modal ─── */}
      <CipherEditModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} onSave={handleSaveCipher} initialCipher={editingCipher} defaultPartition={activePartition} defaultCategory={activeCategory}/>

      {/* ─── Entropy Generator Modal ─── */}
      <GeneratorModal isOpen={isGeneratorModalOpen} onClose={() => setIsGeneratorModalOpen(false)}/>

      {/* ─── Auto-Lock Security Screen ─── */}
      <AutoLockOverlay isLocked={isLocked} onUnlock={onUnlock}/>
    </div>);
};

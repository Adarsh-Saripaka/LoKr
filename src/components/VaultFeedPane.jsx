import React, { useRef, useEffect } from 'react';
import { Search, Plus, Star, Copy, Check, Globe, Terminal, Cpu, Coins, FileText, UserCheck, Key, } from 'lucide-react';
import {copySecret} from '../services/clipboard';
import toast from 'react-hot-toast';
export const VaultFeedPane = ({ ciphers, selectedCipherId, onSelectCipher, searchQuery, onSearchChange, onNewCipher, onToggleFavorite, className = '', }) => {
    const searchInputRef = useRef(null);
    const [copiedId, setCopiedId] = React.useState(null);
    // Global keyboard shortcut '/' to focus search
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === '/' && document.activeElement !== searchInputRef.current) {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);
    const handleCopyPassword = (e, cipher) => {
        e.stopPropagation();
        copySecret(cipher.password);
        setCopiedId(cipher.id);
        toast.success(`Password for ${cipher.name} copied`);
        setTimeout(() => setCopiedId(null), 500);
    };
    const getCategoryIcon = (category) => {
        switch (category) {
            case 'logins': return <Globe className="w-4 h-4 text-[#2563EB]"/>;
            case 'apikeys': return <Cpu className="w-4 h-4 text-[#3B82F6]"/>;
            case 'ssh': return <Terminal className="w-4 h-4 text-[#22C55E]"/>;
            case 'crypto': return <Coins className="w-4 h-4 text-[#F59E0B]"/>;
            case 'notes': return <FileText className="w-4 h-4 text-[#A855F7]"/>;
            case 'identities': return <UserCheck className="w-4 h-4 text-[#EF4444]"/>;
            default: return <Key className="w-4 h-4 text-[#2563EB]"/>;
        }
    };
    return (<section className={`w-full h-full bg-[#0D0F12] border-r border-[#212530] flex flex-col ${className}`}>
      {/* ─── Search & Add Bar ─── */}
      <div className="p-4 border-b border-[#212530] space-y-3 bg-[#0D0F12]">
        <div className="flex items-center justify-between">
          <span className="type-headline-sm text-white">Vault Items</span>
          <button type="button" onClick={onNewCipher} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2563EB] text-white rounded-[4px] text-xs font-semibold hover:bg-[#1D4ED8] transition-all shadow-sm cursor-pointer">
            <Plus className="w-3.5 h-3.5 stroke-[2.5]"/>
            <span>New Item</span>
          </button>
        </div>

        {/* Clean Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E95A5]"/>
          <input ref={searchInputRef} type="text" value={searchQuery} onChange={e => onSearchChange(e.target.value)} placeholder="Search passwords..." className="w-full pl-9 pr-8 py-2 bg-[#14171D] border border-[#212530] text-xs text-white placeholder-[#8E95A5] rounded-[6px] transition-colors focus:border-[#2563EB] outline-none"/>
        </div>
      </div>

      {/* ─── Clean Item List ─── */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#212530]/50">
        {ciphers.length === 0 ? (<div className="p-8 text-center space-y-2">
            <p className="text-xs text-[#8E95A5]">No credentials found.</p>
            <button type="button" onClick={onNewCipher} className="text-xs text-[#2563EB] hover:underline cursor-pointer">
              + Add a new password
            </button>
          </div>) : (ciphers.map(cipher => {
            const isSelected = selectedCipherId === cipher.id;
            return (<div key={cipher.id} onClick={() => onSelectCipher(cipher.id)} className={`relative group p-3.5 cursor-pointer transition-all flex items-center justify-between gap-3 ${isSelected
                    ? 'bg-[#2563EB]/10 border-l-2 border-l-[#2563EB] pl-[12px]'
                    : 'bg-[#0D0F12] hover:bg-[#14171D] pl-3.5'}`}>
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-[6px] bg-[#14171D] border border-[#212530] flex items-center justify-center shrink-0">
                    {getCategoryIcon(cipher.categoryId)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-white truncate">
                        {cipher.name}
                      </span>
                      {cipher.isFavorite && (<Star className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B] shrink-0"/>)}
                    </div>

                    <div className="text-[11px] text-[#8E95A5] truncate mt-0.5">
                      {cipher.username || cipher.email || cipher.domain || 'No Identity'}
                    </div>
                  </div>
                </div>

                {/* Hover Copy Button */}
                <button type="button" onClick={e => handleCopyPassword(e, cipher)} className={`p-1.5 rounded-[4px] border text-xs transition-all cursor-pointer ${copiedId === cipher.id
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'opacity-0 group-hover:opacity-100 bg-[#14171D] text-[#8E95A5] border-[#212530] hover:text-[#2563EB] hover:border-[#2563EB]'}`} title="Copy Password">
                  {copiedId === cipher.id ? <Check className="w-3.5 h-3.5"/> : <Copy className="w-3.5 h-3.5"/>}
                </button>
              </div>);
        }))}
      </div>
    </section>);
};

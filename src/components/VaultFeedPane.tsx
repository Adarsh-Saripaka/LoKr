import React, { useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  Star,
  Copy,
  Check,
  Globe,
  Terminal,
  Cpu,
  Coins,
  FileText,
  UserCheck,
  Key,
} from 'lucide-react';
import type { CipherItem } from '../types';
import toast from 'react-hot-toast';

interface VaultFeedPaneProps {
  ciphers: CipherItem[];
  selectedCipherId: string | null;
  onSelectCipher: (id: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNewCipher: () => void;
  onToggleFavorite: (id: string) => void;
  className?: string;
}

export const VaultFeedPane: React.FC<VaultFeedPaneProps> = ({
  ciphers,
  selectedCipherId,
  onSelectCipher,
  searchQuery,
  onSearchChange,
  onNewCipher,
  onToggleFavorite,
  className = '',
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  // Global keyboard shortcut '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCopyPassword = (e: React.MouseEvent, cipher: CipherItem) => {
    e.stopPropagation();
    navigator.clipboard.writeText(cipher.password);
    setCopiedId(cipher.id);
    toast.success(`Password for ${cipher.name} copied`);
    setTimeout(() => setCopiedId(null), 500);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'logins': return <Globe className="w-4 h-4 text-[#00F0FF]" />;
      case 'apikeys': return <Cpu className="w-4 h-4 text-[#548DFF]" />;
      case 'ssh': return <Terminal className="w-4 h-4 text-[#10B981]" />;
      case 'crypto': return <Coins className="w-4 h-4 text-[#F59E0B]" />;
      case 'notes': return <FileText className="w-4 h-4 text-[#AF8EFF]" />;
      case 'identities': return <UserCheck className="w-4 h-4 text-[#FF3366]" />;
      default: return <Key className="w-4 h-4 text-[#00F0FF]" />;
    }
  };

  return (
    <section
      className={`w-full h-full bg-[#090A0F] border-r border-[#222938] flex flex-col ${className}`}
    >
      {/* ─── Search & Add Bar ─── */}
      <div className="p-4 border-b border-[#222938] space-y-3 bg-[#090A0F]">
        <div className="flex items-center justify-between">
          <span className="type-headline-sm text-[#F8FAFC]">Vault Items</span>
          <button
            type="button"
            onClick={onNewCipher}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00F0FF] text-[#040507] rounded-[4px] text-xs font-semibold hover:bg-[#7DF4FF] transition-all shadow-[0_0_12px_rgba(0,240,255,0.25)]"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New Item</span>
          </button>
        </div>

        {/* Clean Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#849495]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search passwords..."
            className="w-full pl-9 pr-8 py-2 bg-[#11141D] border border-[#222938] text-xs text-[#F8FAFC] placeholder-[#849495] rounded-[6px] transition-colors focus:border-[#00F0FF]"
          />
        </div>
      </div>

      {/* ─── Clean Item List ─── */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#222938]/50">
        {ciphers.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-xs text-[#849495]">No credentials found.</p>
            <button
              type="button"
              onClick={onNewCipher}
              className="text-xs text-[#00F0FF] hover:underline"
            >
              + Add a new password
            </button>
          </div>
        ) : (
          ciphers.map(cipher => {
            const isSelected = selectedCipherId === cipher.id;

            return (
              <div
                key={cipher.id}
                onClick={() => onSelectCipher(cipher.id)}
                className={`relative group p-3.5 cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#181C28] border-l-2 border-l-[#00F0FF] pl-[12px]'
                    : 'bg-[#090A0F] hover:bg-[#11141D] pl-3.5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-[6px] bg-[#11141D] border border-[#222938] flex items-center justify-center shrink-0">
                    {getCategoryIcon(cipher.categoryId)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#F8FAFC] truncate">
                        {cipher.name}
                      </span>
                      {cipher.isFavorite && (
                        <Star className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B] shrink-0" />
                      )}
                    </div>

                    <div className="text-[11px] text-[#849495] truncate mt-0.5">
                      {cipher.username || cipher.email || cipher.domain || 'No Identity'}
                    </div>
                  </div>
                </div>

                {/* Hover Copy Button */}
                <button
                  type="button"
                  onClick={e => handleCopyPassword(e, cipher)}
                  className={`p-1.5 rounded-[4px] border text-xs transition-all ${
                    copiedId === cipher.id
                      ? 'bg-[#00F0FF] text-[#040507] border-[#00F0FF]'
                      : 'opacity-0 group-hover:opacity-100 bg-[#181C28] text-[#b9cacb] border-[#222938] hover:text-[#00F0FF] hover:border-[#00F0FF]'
                  }`}
                  title="Copy Password"
                >
                  {copiedId === cipher.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

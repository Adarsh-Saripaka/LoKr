import React, { useState } from 'react';
import {
  ExternalLink,
  Star,
  Edit3,
  Trash2,
  Copy,
  Check,
  Globe,
  Tag,
  Lock,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';
import type { CipherItem } from '../types';
import { SecretReservoir } from './SecretReservoir';
import { TotpPulseWheel } from './TotpPulseWheel';
import { EntropyMeter } from './EntropyMeter';
import toast from 'react-hot-toast';

interface CipherWorkspacePaneProps {
  cipher: CipherItem | null;
  onEdit: (cipher: CipherItem) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onRegenerateSecret: (cipher: CipherItem) => void;
  onNewCipher: () => void;
  className?: string;
}

export const CipherWorkspacePane: React.FC<CipherWorkspacePaneProps> = ({
  cipher,
  onEdit,
  onDelete,
  onToggleFavorite,
  onRegenerateSecret,
  onNewCipher,
  className = '',
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  if (!cipher) {
    return (
      <main className={`flex-1 w-full bg-[#11141D] flex flex-col items-center justify-center p-8 text-center select-none ${className}`}>
        <div className="w-14 h-14 rounded-[8px] bg-[#090A0F] border border-[#222938] flex items-center justify-center mb-4 text-[#00F0FF]">
          <Lock className="w-6 h-6" />
        </div>
        <h3 className="type-headline-sm text-[#F8FAFC] mb-1">Select an Item</h3>
        <p className="type-body-sm text-[#849495] max-w-xs mb-6">
          Choose a credential from the list to view or copy secrets.
        </p>
        <button
          type="button"
          onClick={onNewCipher}
          className="px-4 py-2 bg-[#00F0FF] text-[#040507] text-xs font-semibold rounded-[4px] hover:bg-[#7DF4FF] transition-all shadow-[0_0_12px_rgba(0,240,255,0.25)]"
        >
          + Add New Password
        </button>
      </main>
    );
  }

  const handleCopyText = (val: string, label: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(label);
    toast.success(`${label} copied`);
    setTimeout(() => setCopiedField(null), 500);
  };

  return (
    <main className={`flex-1 w-full bg-[#11141D] flex flex-col overflow-y-auto ${className}`}>
      {/* ─── Top Workspace Toolbar ─── */}
      <div className="p-4 bg-[#181C28] border-b border-[#222938] flex items-center justify-between gap-4 sticky top-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-[6px] bg-[#11141D] border border-[#38445D] flex items-center justify-center text-[#00F0FF] font-bold font-mono text-sm">
            {cipher.name.slice(0, 2).toUpperCase()}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="type-headline-md text-[#F8FAFC] truncate">{cipher.name}</h2>
              {cipher.isFavorite && (
                <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B] shrink-0" />
              )}
            </div>

            {cipher.domain && (
              <a
                href={cipher.domain.startsWith('http') ? cipher.domain : `https://${cipher.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-[#00F0FF] hover:underline font-mono mt-0.5"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{cipher.domain}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(cipher.id)}
            className={`p-2 rounded-[4px] border transition-colors ${
              cipher.isFavorite
                ? 'bg-[#11141D] border-[#F59E0B]/40 text-[#F59E0B]'
                : 'bg-[#11141D] border-[#222938] text-[#849495] hover:text-[#F59E0B]'
            }`}
            title={cipher.isFavorite ? 'Unstar' : 'Star'}
          >
            <Star className={`w-4 h-4 ${cipher.isFavorite ? 'fill-[#F59E0B]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onEdit(cipher)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#11141D] border border-[#38445D] hover:border-[#00F0FF] text-[#F8FAFC] hover:text-[#00F0FF] rounded-[4px] text-xs font-medium transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Delete "${cipher.name}"?`)) {
                onDelete(cipher.id);
              }
            }}
            className="p-2 text-[#849495] hover:text-[#FF3366] hover:bg-[rgba(255,51,102,0.1)] rounded-[4px] transition-all"
            title="Delete Item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="p-6 space-y-6 max-w-3xl mx-auto w-full">
        {/* Primary Secret Payload */}
        <div className="space-y-4 bg-[#090A0F] border border-[#222938] rounded-[8px] p-5">
          <SecretReservoir
            value={cipher.password}
            label="Password / Secret"
            allowRegenerate
            onRegenerate={() => onRegenerateSecret(cipher)}
          />

          {/* Identifier / Username */}
          {(cipher.username || cipher.email) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {cipher.username && (
                <div className="space-y-1">
                  <span className="type-label-caps text-[#849495]">Username</span>
                  <div className="flex items-center justify-between p-2.5 bg-[#11141D] border border-[#222938] rounded-[4px]">
                    <span className="type-mono-sm text-[#F8FAFC] select-all truncate">{cipher.username}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(cipher.username, 'Username')}
                      className="text-[#849495] hover:text-[#00F0FF] transition-colors pl-2"
                    >
                      {copiedField === 'Username' ? <Check className="w-3.5 h-3.5 text-[#00F0FF]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              {cipher.email && (
                <div className="space-y-1">
                  <span className="type-label-caps text-[#849495]">Email</span>
                  <div className="flex items-center justify-between p-2.5 bg-[#11141D] border border-[#222938] rounded-[4px]">
                    <span className="type-mono-sm text-[#F8FAFC] select-all truncate">{cipher.email}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(cipher.email, 'Email')}
                      className="text-[#849495] hover:text-[#00F0FF] transition-colors pl-2"
                    >
                      {copiedField === 'Email' ? <Check className="w-3.5 h-3.5 text-[#00F0FF]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* TOTP Authenticator if present */}
        {cipher.totpSecret && (
          <div className="space-y-1.5">
            <span className="type-label-caps text-[#849495]">Two-Factor Authenticator</span>
            <TotpPulseWheel secretKey={cipher.totpSecret} />
          </div>
        )}

        {/* Dynamic Custom Fields */}
        {cipher.customFields && cipher.customFields.length > 0 && (
          <div className="space-y-3 bg-[#090A0F] border border-[#222938] rounded-[8px] p-5">
            <span className="type-label-caps text-[#849495]">Custom Fields</span>
            <div className="space-y-3">
              {cipher.customFields.map(field => (
                <div key={field.id} className="space-y-1">
                  {field.isSecret ? (
                    <SecretReservoir
                      value={field.value}
                      label={field.label}
                      multiline={field.type === 'multiline'}
                    />
                  ) : (
                    <div>
                      <span className="type-label-caps text-[#849495]">{field.label}</span>
                      <div className="flex items-center justify-between p-2.5 bg-[#11141D] border border-[#222938] rounded-[4px] mt-1">
                        <span className="type-mono-sm text-[#F8FAFC] select-all break-all">{field.value}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(field.value, field.label)}
                          className="text-[#849495] hover:text-[#00F0FF] transition-colors pl-2"
                        >
                          {copiedField === field.label ? <Check className="w-3.5 h-3.5 text-[#00F0FF]" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {cipher.notes && (
          <div className="space-y-1 bg-[#090A0F] border border-[#222938] rounded-[8px] p-5">
            <span className="type-label-caps text-[#849495]">Notes</span>
            <p className="type-mono-sm text-[#e3e1e9] whitespace-pre-wrap leading-relaxed pt-1">
              {cipher.notes}
            </p>
          </div>
        )}

        {/* Tags */}
        {cipher.tags && cipher.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <Tag className="w-3.5 h-3.5 text-[#849495]" />
            {cipher.tags.map(tag => (
              <span
                key={tag}
                className="px-2.5 py-0.5 bg-[#181C28] border border-[#222938] text-[11px] font-mono text-[#00F0FF] rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Progressive Disclosure: Technical Attestation Accordion */}
        <div className="pt-4 border-t border-[#222938]">
          <button
            type="button"
            onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
            className="flex items-center gap-2 text-xs font-mono text-[#849495] hover:text-[#00F0FF] transition-colors"
          >
            {showTechnicalDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>{showTechnicalDetails ? 'Hide Technical Attestation' : 'View Technical Attestation & Hashes'}</span>
          </button>

          {showTechnicalDetails && (
            <div className="mt-3 p-4 bg-[#090A0F] border border-[#222938] rounded-[6px] space-y-3">
              <EntropyMeter password={cipher.password} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-mono text-[#849495]">
                <div className="p-2 bg-[#11141D] rounded-[4px]">
                  <div>Cipher: <span className="text-[#F8FAFC]">{cipher.cryptoMeta.cipher}</span></div>
                  <div>KDF: <span className="text-[#F8FAFC]">{cipher.cryptoMeta.kdf} (600K rounds)</span></div>
                </div>
                <div className="p-2 bg-[#11141D] rounded-[4px]">
                  <div>Fingerprint: <span className="text-[#00F0FF]">{cipher.cryptoMeta.fingerprint}</span></div>
                  <div>Tag: <span className="text-[#F8FAFC]">{cipher.cryptoMeta.tagHex.slice(0, 10)}...</span></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

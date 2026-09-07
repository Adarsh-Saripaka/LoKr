import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Lock,
  RefreshCw,
  Globe,
  Key,
  Terminal,
  Cpu,
  Coins,
  FileText,
  UserCheck,
  Shield,
  Layers,
} from 'lucide-react';
import type { CipherItem, PartitionId, CategoryId, CustomField } from '../types';
import { VAULT_PARTITIONS, VAULT_CATEGORIES } from '../services/mockVaultService';
import { generatePassword, generatePassphrase, generateSeedPhrase, generateHexKey } from '../services/webCryptoService';
import { EntropyMeter } from './EntropyMeter';

interface CipherEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (cipherData: any) => void;
  initialCipher?: CipherItem | null;
  defaultPartition?: PartitionId;
  defaultCategory?: CategoryId;
}

export const CipherEditModal: React.FC<CipherEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialCipher,
  defaultPartition = 'personal',
  defaultCategory = 'logins',
}) => {
  if (!isOpen) return null;

  const isEditing = !!initialCipher;

  const [name, setName] = useState(initialCipher?.name || '');
  const [domain, setDomain] = useState(initialCipher?.domain || '');
  const [username, setUsername] = useState(initialCipher?.username || '');
  const [email, setEmail] = useState(initialCipher?.email || '');
  const [password, setPassword] = useState(initialCipher?.password || '');
  const [totpSecret, setTotpSecret] = useState(initialCipher?.totpSecret || '');
  const [notes, setNotes] = useState(initialCipher?.notes || '');
  const [partitionId, setPartitionId] = useState<PartitionId>(initialCipher?.partitionId || defaultPartition);
  const [categoryId, setCategoryId] = useState<CategoryId>(
    initialCipher?.categoryId || (defaultCategory === 'all' ? 'logins' : defaultCategory)
  );
  const [tagsInput, setTagsInput] = useState(initialCipher?.tags?.join(', ') || '');
  const [isFavorite, setIsFavorite] = useState(initialCipher?.isFavorite || false);
  const [customFields, setCustomFields] = useState<CustomField[]>(
    initialCipher?.customFields || []
  );

  const handleQuickGenerate = () => {
    if (categoryId === 'crypto') {
      setPassword(generateSeedPhrase(12).join(' '));
    } else if (categoryId === 'apikeys' || categoryId === 'ssh') {
      setPassword(generateHexKey(32));
    } else {
      setPassword(generatePassword({ length: 24, symbols: true, digits: true }));
    }
  };

  const handleAddCustomField = () => {
    const newField: CustomField = {
      id: `f-${Date.now()}`,
      label: 'New Secret Attribute',
      value: '',
      type: 'password',
      isSecret: true,
    };
    setCustomFields([...customFields, newField]);
  };

  const handleUpdateCustomField = (id: string, updates: Partial<CustomField>) => {
    setCustomFields(customFields.map(f => (f.id === id ? { ...f, ...updates } : f)));
  };

  const handleRemoveCustomField = (id: string) => {
    setCustomFields(customFields.filter(f => f.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const tags = tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);

    const payload = {
      ...(initialCipher || {}),
      name: name.trim(),
      domain: domain.trim(),
      username: username.trim(),
      email: email.trim(),
      password: password || generatePassword({ length: 20 }),
      totpSecret: totpSecret.trim() || undefined,
      notes: notes.trim(),
      partitionId,
      categoryId,
      tags,
      isFavorite,
      customFields,
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#090A0F] border border-[#38445D] rounded-[8px] shadow-[0_0_32px_rgba(0,0,0,0.8)] overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-[#11141D] border-b border-[#222938]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[4px] bg-[#181C28] border border-[#00F0FF] flex items-center justify-center text-[#00F0FF]">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="type-headline-sm text-[#F8FAFC]">
                {isEditing ? `Edit Sovereign Cipher: ${initialCipher.name}` : 'Create Sovereign Cryptographic Cipher'}
              </h3>
              <p className="text-[10px] font-mono text-[#849495]">ENCRYPTED WITH CLIENT-SIDE AES-256-GCM</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#849495] hover:text-[#FF3366] hover:bg-[#181C28] rounded-[4px] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Partition & Category Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="type-label-caps text-[#849495]">Enclave Partition</label>
              <select
                value={partitionId}
                onChange={e => setPartitionId(e.target.value as PartitionId)}
                className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[4px] focus:border-[#00F0FF]"
              >
                {VAULT_PARTITIONS.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="type-label-caps text-[#849495]">Cipher Category</label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value as CategoryId)}
                className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[4px] focus:border-[#00F0FF]"
              >
                {VAULT_CATEGORIES.filter(c => c.id !== 'all').map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title & Domain */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="type-label-caps text-[#849495]">Cipher Title *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Proton Sovereign Mail, AWS Root"
                className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs text-[#F8FAFC] rounded-[4px] font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="type-label-caps text-[#849495]">Domain / Hostname</label>
              <input
                type="text"
                value={domain}
                onChange={e => setDomain(e.target.value)}
                placeholder="e.g. proton.me, aws.amazon.com"
                className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[4px]"
              />
            </div>
          </div>

          {/* Username & Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="type-label-caps text-[#849495]">Username / Identifier</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="e.g. lokr.custodian"
                className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[4px]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="type-label-caps text-[#849495]">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="e.g. custodian@lokr.internal"
                className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[4px]"
              />
            </div>
          </div>

          {/* Master Password / Secret Payload */}
          <div className="space-y-2 bg-[#11141D] border border-[#222938] rounded-[6px] p-3">
            <div className="flex items-center justify-between">
              <label className="type-label-caps text-[#00F0FF]">Master Secret Payload *</label>
              <button
                type="button"
                onClick={handleQuickGenerate}
                className="flex items-center gap-1 text-[11px] font-mono text-[#00F0FF] hover:underline"
              >
                <RefreshCw className="w-3 h-3" />
                <span>GENERATE HIGH-ENTROPY</span>
              </button>
            </div>

            <input
              type="text"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter or generate secret payload..."
              className="w-full px-3 py-2 bg-[#090A0F] border border-[#222938] text-xs font-mono tracking-wider text-[#F8FAFC] rounded-[4px]"
            />

            {password && <EntropyMeter password={password} compact />}
          </div>

          {/* TOTP Authenticator Secret */}
          <div className="space-y-1.5">
            <label className="type-label-caps text-[#849495]">Two-Factor TOTP Secret (Base32 Key)</label>
            <input
              type="text"
              value={totpSecret}
              onChange={e => setTotpSecret(e.target.value.replace(/\s+/g, '').toUpperCase())}
              placeholder="e.g. JBSWY3DPEHPK3PXP"
              className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs font-mono text-[#00F0FF] rounded-[4px]"
            />
          </div>

          {/* Dynamic Custom Fields */}
          <div className="space-y-3 pt-2 border-t border-[#222938]">
            <div className="flex items-center justify-between">
              <span className="type-label-caps text-[#b9cacb] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#548DFF]" />
                <span>Dynamic Custom Fields</span>
              </span>
              <button
                type="button"
                onClick={handleAddCustomField}
                className="flex items-center gap-1 text-xs font-mono text-[#00F0FF] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Field</span>
              </button>
            </div>

            {customFields.map(field => (
              <div key={field.id} className="p-2.5 bg-[#11141D] border border-[#222938] rounded-[4px] space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={field.label}
                    onChange={e => handleUpdateCustomField(field.id, { label: e.target.value })}
                    placeholder="Field Label (e.g. API Key ID, PIN)"
                    className="flex-1 px-2 py-1 bg-[#090A0F] border border-[#222938] text-xs text-[#F8FAFC] rounded-[2px]"
                  />
                  <select
                    value={field.type}
                    onChange={e =>
                      handleUpdateCustomField(field.id, {
                        type: e.target.value as any,
                        isSecret: e.target.value === 'password' || e.target.value === 'multiline',
                      })
                    }
                    className="px-2 py-1 bg-[#090A0F] border border-[#222938] text-[11px] font-mono text-[#b9cacb] rounded-[2px]"
                  >
                    <option value="text">Public Text</option>
                    <option value="password">Secret / Masked</option>
                    <option value="multiline">Multiline PEM / Key</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomField(field.id)}
                    className="p-1 text-[#849495] hover:text-[#FF3366] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {field.type === 'multiline' ? (
                  <textarea
                    value={field.value}
                    onChange={e => handleUpdateCustomField(field.id, { value: e.target.value })}
                    placeholder="Paste private key block or multi-line payload..."
                    rows={3}
                    className="w-full px-2 py-1.5 bg-[#090A0F] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[2px]"
                  />
                ) : (
                  <input
                    type={field.isSecret ? 'password' : 'text'}
                    value={field.value}
                    onChange={e => handleUpdateCustomField(field.id, { value: e.target.value })}
                    placeholder="Field value..."
                    className="w-full px-2 py-1 bg-[#090A0F] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[2px]"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Notes & Tags */}
          <div className="space-y-3 pt-2 border-t border-[#222938]">
            <div className="space-y-1.5">
              <label className="type-label-caps text-[#849495]">Encrypted Tactical Notes</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="Additional operational instructions or recovery notes..."
                className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs font-mono text-[#F8FAFC] rounded-[4px]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="type-label-caps text-[#849495]">Enclave Tags (Comma separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                placeholder="e.g. prod, aws, core, email"
                className="w-full px-3 py-2 bg-[#11141D] border border-[#222938] text-xs font-mono text-[#00F0FF] rounded-[4px]"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#222938]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#181C28] border border-[#38445D] hover:border-[#00F0FF] text-[#F8FAFC] text-xs font-semibold rounded-[4px] transition-colors"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#00F0FF] text-[#040507] text-xs font-semibold rounded-[4px] hover:bg-[#7DF4FF] transition-all shadow-[0_0_16px_rgba(0,240,255,0.4)]"
            >
              {isEditing ? 'COMMIT CIPHER UPDATES' : 'ENCRYPT & SEAL CIPHER'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

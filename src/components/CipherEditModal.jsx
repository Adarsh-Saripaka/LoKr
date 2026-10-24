import React, { useState } from 'react';
import { X, Plus, Trash2, Lock, RefreshCw, Layers, } from 'lucide-react';
import { VAULT_PARTITIONS, VAULT_CATEGORIES } from '../constants/vaultConstants';
import { generatePassword, generateSeedPhrase, generateHexKey, generateTotpSecret } from '../services/webCryptoService';
import { EntropyMeter } from './EntropyMeter';
export const CipherEditModal = ({ isOpen, onClose, onSave, initialCipher, defaultPartition = 'personal', defaultCategory = 'logins', }) => {
    if (!isOpen)
        return null;
    const isEditing = !!initialCipher;
    const [name, setName] = useState(initialCipher?.name || '');
    const [domain, setDomain] = useState(initialCipher?.domain || '');
    const [username, setUsername] = useState(initialCipher?.username || '');
    const [email, setEmail] = useState(initialCipher?.email || '');
    const [password, setPassword] = useState(initialCipher?.password || '');
    const [totpSecret, setTotpSecret] = useState(initialCipher?.totpSecret || '');
    const [notes, setNotes] = useState(initialCipher?.notes || '');
    const [partitionId, setPartitionId] = useState(initialCipher?.partitionId || defaultPartition);
    const [categoryId, setCategoryId] = useState(initialCipher?.categoryId || (defaultCategory === 'all' ? 'logins' : defaultCategory));
    const [tagsInput, setTagsInput] = useState(initialCipher?.tags?.join(', ') || '');
    const [isFavorite, setIsFavorite] = useState(initialCipher?.isFavorite || false);
    const [customFields, setCustomFields] = useState(initialCipher?.customFields || []);
    const handleQuickGenerate = async () => {
        if (categoryId === 'crypto') {
            const words = await generateSeedPhrase(12);
            setPassword(words.join(' '));
        }
        else if (categoryId === 'apikeys' || categoryId === 'ssh') {
            setPassword(generateHexKey(32));
        }
        else {
            setPassword(generatePassword({ length: 24, symbols: true, digits: true }));
        }
    };
    const handleAddCustomField = () => {
        const newField = {
            id: `f-${Date.now()}`,
            label: 'New Secret Attribute',
            value: '',
            type: 'password',
            isSecret: true,
        };
        setCustomFields([...customFields, newField]);
    };
    const handleUpdateCustomField = (id, updates) => {
        setCustomFields(customFields.map(f => (f.id === id ? { ...f, ...updates } : f)));
    };
    const handleRemoveCustomField = (id) => {
        setCustomFields(customFields.filter(f => f.id !== id));
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim())
            return;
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
    return (<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090B]/95 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#14171D] border border-[#212530] rounded-[8px] shadow-lg overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-[#08090B] border-b border-[#212530]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[4px] bg-[#14171D] border border-[#2563EB] flex items-center justify-center text-[#2563EB]">
              <Lock className="w-4 h-4"/>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                {isEditing ? `Edit Sovereign Cipher: ${initialCipher.name}` : 'Create Sovereign Cryptographic Cipher'}
              </h3>
              <p className="text-[10px] font-mono text-[#8E95A5]">ENCRYPTED WITH CLIENT-SIDE AES-256-GCM</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-[#8E95A5] hover:text-[#EF4444] hover:bg-[#14171D] rounded-[4px] transition-colors cursor-pointer">
            <X className="w-5 h-5"/>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Partition & Category Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Enclave Partition</label>
              <select value={partitionId} onChange={e => setPartitionId(e.target.value)} className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-white rounded-[4px] focus:border-[#2563EB] outline-none">
                {VAULT_PARTITIONS.map(p => (<option key={p.id} value={p.id}>
                    {p.name}
                  </option>))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Cipher Category</label>
              <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-white rounded-[4px] focus:border-[#2563EB] outline-none">
                {VAULT_CATEGORIES.filter(c => c.id !== 'all').map(c => (<option key={c.id} value={c.id}>
                    {c.name}
                  </option>))}
              </select>
            </div>
          </div>

          {/* Title & Domain */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Cipher Title *</label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Proton Sovereign Mail, AWS Root" className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs text-white rounded-[4px] font-medium focus:border-[#2563EB] outline-none"/>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Domain / Hostname</label>
              <input type="text" value={domain} onChange={e => setDomain(e.target.value)} placeholder="e.g. proton.me, aws.amazon.com" className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-white rounded-[4px] focus:border-[#2563EB] outline-none"/>
            </div>
          </div>

          {/* Username & Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Username / Identifier</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. lokr.custodian" className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-white rounded-[4px] focus:border-[#2563EB] outline-none"/>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="e.g. custodian@lokr.internal" className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-white rounded-[4px] focus:border-[#2563EB] outline-none"/>
            </div>
          </div>

          {/* Master Password / Secret Payload */}
          <div className="space-y-2 bg-[#08090B] border border-[#212530] rounded-[6px] p-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-mono text-[#2563EB]">Master Secret Payload *</label>
              <button type="button" onClick={handleQuickGenerate} className="flex items-center gap-1 text-[11px] font-mono text-[#2563EB] hover:underline cursor-pointer">
                <RefreshCw className="w-3 h-3"/>
                <span>GENERATE HIGH-ENTROPY</span>
              </button>
            </div>

            <input type="text" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter or generate secret payload..." className="w-full px-3 py-2 bg-[#14171D] border border-[#212530] text-xs font-mono tracking-wider text-white rounded-[4px] focus:border-[#2563EB] outline-none"/>

            {password && <EntropyMeter password={password} compact/>}
          </div>

          {/* TOTP Authenticator Secret */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">2FA Authenticator Setup Key (From Service)</label>
              <button
                type="button"
                onClick={() => setTotpSecret(generateTotpSecret())}
                className="flex items-center gap-1 text-[10px] font-mono text-[#8E95A5] hover:text-[#2563EB] cursor-pointer"
                title="Generate a brand new random Base32 seed (for self-hosted or testing accounts)"
              >
                <RefreshCw className="w-3 h-3" />
                <span>GENERATE RANDOM KEY</span>
              </button>
            </div>
            <input
              type="text"
              value={totpSecret}
              onChange={e => setTotpSecret(e.target.value.trim())}
              placeholder="Paste the secret from GitHub/Google (e.g. 3PZX5CMP7TY6PAZ7 or otpauth://...)"
              className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-[#2563EB] rounded-[4px] focus:border-[#2563EB] outline-none"
            />
            <p className="text-[10px] text-[#8E95A5]">
              Copy the setup key shown by the service (on GitHub, click <span className="text-[#2563EB] font-mono">"setup key"</span> below the QR code) and paste it here.
            </p>
          </div>

          {/* Dynamic Custom Fields */}
          <div className="space-y-3 pt-2 border-t border-[#212530]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-mono text-[#8E95A5] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#3B82F6]"/>
                <span>Dynamic Custom Fields</span>
              </span>
              <button type="button" onClick={handleAddCustomField} className="flex items-center gap-1 text-xs font-mono text-[#2563EB] hover:underline cursor-pointer">
                <Plus className="w-3.5 h-3.5"/>
                <span>Add Custom Field</span>
              </button>
            </div>

            {customFields.map(field => (<div key={field.id} className="p-2.5 bg-[#08090B] border border-[#212530] rounded-[4px] space-y-2">
                <div className="flex items-center gap-2">
                  <input type="text" value={field.label} onChange={e => handleUpdateCustomField(field.id, { label: e.target.value })} placeholder="Field Label (e.g. API Key ID, PIN)" className="flex-1 px-2 py-1 bg-[#14171D] border border-[#212530] text-xs text-white rounded-[2px] focus:border-[#2563EB] outline-none"/>
                  <select value={field.type} onChange={e => handleUpdateCustomField(field.id, {
                type: e.target.value,
                isSecret: e.target.value === 'password' || e.target.value === 'multiline',
            })} className="px-2 py-1 bg-[#14171D] border border-[#212530] text-[11px] font-mono text-[#8E95A5] rounded-[2px] focus:border-[#2563EB] outline-none">
                    <option value="text">Public Text</option>
                    <option value="password">Secret / Masked</option>
                    <option value="multiline">Multiline PEM / Key</option>
                  </select>
                  <button type="button" onClick={() => handleRemoveCustomField(field.id)} className="p-1 text-[#8E95A5] hover:text-[#EF4444] transition-colors cursor-pointer">
                    <Trash2 className="w-4 h-4"/>
                  </button>
                </div>

                {field.type === 'multiline' ? (<textarea value={field.value} onChange={e => handleUpdateCustomField(field.id, { value: e.target.value })} placeholder="Paste private key block or multi-line payload..." rows={3} className="w-full px-2 py-1.5 bg-[#14171D] border border-[#212530] text-xs font-mono text-white rounded-[2px] focus:border-[#2563EB] outline-none"/>) : (<input type={field.isSecret ? 'password' : 'text'} value={field.value} onChange={e => handleUpdateCustomField(field.id, { value: e.target.value })} placeholder="Field value..." className="w-full px-2 py-1 bg-[#14171D] border border-[#212530] text-xs font-mono text-white rounded-[2px] focus:border-[#2563EB] outline-none"/>)}
              </div>))}
          </div>

          {/* Notes & Tags */}
          <div className="space-y-3 pt-2 border-t border-[#212530]">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Encrypted Tactical Notes</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Additional operational instructions or recovery notes..." className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-white rounded-[4px] focus:border-[#2563EB] outline-none"/>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-[#8E95A5]">Enclave Tags (Comma separated)</label>
              <input type="text" value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="e.g. prod, aws, core, email" className="w-full px-3 py-2 bg-[#08090B] border border-[#212530] text-xs font-mono text-[#2563EB] rounded-[4px] focus:border-[#2563EB] outline-none"/>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#212530]">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-[#14171D] border border-[#212530] hover:border-[#2563EB] text-white text-xs font-semibold rounded-[4px] transition-colors cursor-pointer">
              CANCEL
            </button>
            <button type="submit" className="px-5 py-2 bg-[#2563EB] text-white text-xs font-semibold rounded-[4px] hover:bg-[#1D4ED8] transition-all shadow-sm cursor-pointer">
              {isEditing ? 'COMMIT CIPHER UPDATES' : 'ENCRYPT & SEAL CIPHER'}
            </button>
          </div>
        </form>
      </div>
    </div>);
};

import React, { useState } from 'react';
import { ExternalLink, Star, Edit3, Trash2, Copy, Check, Globe, Tag, Lock, ChevronDown, ChevronUp, } from 'lucide-react';
import { SecretReservoir } from './SecretReservoir';
import { TotpPulseWheel } from './TotpPulseWheel';
import { EntropyMeter } from './EntropyMeter';
import {copySecret} from '../services/clipboard';
import toast from 'react-hot-toast';
export const CipherWorkspacePane = ({ cipher, onEdit, onDelete, onToggleFavorite, onRegenerateSecret, onNewCipher, className = '', }) => {
    const [copiedField, setCopiedField] = useState(null);
    const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
    if (!cipher) {
        return (<main className={`flex-1 w-full bg-[#08090B] flex flex-col items-center justify-center p-8 text-center select-none ${className}`}>
        <div className="w-14 h-14 rounded-[8px] bg-[#14171D] border border-[#212530] flex items-center justify-center mb-4 text-[#2563EB]">
          <Lock className="w-6 h-6"/>
        </div>
        <h3 className="type-headline-sm text-white mb-1">Select an Item</h3>
        <p className="type-body-sm text-[#8E95A5] max-w-xs mb-6">
          Choose a credential from the list to view or copy secrets.
        </p>
        <button type="button" onClick={onNewCipher} className="px-4 py-2 bg-[#2563EB] text-white text-xs font-semibold rounded-[4px] hover:bg-[#1D4ED8] transition-all shadow-sm cursor-pointer">
          + Add New Password
        </button>
      </main>);
    }
    const handleCopyText = (val, label) => {
        copySecret(val);
        setCopiedField(label);
        toast.success(`${label} copied`);
        setTimeout(() => setCopiedField(null), 500);
    };
    return (<main className={`flex-1 w-full bg-[#08090B] flex flex-col overflow-y-auto ${className}`}>
      {/* ─── Top Workspace Toolbar ─── */}
      <div className="p-4 bg-[#14171D] border-b border-[#212530] flex items-center justify-between gap-4 sticky top-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-[6px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-[#2563EB] font-bold font-mono text-sm">
            {cipher.name.slice(0, 2).toUpperCase()}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="type-headline-md text-white truncate">{cipher.name}</h2>
              {cipher.isFavorite && (<Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B] shrink-0"/>)}
            </div>

            {cipher.domain && (<a href={cipher.domain.startsWith('http') ? cipher.domain : `https://${cipher.domain}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-[#2563EB] hover:underline font-mono mt-0.5">
                <Globe className="w-3.5 h-3.5"/>
                <span>{cipher.domain}</span>
                <ExternalLink className="w-3 h-3"/>
              </a>)}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button type="button" onClick={() => onToggleFavorite(cipher.id)} className={`p-2 rounded-[4px] border transition-colors cursor-pointer ${cipher.isFavorite
            ? 'bg-[#08090B] border-[#F59E0B]/40 text-[#F59E0B]'
            : 'bg-[#08090B] border-[#212530] text-[#8E95A5] hover:text-[#F59E0B]'}`} title={cipher.isFavorite ? 'Unstar' : 'Star'}>
            <Star className={`w-4 h-4 ${cipher.isFavorite ? 'fill-[#F59E0B]' : ''}`}/>
          </button>

          <button type="button" onClick={() => onEdit(cipher)} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-white hover:text-[#2563EB] rounded-[4px] text-xs font-medium transition-all cursor-pointer">
            <Edit3 className="w-3.5 h-3.5"/>
            <span>Edit</span>
          </button>

          <button type="button" onClick={() => {
            if (window.confirm(`Delete "${cipher.name}"?`)) {
                onDelete(cipher.id);
            }
        }} className="p-2 text-[#8E95A5] hover:text-[#EF4444] hover:bg-[#EF4444]/10 rounded-[4px] transition-all cursor-pointer" title="Delete Item">
            <Trash2 className="w-4 h-4"/>
          </button>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="p-6 space-y-6 max-w-3xl mx-auto w-full">
        {/* Primary Secret Payload */}
        <div className="space-y-4 bg-[#14171D] border border-[#212530] rounded-[8px] p-5">
          <SecretReservoir value={cipher.password} label="Password / Secret" allowRegenerate onRegenerate={() => onRegenerateSecret(cipher)}/>

          {/* Identifier / Username */}
          {(cipher.username || cipher.email) && (<div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {cipher.username && (<div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono text-[#8E95A5]">Username</span>
                  <div className="flex items-center justify-between p-2.5 bg-[#08090B] border border-[#212530] rounded-[4px]">
                    <span className="text-xs font-mono text-white select-all truncate">{cipher.username}</span>
                    <button type="button" onClick={() => handleCopyText(cipher.username, 'Username')} className="text-[#8E95A5] hover:text-[#2563EB] transition-colors pl-2 cursor-pointer">
                      {copiedField === 'Username' ? <Check className="w-3.5 h-3.5 text-[#2563EB]"/> : <Copy className="w-3.5 h-3.5"/>}
                    </button>
                  </div>
                </div>)}

              {cipher.email && (<div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono text-[#8E95A5]">Email</span>
                  <div className="flex items-center justify-between p-2.5 bg-[#08090B] border border-[#212530] rounded-[4px]">
                    <span className="text-xs font-mono text-white select-all truncate">{cipher.email}</span>
                    <button type="button" onClick={() => handleCopyText(cipher.email, 'Email')} className="text-[#8E95A5] hover:text-[#2563EB] transition-colors pl-2 cursor-pointer">
                      {copiedField === 'Email' ? <Check className="w-3.5 h-3.5 text-[#2563EB]"/> : <Copy className="w-3.5 h-3.5"/>}
                    </button>
                  </div>
                </div>)}
            </div>)}
        </div>

        {/* TOTP Authenticator */}
        <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-mono text-[#8E95A5]">Two-Factor Authenticator</span>
            {cipher.totpSecret
              ? <TotpPulseWheel secretKey={cipher.totpSecret} period={cipher.totpPeriod || 30}/>
              : <p className="text-xs text-[#8E95A5]">Not configured. Edit this cipher to add the account's authenticator setup key.</p>}
          </div>

        {/* Dynamic Custom Fields */}
        {cipher.customFields && cipher.customFields.length > 0 && (<div className="space-y-3 bg-[#14171D] border border-[#212530] rounded-[8px] p-5">
            <span className="text-[10px] uppercase font-mono text-[#8E95A5]">Custom Fields</span>
            <div className="space-y-3">
              {cipher.customFields.map(field => (<div key={field.id} className="space-y-1">
                  {field.isSecret ? (<SecretReservoir value={field.value} label={field.label} multiline={field.type === 'multiline'}/>) : (<div>
                      <span className="text-[10px] uppercase font-mono text-[#8E95A5]">{field.label}</span>
                      <div className="flex items-center justify-between p-2.5 bg-[#08090B] border border-[#212530] rounded-[4px] mt-1">
                        <span className="text-xs font-mono text-white select-all break-all">{field.value}</span>
                        <button type="button" onClick={() => handleCopyText(field.value, field.label)} className="text-[#8E95A5] hover:text-[#2563EB] transition-colors pl-2 cursor-pointer">
                          {copiedField === field.label ? <Check className="w-3.5 h-3.5 text-[#2563EB]"/> : <Copy className="w-3.5 h-3.5"/>}
                        </button>
                      </div>
                    </div>)}
                </div>))}
            </div>
          </div>)}

        {/* Notes */}
        {cipher.notes && (<div className="space-y-1 bg-[#14171D] border border-[#212530] rounded-[8px] p-5">
            <span className="text-[10px] uppercase font-mono text-[#8E95A5]">Notes</span>
            <p className="text-xs font-mono text-[#F1F3F7] whitespace-pre-wrap leading-relaxed pt-1">
              {cipher.notes}
            </p>
          </div>)}

        {/* Tags */}
        {cipher.tags && cipher.tags.length > 0 && (<div className="flex items-center gap-2 flex-wrap pt-1">
            <Tag className="w-3.5 h-3.5 text-[#8E95A5]"/>
            {cipher.tags.map(tag => (<span key={tag} className="px-2.5 py-0.5 bg-[#08090B] border border-[#212530] text-[11px] font-mono text-[#2563EB] rounded-full">
                #{tag}
              </span>))}
          </div>)}

        {/* Progressive Disclosure: Technical Attestation Accordion */}
        <div className="pt-4 border-t border-[#212530]">
          <button type="button" onClick={() => setShowTechnicalDetails(!showTechnicalDetails)} className="flex items-center gap-2 text-xs font-mono text-[#8E95A5] hover:text-[#2563EB] transition-colors cursor-pointer">
            {showTechnicalDetails ? <ChevronUp className="w-4 h-4"/> : <ChevronDown className="w-4 h-4"/>}
            <span>{showTechnicalDetails ? 'Hide Technical Attestation' : 'View Technical Attestation & Hashes'}</span>
          </button>

          {showTechnicalDetails && (<div className="mt-3 p-4 bg-[#14171D] border border-[#212530] rounded-[6px] space-y-3">
              <EntropyMeter password={cipher.password}/>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-mono text-[#8E95A5]">
                <div className="p-2 bg-[#08090B] rounded-[4px]">
                  <div>Cipher: <span className="text-white">{cipher.cryptoMeta.cipher}</span></div>
                  <div>KDF: <span className="text-white">{cipher.cryptoMeta.kdf} (600K rounds)</span></div>
                </div>
                <div className="p-2 bg-[#08090B] rounded-[4px]">
                  <div>Fingerprint: <span className="text-[#2563EB]">{cipher.cryptoMeta.fingerprint}</span></div>
                  <div>Tag: <span className="text-white">{cipher.cryptoMeta.tagHex.slice(0, 10)}...</span></div>
                </div>
              </div>
            </div>)}
        </div>
      </div>
    </main>);
};

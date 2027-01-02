import React, { useState } from 'react';
import { X, RefreshCw, Copy, Check, Zap, } from 'lucide-react';
import { generatePassword, generatePassphrase, generateSeedPhrase, generateHexKey, generateTotpSecret, } from '../services/webCryptoService';
import { EntropyMeter } from './EntropyMeter';
import toast from 'react-hot-toast';
import {copySecret} from '../services/clipboard';

export const GeneratorModal = ({ isOpen, onClose, onApplySecret, }) => {
    if (!isOpen)
        return null;
    const [mode, setMode] = useState('password');
    const [length, setLength] = useState(24);
    const [uppercase, setUppercase] = useState(true);
    const [lowercase, setLowercase] = useState(true);
    const [digits, setDigits] = useState(true);
    const [symbols, setSymbols] = useState(true);
    const [wordCount, setWordCount] = useState(4);
    const [separator, setSeparator] = useState('-');
    const [seedWords, setSeedWords] = useState(12);
    const [generatedSecret, setGeneratedSecret] = useState(() => generatePassword({ length: 24, uppercase: true, lowercase: true, digits: true, symbols: true }));
    const [isCopied, setIsCopied] = useState(false);
    const handleGenerate = async (targetMode = mode, targetSeedWords = seedWords) => {
        let result = '';
        if (targetMode === 'password') {
            result = generatePassword({ length, uppercase, lowercase, digits, symbols });
        }
        else if (targetMode === 'passphrase') {
            result = generatePassphrase(wordCount, separator);
        }
        else if (targetMode === 'seed') {
            const words = await generateSeedPhrase(targetSeedWords);
            result = words.join(' ');
        }
        else if (targetMode === 'hex') {
            result = generateHexKey(32);
        }
        else if (targetMode === 'totp') {
            result = generateTotpSecret(32);
        }
        setGeneratedSecret(result);
    };
    const handleCopy = () => {
        copySecret(generatedSecret);
        setIsCopied(true);
        toast.success('High-entropy secret copied', {
            style: {
                background: '#14171D',
                color: '#22C55E',
                border: '1px solid #22C55E',
                fontFamily: 'JetBrains Mono',
                fontSize: '12px',
            },
        });
        setTimeout(() => setIsCopied(false), 500);
    };
    return (<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090B]/95 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#14171D] border border-[#212530] rounded-[8px] shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-[#08090B] border-b border-[#212530]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[4px] bg-[#14171D] border border-[#2563EB] flex items-center justify-center text-[#2563EB]">
              <Zap className="w-4 h-4"/>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Cryptographic Entropy Generator</h3>
              <p className="text-[10px] font-mono text-[#8E95A5]">QUANTUM RANDOM GENERATION ENGINE</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-[#8E95A5] hover:text-[#EF4444] rounded-[4px] transition-colors cursor-pointer">
            <X className="w-5 h-5"/>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Tabs */}
          <div className="grid grid-cols-5 gap-1 p-1 bg-[#08090B] border border-[#212530] rounded-[4px]">
            {['password', 'passphrase', 'seed', 'hex', 'totp'].map(m => (<button key={m} type="button" onClick={() => {
                setMode(m);
                handleGenerate(m);
            }} className={`py-1.5 text-xs font-mono uppercase rounded-[2px] transition-all cursor-pointer ${mode === m
                ? 'bg-[#2563EB] text-white font-semibold shadow-sm'
                : 'text-[#8E95A5] hover:text-white'}`}>
                {m}
              </button>))}
          </div>

          {/* Generated Result Display */}
          <div className="p-3.5 bg-[#08090B] border border-[#212530] rounded-[6px] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#8E95A5]">
              <span>GENERATED PAYLOAD</span>
              <span>{generatedSecret.length} CHARACTERS</span>
            </div>
            <div className="text-lg font-mono text-[#2563EB] break-all select-all font-semibold leading-relaxed">
              {generatedSecret}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#212530]">
              <button type="button" onClick={handleGenerate} className="flex items-center gap-1.5 text-xs font-mono text-[#8E95A5] hover:text-[#2563EB] transition-colors cursor-pointer">
                <RefreshCw className="w-3.5 h-3.5"/>
                <span>REGENERATE</span>
              </button>

              <button type="button" onClick={handleCopy} className={`px-3 py-1 rounded-[4px] text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${isCopied
            ? 'bg-[#2563EB] text-white'
            : 'bg-[#14171D] text-white border border-[#212530] hover:border-[#2563EB]'}`}>
                {isCopied ? <Check className="w-3.5 h-3.5"/> : <Copy className="w-3.5 h-3.5"/>}
                <span>{isCopied ? 'COPIED' : 'COPY'}</span>
              </button>
            </div>
          </div>

          {/* Live Entropy Meter */}
          <EntropyMeter password={generatedSecret}/>

          {/* Parameters configuration */}
          {mode === 'password' && (<div className="space-y-3 bg-[#08090B] p-3.5 border border-[#212530] rounded-[6px]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#8E95A5]">Length:</span>
                <span className="text-[#2563EB] font-bold">{length} characters</span>
              </div>
              <input type="range" min="12" max="64" value={length} onChange={e => {
                setLength(Number(e.target.value));
                handleGenerate();
            }} className="w-full accent-[#2563EB] cursor-pointer"/>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
                <label className="flex items-center gap-2 text-white cursor-pointer">
                  <input type="checkbox" checked={uppercase} onChange={e => {
                setUppercase(e.target.checked);
                handleGenerate();
            }} className="accent-[#2563EB]"/>
                  <span>Uppercase (A-Z)</span>
                </label>
                <label className="flex items-center gap-2 text-white cursor-pointer">
                  <input type="checkbox" checked={lowercase} onChange={e => {
                setLowercase(e.target.checked);
                handleGenerate();
            }} className="accent-[#2563EB]"/>
                  <span>Lowercase (a-z)</span>
                </label>
                <label className="flex items-center gap-2 text-white cursor-pointer">
                  <input type="checkbox" checked={digits} onChange={e => {
                setDigits(e.target.checked);
                handleGenerate();
            }} className="accent-[#2563EB]"/>
                  <span>Digits (0-9)</span>
                </label>
                <label className="flex items-center gap-2 text-white cursor-pointer">
                  <input type="checkbox" checked={symbols} onChange={e => {
                setSymbols(e.target.checked);
                handleGenerate();
            }} className="accent-[#2563EB]"/>
                  <span>Symbols (!@#$%)</span>
                </label>
              </div>
            </div>)}

          {mode === 'passphrase' && (<div className="space-y-3 bg-[#08090B] p-3.5 border border-[#212530] rounded-[6px]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#8E95A5]">Word Count:</span>
                <span className="text-[#2563EB] font-bold">{wordCount} words</span>
              </div>
              <input type="range" min="3" max="8" value={wordCount} onChange={e => {
                setWordCount(Number(e.target.value));
                handleGenerate();
            }} className="w-full accent-[#2563EB] cursor-pointer"/>
            </div>)}

          {mode === 'seed' && (<div className="flex items-center gap-4 bg-[#08090B] p-3.5 border border-[#212530] rounded-[6px] text-xs font-mono">
              <span className="text-[#8E95A5]">BIP-39 Mnemonic:</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" name="seedWords" checked={seedWords === 12} onChange={() => {
                setSeedWords(12);
                handleGenerate('seed', 12);
            }} className="accent-[#2563EB]"/>
                <span className="text-white">12 Words (128-bit)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" name="seedWords" checked={seedWords === 24} onChange={() => {
                setSeedWords(24);
                handleGenerate('seed', 24);
            }} className="accent-[#2563EB]"/>
                <span className="text-white">24 Words (256-bit)</span>
              </label>
            </div>)}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-[#14171D] border border-[#212530] hover:border-[#2563EB] text-white text-xs font-semibold rounded-[4px] cursor-pointer transition-colors">
              CLOSE
            </button>
            {onApplySecret && (<button type="button" onClick={() => {
                onApplySecret(generatedSecret);
                onClose();
            }} className="px-5 py-2 bg-[#2563EB] text-white text-xs font-semibold rounded-[4px] hover:bg-[#1D4ED8] transition-all shadow-sm cursor-pointer">
                APPLY TO CIPHER
              </button>)}
          </div>
        </div>
      </div>
    </div>);
};

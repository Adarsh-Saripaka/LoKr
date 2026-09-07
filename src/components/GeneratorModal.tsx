import React, { useState } from 'react';
import {
  X,
  RefreshCw,
  Copy,
  Check,
  Zap,
  Shield,
  Key,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  generatePassword,
  generatePassphrase,
  generateSeedPhrase,
  generateHexKey,
  calculateEntropy,
} from '../services/webCryptoService';
import { EntropyMeter } from './EntropyMeter';
import toast from 'react-hot-toast';

interface GeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplySecret?: (secret: string) => void;
}

export const GeneratorModal: React.FC<GeneratorModalProps> = ({
  isOpen,
  onClose,
  onApplySecret,
}) => {
  if (!isOpen) return null;

  const [mode, setMode] = useState<'password' | 'passphrase' | 'seed' | 'hex'>('password');
  const [length, setLength] = useState(24);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);

  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState('-');

  const [seedWords, setSeedWords] = useState<12 | 24>(12);

  const [generatedSecret, setGeneratedSecret] = useState(() =>
    generatePassword({ length: 24, uppercase: true, lowercase: true, digits: true, symbols: true })
  );
  const [isCopied, setIsCopied] = useState(false);

  const handleGenerate = () => {
    let result = '';
    if (mode === 'password') {
      result = generatePassword({ length, uppercase, lowercase, digits, symbols });
    } else if (mode === 'passphrase') {
      result = generatePassphrase(wordCount, separator);
    } else if (mode === 'seed') {
      result = generateSeedPhrase(seedWords).join(' ');
    } else if (mode === 'hex') {
      result = generateHexKey(32);
    }
    setGeneratedSecret(result);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedSecret);
    setIsCopied(true);
    toast.success('High-entropy secret copied', {
      style: {
        background: '#11141D',
        color: '#00F0FF',
        border: '1px solid #00F0FF',
        fontFamily: 'JetBrains Mono',
        fontSize: '12px',
      },
    });
    setTimeout(() => setIsCopied(false), 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#090A0F] border border-[#38445D] rounded-[8px] shadow-[0_0_32px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-[#11141D] border-b border-[#222938]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[4px] bg-[#181C28] border border-[#00F0FF] flex items-center justify-center text-[#00F0FF]">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="type-headline-sm text-[#F8FAFC]">Cryptographic Entropy Generator</h3>
              <p className="text-[10px] font-mono text-[#849495]">QUANTUM RANDOM GENERATION ENGINE</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#849495] hover:text-[#FF3366] rounded-[4px] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#11141D] border border-[#222938] rounded-[4px]">
            {(['password', 'passphrase', 'seed', 'hex'] as const).map(m => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setTimeout(handleGenerate, 0);
                }}
                className={`py-1.5 text-xs font-mono uppercase rounded-[2px] transition-all ${
                  mode === m
                    ? 'bg-[#00F0FF] text-[#040507] font-semibold shadow-[0_0_8px_rgba(0,240,255,0.4)]'
                    : 'text-[#849495] hover:text-[#e3e1e9]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Generated Result Display */}
          <div className="p-3.5 bg-[#11141D] border border-[#38445D] rounded-[6px] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#849495]">
              <span>GENERATED PAYLOAD</span>
              <span>{generatedSecret.length} CHARACTERS</span>
            </div>
            <div className="type-mono-md text-[#00F0FF] break-all select-all font-semibold leading-relaxed">
              {generatedSecret}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#222938]">
              <button
                type="button"
                onClick={handleGenerate}
                className="flex items-center gap-1.5 text-xs font-mono text-[#b9cacb] hover:text-[#00F0FF] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>REGENERATE</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className={`px-3 py-1 rounded-[4px] text-xs font-mono flex items-center gap-1.5 transition-all ${
                  isCopied
                    ? 'bg-[#00F0FF] text-[#040507]'
                    : 'bg-[#181C28] text-[#F8FAFC] border border-[#222938] hover:border-[#00F0FF]'
                }`}
              >
                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'COPIED' : 'COPY'}</span>
              </button>
            </div>
          </div>

          {/* Live Entropy Meter */}
          <EntropyMeter password={generatedSecret} />

          {/* Parameters configuration */}
          {mode === 'password' && (
            <div className="space-y-3 bg-[#11141D] p-3.5 border border-[#222938] rounded-[6px]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#849495]">Length:</span>
                <span className="text-[#00F0FF] font-bold">{length} characters</span>
              </div>
              <input
                type="range"
                min="12"
                max="64"
                value={length}
                onChange={e => {
                  setLength(Number(e.target.value));
                  handleGenerate();
                }}
                className="w-full accent-[#00F0FF] cursor-pointer"
              />

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
                <label className="flex items-center gap-2 text-[#e3e1e9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uppercase}
                    onChange={e => {
                      setUppercase(e.target.checked);
                      handleGenerate();
                    }}
                    className="accent-[#00F0FF]"
                  />
                  <span>Uppercase (A-Z)</span>
                </label>
                <label className="flex items-center gap-2 text-[#e3e1e9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lowercase}
                    onChange={e => {
                      setLowercase(e.target.checked);
                      handleGenerate();
                    }}
                    className="accent-[#00F0FF]"
                  />
                  <span>Lowercase (a-z)</span>
                </label>
                <label className="flex items-center gap-2 text-[#e3e1e9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={digits}
                    onChange={e => {
                      setDigits(e.target.checked);
                      handleGenerate();
                    }}
                    className="accent-[#00F0FF]"
                  />
                  <span>Digits (0-9)</span>
                </label>
                <label className="flex items-center gap-2 text-[#e3e1e9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={symbols}
                    onChange={e => {
                      setSymbols(e.target.checked);
                      handleGenerate();
                    }}
                    className="accent-[#00F0FF]"
                  />
                  <span>Symbols (!@#$%)</span>
                </label>
              </div>
            </div>
          )}

          {mode === 'passphrase' && (
            <div className="space-y-3 bg-[#11141D] p-3.5 border border-[#222938] rounded-[6px]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#849495]">Word Count:</span>
                <span className="text-[#00F0FF] font-bold">{wordCount} words</span>
              </div>
              <input
                type="range"
                min="3"
                max="8"
                value={wordCount}
                onChange={e => {
                  setWordCount(Number(e.target.value));
                  handleGenerate();
                }}
                className="w-full accent-[#00F0FF] cursor-pointer"
              />
            </div>
          )}

          {mode === 'seed' && (
            <div className="flex items-center gap-4 bg-[#11141D] p-3.5 border border-[#222938] rounded-[6px] text-xs font-mono">
              <span className="text-[#849495]">BIP-39 Mnemonic:</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="seedWords"
                  checked={seedWords === 12}
                  onChange={() => {
                    setSeedWords(12);
                    handleGenerate();
                  }}
                  className="accent-[#00F0FF]"
                />
                <span>12 Words (128-bit)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="seedWords"
                  checked={seedWords === 24}
                  onChange={() => {
                    setSeedWords(24);
                    handleGenerate();
                  }}
                  className="accent-[#00F0FF]"
                />
                <span>24 Words (256-bit)</span>
              </label>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#181C28] border border-[#38445D] text-[#F8FAFC] text-xs font-semibold rounded-[4px]"
            >
              CLOSE
            </button>
            {onApplySecret && (
              <button
                type="button"
                onClick={() => {
                  onApplySecret(generatedSecret);
                  onClose();
                }}
                className="px-5 py-2 bg-[#00F0FF] text-[#040507] text-xs font-semibold rounded-[4px] shadow-[0_0_16px_rgba(0,240,255,0.4)]"
              >
                APPLY TO CIPHER
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

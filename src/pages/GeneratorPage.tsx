import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft,
  RefreshCw,
  Copy,
  Check,
  Zap,
  Shield,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  generatePassword,
  generatePassphrase,
  generateSeedPhrase,
  generateHexKey,
} from '../services/webCryptoService';
import { EntropyMeter } from '../components/EntropyMeter';
import toast from 'react-hot-toast';

export const GeneratorPage: React.FC = () => {
  const navigate = useNavigate();

  const [mode, setMode] = useState<'password' | 'passphrase' | 'seed' | 'hex'>('password');
  const [length, setLength] = useState(24);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);

  const [wordCount, setWordCount] = useState(5);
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
    toast.success('High-entropy secret committed to clipboard', {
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
    <div className="min-h-screen bg-[#040507] text-[#e3e1e9] font-sans antialiased flex flex-col">
      {/* ─── Header ─── */}
      <header className="p-4 bg-[#090A0F] border-b border-[#222938] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/vault')}
            className="p-1.5 text-[#00F0FF] bg-[#11141D] border border-[#222938] hover:border-[#00F0FF] rounded-[4px] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="type-headline-sm text-[#F8FAFC]">Cryptographic Entropy Generator</h1>
            <p className="text-[10px] font-mono text-[#849495]">CLIENT-SIDE QUANTUM PSEUDORANDOM GENERATOR</p>
          </div>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 space-y-6">
        {/* Mode Selector */}
        <div className="grid grid-cols-4 gap-2 p-1.5 bg-[#090A0F] border border-[#222938] rounded-[6px]">
          {(['password', 'passphrase', 'seed', 'hex'] as const).map(m => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setTimeout(handleGenerate, 0);
              }}
              className={`py-2 text-xs font-mono uppercase rounded-[4px] transition-all ${
                mode === m
                  ? 'bg-[#00F0FF] text-[#040507] font-semibold shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                  : 'text-[#849495] hover:text-[#e3e1e9]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Generated Secret Card */}
        <div className="p-6 bg-[#090A0F] border border-[#38445D] rounded-[8px] space-y-4 shadow-2xl">
          <div className="flex items-center justify-between text-xs font-mono text-[#849495]">
            <span className="type-label-caps text-[#00F0FF]">GENERATED SECRET PAYLOAD</span>
            <span>{generatedSecret.length} CHARACTERS</span>
          </div>

          <div className="p-4 bg-[#11141D] border border-[#222938] rounded-[6px] type-mono-lg text-[#00F0FF] break-all select-all font-semibold leading-relaxed">
            {generatedSecret}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="flex items-center gap-2 px-4 py-2 bg-[#181C28] border border-[#38445D] hover:border-[#00F0FF] text-[#F8FAFC] hover:text-[#00F0FF] text-xs font-mono rounded-[4px] transition-all"
            >
              <RefreshCw className="w-4 h-4 text-[#00F0FF]" />
              <span>REGENERATE RANDOM KEY</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className={`px-5 py-2 rounded-[4px] text-xs font-semibold flex items-center gap-2 transition-all ${
                isCopied
                  ? 'bg-[#00F0FF] text-[#040507]'
                  : 'bg-[#00F0FF] text-[#040507] hover:bg-[#7DF4FF] shadow-[0_0_16px_rgba(0,240,255,0.4)]'
              }`}
            >
              {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{isCopied ? 'COPIED TO CLIPBOARD' : 'COPY SECRET'}</span>
            </button>
          </div>
        </div>

        {/* Live Entropy Telemetry */}
        <EntropyMeter password={generatedSecret} />

        {/* Configuration Sliders & Toggles */}
        <div className="p-6 bg-[#090A0F] border border-[#222938] rounded-[8px] space-y-4">
          <div className="type-label-caps text-[#b9cacb] border-b border-[#222938] pb-2">
            Entropy Parameters & Rules
          </div>

          {mode === 'password' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#849495]">Bit-Length / Character Count:</span>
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
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono pt-2">
                <label className="flex items-center gap-2 text-[#e3e1e9] cursor-pointer p-2 bg-[#11141D] border border-[#222938] rounded-[4px]">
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
                <label className="flex items-center gap-2 text-[#e3e1e9] cursor-pointer p-2 bg-[#11141D] border border-[#222938] rounded-[4px]">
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
                <label className="flex items-center gap-2 text-[#e3e1e9] cursor-pointer p-2 bg-[#11141D] border border-[#222938] rounded-[4px]">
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
                <label className="flex items-center gap-2 text-[#e3e1e9] cursor-pointer p-2 bg-[#11141D] border border-[#222938] rounded-[4px]">
                  <input
                    type="checkbox"
                    checked={symbols}
                    onChange={e => {
                      setSymbols(e.target.checked);
                      handleGenerate();
                    }}
                    className="accent-[#00F0FF]"
                  />
                  <span>Symbols (!@#$)</span>
                </label>
              </div>
            </div>
          )}

          {mode === 'passphrase' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#849495]">Diceware Word Count:</span>
                  <span className="text-[#00F0FF] font-bold">{wordCount} words</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="10"
                  value={wordCount}
                  onChange={e => {
                    setWordCount(Number(e.target.value));
                    handleGenerate();
                  }}
                  className="w-full accent-[#00F0FF] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="text-[#849495]">Separator:</span>
                {['-', '_', '.', ' '].map(sep => (
                  <button
                    key={sep}
                    type="button"
                    onClick={() => {
                      setSeparator(sep);
                      handleGenerate();
                    }}
                    className={`px-3 py-1 rounded-[2px] border ${
                      separator === sep
                        ? 'bg-[#00F0FF] text-[#040507] border-[#00F0FF]'
                        : 'bg-[#11141D] text-[#b9cacb] border-[#222938]'
                    }`}
                  >
                    {sep === ' ' ? 'SPACE' : sep}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'seed' && (
            <div className="flex items-center gap-6 text-xs font-mono">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="seed"
                  checked={seedWords === 12}
                  onChange={() => {
                    setSeedWords(12);
                    handleGenerate();
                  }}
                  className="accent-[#00F0FF]"
                />
                <span>12 Words (128-bit Security)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="seed"
                  checked={seedWords === 24}
                  onChange={() => {
                    setSeedWords(24);
                    handleGenerate();
                  }}
                  className="accent-[#00F0FF]"
                />
                <span>24 Words (256-bit Military)</span>
              </label>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

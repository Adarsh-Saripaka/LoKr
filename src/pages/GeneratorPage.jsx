import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, RefreshCw, Copy, Check, Shield } from 'lucide-react';
import { generatePassword, generatePassphrase, generateSeedPhrase, generateHexKey, generateTotpSecret } from '../services/webCryptoService';
import { EntropyMeter } from '../components/EntropyMeter';
import toast from 'react-hot-toast';
import {copySecret} from '../services/clipboard';


export const GeneratorPage = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('password');
  const [length, setLength] = useState(24);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState('-');
  const [seedWords, setSeedWords] = useState(12);
  const [generatedSecret, setGeneratedSecret] = useState(() => 
    generatePassword({ length: 24, uppercase: true, lowercase: true, digits: true, symbols: true })
  );
  const [isCopied, setIsCopied] = useState(false);

  const handleGenerate = async (targetMode = mode, targetSeedWords = seedWords) => {
    let result = '';
    if (targetMode === 'password') {
      result = generatePassword({ length, uppercase, lowercase, digits, symbols });
    } else if (targetMode === 'passphrase') {
      result = generatePassphrase(wordCount, separator);
    } else if (targetMode === 'seed') {
      const words = await generateSeedPhrase(targetSeedWords);
      result = words.join(' ');
    } else if (targetMode === 'hex') {
      result = generateHexKey(32);
    } else if (targetMode === 'totp') {
      result = generateTotpSecret(32);
    }
    setGeneratedSecret(result);
  };

  const handleCopy = () => {
    copySecret(generatedSecret);
    setIsCopied(true);
    toast.success('Generated secret copied to clipboard', {
      style: {
        background: '#14171D',
        color: '#22C55E',
        border: '1px solid #22C55E',
        fontFamily: 'JetBrains Mono',
        fontSize: '12px',
      },
    });
    setTimeout(() => setIsCopied(false), 1200);
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased flex flex-col">
      {/* ─── Header ─── */}
      <header className="p-4 bg-[#14171D] border-b border-[#212530] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button 
            type="button" 
            onClick={() => navigate('/vault')} 
            className="p-1.5 text-[#2563EB] bg-[#08090B] border border-[#212530] hover:border-[#2563EB] rounded-[4px] transition-colors cursor-pointer"
            title="Back to Vault"
          >
            <ArrowLeft className="w-4 h-4"/>
          </button>
          <div>
            <h1 className="text-sm font-semibold text-white">Password & Key Generator</h1>
            <p className="text-[10px] font-mono text-[#8E95A5]">CLIENT-SIDE PSEUDORANDOM GENERATOR</p>
          </div>
        </div>

        <button 
          type="button" 
          onClick={() => navigate('/')} 
          className="px-3 py-1 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-xs text-[#8E95A5] hover:text-white rounded-[4px] transition-colors cursor-pointer"
        >
          Landing Page
        </button>
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 space-y-6">
        {/* Mode Selector */}
        <div className="grid grid-cols-5 gap-2 p-1.5 bg-[#14171D] border border-[#212530] rounded-[6px]">
          {['password', 'passphrase', 'seed', 'hex', 'totp'].map(m => (
            <button 
              key={m} 
              type="button" 
              onClick={() => {
                setMode(m);
                handleGenerate(m);
              }} 
              className={`py-2 text-xs font-mono uppercase rounded-[4px] transition-all cursor-pointer ${
                mode === m
                  ? 'bg-[#2563EB] text-white font-semibold shadow-sm'
                  : 'text-[#8E95A5] hover:text-white hover:bg-[#08090B]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Generated Secret Card */}
        <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4 shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono text-[#8E95A5]">
            <span className="text-[#2563EB] uppercase font-semibold">GENERATED SECRET</span>
            <span>{generatedSecret.length} CHARACTERS</span>
          </div>

          <div className="p-4 bg-[#08090B] border border-[#212530] rounded-[6px] font-mono text-sm text-white break-all select-all font-semibold leading-relaxed tracking-wider">
            {generatedSecret}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button 
              type="button" 
              onClick={handleGenerate} 
              className="flex items-center gap-2 px-4 py-2 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-[#F1F3F7] hover:text-[#2563EB] text-xs font-mono rounded-[4px] transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#2563EB]"/>
              <span>REGENERATE RANDOM KEY</span>
            </button>

            <button 
              type="button" 
              onClick={handleCopy} 
              className={`px-5 py-2 rounded-[4px] text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                isCopied
                  ? 'bg-[#22C55E] text-white'
                  : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm'
              }`}
            >
              {isCopied ? <Check className="w-4 h-4"/> : <Copy className="w-4 h-4"/>}
              <span>{isCopied ? 'COPIED TO CLIPBOARD' : 'COPY SECRET'}</span>
            </button>
          </div>
        </div>

        {/* Live Entropy Telemetry */}
        <EntropyMeter password={generatedSecret}/>

        {/* Configuration Sliders & Toggles */}
        <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] space-y-4 shadow-sm">
          <div className="text-xs uppercase font-mono font-semibold text-white border-b border-[#212530] pb-2">
            Entropy Parameters & Rules
          </div>

          {mode === 'password' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#8E95A5]">Character Length:</span>
                  <span className="text-[#2563EB] font-bold">{length} characters</span>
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
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono pt-2">
                <label className="flex items-center gap-2 text-[#F1F3F7] cursor-pointer p-2.5 bg-[#08090B] border border-[#212530] rounded-[4px]">
                  <input 
                    type="checkbox" 
                    checked={uppercase} 
                    onChange={e => {
                      setUppercase(e.target.checked);
                      handleGenerate();
                    }} 
                    className="accent-[#2563EB]"
                  />
                  <span>Uppercase (A-Z)</span>
                </label>
                <label className="flex items-center gap-2 text-[#F1F3F7] cursor-pointer p-2.5 bg-[#08090B] border border-[#212530] rounded-[4px]">
                  <input 
                    type="checkbox" 
                    checked={lowercase} 
                    onChange={e => {
                      setLowercase(e.target.checked);
                      handleGenerate();
                    }} 
                    className="accent-[#2563EB]"
                  />
                  <span>Lowercase (a-z)</span>
                </label>
                <label className="flex items-center gap-2 text-[#F1F3F7] cursor-pointer p-2.5 bg-[#08090B] border border-[#212530] rounded-[4px]">
                  <input 
                    type="checkbox" 
                    checked={digits} 
                    onChange={e => {
                      setDigits(e.target.checked);
                      handleGenerate();
                    }} 
                    className="accent-[#2563EB]"
                  />
                  <span>Digits (0-9)</span>
                </label>
                <label className="flex items-center gap-2 text-[#F1F3F7] cursor-pointer p-2.5 bg-[#08090B] border border-[#212530] rounded-[4px]">
                  <input 
                    type="checkbox" 
                    checked={symbols} 
                    onChange={e => {
                      setSymbols(e.target.checked);
                      handleGenerate();
                    }} 
                    className="accent-[#2563EB]"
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
                  <span className="text-[#8E95A5]">Word Count:</span>
                  <span className="text-[#2563EB] font-bold">{wordCount} words</span>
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
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="text-[#8E95A5]">Separator:</span>
                {['-', '_', '.', ' '].map(sep => (
                  <button 
                    key={sep} 
                    type="button" 
                    onClick={() => {
                      setSeparator(sep);
                      handleGenerate();
                    }} 
                    className={`px-3 py-1 rounded-[4px] border cursor-pointer ${
                      separator === sep
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-[#08090B] text-[#8E95A5] border-[#212530]'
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
                    handleGenerate('seed', 12);
                  }} 
                  className="accent-[#2563EB]"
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
                    handleGenerate('seed', 24);
                  }} 
                  className="accent-[#2563EB]"
                />
                <span>24 Words (256-bit Security)</span>
              </label>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
export default GeneratorPage;

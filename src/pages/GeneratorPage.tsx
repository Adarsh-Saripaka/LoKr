import React from 'react';
import {
  Dices,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  ShieldCheck,
  CheckSquare,
  Square,
  Sparkles,
} from 'lucide-react';
import { usePasswordGenerator } from '../hooks/usePasswordGenerator';
import { useClipboard } from '../hooks/useClipboard';
import { StrengthMeter } from '../components/StrengthMeter';
import { Button } from '../components/Button';

export const GeneratorPage: React.FC = () => {
  const { password, strength, config, generate, updateConfig } =
    usePasswordGenerator();
  const { copy, isCopied, secondsRemaining } = useClipboard();

  const handleToggle = (key: keyof typeof config) => {
    if (key !== 'length') {
      const activeCount = [
        config.uppercase,
        config.lowercase,
        config.digits,
        config.symbols,
      ].filter(Boolean).length;

      if (activeCount <= 1 && config[key]) {
        return;
      }
    }
    updateConfig({ [key]: !config[key] });
  };

  return (
    <div className="flex-1 p-8 md:p-12 max-w-3xl mx-auto w-full space-y-8 animate-fade-in">
      {/* Header */}
      <div className="space-y-1 pb-2 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-blue-400 shadow-md">
            <Dices className="w-5 h-5" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Password Generator
          </h1>
        </div>
        <p className="text-xs text-slate-400 pl-13">
          Generate cryptographically random passwords tailored to any complexity rules.
        </p>
      </div>

      {/* Main Generator Card */}
      <div className="bg-[#121627]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-10 space-y-8 shadow-2xl">
        {/* Large Monospace Password Display */}
        <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Generated Password
            </span>
            <span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-400/20">
              {password.length} characters
            </span>
          </div>

          <p className="text-2xl sm:text-3xl font-mono text-white font-bold tracking-wider break-all select-all py-2 leading-tight">
            {password}
          </p>

          <StrengthMeter score={strength.score} label={strength.label} />
        </div>

        {/* Action Buttons: Regenerate & Copy */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Button
            variant="secondary"
            size="lg"
            className="w-full sm:flex-1"
            onClick={generate}
            leftIcon={<RefreshCw className="w-5 h-5" />}
          >
            Regenerate
          </Button>

          <Button
            variant="primary"
            size="lg"
            className="w-full sm:flex-1 font-bold shadow-xl shadow-blue-500/30"
            onClick={() => copy(password, 'Generated password')}
            leftIcon={isCopied ? <Check className="w-5 h-5 text-emerald-300" /> : <Copy className="w-5 h-5" />}
          >
            {isCopied ? 'Copied to Clipboard!' : 'Copy Password'}
          </Button>
        </div>

        {isCopied && secondsRemaining > 0 && (
          <p className="text-xs text-amber-300 font-bold text-center animate-pulse px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 max-w-xs mx-auto">
            Auto-clearing clipboard in {secondsRemaining}s
          </p>
        )}

        {/* Config: Length Slider & Character Set Toggles */}
        <div className="space-y-6 pt-6 border-t border-white/10">
          {/* Length Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-400" />
                Password Length
              </span>
              <span className="font-mono font-extrabold text-base text-blue-400 bg-blue-500/15 px-3 py-1 rounded-lg border border-blue-400/30">
                {config.length}
              </span>
            </div>

            <input
              type="range"
              min={8}
              max={64}
              value={config.length}
              onChange={(e) => updateConfig({ length: Number(e.target.value) })}
              className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-slate-400 font-mono">
              <span>8 min</span>
              <span className="text-blue-400 font-semibold">16 (Recommended)</span>
              <span>32</span>
              <span>64 max</span>
            </div>
          </div>

          {/* Character Sets */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Character Types
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: 'uppercase', label: 'Uppercase Letters', example: 'A-Z (ABC...)' },
                { key: 'lowercase', label: 'Lowercase Letters', example: 'a-z (abc...)' },
                { key: 'digits', label: 'Numbers / Digits', example: '0-9 (123...)' },
                { key: 'symbols', label: 'Special Symbols', example: '!@#$%^&*()...' },
              ].map((item) => {
                const isChecked = config[item.key as keyof typeof config] as boolean;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleToggle(item.key as keyof typeof config)}
                    className={`p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                      isChecked
                        ? 'bg-blue-500/10 border-blue-500/40 text-white shadow-md shadow-blue-500/10'
                        : 'bg-white/[0.02] border-white/5 text-slate-400 hover:border-white/15'
                    }`}
                  >
                    <div className="mt-0.5 text-blue-400">
                      {isChecked ? (
                        <CheckSquare className="w-5 h-5 text-blue-400" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{item.label}</p>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        {item.example}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Security Guarantee */}
      <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-start gap-3.5 text-xs text-slate-300">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Entropy is harvested strictly from your local operating system via the browser's native window.crypto API. No generated strings are ever stored, cached, or sent online.
        </p>
      </div>
    </div>
  );
};

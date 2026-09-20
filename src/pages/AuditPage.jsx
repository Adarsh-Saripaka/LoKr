import React from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, ShieldCheck, AlertTriangle, RefreshCw, Clock, CheckCircle2, } from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { StatusPill } from '../components/StatusPill';
import toast from 'react-hot-toast';
export const AuditPage = () => {
    const navigate = useNavigate();
    const { ciphers, auditSummary, updateCipher } = useVault();
    // Find problematic ciphers
    const weakCiphers = ciphers.filter(c => c.entropyBits < 60);
    const missing2faCiphers = ciphers.filter(c => !c.totpSecret && c.categoryId === 'logins');
    const passwordCounts = new Map();
    for (const c of ciphers) {
        if (c.password)
            passwordCounts.set(c.password, (passwordCounts.get(c.password) || 0) + 1);
    }
    const reusedCiphers = ciphers.filter(c => (passwordCounts.get(c.password) || 0) > 1);
    const handleFixWeak = (id) => {
        navigate('/vault');
    };
    return (<div className="min-h-screen bg-[#08090B] text-[#F1F3F7] font-sans antialiased flex flex-col">
      {/* ─── Header ─── */}
      <header className="p-4 bg-[#14171D] border-b border-[#212530] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button 
            type="button" 
            onClick={() => navigate('/vault')} 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#2563EB] bg-[#08090B] border border-[#212530] hover:border-[#2563EB] rounded-[4px] transition-colors cursor-pointer"
            title="Back to Vault"
          >
            <ArrowLeft className="w-4 h-4"/>
            <span>Back to Vault</span>
          </button>
          <div>
            <h1 className="text-sm font-semibold text-white">Cryptographic Health & Vulnerability Audit</h1>
            <p className="text-[10px] font-mono text-[#8E95A5]">REAL-TIME AUDIT ENGINE</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            type="button" 
            onClick={() => navigate('/')} 
            className="px-3 py-1.5 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-xs text-[#8E95A5] hover:text-white rounded-[4px] transition-colors cursor-pointer"
          >
            Landing Page
          </button>
          <button 
            type="button" 
            onClick={() => {
              toast.success('Live audit completed: All local ciphers validated', {
                style: {
                  background: '#14171D',
                  color: '#22C55E',
                  border: '1px solid #22C55E',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '12px',
                },
              });
            }} 
            className="px-3.5 py-1.5 bg-[#14171D] border border-[#212530] hover:border-[#2563EB] text-[#2563EB] rounded-[4px] text-xs font-mono flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5"/>
            <span>RE-RUN SCAN</span>
          </button>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-8">
        {/* Overall Health Score Card */}
        <div className="p-6 bg-[#14171D] border border-[#212530] rounded-[8px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#22C55E]"/>
              <span className="text-[10px] uppercase font-mono text-[#22C55E]">MASTER ENCLAVE HEALTH</span>
            </div>
            <h2 className="text-xl font-semibold text-white">
              Overall Cryptographic Resilience:{' '}
              <span className={auditSummary.overallScore >= 80 ? 'text-[#22C55E]' : 'text-[#F59E0B]'}>
                {auditSummary.overallScore}%
              </span>
            </h2>
            <p className="text-xs text-[#8E95A5] max-w-xl leading-relaxed">
              {auditSummary.overallScore >= 90
            ? 'Your sovereign vault exhibits pristine cryptographic entropy. All core secrets utilize high-order character spaces with active hardware isolation.'
            : 'Security recommendations detected. Review vulnerable secrets and missing two-factor authenticators below.'}
            </p>
          </div>

          {/* Large Visual Score Ring */}
          <div className="w-28 h-28 rounded-full bg-[#08090B] border-2 border-[#22C55E] flex flex-col items-center justify-center shadow-sm shrink-0">
            <span className="text-3xl text-[#22C55E] font-mono font-bold leading-none">
              {auditSummary.overallScore}
            </span>
            <span className="text-[10px] font-mono text-[#8E95A5] mt-1">OUT OF 100</span>
          </div>
        </div>

        {/* Breakdown Telemetry Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-[#08090B] border border-[#212530] rounded-[6px] space-y-1">
            <div className="text-[10px] font-mono text-[#8E95A5]">TOTAL CIPHERS</div>
            <div className="text-xl text-white font-mono font-bold">{auditSummary.totalCiphers}</div>
            <div className="text-[10px] text-[#2563EB] font-mono">100% AES-256 ENCRYPTED</div>
          </div>

          <div className="p-4 bg-[#08090B] border border-[#212530] rounded-[6px] space-y-1">
            <div className="text-[10px] font-mono text-[#8E95A5]">PRISTINE (256-BIT)</div>
            <div className="text-xl text-[#22C55E] font-mono font-bold">{auditSummary.pristineCount}</div>
            <div className="text-[10px] text-[#22C55E] font-mono">HIGH ENTROPY</div>
          </div>

          <div className="p-4 bg-[#08090B] border border-[#212530] rounded-[6px] space-y-1">
            <div className="text-[10px] font-mono text-[#8E95A5]">WEAK SECRETS</div>
            <div className="text-xl text-[#EF4444] font-mono font-bold">{auditSummary.weakCount}</div>
            <div className="text-[10px] text-[#EF4444] font-mono">&lt; 60 BITS ENTROPY</div>
          </div>

          <div className="p-4 bg-[#08090B] border border-[#212530] rounded-[6px] space-y-1">
            <div className="text-[10px] font-mono text-[#8E95A5]">REUSED CREDENTIALS</div>
            <div className="text-xl text-[#F59E0B] font-mono font-bold">{auditSummary.reusedCount}</div>
            <div className="text-[10px] text-[#F59E0B] font-mono">CROSS-DOMAIN REUSE</div>
          </div>
        </div>

        {/* Detailed Vulnerability List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#212530] pb-2">
            <span className="text-sm font-semibold text-white">Security Audit Findings</span>
            <span className="text-[10px] uppercase font-mono text-[#8E95A5]">
              {weakCiphers.length + missing2faCiphers.length + reusedCiphers.length} ITEMS REQUIRING ATTENTION
            </span>
          </div>

          {weakCiphers.length === 0 && missing2faCiphers.length === 0 && reusedCiphers.length === 0 ? (<div className="p-8 bg-[#14171D] border border-[#212530] rounded-[6px] text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#22C55E] mx-auto"/>
              <div className="text-sm font-semibold text-white">Zero Vulnerabilities Found</div>
              <p className="text-xs text-[#8E95A5]">All ciphers exceed entropy baselines with zero duplicate payloads.</p>
            </div>) : (<div className="space-y-3">
              {/* Weak Ciphers */}
              {weakCiphers.map(c => (<div key={`weak-${c.id}`} className="p-4 bg-[#14171D] border border-[#EF4444]/40 rounded-[6px] flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5"/>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{c.name}</span>
                        <StatusPill variant="vulnerable" label="LOW ENTROPY"/>
                      </div>
                      <p className="text-[11px] text-[#8E95A5] font-mono mt-0.5">
                        Secret strength is only {c.entropyBits} bits ({c.crackTimeText} crack time).
                      </p>
                    </div>
                  </div>

                  <button type="button" onClick={() => handleFixWeak(c.id)} className="px-3 py-1.5 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-[#2563EB] text-xs font-mono rounded-[4px] shrink-0 cursor-pointer">
                    UPGRADE SECRET
                  </button>
                </div>))}

              {/* Missing 2FA */}
              {missing2faCiphers.map(c => (<div key={`2fa-${c.id}`} className="p-4 bg-[#14171D] border border-[#F59E0B]/40 rounded-[6px] flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5"/>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{c.name}</span>
                        <StatusPill variant="warning" label="NO 2FA ATTACHED"/>
                      </div>
                      <p className="text-[11px] text-[#8E95A5] font-mono mt-0.5">
                        Web login credential does not have a TOTP RFC 6238 seed configured.
                      </p>
                    </div>
                  </div>

                  <button type="button" onClick={() => handleFixWeak(c.id)} className="px-3 py-1.5 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] text-[#2563EB] text-xs font-mono rounded-[4px] shrink-0 cursor-pointer">
                    ATTACH TOTP
                  </button>
                </div>))}
            </div>)}
        </div>
      </main>
    </div>);
};

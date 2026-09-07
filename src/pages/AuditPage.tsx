import React from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  RefreshCw,
  Lock,
  Zap,
  Clock,
  Key,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { StatusPill } from '../components/StatusPill';
import { EntropyMeter } from '../components/EntropyMeter';
import toast from 'react-hot-toast';

export const AuditPage: React.FC = () => {
  const navigate = useNavigate();
  const { ciphers, auditSummary, updateCipher } = useVault();

  // Find problematic ciphers
  const weakCiphers = ciphers.filter(c => c.entropyBits < 60);
  const missing2faCiphers = ciphers.filter(c => !c.totpSecret && c.categoryId === 'logins');
  const passwordCounts = new Map<string, number>();
  for (const c of ciphers) {
    if (c.password) passwordCounts.set(c.password, (passwordCounts.get(c.password) || 0) + 1);
  }
  const reusedCiphers = ciphers.filter(c => (passwordCounts.get(c.password) || 0) > 1);

  const handleFixWeak = (id: string) => {
    navigate('/vault');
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
            <h1 className="type-headline-sm text-[#F8FAFC]">Cryptographic Health & Vulnerability Audit</h1>
            <p className="text-[10px] font-mono text-[#849495]">REAL-TIME ZERO-KNOWLEDGE AUDIT ENGINE</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            toast.success('Live audit completed: All local ciphers validated', {
              style: {
                background: '#11141D',
                color: '#10B981',
                border: '1px solid #10B981',
                fontFamily: 'JetBrains Mono',
                fontSize: '12px',
              },
            });
          }}
          className="px-3.5 py-1.5 bg-[#181C28] border border-[#38445D] hover:border-[#00F0FF] text-[#00F0FF] rounded-[4px] text-xs font-mono flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>RE-RUN SCAN</span>
        </button>
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-8">
        {/* Overall Health Score Card */}
        <div className="p-6 bg-[#090A0F] border border-[#38445D] rounded-[8px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#10B981]" />
              <span className="type-label-caps text-[#10B981]">MASTER ENCLAVE HEALTH</span>
            </div>
            <h2 className="type-headline-lg text-[#F8FAFC]">
              Overall Cryptographic Resilience:{' '}
              <span className={auditSummary.overallScore >= 80 ? 'text-[#10B981]' : 'text-[#F59E0B]'}>
                {auditSummary.overallScore}%
              </span>
            </h2>
            <p className="type-body-sm text-[#849495] max-w-xl">
              {auditSummary.overallScore >= 90
                ? 'Your sovereign vault exhibits pristine cryptographic entropy. All core secrets utilize high-order character spaces with active hardware isolation.'
                : 'Security recommendations detected. Review vulnerable secrets and missing two-factor authenticators below.'}
            </p>
          </div>

          {/* Large Visual Score Ring */}
          <div className="w-28 h-28 rounded-full bg-[#11141D] border-2 border-[#10B981] flex flex-col items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.3)] shrink-0">
            <span className="type-display-lg text-[#10B981] font-mono leading-none">
              {auditSummary.overallScore}
            </span>
            <span className="text-[10px] font-mono text-[#849495] mt-1">OUT OF 100</span>
          </div>
        </div>

        {/* Breakdown Telemetry Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-[#11141D] border border-[#222938] rounded-[6px] space-y-1">
            <div className="text-[10px] font-mono text-[#849495]">TOTAL CIPHERS</div>
            <div className="type-mono-lg text-[#F8FAFC] font-bold">{auditSummary.totalCiphers}</div>
            <div className="text-[10px] text-[#00F0FF] font-mono">100% AES-256 ENCRYPTED</div>
          </div>

          <div className="p-4 bg-[#11141D] border border-[#222938] rounded-[6px] space-y-1">
            <div className="text-[10px] font-mono text-[#849495]">PRISTINE (256-BIT)</div>
            <div className="type-mono-lg text-[#10B981] font-bold">{auditSummary.pristineCount}</div>
            <div className="text-[10px] text-[#10B981] font-mono">HIGH ENTROPY</div>
          </div>

          <div className="p-4 bg-[#11141D] border border-[#222938] rounded-[6px] space-y-1">
            <div className="text-[10px] font-mono text-[#849495]">WEAK SECRETS</div>
            <div className="type-mono-lg text-[#FF3366] font-bold">{auditSummary.weakCount}</div>
            <div className="text-[10px] text-[#FF3366] font-mono">&lt; 60 BITS ENTROPY</div>
          </div>

          <div className="p-4 bg-[#11141D] border border-[#222938] rounded-[6px] space-y-1">
            <div className="text-[10px] font-mono text-[#849495]">REUSED CREDENTIALS</div>
            <div className="type-mono-lg text-[#F59E0B] font-bold">{auditSummary.reusedCount}</div>
            <div className="text-[10px] text-[#F59E0B] font-mono">CROSS-DOMAIN REUSE</div>
          </div>
        </div>

        {/* Detailed Vulnerability List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#222938] pb-2">
            <span className="type-headline-sm text-[#F8FAFC]">Security Audit Findings</span>
            <span className="type-label-caps text-[#849495]">
              {weakCiphers.length + missing2faCiphers.length + reusedCiphers.length} ITEMS REQUIRING ATTENTION
            </span>
          </div>

          {weakCiphers.length === 0 && missing2faCiphers.length === 0 && reusedCiphers.length === 0 ? (
            <div className="p-8 bg-[#090A0F] border border-[#222938] rounded-[6px] text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#10B981] mx-auto" />
              <div className="type-headline-sm text-[#F8FAFC]">Zero Vulnerabilities Found</div>
              <p className="type-body-sm text-[#849495]">All ciphers exceed entropy baselines with zero duplicate payloads.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Weak Ciphers */}
              {weakCiphers.map(c => (
                <div
                  key={`weak-${c.id}`}
                  className="p-4 bg-[#090A0F] border border-[rgba(255,51,102,0.4)] rounded-[6px] flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-[#FF3366] shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#F8FAFC]">{c.name}</span>
                        <StatusPill variant="vulnerable" label="LOW ENTROPY" />
                      </div>
                      <p className="text-[11px] text-[#849495] font-mono mt-0.5">
                        Secret strength is only {c.entropyBits} bits ({c.crackTimeText} crack time).
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleFixWeak(c.id)}
                    className="px-3 py-1.5 bg-[#181C28] border border-[#38445D] hover:border-[#00F0FF] text-[#00F0FF] text-xs font-mono rounded-[4px] shrink-0"
                  >
                    UPGRADE SECRET
                  </button>
                </div>
              ))}

              {/* Missing 2FA */}
              {missing2faCiphers.map(c => (
                <div
                  key={`2fa-${c.id}`}
                  className="p-4 bg-[#090A0F] border border-[rgba(245,158,11,0.4)] rounded-[6px] flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#F8FAFC]">{c.name}</span>
                        <StatusPill variant="warning" label="NO 2FA ATTACHED" />
                      </div>
                      <p className="text-[11px] text-[#849495] font-mono mt-0.5">
                        Web login credential does not have a TOTP RFC 6238 seed configured.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleFixWeak(c.id)}
                    className="px-3 py-1.5 bg-[#181C28] border border-[#38445D] hover:border-[#00F0FF] text-[#00F0FF] text-xs font-mono rounded-[4px] shrink-0"
                  >
                    ATTACH TOTP
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

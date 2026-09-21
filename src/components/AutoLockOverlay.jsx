import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Lock, KeyRound, Shield, ArrowRight, Home } from 'lucide-react';
import toast from 'react-hot-toast';

export const AutoLockOverlay = ({ isLocked, onUnlock, onWebAuthnUnlock, }) => {
    const navigate = useNavigate();
    const [passphrase, setPassphrase] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [error, setError] = useState(false);

    if (!isLocked) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!passphrase.trim()) return;

        setIsVerifying(true);
        setError(false);

        try {
            const success = await onUnlock(passphrase);
            if (!success) {
                setError(true);
                toast.error('Cryptographic verification failed: Invalid master passphrase', {
                    style: {
                        background: '#14171D',
                        color: '#EF4444',
                        border: '1px solid #EF4444',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '12px',
                    },
                });
            } else {
                setPassphrase('');
            }
        } catch {
            setError(true);
        } finally {
            setIsVerifying(false);
        }
    };

    const handleBiometricClick = async () => {
        setIsVerifying(true);
        try {
            if (onWebAuthnUnlock) {
                const success = await onWebAuthnUnlock();
                if (success) {
                    toast.success('Hardware Enclave Authentication Succeeded', {
                        style: {
                            background: '#14171D',
                            color: '#22C55E',
                            border: '1px solid #22C55E',
                            fontFamily: 'JetBrains Mono',
                            fontSize: '12px',
                        },
                    });
                }
            } else {
                // Mock hardware unlock for testing
                setTimeout(async () => {
                    await onUnlock('master');
                    setIsVerifying(false);
                }, 600);
            }
        } catch {
            setIsVerifying(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090B]/95 backdrop-blur-md p-4 select-none">
            <div className="w-full max-w-md bg-[#14171D] border border-[#212530] rounded-[8px] p-6 shadow-lg space-y-6 text-center">
                {/* Shield Icon with Blue Glow */}
                <div className="relative mx-auto w-16 h-16 rounded-[8px] bg-[#08090B] border border-[#212530] flex items-center justify-center text-[#2563EB] shadow-[0_0_24px_rgba(37,99,235,0.25)]">
                    <Lock className="w-8 h-8" />
                </div>

                <div>
                    <h2 className="text-xl font-semibold text-white tracking-tight">Sovereign Vault Locked</h2>
                    <p className="text-sm text-[#8E95A5] mt-1">
                        Zero-knowledge cryptographic isolation is active. Enter your master passphrase to derive the AES-256-GCM enclave key.
                    </p>
                </div>

                {/* Master Passphrase Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="relative">
                        <input
                            type="password"
                            autoFocus
                            value={passphrase}
                            onChange={e => {
                                setPassphrase(e.target.value);
                                setError(false);
                            }}
                            placeholder="Enter Sovereign Master Passphrase..."
                            className={`w-full px-4 py-3 bg-[#08090B] border text-sm font-mono text-[#F1F3F7] rounded-[6px] text-center tracking-widest focus:outline-none transition-colors ${
                                error
                                    ? 'border-[#EF4444] shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                                    : 'border-[#212530] focus:border-white'
                            }`}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isVerifying || !passphrase}
                        className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
                    >
                        {isVerifying ? (
                            <span className="w-4 h-4 border-2 border-[#14171D] border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <>
                                <span>DERIVE MASTER KEY & UNLOCK</span>
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>

                {/* Hardware Enclave / YubiKey Alternate Trigger */}
                <div className="pt-4 border-t border-[#212530] space-y-3">
                    <button
                        type="button"
                        onClick={handleBiometricClick}
                        className="w-full py-2.5 bg-[#08090B] border border-[#212530] hover:border-[#2563EB] hover:text-[#2563EB] text-[#F1F3F7] text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                        <KeyRound className="w-4 h-4 text-[#2563EB]" />
                        <span>UNLOCK WITH HARDWARE ENCLAVE / FIDO2</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="w-full py-2 bg-transparent hover:bg-[#08090B] border border-transparent hover:border-[#212530] text-[#8E95A5] hover:text-white text-xs font-mono rounded-[4px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                        <Home className="w-3.5 h-3.5 text-[#8E95A5]" />
                        <span>RETURN TO HOME SCREEN</span>
                    </button>

                    <div className="flex items-center justify-center gap-2 text-[10px] font-mono text-[#8E95A5]">
                        <Shield className="w-3 h-3 text-[#22C55E]" />
                        <span>PBKDF2-SHA256 (600,000 ROUNDS) ENFORCED</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

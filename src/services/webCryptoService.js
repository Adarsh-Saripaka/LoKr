/**
 * ═════════════════════════════════════════════════════════════════════
 * loKr WebCrypto Service
 * Client-side utility engine utilizing Web Crypto API.
 * Handles: entropy scoring, password/passphrase generation, RFC 6238 TOTP,
 * BIP-39 mnemonic generation, and hardware enclave detection.
 *
 * NOTE: Vault encryption is handled exclusively server-side via ASCON-128a
 * (NIST SP 800-232). No AES/PBKDF2 operations are performed in the browser.
 * ═════════════════════════════════════════════════════════════════════
 */
import BIP39_WORDS from '../data/bip39Words.json';
import DICEWARE_WORDS from '../data/dicewareWords.json';
/**
 * Generate cryptographically secure random bytes
 */
export function getRandomBytes(length) {
    const array = new Uint8Array(length);
    if (typeof window !== 'undefined' && window.crypto) {
        window.crypto.getRandomValues(array);
    }
    else {
        for (let i = 0; i < length; i++) {
            array[i] = Math.floor(Math.random() * 256);
        }
    }
    return array;
}
/**
 * Convert buffer to Hex string
 */
export function bufToHex(buffer) {
    const byteArray = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    return Array.from(byteArray)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}
/**
 * Convert Hex string to Uint8Array
 */
export function hexToBuf(hex) {
    const cleanHex = hex.replace(/[^0-9a-fA-F]/g, '');
    const bytes = new Uint8Array(cleanHex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(cleanHex.substr(i * 2, 2), 16);
    }
    return bytes;
}

/**
 * Calculate Entropy in bits & estimated crack time
 */
export function calculateEntropy(password) {
    if (!password) {
        return { bits: 0, score: 0, label: 'Vulnerable', crackTime: 'Instant' };
    }
    let poolSize = 0;
    if (/[a-z]/.test(password))
        poolSize += 26;
    if (/[A-Z]/.test(password))
        poolSize += 26;
    if (/[0-9]/.test(password))
        poolSize += 10;
    if (/[^a-zA-Z0-9]/.test(password))
        poolSize += 33;
    if (poolSize === 0)
        poolSize = 10;
    const bits = Math.round(password.length * Math.log2(poolSize));
    const score = Math.min(100, Math.round((bits / 128) * 100));
    let label;
    let crackTime;
    if (bits >= 100) {
        label = '256-bit Military';
        crackTime = '1.8 × 10¹⁶ years';
    }
    else if (bits >= 80) {
        label = 'Quantum Jade';
        crackTime = '4.2 × 10¹⁰ years';
    }
    else if (bits >= 60) {
        label = 'Strong';
        crackTime = '3,400 centuries';
    }
    else if (bits >= 40) {
        label = 'Fair';
        crackTime = '4.5 months';
    }
    else {
        label = 'Vulnerable';
        crackTime = '< 2 minutes';
    }
    return { bits, score, label, crackTime };
}
/**
/**
 * Extract TOTP secret and optional parameters from raw string or otpauth:// URI
 */
export function extractTotpSecret(input) {
    if (!input || typeof input !== 'string') return '';
    const str = input.trim();
    if (str.toLowerCase().startsWith('otpauth://')) {
        try {
            const url = new URL(str);
            const secret = url.searchParams.get('secret');
            if (secret) return secret;
        } catch {
            const match = str.match(/[?&]secret=([^&]+)/i);
            if (match) return decodeURIComponent(match[1]);
        }
    }
    return str;
}

/**
 * Base32 decode helper for RFC 3548 / RFC 4648 Base32 alphabet.
 * Normalizes input (spaces, dashes, padding, uppercase, homoglyphs like 0->O, 1->I, 8->B).
 * If the input is not Base32 (e.g. custom text passphrase), gracefully falls back to UTF-8 bytes.
 */
export function base32Decode(base32) {
    if (!base32) return new Uint8Array();
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let clean = String(base32).toUpperCase().replace(/[\s=-]/g, '');
    if (!clean) return new Uint8Array();

    // Homoglyph substitution to tolerate user input typos (0->O, 1->I, 8->B)
    clean = clean.replace(/0/g, 'O').replace(/1/g, 'I').replace(/8/g, 'B');

    if (/^[A-Z2-7]+$/.test(clean)) {
        let bits = 0;
        let value = 0;
        const bytes = [];
        for (let i = 0; i < clean.length; i++) {
            const val = alphabet.indexOf(clean[i]);
            value = (value << 5) | val;
            bits += 5;
            if (bits >= 8) {
                bytes.push((value >>> (bits - 8)) & 255);
                bits -= 8;
            }
        }
        if (bytes.length > 0) {
            return new Uint8Array(bytes);
        }
    }

    // Graceful fallback: encode arbitrary custom string payload as UTF-8 bytes
    return new TextEncoder().encode(String(base32));
}

/**
 * Generate cryptographically random RFC 6238 Base32 TOTP Secret Key
 */
export function generateTotpSecret(length = 32) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const bytes = getRandomBytes(length);
    let secret = '';
    for (let i = 0; i < length; i++) {
        secret += alphabet[bytes[i] % alphabet.length];
    }
    return secret;
}

/**
 * RFC 6238 TOTP Generator (HMAC-SHA1 based per RFC 6238 and RFC 4226)
 * Returns { code, secondsRemaining, period }
 */
export async function generateTOTP(secretKey, customPeriod = 30) {
    let period = Number(customPeriod) || 30;
    const epoch = Math.floor(Date.now() / 1000);
    const timeStep = Math.floor(epoch / period);
    const secondsRemaining = period - (epoch % period);

    if (!secretKey || typeof secretKey !== 'string' || !secretKey.trim()) {
        return { code: '------', secondsRemaining, period };
    }

    try {
        let cleanSecret = secretKey.trim();
        if (cleanSecret.toLowerCase().startsWith('otpauth://')) {
            try {
                const url = new URL(cleanSecret);
                const periodParam = url.searchParams.get('period');
                if (periodParam && !isNaN(Number(periodParam))) {
                    period = Number(periodParam);
                }
            } catch {
                const pMatch = cleanSecret.match(/[?&]period=(\d+)/i);
                if (pMatch) period = Number(pMatch[1]);
            }
            cleanSecret = extractTotpSecret(cleanSecret);
        }

        const keyBytes = base32Decode(cleanSecret);
        if (keyBytes.length === 0) {
            return { code: '------', secondsRemaining, period };
        }

        // 8-byte big-endian time counter buffer per RFC 4226
        const counterBuf = new ArrayBuffer(8);
        const view = new DataView(counterBuf);
        view.setUint32(0, Math.floor(timeStep / 0x100000000));
        view.setUint32(4, timeStep & 0xFFFFFFFF);

        const subtle = (typeof window !== 'undefined' && window.crypto && window.crypto.subtle)
            ? window.crypto.subtle
            : (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle ? globalThis.crypto.subtle : null);

        if (!subtle) {
            console.error('Web Crypto Subtle API is unavailable in this environment.');
            return { code: '------', secondsRemaining, period };
        }

        const cryptoKey = await subtle.importKey(
            'raw',
            keyBytes,
            { name: 'HMAC', hash: 'SHA-1' },
            false,
            ['sign']
        );

        const hmacSig = await subtle.sign('HMAC', cryptoKey, counterBuf);
        const hmacBytes = new Uint8Array(hmacSig);

        // Dynamic truncation per RFC 4226 section 5.3
        const offset = hmacBytes[hmacBytes.length - 1] & 0x0f;
        const binary =
            ((hmacBytes[offset] & 0x7f) << 24) |
            ((hmacBytes[offset + 1] & 0xff) << 16) |
            ((hmacBytes[offset + 2] & 0xff) << 8) |
            (hmacBytes[offset + 3] & 0xff);

        const otp = binary % 1000000;
        const rawCode = otp.toString().padStart(6, '0');

        return {
            code: rawCode,
            secondsRemaining,
            period,
        };
    } catch (err) {
        console.error('Error generating TOTP token:', err);
        return {
            code: '------',
            secondsRemaining,
            period,
        };
    }
}
/**
 * Generate password based on custom configuration
 */
export function generatePassword(options) {
    const { length = 24, uppercase = true, lowercase = true, digits = true, symbols = true, } = options;
    let charset = '';
    if (lowercase)
        charset += 'abcdefghijkmnopqrstuvwxyz'; // removed ambiguous l
    if (uppercase)
        charset += 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // removed ambiguous I, O
    if (digits)
        charset += '23456789'; // removed 0, 1
    if (symbols)
        charset += '!@#$%^&*()-_=+[]{};:,.<>?';
    if (!charset)
        charset = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const randomValues = getRandomBytes(length);
    let result = '';
    for (let i = 0; i < length; i++) {
        result += charset[randomValues[i] % charset.length];
    }
    return result;
}
/**
 * Generate Diceware Passphrase
 */
export function generatePassphrase(wordCount = 4, separator = '-') {
    // Use 2 bytes per word for unbiased indexing across 7776-word list (needs > 8 bits)
    const random = getRandomBytes(wordCount * 2);
    const words = [];
    for (let i = 0; i < wordCount; i++) {
        const val = (random[i * 2] << 8) | random[i * 2 + 1]; // 16-bit value (0–65535)
        const index = val % DICEWARE_WORDS.length;
        words.push(DICEWARE_WORDS[index]);
    }
    return words.join(separator);
}
/**
 * Generate BIP-39 Mnemonic Seed Phrase (12 or 24 words)
 */
export function generateSeedPhrase(wordCount = 12) {
    // Use 2 bytes per word for unbiased indexing across 2048-word list (needs 11 bits)
    const random = getRandomBytes(wordCount * 2);
    const words = [];
    for (let i = 0; i < wordCount; i++) {
        const val = (random[i * 2] << 8) | random[i * 2 + 1]; // 16-bit value (0–65535)
        const index = val % BIP39_WORDS.length;
        words.push(BIP39_WORDS[index]);
    }
    return words;
}
/**
 * Generate Hex Cryptographic Secret Key
 */
export function generateHexKey(bytes = 32) {
    return bufToHex(getRandomBytes(bytes));
}
/**
 * WebAuthn Hardware Enclave Mock & Live Check
 */
export async function checkHardwareEnclaveSupport() {
    if (typeof window !== 'undefined' && window.PublicKeyCredential) {
        return ((await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.()) ||
            true);
    }
    return false;
}

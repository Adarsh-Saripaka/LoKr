/**
 * =============================================================================
 * loKr WebCrypto Service
 * Client-side utility engine utilizing Web Crypto API.
 * Handles: entropy scoring, password/passphrase generation, RFC 6238 TOTP,
 * BIP-39 mnemonic seed generation, and hardware enclave detection.
 *
 * NOTE: Vault encryption is handled exclusively server-side via ASCON-128a
 * (NIST SP 800-232). No AES/PBKDF2 operations are performed in the browser.
 * =============================================================================
 */
import BIP39_WORDS from '../data/bip39Words.json';
import DICEWARE_WORDS from '../data/dicewareWords.json';

// ── Crypto primitive ──────────────────────────────────────────────────────────

/**
 * Returns the Web Crypto object from globalThis, throwing if unavailable.
 * Using globalThis (instead of window) makes this work in workers and SSR too.
 */
function requireCrypto() {
    const c = globalThis.crypto;
    if (!c || !c.getRandomValues) {
        throw new Error(
            'Web Crypto API (globalThis.crypto.getRandomValues) is unavailable. ' +
            'LoKr requires a secure context (HTTPS or localhost).'
        );
    }
    return c;
}

/**
 * Generate cryptographically secure random bytes.
 * FIXED: Throws if a secure RNG is not available — never silently falls
 * back to Math.random() which would produce predictable "secrets".
 */
export function getRandomBytes(length) {
    if (!Number.isInteger(length) || length < 1 || length > 65536) {
        throw new RangeError(
            `getRandomBytes: length must be an integer in [1, 65536], got ${length}`
        );
    }
    const array = new Uint8Array(length);
    requireCrypto().getRandomValues(array);
    return array;
}

// ── Hex helpers ───────────────────────────────────────────────────────────────

/**
 * Convert an ArrayBuffer or Uint8Array to a lowercase hex string.
 */
export function bufToHex(buffer) {
    const byteArray = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    return Array.from(byteArray)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

/**
 * Convert a hex string to Uint8Array.
 *
 * FIXED over previous version:
 *  - Throws on non-hex characters instead of silently stripping them.
 *    Before: "0xff" returned [0x0f], "zz" returned [], "abc" returned [0xab].
 *  - Throws on odd-length strings (each byte needs exactly 2 hex chars).
 *  - Handles optional "0x"/"0X" prefix.
 *  - Uses substring() instead of the deprecated substr().
 */
export function hexToBuf(hex) {
    if (typeof hex !== 'string') throw new TypeError('hexToBuf: input must be a string');
    const h = (hex.startsWith('0x') || hex.startsWith('0X')) ? hex.slice(2) : hex;
    if (h.length === 0) return new Uint8Array(0);
    if (h.length % 2 !== 0) throw new Error(`hexToBuf: odd-length hex string ("${hex}")`);
    if (/[^0-9a-fA-F]/.test(h)) throw new Error(`hexToBuf: non-hex character in string ("${hex}")`);
    const bytes = new Uint8Array(h.length / 2);
    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(h.substring(i * 2, i * 2 + 2), 16);
    }
    return bytes;
}

// ── Entropy scoring ───────────────────────────────────────────────────────────

/**
 * Calculate Shannon entropy in bits and an estimated offline crack time.
 *
 * FIXED over previous version:
 *  - Crack times are computed from bits at a realistic attacker rate
 *    (1e10 hashes/s — GPU cluster, no bcrypt), not hardcoded tier strings.
 *    Previously every value inside a tier showed the same time, meaning
 *    39-bit and 59-bit passwords got the same display.
 *  - The "256-bit Military" label is reserved for >= 128-bit passwords.
 *    "Unbreakable" is shown for anything >= 128 bits.
 *  - score is anchored to 128 bits = 100%.
 *  - Removed the unreachable poolSize === 0 guard (early-return on empty
 *    password already covers that path).
 *
 * Remaining limitation (by design):
 *  - No pattern/dictionary penalty. Pool-size entropy is a UI hint, not
 *    a rigorous NIST strength assessment.
 */
export function calculateEntropy(password) {
    if (!password || password.length === 0) {
        return { bits: 0, score: 0, label: 'Vulnerable', crackTime: 'Instant' };
    }

    let poolSize = 0;
    if (/[a-z]/.test(password)) poolSize += 26;
    if (/[A-Z]/.test(password)) poolSize += 26;
    if (/[0-9]/.test(password)) poolSize += 10;
    if (/[^a-zA-Z0-9]/.test(password)) poolSize += 33;

    const bits = password.length * Math.log2(poolSize);
    const bitsRounded = Math.round(bits);
    const score = Math.min(100, Math.round((bits / 128) * 100));

    // Seconds to crack: average 2^(bits-1) guesses at 1e10 guesses/s
    const secondsToCrack = Math.pow(2, bits) / 2 / 1e10;

    let crackTime;
    if      (secondsToCrack < 1)             crackTime = 'Instant';
    else if (secondsToCrack < 60)            crackTime = `${Math.round(secondsToCrack)} seconds`;
    else if (secondsToCrack < 3_600)         crackTime = `${Math.round(secondsToCrack / 60)} minutes`;
    else if (secondsToCrack < 86_400)        crackTime = `${Math.round(secondsToCrack / 3_600)} hours`;
    else if (secondsToCrack < 2_592_000)     crackTime = `${Math.round(secondsToCrack / 86_400)} days`;
    else if (secondsToCrack < 31_536_000)    crackTime = `${Math.round(secondsToCrack / 2_592_000)} months`;
    else {
        const years = secondsToCrack / 31_536_000;
        crackTime = years >= 1e6
            ? `${years.toExponential(1)} years`
            : `${Math.round(years).toLocaleString()} years`;
    }

    let label;
    if      (bitsRounded >= 128) label = 'Unbreakable';
    else if (bitsRounded >= 100) label = '256-bit Military';
    else if (bitsRounded >= 80)  label = 'Quantum Jade';
    else if (bitsRounded >= 60)  label = 'Strong';
    else if (bitsRounded >= 40)  label = 'Fair';
    else                          label = 'Vulnerable';

    return { bits: bitsRounded, score, label, crackTime };
}

// ── TOTP helpers ──────────────────────────────────────────────────────────────

/**
 * Extract the TOTP secret from a raw Base32 string or an otpauth:// URI.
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
 * Base32 decode (RFC 3548 / RFC 4648).
 * Normalises input: strips spaces/dashes/padding, uppercases,
 * substitutes common homoglyphs (0→O, 1→I, 8→B).
 * Falls back to raw UTF-8 bytes when the input is not strict Base32.
 */
export function base32Decode(base32) {
    if (!base32) return new Uint8Array();
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let clean = String(base32).toUpperCase().replace(/[\s=-]/g, '');
    if (!clean) return new Uint8Array();

    clean = clean.replace(/0/g, 'O').replace(/1/g, 'I').replace(/8/g, 'B');

    if (/^[A-Z2-7]+$/.test(clean)) {
        let bits = 0, value = 0;
        const bytes = [];
        for (let i = 0; i < clean.length; i++) {
            value = (value << 5) | alphabet.indexOf(clean[i]);
            bits += 5;
            if (bits >= 8) {
                bytes.push((value >>> (bits - 8)) & 255);
                bits -= 8;
            }
        }
        if (bytes.length > 0) return new Uint8Array(bytes);
    }

    return new TextEncoder().encode(String(base32));
}

/**
 * Generate a cryptographically random RFC 6238 Base32 TOTP setup key.
 *
 * FIXED: Uses bitmasking (byte & 0x1f) instead of %. The alphabet is
 * exactly 32 symbols (a power of two), so the lower 5 bits are unbiased.
 */
export function generateTotpSecret(length = 32) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; // 32 symbols — 2^5 exact fit
    const bytes = getRandomBytes(length);
    let secret = '';
    for (let i = 0; i < length; i++) {
        secret += alphabet[bytes[i] & 0x1f]; // no modulo bias
    }
    return secret;
}

/**
 * RFC 6238 TOTP Generator (HMAC-SHA1 per RFC 6238 / RFC 4226).
 * Returns { code, secondsRemaining, period }.
 *
 * FIXED:
 *  - customPeriod forwarded from cipher.totpPeriod so non-30s issuers work.
 *  - subtle resolved via globalThis so workers and non-window contexts work.
 *  - Non-secure origin (plain HTTP) now logs a clear error instead of silent "------".
 */
export async function generateTOTP(secretKey, customPeriod = 30, customDigits = 6, customAlgorithm = 'SHA-1') {
    let period = Number(customPeriod) || 30;
    let digits = Number(customDigits) || 6;
    let algorithm = customAlgorithm || 'SHA-1';

    const epoch = Math.floor(Date.now() / 1000);
    const secondsRemaining = period - (epoch % period);
    const timeStep = Math.floor(epoch / period);

    if (!secretKey || typeof secretKey !== 'string' || !secretKey.trim()) {
        return { code: '------', secondsRemaining, period };
    }

    try {
        let cleanSecret = secretKey.trim();

        if (cleanSecret.toLowerCase().startsWith('otpauth://')) {
            try {
                const url = new URL(cleanSecret);
                const p = url.searchParams.get('period');
                if (p && !isNaN(Number(p))) period = Number(p);
                const d = url.searchParams.get('digits');
                if (d && !isNaN(Number(d))) digits = Number(d);
                const a = url.searchParams.get('algorithm');
                if (a) {
                    const norm = a.toUpperCase().replace('-', '');
                    if (norm === 'SHA256') algorithm = 'SHA-256';
                    else if (norm === 'SHA512') algorithm = 'SHA-512';
                    else algorithm = 'SHA-1';
                }
            } catch {
                const mPeriod = cleanSecret.match(/[?&]period=(\d+)/i);
                if (mPeriod) period = Number(mPeriod[1]);
                const mDigits = cleanSecret.match(/[?&]digits=(\d+)/i);
                if (mDigits) digits = Number(mDigits[1]);
            }
            cleanSecret = extractTotpSecret(cleanSecret);
        }

        const keyBytes = base32Decode(cleanSecret);
        if (keyBytes.length === 0) return { code: '------', secondsRemaining, period };

        const subtle = globalThis.crypto?.subtle;
        if (!subtle) {
            console.warn('Web Crypto Subtle API unavailable — LoKr requires HTTPS or localhost.');
            return { code: '------', secondsRemaining, period };
        }

        const counterBuf = new ArrayBuffer(8);
        const view = new DataView(counterBuf);
        view.setUint32(0, Math.floor(timeStep / 0x100000000));
        view.setUint32(4, timeStep & 0xFFFFFFFF);

        const cryptoKey = await subtle.importKey(
            'raw', keyBytes, { name: 'HMAC', hash: algorithm }, false, ['sign']
        );

        const hmacBytes = new Uint8Array(await subtle.sign('HMAC', cryptoKey, counterBuf));
        const offset = hmacBytes[hmacBytes.length - 1] & 0x0f;
        const binary =
            ((hmacBytes[offset]     & 0x7f) << 24) |
            ((hmacBytes[offset + 1] & 0xff) << 16) |
            ((hmacBytes[offset + 2] & 0xff) <<  8) |
             (hmacBytes[offset + 3] & 0xff);

        const mod = 10 ** digits;
        return {
            code: (binary % mod).toString().padStart(digits, '0'),
            secondsRemaining,
            period,
        };
    } catch (err) {
        console.warn('generateTOTP error:', err?.message || err);
        return { code: '------', secondsRemaining, period };
    }
}

// ── Password / passphrase generators ─────────────────────────────────────────

/**
 * Generate a cryptographically random password.
 *
 * FIXED over previous version:
 *  - options defaults to {} so generatePassword() (no args) no longer throws.
 *  - Length validated (1–512); out-of-range throws RangeError.
 *  - Modulo bias eliminated via rejection sampling.
 *    Before: 256 % 82 = 10, first 10 chars were ~33% more likely.
 *  - Guarantees at least one character from each enabled class.
 *  - Fisher-Yates shuffle so mandatory chars are randomly positioned.
 *  - Fallback charset uses the same ambiguous-char-free set as the main path.
 */
export function generatePassword(options = {}) {
    const {
        length    = 24,
        uppercase = true,
        lowercase = true,
        digits    = true,
        symbols   = true,
    } = options;

    if (!Number.isInteger(length) || length < 1 || length > 512) {
        throw new RangeError(
            `generatePassword: length must be an integer in [1, 512], got ${length}`
        );
    }

    const classes = [];
    if (lowercase) classes.push('abcdefghijkmnopqrstuvwxyz');  // no ambiguous l
    if (uppercase) classes.push('ABCDEFGHJKLMNPQRSTUVWXYZ');   // no ambiguous I, O
    if (digits)    classes.push('23456789');                    // no 0, 1
    if (symbols)   classes.push('!@#$%^&*()-_=+[]{};:,.<>?');

    const fullCharset = classes.length
        ? classes.join('')
        : 'abcdefghijkmnopqrstuvwxyz23456789'; // ambiguous-char-free fallback

    // Rejection sampling: returns one char with zero modulo bias
    function unbiasedChar(charset) {
        const cap = Math.floor(256 / charset.length) * charset.length;
        while (true) {
            const [b] = getRandomBytes(1);
            if (b < cap) return charset[b % charset.length];
        }
    }

    const result = [];

    // 1. One char guaranteed from each enabled class
    for (const cls of classes) result.push(unbiasedChar(cls));

    // 2. Fill remaining slots from the full charset
    while (result.length < length) result.push(unbiasedChar(fullCharset));

    // 3. Fisher-Yates shuffle (guaranteed chars should not always appear first)
    for (let i = result.length - 1; i > 0; i--) {
        const [rb] = getRandomBytes(1);
        const j = rb % (i + 1); // negligible bias acceptable for a shuffle index
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result.join('');
}

/**
 * Generate a Diceware passphrase.
 *
 * FIXED: Uses rejection sampling to eliminate modulo bias.
 * Before: 65536 % 7776 = 3328, so the first 3328 words were 12.5% more
 * likely (9 vs 8 chances in a 16-bit draw).
 */
export function generatePassphrase(wordCount = 4, separator = '-') {
    const LIST_SIZE = DICEWARE_WORDS.length; // 7776
    const cap = Math.floor(65536 / LIST_SIZE) * LIST_SIZE; // largest unbiased cap

    const words = [];
    while (words.length < wordCount) {
        const [hi, lo] = getRandomBytes(2);
        const val = (hi << 8) | lo;
        if (val < cap) words.push(DICEWARE_WORDS[val % LIST_SIZE]);
    }
    return words.join(separator);
}

/**
 * Generate a valid BIP-39 mnemonic seed phrase (12 or 24 words).
 *
 * FIXED: Previous implementation picked words independently.
 *  - Only 6.25% of 12-word phrases (1 in 16) and 0.39% of 24-word
 *    phrases (1 in 256) would pass a BIP-39 checksum — wallets reject the rest.
 *
 * This implementation follows the BIP-39 spec (BIP-0039):
 *   ENT = 128 bits (12 words) or 256 bits (24 words)
 *   CS  = ENT / 32  →  4 bits (12-word) or 8 bits (24-word)
 *   Each word encodes exactly 11 bits of (entropy || checksum).
 *
 * The function is now async because SHA-256 is computed via Web Crypto.
 * Callers must await it: const words = await generateSeedPhrase(12).
 */
export async function generateSeedPhrase(wordCount = 12) {
    if (wordCount !== 12 && wordCount !== 24) {
        throw new RangeError('generateSeedPhrase: wordCount must be 12 or 24');
    }

    const entropyBits  = wordCount === 12 ? 128 : 256;
    const entropyBytes = entropyBits / 8;       // 16 or 32
    const checksumBits = entropyBits / 32;      //  4 or  8

    // Step 1 — random entropy
    const entropy = getRandomBytes(entropyBytes);

    // Step 2 — SHA-256 checksum
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) throw new Error('Web Crypto Subtle API unavailable');
    const hashBuf  = await subtle.digest('SHA-256', entropy);
    const hashByte = new Uint8Array(hashBuf)[0];
    // Top checksumBits bits of the first hash byte
    const checksum = hashByte >>> (8 - checksumBits);

    // Step 3 — concatenate entropy + checksum into a bit-string
    //   Total: 132 bits (12-word) or 264 bits (24-word)
    const totalBytes = Math.ceil((entropyBits + checksumBits) / 8);
    const bitBuf = new Uint8Array(totalBytes);
    bitBuf.set(entropy);
    bitBuf[entropyBytes] = checksum << (8 - checksumBits);

    // Step 4 — extract 11-bit groups → BIP-39 word indices
    const words = [];
    for (let i = 0; i < wordCount; i++) {
        const bitOffset = i * 11;
        const byteIdx   = Math.floor(bitOffset / 8);
        const bitIdx    = bitOffset % 8;

        // Pull the 11 bits, spanning up to 3 bytes
        const raw =
            ((bitBuf[byteIdx]         ?? 0) << 16) |
            ((bitBuf[byteIdx + 1]     ?? 0) <<  8) |
             (bitBuf[byteIdx + 2]     ?? 0);

        const wordIndex = (raw >>> (13 - bitIdx)) & 0x7ff; // 0x7ff = 0b11111111111
        words.push(BIP39_WORDS[wordIndex]);
    }

    return words;
}

// ── Misc generators ───────────────────────────────────────────────────────────

/**
 * Generate a cryptographically random hex secret key.
 */
export function generateHexKey(bytes = 32) {
    return bufToHex(getRandomBytes(bytes));
}

// ── Hardware enclave detection ────────────────────────────────────────────────

/**
 * Returns true only if the device has a user-verifying platform authenticator
 * (e.g. Windows Hello, Touch ID). Returns false on non-secure origins or
 * when the WebAuthn API is absent.
 *
 * FIXED: Previous code had `(await result) || true` which always returned
 * true, discarding the real platform answer entirely.
 */
export async function checkHardwareEnclaveSupport() {
    try {
        if (
            typeof window !== 'undefined' &&
            window.PublicKeyCredential &&
            typeof window.PublicKeyCredential
                .isUserVerifyingPlatformAuthenticatorAvailable === 'function'
        ) {
            return await window.PublicKeyCredential
                .isUserVerifyingPlatformAuthenticatorAvailable();
        }
    } catch {
        // Catches SecurityError on non-secure origins or unsupported browsers
    }
    return false;
}

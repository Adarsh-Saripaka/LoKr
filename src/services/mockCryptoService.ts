/**
 * Mock Crypto Service
 *
 * Stub implementations with realistic function signatures.
 * TODO: replace with Argon2id + AES-256-GCM in production.
 *
 * These stubs allow the UI and service layers to be built and tested
 * without any real cryptographic dependencies. A real crypto module
 * can be dropped in later without touching UI code.
 */

/**
 * Hash a master password for storage.
 * TODO: replace with Argon2id hashing
 */
export function hashPassword(password: string): string {
  // Stub: prefix with "hash:" to simulate hashing
  return `hash:${password}`;
}

/**
 * Verify a master password against a stored hash.
 * TODO: replace with Argon2id verification
 */
export function verifyMasterPassword(input: string, storedHash: string): boolean {
  // Stub: compare against our fake hash format
  return `hash:${input}` === storedHash;
}

/**
 * Encrypt a plaintext field value.
 * TODO: replace with AES-256-GCM encryption
 */
export function encryptField(plaintext: string, _key: string): string {
  // Stub: prefix with "enc:" to simulate encryption
  return `enc:${plaintext}`;
}

/**
 * Decrypt an encrypted field value.
 * TODO: replace with AES-256-GCM decryption
 */
export function decryptField(ciphertext: string, _key: string): string {
  // Stub: strip "enc:" prefix to simulate decryption
  if (ciphertext.startsWith('enc:')) {
    return ciphertext.slice(4);
  }
  return ciphertext;
}

/**
 * Calculate password strength based on length and character diversity.
 * This is a real implementation (no crypto needed).
 */
export function calculatePasswordStrength(password: string): {
  score: number; // 0-4
  label: 'weak' | 'fair' | 'good' | 'strong';
} {
  if (!password) return { score: 0, label: 'weak' };

  let score = 0;

  // Length scoring
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;

  // Character diversity
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  const diversity = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  if (diversity >= 3) score += 1;
  if (diversity >= 4) score += 1;

  // Cap at 4
  score = Math.min(score, 4);

  const labels: Record<number, 'weak' | 'fair' | 'good' | 'strong'> = {
    0: 'weak',
    1: 'weak',
    2: 'fair',
    3: 'good',
    4: 'strong',
  };

  return { score, label: labels[score] };
}

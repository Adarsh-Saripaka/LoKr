/**
 * Mock Auth Service
 *
 * Simulates master password creation, verification, and session management.
 * No real crypto — uses mockCryptoService stubs.
 */

import { hashPassword, verifyMasterPassword } from './mockCryptoService';

let storedHash: string | null = null;
let unlocked = false;

/**
 * Check if this is the first time the user is setting up the vault.
 */
export function isFirstTimeSetup(): boolean {
  if (storedHash === null) {
    // Check localStorage for persisted state
    const saved = localStorage.getItem('lokr_master_hash');
    if (saved) {
      storedHash = saved;
      return false;
    }
    return true;
  }
  return false;
}

/**
 * Create a new master password (first-time setup).
 */
export async function createMasterPassword(password: string): Promise<void> {
  // Simulate async work (real Argon2id would take time)
  await new Promise((r) => setTimeout(r, 800));
  storedHash = hashPassword(password);
  localStorage.setItem('lokr_master_hash', storedHash);
  unlocked = true;
}

/**
 * Attempt to unlock the vault with the master password.
 * Returns true on success, false on wrong password.
 */
export async function unlock(password: string): Promise<boolean> {
  // Simulate async verification delay
  await new Promise((r) => setTimeout(r, 600));

  if (storedHash === null) {
    const saved = localStorage.getItem('lokr_master_hash');
    if (saved) storedHash = saved;
    else return false;
  }

  const valid = verifyMasterPassword(password, storedHash);
  if (valid) {
    unlocked = true;
  }
  return valid;
}

/**
 * Lock the vault.
 */
export function lock(): void {
  unlocked = false;
}

/**
 * Check if the vault is currently unlocked.
 */
export function isUnlocked(): boolean {
  return unlocked;
}

/**
 * Change the master password. Requires the current password for verification.
 */
export async function changeMasterPassword(
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  await new Promise((r) => setTimeout(r, 800));

  if (storedHash === null) return false;

  if (!verifyMasterPassword(currentPassword, storedHash)) {
    return false;
  }

  storedHash = hashPassword(newPassword);
  localStorage.setItem('lokr_master_hash', storedHash);
  return true;
}

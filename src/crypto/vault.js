// Pure crypto: no React, no storage, no network.
import { argon2id } from 'hash-wasm';
import { blake3 } from '@noble/hashes/blake3.js';
const enc = new TextEncoder();
const dec = new TextDecoder();
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
const b64 = (u8) => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const derive = (secret, context) => blake3(secret, {context: enc.encode(context)});
const recoveryWrapKey = (secret) => aesKey(derive(secret, 'lokr recovery wrapping key'));


const aesKey = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

// The label (additionalData) stops one encrypted box being pasted into another's slot.
async function seal(key, bytes, label) {
  const iv = rand(12); // must never repeat under the same key
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(label) }, key, bytes);
  return { iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}
async function open(key, box, label) {
  const pt = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: unb64(box.iv), additionalData: enc.encode(label) }, key, unb64(box.ct));
  return new Uint8Array(pt);
}

async function passwordKey(password, salt) {
  const raw = await argon2id({
    password: password.normalize('NFKC'), salt,
    memorySize: 65536, iterations: 3, parallelism: 1, hashLength: 32, outputType: 'binary',
  });
  return aesKey(derive(raw, 'lokr password wrapping key'));
}

// Wraps the data key (DEK) twice: under the password and under a new recovery key.
async function wrapDek(dek, password) {
  const salt = rand(16);
  const recovery = rand(32);
  return {
    salt: b64(salt),
    byPassword: await seal(await passwordKey(password, salt), dek, 'lokr:v2:password'),
    byRecovery: await seal(await recoveryWrapKey(recovery), dek, 'lokr:v2:recovery'),
    recoveryKey: b64(recovery),
  };
}

export async function createVault(password, entries = []) {
  const dek = rand(32);
  const { recoveryKey, ...wrapped } = await wrapDek(dek, password);
  const key = await aesKey(dek);
  const vault = { version: 2, ...wrapped, data: await seal(key, enc.encode(JSON.stringify(entries)), 'lokr:v2:data') };
  return { vault, key, entries, recoveryKey };
}

const dekFromPassword = async (vault, password) =>
  open(await passwordKey(password, unb64(vault.salt)), vault.byPassword, 'lokr:v2:password');

async function load(vault, dek) {
  const key = await aesKey(dek);
  const entries = JSON.parse(dec.decode(await open(key, vault.data, 'lokr:v2:data')));
  return { vault, key, entries };
}

// A wrong password makes GCM throw. No stored password verifier is needed.
export const unlock = async (vault, password) => load(vault, await dekFromPassword(vault, password));

export const save = async (vault, key, entries) =>
  ({ ...vault, data: await seal(key, enc.encode(JSON.stringify(entries)), 'lokr:v2:data') });

export async function reWrapPassword(vault, oldPassword, newPassword) {
  const { recoveryKey, ...wrapped } = await wrapDek(await dekFromPassword(vault, oldPassword), newPassword);
  return { vault: { ...vault, ...wrapped }, recoveryKey };
}

export async function recover(vault, oldRecoveryKey, newPassword) {
  const dek = await open(await recoveryWrapKey(unb64(oldRecoveryKey.trim())), vault.byRecovery, 'lokr:v2:recovery');
  const {entries} = await load(vault,dek)
  return createVault(newPassword,entries);
}

export async function changePassword(vault, oldPassword, newPassword){
  const {entries} = await unlock(vault,oldPassword);
  return createVault(newPassword,entries);
}
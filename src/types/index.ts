// ═════════════════════════════════════════════════════════════════════
// loKr Cryptographic Vault — Core Domain Types
// ═════════════════════════════════════════════════════════════════════

export type PartitionId = 'personal' | 'infrastructure' | 'crypto' | 'airgap';

export interface VaultPartition {
  id: PartitionId;
  name: string;
  description: string;
  icon: string;
  count: number;
}

export type CategoryId = 'all' | 'logins' | 'apikeys' | 'ssh' | 'crypto' | 'notes' | 'identities';

export interface CategoryItem {
  id: CategoryId;
  name: string;
  icon: string;
  description: string;
}

export interface CustomField {
  id: string;
  label: string;
  value: string;
  type: 'text' | 'password' | 'url' | 'multiline';
  isSecret: boolean;
}

export interface CryptoMetadata {
  cipher: 'AES-256-GCM';
  kdf: 'PBKDF2-SHA256' | 'Argon2id';
  iterations: number;
  saltHex: string;
  tagHex: string;
  fingerprint: string;
  lastVerified: string;
}

export interface CipherItem {
  id: string;
  partitionId: PartitionId;
  categoryId: CategoryId;
  name: string;
  domain: string;
  username: string;
  email: string;
  password: string;
  totpSecret?: string;
  totpPeriod?: number;
  notes?: string;
  customFields: CustomField[];
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
  securityScore: number; // 0 - 100
  entropyBits: number;
  crackTimeText: string;
  breachDetected: boolean;
  cryptoMeta: CryptoMetadata;
}

// ─── Security Audit Telemetry ───

export interface SecurityAuditSummary {
  overallScore: number;
  totalCiphers: number;
  pristineCount: number;
  weakCount: number;
  reusedCount: number;
  missing2faCount: number;
  breachedCount: number;
  staleCount: number;
}

// ─── Cryptographic Generator Config ───

export type GeneratorMode = 'password' | 'passphrase' | 'seed' | 'hex' | 'base64';

export interface PasswordGeneratorOptions {
  mode: GeneratorMode;
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
  wordCount: number;
  separator: string;
  capitalize: boolean;
  includeNumber: boolean;
  seedWords: 12 | 24;
}

// ─── Hardware Enclave Status ───

export interface HardwareEnclaveInfo {
  isAvailable: boolean;
  isLinked: boolean;
  deviceModel: string;
  credentialId?: string;
  lastAttestation?: string;
  zeroSockets: boolean;
}

// ─── App Settings ───

export interface AppSettings {
  autoLockMinutes: number;
  clipboardPurgeSeconds: number;
  activePartition: PartitionId;
  showEntropyTelemetry: boolean;
  hardwareEnclaveEnabled: boolean;
  zeroTelemetryEnforced: boolean;
  soundFeedback: boolean;
}

// ─── Legacy compatibility types if needed ───
export interface CategorySchema {
  id: string;
  name: string;
  icon: string;
  fields: Array<{
    key: string;
    label: string;
    type: 'text' | 'password' | 'url' | 'email' | 'textarea';
    required: boolean;
    placeholder?: string;
  }>;
}

export type Credential = CipherItem;
export type ToastVariant = 'success' | 'error' | 'info';
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

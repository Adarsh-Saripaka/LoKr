// ─── Field-schema-driven credential system ───

export interface FieldDefinition {
  key: string;
  label: string;
  type: 'text' | 'password' | 'url' | 'email' | 'textarea';
  required: boolean;
  placeholder?: string;
}

export interface CategorySchema {
  id: string;
  name: string;
  icon: string;
  fields: FieldDefinition[];
}

export interface Credential {
  id: string;
  categoryId: string;
  fields: Record<string, string>;
  name: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Vault state ───

export interface VaultState {
  credentials: Credential[];
  categories: CategorySchema[];
  isUnlocked: boolean;
  isFirstTime: boolean;
}

// ─── Settings ───

export interface AppSettings {
  autoLockMinutes: number;
  clipboardTimeoutSeconds: number;
  darkMode: boolean;
}

// ─── Password generator ───

export interface PasswordGeneratorConfig {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
}

export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong';

// ─── Toast ───

export type ToastVariant = 'success' | 'error' | 'info';

// ─── Button ───

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

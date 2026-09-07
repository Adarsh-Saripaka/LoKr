/**
 * Mock Vault Service
 *
 * In-memory data store with the same function signatures a real API client would have.
 * Seeded with 6 credentials: Gmail, Netflix, GitHub, Figma, Spotify, AWS.
 */

import type { Credential, CategorySchema, FieldDefinition } from '../types';

// ─── Default field schemas per category ───

const loginFields: FieldDefinition[] = [
  { key: 'url', label: 'Website URL', type: 'url', required: false, placeholder: 'https://example.com' },
  { key: 'username', label: 'Username', type: 'text', required: true, placeholder: 'Enter username' },
  { key: 'email', label: 'Email', type: 'email', required: false, placeholder: 'user@example.com' },
  { key: 'password', label: 'Password', type: 'password', required: true, placeholder: 'Enter password' },
  { key: 'notes', label: 'Notes', type: 'textarea', required: false, placeholder: 'Additional notes...' },
];

const financeFields: FieldDefinition[] = [
  { key: 'url', label: 'Website URL', type: 'url', required: false, placeholder: 'https://bank.com' },
  { key: 'username', label: 'Username / Account', type: 'text', required: true, placeholder: 'Enter username' },
  { key: 'email', label: 'Email', type: 'email', required: false, placeholder: 'user@example.com' },
  { key: 'password', label: 'Password / PIN', type: 'password', required: true, placeholder: 'Enter password' },
  { key: 'accountNumber', label: 'Account Number', type: 'text', required: false, placeholder: 'Account number' },
  { key: 'notes', label: 'Notes', type: 'textarea', required: false, placeholder: 'Additional notes...' },
];

const socialFields: FieldDefinition[] = [
  { key: 'url', label: 'Profile URL', type: 'url', required: false, placeholder: 'https://social.com/profile' },
  { key: 'username', label: 'Username / Handle', type: 'text', required: true, placeholder: '@username' },
  { key: 'email', label: 'Email', type: 'email', required: false, placeholder: 'user@example.com' },
  { key: 'password', label: 'Password', type: 'password', required: true, placeholder: 'Enter password' },
  { key: 'notes', label: 'Notes', type: 'textarea', required: false, placeholder: 'Additional notes...' },
];

const devFields: FieldDefinition[] = [
  { key: 'url', label: 'Service URL', type: 'url', required: false, placeholder: 'https://service.dev' },
  { key: 'username', label: 'Username', type: 'text', required: true, placeholder: 'Enter username' },
  { key: 'email', label: 'Email', type: 'email', required: false, placeholder: 'dev@example.com' },
  { key: 'password', label: 'Password / Token', type: 'password', required: true, placeholder: 'Enter password or token' },
  { key: 'apiKey', label: 'API Key', type: 'password', required: false, placeholder: 'API key (optional)' },
  { key: 'notes', label: 'Notes', type: 'textarea', required: false, placeholder: 'Additional notes...' },
];

const entertainmentFields: FieldDefinition[] = [
  { key: 'url', label: 'Website URL', type: 'url', required: false, placeholder: 'https://streaming.com' },
  { key: 'username', label: 'Username', type: 'text', required: true, placeholder: 'Enter username' },
  { key: 'email', label: 'Email', type: 'email', required: false, placeholder: 'user@example.com' },
  { key: 'password', label: 'Password', type: 'password', required: true, placeholder: 'Enter password' },
  { key: 'notes', label: 'Notes', type: 'textarea', required: false, placeholder: 'Additional notes...' },
];

// ─── Seed data ───

let categories: CategorySchema[] = [
  { id: 'cat-logins', name: 'Logins', icon: 'Globe', fields: loginFields },
  { id: 'cat-finance', name: 'Finance', icon: 'CreditCard', fields: financeFields },
  { id: 'cat-social', name: 'Social', icon: 'Users', fields: socialFields },
  { id: 'cat-dev', name: 'Development', icon: 'Code', fields: devFields },
  { id: 'cat-entertainment', name: 'Entertainment', icon: 'Film', fields: entertainmentFields },
];

let credentials: Credential[] = [
  {
    id: 'cred-1',
    categoryId: 'cat-logins',
    name: 'Gmail',
    isFavorite: true,
    fields: {
      url: 'https://mail.google.com',
      username: 'john.doe',
      email: 'john.doe@gmail.com',
      password: 'G!m@il_Secure#2024',
      notes: 'Personal email account',
    },
    createdAt: '2024-08-15T10:30:00Z',
    updatedAt: '2024-12-01T14:22:00Z',
  },
  {
    id: 'cred-2',
    categoryId: 'cat-entertainment',
    name: 'Netflix',
    isFavorite: true,
    fields: {
      url: 'https://netflix.com',
      username: 'john.doe@gmail.com',
      email: 'john.doe@gmail.com',
      password: 'N3tfl!x_Binge#99',
      notes: 'Family plan — 4 screens',
    },
    createdAt: '2024-06-20T08:15:00Z',
    updatedAt: '2024-11-10T16:45:00Z',
  },
  {
    id: 'cred-3',
    categoryId: 'cat-dev',
    name: 'GitHub',
    isFavorite: true,
    fields: {
      url: 'https://github.com',
      username: 'johndoe-dev',
      email: 'john@devmail.com',
      password: 'G1tHub_C0d3r!2024',
      apiKey: 'ghp_mockApiKey1234567890abcdef',
      notes: 'Main dev account with 2FA enabled',
    },
    createdAt: '2024-03-10T12:00:00Z',
    updatedAt: '2025-01-05T09:30:00Z',
  },
  {
    id: 'cred-4',
    categoryId: 'cat-dev',
    name: 'Figma',
    isFavorite: false,
    fields: {
      url: 'https://figma.com',
      username: 'john.doe',
      email: 'john@designmail.com',
      password: 'F!gma_Des1gn#Pro',
      notes: 'Professional plan',
    },
    createdAt: '2024-07-01T15:20:00Z',
    updatedAt: '2024-10-22T11:10:00Z',
  },
  {
    id: 'cred-5',
    categoryId: 'cat-entertainment',
    name: 'Spotify',
    isFavorite: false,
    fields: {
      url: 'https://spotify.com',
      username: 'johndoe_music',
      email: 'john.doe@gmail.com',
      password: 'Sp0t!fy_Beats#42',
      notes: 'Premium individual plan',
    },
    createdAt: '2024-05-12T09:45:00Z',
    updatedAt: '2024-09-18T13:55:00Z',
  },
  {
    id: 'cred-6',
    categoryId: 'cat-dev',
    name: 'AWS',
    isFavorite: false,
    fields: {
      url: 'https://aws.amazon.com',
      username: 'john-aws-admin',
      email: 'john@devmail.com',
      password: 'AWS_Cl0ud#Adm!n2024',
      apiKey: 'AKIAIOSFODNN7EXAMPLE',
      notes: 'Root account — use IAM users for daily work',
    },
    createdAt: '2024-04-05T11:30:00Z',
    updatedAt: '2025-02-14T08:20:00Z',
  },
];

let nextId = 7;

function generateId(): string {
  return `cred-${nextId++}`;
}

function generateCategoryId(): string {
  return `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

// ─── Service functions ───

export async function getCredentials(): Promise<Credential[]> {
  await delay(100);
  return [...credentials];
}

export async function getCredentialById(id: string): Promise<Credential | undefined> {
  await delay(50);
  return credentials.find((c) => c.id === id);
}

export async function addCredential(
  data: Omit<Credential, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Credential> {
  await delay(200);
  const now = new Date().toISOString();
  const newCred: Credential = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
  credentials = [newCred, ...credentials];
  return newCred;
}

export async function updateCredential(
  id: string,
  data: Partial<Omit<Credential, 'id' | 'createdAt'>>
): Promise<Credential> {
  await delay(200);
  const index = credentials.findIndex((c) => c.id === id);
  if (index === -1) throw new Error(`Credential ${id} not found`);

  credentials[index] = {
    ...credentials[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  return { ...credentials[index] };
}

export async function deleteCredential(id: string): Promise<void> {
  await delay(150);
  credentials = credentials.filter((c) => c.id !== id);
}

export async function toggleFavorite(id: string): Promise<Credential> {
  const cred = credentials.find((c) => c.id === id);
  if (!cred) throw new Error(`Credential ${id} not found`);
  return updateCredential(id, { isFavorite: !cred.isFavorite });
}

export async function getCategories(): Promise<CategorySchema[]> {
  await delay(50);
  return [...categories];
}

export async function getCategoryById(id: string): Promise<CategorySchema | undefined> {
  await delay(50);
  return categories.find((c) => c.id === id);
}

export async function addCategory(name: string): Promise<CategorySchema> {
  await delay(150);
  const newCat: CategorySchema = {
    id: generateCategoryId(),
    name,
    icon: 'Folder',
    fields: [...loginFields], // default to login-style fields
  };
  categories = [...categories, newCat];
  return newCat;
}

export async function renameCategory(id: string, name: string): Promise<CategorySchema> {
  await delay(100);
  const index = categories.findIndex((c) => c.id === id);
  if (index === -1) throw new Error(`Category ${id} not found`);
  categories[index] = { ...categories[index], name };
  return { ...categories[index] };
}

export async function deleteCategory(id: string): Promise<void> {
  await delay(150);
  // Move credentials in this category to "Logins"
  credentials = credentials.map((c) =>
    c.categoryId === id ? { ...c, categoryId: 'cat-logins' } : c
  );
  categories = categories.filter((c) => c.id !== id);
}

export async function searchCredentials(query: string): Promise<Credential[]> {
  await delay(50);
  if (!query.trim()) return [...credentials];
  const q = query.toLowerCase();
  return credentials.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      (c.fields.username && c.fields.username.toLowerCase().includes(q)) ||
      (c.fields.email && c.fields.email.toLowerCase().includes(q))
  );
}

export async function getCredentialCountByCategory(categoryId: string): Promise<number> {
  return credentials.filter((c) => c.categoryId === categoryId).length;
}

export async function exportVault(): Promise<string> {
  await delay(300);
  return JSON.stringify({ credentials, categories }, null, 2);
}

export async function importVault(jsonData: string): Promise<void> {
  await delay(500);
  const data = JSON.parse(jsonData);
  if (data.credentials) credentials = data.credentials;
  if (data.categories) categories = data.categories;
}

// ─── Helpers ───

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

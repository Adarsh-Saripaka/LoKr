/**
 * Pure helper functions — no side effects, no imports from services.
 */

/**
 * Get a deterministic background color for a letter avatar.
 */
export function getAvatarColor(letter: string): string {
  const colors: Record<string, string> = {
    a: '#ef4444', b: '#f97316', c: '#f59e0b', d: '#84cc16',
    e: '#22c55e', f: '#14b8a6', g: '#06b6d4', h: '#3b82f6',
    i: '#6366f1', j: '#8b5cf6', k: '#a855f7', l: '#d946ef',
    m: '#ec4899', n: '#f43f5e', o: '#ef4444', p: '#f97316',
    q: '#eab308', r: '#22c55e', s: '#14b8a6', t: '#0ea5e9',
    u: '#6366f1', v: '#8b5cf6', w: '#a855f7', x: '#d946ef',
    y: '#ec4899', z: '#f43f5e',
  };
  const key = letter.toLowerCase();
  return colors[key] || '#3b82f6';
}

/**
 * Format an ISO date string to a human-readable relative or absolute format.
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Generate a random password with configurable options.
 */
export function generatePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
}): string {
  const { length, uppercase, lowercase, digits, symbols } = options;

  let chars = '';
  if (lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
  if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (digits) chars += '0123456789';
  if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

  // Fallback if nothing selected
  if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz';

  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

/**
 * Truncate text to a max length with ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
}

/**
 * Simple debounce function.
 */
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delayMs: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delayMs);
  };
}

/**
 * Generate a unique ID.
 */
export function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

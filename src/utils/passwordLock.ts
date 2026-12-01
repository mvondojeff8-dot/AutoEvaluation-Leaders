export interface StoredPasswordLock {
  salt: string;
  hash: string;
}

const LOCK_STORAGE_KEY = 'bilan_spirituel_history_lock_v1';

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSalt(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function deriveHash(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return toHex(digest);
  }

  // Deterministic fallback for non-secure contexts
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i += 1) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export function getStoredPasswordLock(): StoredPasswordLock | null {
  try {
    const raw = window.localStorage.getItem(LOCK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredPasswordLock;
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function setHistoryPassword(password: string): Promise<void> {
  const salt = generateSalt();
  const hash = await deriveHash(password, salt);
  window.localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify({ salt, hash }));
}

export async function verifyHistoryPassword(password: string): Promise<boolean> {
  const stored = getStoredPasswordLock();
  if (!stored) return false;
  const candidate = await deriveHash(password, stored.salt);
  return candidate === stored.hash;
}

export function clearHistoryPasswordLock(): void {
  window.localStorage.removeItem(LOCK_STORAGE_KEY);
}

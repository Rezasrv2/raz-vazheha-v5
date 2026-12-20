const OWNER_CRED_STORAGE_KEY = 'raz_vazheha_owner_cred_v1';
const OWNER_USERNAME = 'Reza';
const PBKDF2_ITERATIONS = 100_000;
const KEY_BITS = 256;

export const INVALID_OWNER_CREDS_MSG = 'نام کاربری یا رمز عبور اشتباه است';

export interface StoredOwnerCredential {
  version: 1;
  saltHex: string;
  hashHex: string;
  iterations: number;
}

// Salted PBKDF2-SHA256 hash for the registered owner account (no plaintext password stored).
const DEFAULT_REGISTERED_OWNER_CRED: StoredOwnerCredential = {
  version: 1,
  saltHex: 'fd936c553c65144ae2348e5bc063a54e',
  hashHex: 'e0171e8fa7fd5fc1a6a6cddbba1fc1ed7a5a39f39814b8a38eef23f30aa9666a',
  iterations: 100_000,
};

export interface ReleaseArtifactInfo {
  available: boolean;
  fileName: string | null;
  sizeBytes: number | null;
  downloadUrl: string | null;
}

export interface ReleaseManifest {
  appName: string;
  packageId: string;
  versionName: string;
  versionCode: number;
  totalLevels: number;
  buildDate: string | null;
  sourceBundle: ReleaseArtifactInfo;
  apk: ReleaseArtifactInfo;
  aab: ReleaseArtifactInfo;
  statusNote: string;
}

const EMPTY_ARTIFACT: ReleaseArtifactInfo = {
  available: false,
  fileName: null,
  sizeBytes: null,
  downloadUrl: null,
};

export const DEFAULT_RELEASE_MANIFEST: ReleaseManifest = {
  appName: 'راز واژه‌ها',
  packageId: 'com.razvazheha.wordgame',
  versionName: '5.0.0',
  versionCode: 500,
  totalLevels: 800,
  buildDate: null,
  sourceBundle: EMPTY_ARTIFACT,
  apk: EMPTY_ARTIFACT,
  aab: EMPTY_ARTIFACT,
  statusNote:
    'بسته آماده پروژه و منابع آفلاین (ZIP) برای دانلود در همین پنل قرار دارد. به دلیل نبود JDK، Gradle و Android SDK در این محیط ابری، فایل‌های باینری امضاشده APK و AAB هنوز ساخته نشده‌اند و باید با بازکردن فایل ZIP در Android Studio خروجی گرفته شوند.',
};

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array | null {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function isValidCredentialRecord(value: unknown): value is StoredOwnerCredential {
  if (!value || typeof value !== 'object') return false;
  const parsed = value as Partial<StoredOwnerCredential>;
  return Boolean(
    parsed.version === 1 &&
      typeof parsed.saltHex === 'string' &&
      parsed.saltHex.length >= 16 &&
      parsed.saltHex.length % 2 === 0 &&
      /^[0-9a-fA-F]+$/.test(parsed.saltHex) &&
      typeof parsed.hashHex === 'string' &&
      parsed.hashHex.length === 64 &&
      /^[0-9a-fA-F]+$/.test(parsed.hashHex) &&
      typeof parsed.iterations === 'number' &&
      parsed.iterations >= 10_000,
  );
}

async function derivePasswordHash(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is unavailable in this environment');
  }
  const encoder = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derived = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    KEY_BITS,
  );
  return new Uint8Array(derived);
}

export async function createSaltedOwnerCredential(
  password: string,
  iterations: number = PBKDF2_ITERATIONS,
): Promise<StoredOwnerCredential> {
  const salt = new Uint8Array(16);
  globalThis.crypto.getRandomValues(salt);
  const hash = await derivePasswordHash(password, salt, iterations);
  return {
    version: 1,
    saltHex: bytesToHex(salt),
    hashHex: bytesToHex(hash),
    iterations,
  };
}

export async function verifyCredentialRecord(
  username: string,
  password: string,
  cred: StoredOwnerCredential | null,
): Promise<{ ok: boolean; error?: string }> {
  if (!isOwnerUsernameValid(username) || !password || !isValidCredentialRecord(cred)) {
    return { ok: false, error: INVALID_OWNER_CREDS_MSG };
  }

  const salt = hexToBytes(cred.saltHex);
  const expectedHash = hexToBytes(cred.hashHex);
  if (!salt || !expectedHash) {
    return { ok: false, error: INVALID_OWNER_CREDS_MSG };
  }

  try {
    const candidateHash = await derivePasswordHash(password, salt, cred.iterations);
    if (!timingSafeEqual(candidateHash, expectedHash)) {
      return { ok: false, error: INVALID_OWNER_CREDS_MSG };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: INVALID_OWNER_CREDS_MSG };
  }
}

export function isOwnerUsernameValid(username: string): boolean {
  return username.trim() === OWNER_USERNAME;
}

function getEmbeddedCredential(): StoredOwnerCredential | null {
  try {
    if (typeof __EMBEDDED_OWNER_CRED__ !== 'undefined' && isValidCredentialRecord(__EMBEDDED_OWNER_CRED__)) {
      return __EMBEDDED_OWNER_CRED__;
    }
  } catch {
    // Fallback to registered offline credential below.
  }
  return DEFAULT_REGISTERED_OWNER_CRED;
}

function loadStoredCredential(): StoredOwnerCredential | null {
  const embedded = getEmbeddedCredential();
  if (embedded) return embedded;

  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(OWNER_CRED_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isValidCredentialRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function isOwnerPasswordConfigured(): boolean {
  return loadStoredCredential() !== null;
}

export function isOwnerPasswordEmbedded(): boolean {
  return getEmbeddedCredential() !== null;
}

export async function initializeOwnerPassword(
  username: string,
  password: string,
): Promise<{ ok: boolean; error?: string }> {
  if (getEmbeddedCredential() !== null) {
    return verifyOwnerCredentials(username, password);
  }
  if (!isOwnerUsernameValid(username)) {
    return { ok: false, error: INVALID_OWNER_CREDS_MSG };
  }
  if (password.length < 8) {
    return { ok: false, error: INVALID_OWNER_CREDS_MSG };
  }
  if (loadStoredCredential() !== null) {
    return verifyOwnerCredentials(username, password);
  }

  try {
    const cred = await createSaltedOwnerCredential(password, PBKDF2_ITERATIONS);
    window.localStorage.setItem(OWNER_CRED_STORAGE_KEY, JSON.stringify(cred));
    return { ok: true };
  } catch {
    return { ok: false, error: 'ذخیره امن رمز عبور انجام نشد.' };
  }
}

export async function verifyOwnerCredentials(
  username: string,
  password: string,
): Promise<{ ok: boolean; error?: string }> {
  const cred = loadStoredCredential();
  return verifyCredentialRecord(username, password, cred);
}

export function isSafeDownloadUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatArtifactSize(sizeBytes: number | null): string {
  if (sizeBytes === null || !Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return 'تولید نشده';
  }
  const mb = sizeBytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} مگابایت`;
  return `${Math.max(1, Math.round(sizeBytes / 1024))} کیلوبایت`;
}

function sanitizeArtifact(raw: unknown): ReleaseArtifactInfo {
  if (!raw || typeof raw !== 'object') return EMPTY_ARTIFACT;
  const item = raw as Partial<ReleaseArtifactInfo>;
  const safeUrl = isSafeDownloadUrl(item.downloadUrl) ? item.downloadUrl!.trim() : null;
  const fileName =
    typeof item.fileName === 'string' && item.fileName.trim().length > 0
      ? item.fileName.trim()
      : null;
  const sizeBytes =
    typeof item.sizeBytes === 'number' && Number.isFinite(item.sizeBytes) && item.sizeBytes > 0
      ? Math.floor(item.sizeBytes)
      : null;
  const available = Boolean(item.available && safeUrl && fileName && sizeBytes);
  return {
    available,
    fileName: available ? fileName : null,
    sizeBytes: available ? sizeBytes : null,
    downloadUrl: available ? safeUrl : null,
  };
}

export async function fetchReleaseManifest(): Promise<ReleaseManifest> {
  try {
    const res = await fetch('/release-manifest.json', { cache: 'no-store' });
    if (!res.ok) return DEFAULT_RELEASE_MANIFEST;
    const raw = (await res.json()) as Partial<ReleaseManifest>;
    return {
      appName: typeof raw.appName === 'string' ? raw.appName : DEFAULT_RELEASE_MANIFEST.appName,
      packageId:
        typeof raw.packageId === 'string' ? raw.packageId : DEFAULT_RELEASE_MANIFEST.packageId,
      versionName:
        typeof raw.versionName === 'string' ? raw.versionName : DEFAULT_RELEASE_MANIFEST.versionName,
      versionCode:
        typeof raw.versionCode === 'number' && Number.isFinite(raw.versionCode)
          ? Math.floor(raw.versionCode)
          : DEFAULT_RELEASE_MANIFEST.versionCode,
      totalLevels:
        typeof raw.totalLevels === 'number' && Number.isFinite(raw.totalLevels)
          ? Math.floor(raw.totalLevels)
          : DEFAULT_RELEASE_MANIFEST.totalLevels,
      buildDate:
        typeof raw.buildDate === 'string' && raw.buildDate.trim().length > 0
          ? raw.buildDate.trim()
          : null,
      sourceBundle: sanitizeArtifact(raw.sourceBundle),
      apk: sanitizeArtifact(raw.apk),
      aab: sanitizeArtifact(raw.aab),
      statusNote:
        typeof raw.statusNote === 'string' && raw.statusNote.trim().length > 0
          ? raw.statusNote
          : DEFAULT_RELEASE_MANIFEST.statusNote,
    };
  } catch {
    return DEFAULT_RELEASE_MANIFEST;
  }
}

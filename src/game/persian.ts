const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

const ARABIC_DIACRITICS_RE = /[\u064B-\u065F\u0670\u0640]/g;
const ZWNJ_AND_SPACES_RE = /[\u200C\u200D\u200E\u200F\s]+/g;

/**
 * Normalizes Persian/Arabic text so equivalent glyph variants match consistently:
 * - Arabic Kaf (ك) -> Persian Kaf (ک)
 * - Arabic Yeh (ي / ى) -> Persian Yeh (ی)
 * - Alef variants (آ / أ / إ / ٱ) -> ا
 * - Teh Marbuta (ة) -> ه
 * - Strips diacritics (harakat), tatweel, ZWNJ, and whitespace.
 */
export function normalizePersian(input: string): string {
  return input
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/ك/g, 'ک')
    .replace(/[يى]/g, 'ی')
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ی')
    .replace(ZWNJ_AND_SPACES_RE, '')
    .trim();
}

export function splitPersianLetters(word: string): string[] {
  return Array.from(normalizePersian(word));
}

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function formatPersianNumber(value: number): string {
  return toPersianDigits(Math.round(value).toLocaleString('en-US'));
}

export function countLetters(letters: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const ch of letters) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  return counts;
}

/**
 * Returns true if `word` can be constructed from the exact multiset `available`.
 */
export function canFormWord(word: string, available: Map<string, number>): boolean {
  const chars = splitPersianLetters(word);
  if (chars.length === 0) return false;
  const used = new Map<string, number>();
  for (const ch of chars) {
    const next = (used.get(ch) ?? 0) + 1;
    if (next > (available.get(ch) ?? 0)) return false;
    used.set(ch, next);
  }
  return true;
}

/**
 * Computes canonical sorted letter signature for uniqueness checking.
 */
export function letterSignature(letters: string[]): string {
  return [...letters].map((l) => normalizePersian(l)).sort().join('');
}

/**
 * Deterministic seeded PRNG (Mulberry32) so all 800 levels generate identically every run.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatCellKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function getDisplayWord(word: string): string {
  return word.trim();
}

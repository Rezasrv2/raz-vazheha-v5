import { buildCrosswordLayout } from './crossword';
import {
  canFormWord,
  countLetters,
  createSeededRng,
  letterSignature,
  normalizePersian,
  seededShuffle,
  splitPersianLetters,
} from './persian';
import {
  PERSIAN_DICTIONARY_WORDS,
  TARGET_ANSWER_BANK,
  THEMATIC_ANSWER_BANK,
} from './persianDictionary';
import { DifficultyTier, LevelData, PlacedWord, RegionInfo } from './types';

export const TOTAL_LEVELS = 800;

/**
 * Exact 10 Iranian regions specified in the design doc,
 * each with its own distinct palette, accent hue, and visual atmosphere.
 */
export const REGIONS: RegionInfo[] = [
  {
    id: 1,
    name: 'باغ فیروزه‌ای اصفهان',
    subtitle: 'مراحل ۱ تا ۵۰ · ابتدایی',
    startLevel: 1,
    endLevel: 50,
    accentHex: '#0ea5a4',
    bgGradient: 'from-teal-900/75 via-cyan-900/55 to-emerald-950/85',
  },
  {
    id: 2,
    name: 'کویر یزد',
    subtitle: 'مراحل ۵۱ تا ۱۰۰ · آسان',
    startLevel: 51,
    endLevel: 100,
    accentHex: '#d97706',
    bgGradient: 'from-amber-900/80 via-orange-900/55 to-stone-950/85',
  },
  {
    id: 3,
    name: 'باغ‌های شیراز',
    subtitle: 'مراحل ۱۰۱ تا ۱۵۰ · متوسط',
    startLevel: 101,
    endLevel: 150,
    accentHex: '#db2777',
    bgGradient: 'from-rose-900/75 via-pink-900/50 to-emerald-950/85',
  },
  {
    id: 4,
    name: 'خراسان',
    subtitle: 'مراحل ۱۵۱ تا ۲۰۰ · متوسط',
    startLevel: 151,
    endLevel: 200,
    accentHex: '#eab308',
    bgGradient: 'from-yellow-900/75 via-teal-900/55 to-slate-950/85',
  },
  {
    id: 5,
    name: 'جنگل‌های شمال',
    subtitle: 'مراحل ۲۰۱ تا ۲۵۰ · متوسط',
    startLevel: 201,
    endLevel: 250,
    accentHex: '#059669',
    bgGradient: 'from-emerald-950/80 via-green-900/55 to-teal-950/88',
  },
  {
    id: 6,
    name: 'سواحل جنوب',
    subtitle: 'مراحل ۲۵۱ تا ۳۰۰ · پیشرفته',
    startLevel: 251,
    endLevel: 300,
    accentHex: '#0284c7',
    bgGradient: 'from-sky-900/80 via-cyan-900/55 to-blue-950/88',
  },
  {
    id: 7,
    name: 'کوهستان‌های زاگرس',
    subtitle: 'مراحل ۳۰۱ تا ۳۵۰ · پیشرفته',
    startLevel: 301,
    endLevel: 350,
    accentHex: '#4f46e5',
    bgGradient: 'from-indigo-950/82 via-slate-900/58 to-blue-950/88',
  },
  {
    id: 8,
    name: 'تبریز',
    subtitle: 'مراحل ۳۵۱ تا ۴۰۰ · دشوار',
    startLevel: 351,
    endLevel: 400,
    accentHex: '#b45309',
    bgGradient: 'from-amber-950/85 via-red-950/55 to-stone-950/90',
  },
  {
    id: 9,
    name: 'کرمان',
    subtitle: 'مراحل ۴۰۱ تا ۴۵۰ · دشوار',
    startLevel: 401,
    endLevel: 450,
    accentHex: '#7c3aed',
    bgGradient: 'from-purple-950/82 via-amber-900/52 to-slate-950/90',
  },
  {
    id: 10,
    name: 'شهر تاریخی کاشان',
    subtitle: 'مراحل ۴۵۱ تا ۵۰۰ · استادانه',
    startLevel: 451,
    endLevel: 500,
    accentHex: '#f59e0b',
    bgGradient: 'from-rose-950/82 via-amber-900/55 to-teal-950/90',
  },
  {
    id: 11,
    name: 'باغ‌شهر همدان',
    subtitle: 'مراحل ۵۰۱ تا ۵۵۰ · استادانه',
    startLevel: 501,
    endLevel: 550,
    accentHex: '#0d9488',
    bgGradient: 'from-teal-950/84 via-slate-900/58 to-emerald-950/90',
  },
  {
    id: 12,
    name: 'قلعه الموت و قزوین',
    subtitle: 'مراحل ۵۵۱ تا ۶۰۰ · استادانه',
    startLevel: 551,
    endLevel: 600,
    accentHex: '#ca8a04',
    bgGradient: 'from-amber-950/84 via-indigo-950/58 to-slate-950/90',
  },
  {
    id: 13,
    name: 'سواحل مکران',
    subtitle: 'مراحل ۶۰۱ تا ۶۵۰ · حرفه‌ای',
    startLevel: 601,
    endLevel: 650,
    accentHex: '#0369a1',
    bgGradient: 'from-sky-950/84 via-teal-900/56 to-blue-950/90',
  },
  {
    id: 14,
    name: 'تالاب انزلی و گیلان',
    subtitle: 'مراحل ۶۵۱ تا ۷۰۰ · حرفه‌ای',
    startLevel: 651,
    endLevel: 700,
    accentHex: '#15803d',
    bgGradient: 'from-emerald-950/85 via-teal-950/58 to-cyan-950/90',
  },
  {
    id: 15,
    name: 'تخت جمشید و پاسارگاد',
    subtitle: 'مراحل ۷۰۱ تا ۷۵۰ · نخبه',
    startLevel: 701,
    endLevel: 750,
    accentHex: '#c2410c',
    bgGradient: 'from-orange-950/86 via-amber-950/58 to-stone-950/92',
  },
  {
    id: 16,
    name: 'قله دماوند و البرز',
    subtitle: 'مراحل ۷۵۱ تا ۸۰۰ · افسانه‌ای',
    startLevel: 751,
    endLevel: 800,
    accentHex: '#6366f1',
    bgGradient: 'from-indigo-950/88 via-cyan-950/58 to-slate-950/94',
  },
];

export function getRegionForLevel(levelId: number): RegionInfo {
  const clamped = Math.max(1, Math.min(TOTAL_LEVELS, levelId));
  const idx = Math.floor((clamped - 1) / 50);
  return REGIONS[idx] ?? REGIONS[0];
}

/**
 * Returns the level's answer words sorted cleanly for independent Amirza-style rows:
 * shortest words on top -> longest word at the bottom, deterministic alphabetical tie-break.
 */
export function getSortedWordRows(level: LevelData): PlacedWord[] {
  return [...level.words].sort(
    (a, b) => a.length - b.length || a.normalized.localeCompare(b.normalized, 'fa'),
  );
}

export function getDifficultyBandLabel(levelId: number): string {
  if (levelId <= 100) return 'بسیار آسان';
  if (levelId <= 200) return 'آسان';
  if (levelId <= 300) return 'متوسط';
  if (levelId <= 400) return 'متوسط رو به سخت';
  if (levelId <= 500) return 'سخت';
  if (levelId <= 600) return 'خیلی سخت';
  if (levelId <= 700) return 'حرفه‌ای';
  return 'فوق‌سخت';
}

function getTierSpec(levelId: number): {
  difficulty: DifficultyTier;
  difficultyLabel: string;
  minLetters: number;
  maxLetters: number;
  minWords: number;
  maxWords: number;
  minWordLen: number;
  rewardCoins: number;
} {
  const difficultyLabel = getDifficultyBandLabel(levelId);
  if (levelId <= 50) {
    // مراحل ابتدایی: ۴ تا ۶ کلمه واقعی و متنوع
    return {
      difficulty: 'very_easy',
      difficultyLabel,
      minLetters: 4,
      maxLetters: 5,
      minWords: 4,
      maxWords: 6,
      minWordLen: 2,
      rewardCoins: 25,
    };
  }
  if (levelId <= 150) {
    // مراحل آسان رو به متوسط: ۵ تا ۷ کلمه
    return {
      difficulty: 'easy',
      difficultyLabel,
      minLetters: 4,
      maxLetters: 6,
      minWords: 5,
      maxWords: 7,
      minWordLen: 2,
      rewardCoins: 25,
    };
  }
  if (levelId <= 250) {
    // مراحل متوسط: ۵ تا ۸ کلمه
    return {
      difficulty: 'medium',
      difficultyLabel,
      minLetters: 5,
      maxLetters: 6,
      minWords: 5,
      maxWords: 8,
      minWordLen: 3,
      rewardCoins: 25,
    };
  }
  if (levelId <= 350) {
    // مراحل پیشرفته: ۶ تا ۹ کلمه
    return {
      difficulty: 'medium_hard',
      difficultyLabel,
      minLetters: 5,
      maxLetters: 7,
      minWords: 6,
      maxWords: 9,
      minWordLen: 3,
      rewardCoins: 25,
    };
  }
  if (levelId <= 500) {
    // مراحل دشوار ۱ تا ۵۰۰: ۶ تا ۱۰ کلمه (جایزه دقیق ۲۵ سکه)
    return {
      difficulty: 'hard',
      difficultyLabel,
      minLetters: 6,
      maxLetters: 7,
      minWords: 6,
      maxWords: 10,
      minWordLen: 3,
      rewardCoins: 25,
    };
  }
  if (levelId <= 600) {
    // مراحل جدید ۵۰۱ تا ۶۰۰: ۴ تا ۷ کلمه متنوع و چالش‌برانگیز (جایزه دقیق ۷۵ سکه)
    return {
      difficulty: 'hard',
      difficultyLabel,
      minLetters: 5,
      maxLetters: 7,
      minWords: 4,
      maxWords: 7,
      minWordLen: 3,
      rewardCoins: 75,
    };
  }
  if (levelId <= 700) {
    // مراحل ۶۰۱ تا ۷۰۰: ۵ تا ۸ کلمه (جایزه دقیق ۷۵ سکه)
    return {
      difficulty: 'hard',
      difficultyLabel,
      minLetters: 6,
      maxLetters: 7,
      minWords: 5,
      maxWords: 8,
      minWordLen: 3,
      rewardCoins: 75,
    };
  }
  // مراحل ۷۰۱ تا ۸۰۰: ۶ تا ۸ کلمه نخبه و افسانه‌ای (جایزه دقیق ۷۵ سکه)
  return {
    difficulty: 'hard',
    difficultyLabel,
    minLetters: 6,
    maxLetters: 7,
    minWords: 6,
    maxWords: 8,
    minWordLen: 3,
    rewardCoins: 75,
  };
}

interface CuratedLevelBlueprint {
  id: number;
  letters: string[];
  words: string[];
  titleHint: string;
}

/**
 * Hand-crafted opening & landmark levels with 4–6 beloved, everyday Persian words right from Stage 1!
 */
const CURATED_BLUEPRINTS: CuratedLevelBlueprint[] = [
  { id: 1, letters: ['ب', 'ه', 'ا', 'ر'], words: ['بار', 'ابر', 'راه', 'بهار'], titleHint: 'آغاز سفر واژه‌ها' },
  { id: 2, letters: ['ب', 'ا', 'ر', 'ا', 'ن'], words: ['ابر', 'بار', 'ران', 'انار', 'باران'], titleHint: 'نم‌نم باران' },
  { id: 3, letters: ['س', 'ت', 'ا', 'ر', 'ه'], words: ['سار', 'تار', 'راست', 'ستار', 'ستاره'], titleHint: 'ستاره شب' },
  { id: 4, letters: ['ک', 'ت', 'ا', 'ب', 'ی'], words: ['تاب', 'تاک', 'بیت', 'کتاب'], titleHint: 'یار دانا' },
  { id: 5, letters: ['د', 'ر', 'ی', 'ا', 'ی'], words: ['یار', 'یاد', 'دیر', 'راد', 'دریا'], titleHint: 'آبی بی‌کران' },
  { id: 6, letters: ['ب', 'ا', 'ز', 'ا', 'ر'], words: ['باز', 'راز', 'زار', 'ابزار', 'بازار'], titleHint: 'بازار کهن' },
  { id: 7, letters: ['س', 'ا', 'ل', 'ا', 'ر'], words: ['سال', 'سار', 'لار', 'راس', 'سالار'], titleHint: 'سربلند' },
  { id: 8, letters: ['م', 'ه', 'ت', 'ا', 'ب'], words: ['ماه', 'تاب', 'مات', 'بام', 'مهتاب'], titleHint: 'نور ماه' },
  { id: 9, letters: ['س', 'ف', 'ی', 'د', 'ه'], words: ['دید', 'سد', 'سفید', 'سیب'], titleHint: 'سپیده صبح' },
  { id: 10, letters: ['ن', 'س', 'ی', 'م', 'ا'], words: ['اسم', 'نام', 'سیم', 'یاس', 'نسیم', 'آمین'], titleHint: 'نسیم باغ' },
  { id: 27, letters: ['ب', 'ه', 'ا', 'ر', 'ی'], words: ['بار', 'ابر', 'راه', 'یار', 'بهار', 'بهاری'], titleHint: 'فصل شکوفه‌ها' },
];

// Fast 32-bit Persian alphabet bitmask + character count indexing
const PERSIAN_BIT_INDEX = new Map<string, number>();
const PERSIAN_ALPHA_LIST = [
  'ا', 'ب', 'پ', 'ت', 'ث', 'ج', 'چ', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'ژ', 'س', 'ش',
  'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ک', 'گ', 'ل', 'م', 'ن', 'و', 'ه', 'ی',
];
PERSIAN_ALPHA_LIST.forEach((ch, idx) => PERSIAN_BIT_INDEX.set(ch, idx));

interface IndexedWord {
  word: string;
  len: number;
  mask: number;
  counts: Uint8Array;
}

function indexWord(raw: string): IndexedWord {
  const counts = new Uint8Array(32);
  let mask = 0;
  for (let i = 0; i < raw.length; i++) {
    const bit = PERSIAN_BIT_INDEX.get(raw[i]);
    if (bit !== undefined) {
      mask |= 1 << bit;
      counts[bit]++;
    }
  }
  return { word: raw, len: raw.length, mask: mask >>> 0, counts };
}

function canFormIndexed(
  candidate: IndexedWord,
  availableMask: number,
  availableCounts: Uint8Array,
  maxLen: number,
): boolean {
  if (candidate.len > maxLen) return false;
  if ((candidate.mask & ~availableMask) !== 0) return false;
  for (let i = 0; i < 32; i++) {
    if (candidate.counts[i] > availableCounts[i]) return false;
  }
  return true;
}

let indexedTargetPool: IndexedWord[] | null = null;
let indexedCombinedCuratedPool: IndexedWord[] | null = null;
let indexedDictPool: IndexedWord[] | null = null;

function getIndexedTargetPool(): IndexedWord[] {
  if (!indexedTargetPool) {
    indexedTargetPool = TARGET_ANSWER_BANK.map(indexWord);
  }
  return indexedTargetPool;
}

function getIndexedCombinedCuratedPool(): IndexedWord[] {
  if (!indexedCombinedCuratedPool) {
    const seen = new Set<string>();
    const combined: IndexedWord[] = [];
    for (const w of THEMATIC_ANSWER_BANK) {
      if (seen.has(w)) continue;
      seen.add(w);
      combined.push(indexWord(w));
    }
    for (const w of TARGET_ANSWER_BANK) {
      if (seen.has(w)) continue;
      seen.add(w);
      combined.push(indexWord(w));
    }
    indexedCombinedCuratedPool = combined;
  }
  return indexedCombinedCuratedPool;
}

function getIndexedDictPool(): IndexedWord[] {
  if (!indexedDictPool) {
    indexedDictPool = PERSIAN_DICTIONARY_WORDS.map(indexWord);
  }
  return indexedDictPool;
}

function getAllFormableWordsFast(letters: string[], pool: IndexedWord[]): string[] {
  const root = indexWord(letters.join(''));
  const maxLen = letters.length;
  const out: string[] = [];
  for (let i = 0; i < pool.length; i++) {
    const item = pool[i];
    if (canFormIndexed(item, root.mask, root.counts, maxLen)) {
      out.push(item.word);
    }
  }
  return out;
}

function sanitizeBlueprint(bp: CuratedLevelBlueprint): { letters: string[]; words: string[] } {
  const letters = bp.letters.map((c) => normalizePersian(c));
  const counts = countLetters(letters);
  const words: string[] = [];
  const seen = new Set<string>();
  for (const w of bp.words) {
    const norm = normalizePersian(w);
    if (norm.length >= 2 && !seen.has(norm) && canFormWord(norm, counts)) {
      seen.add(norm);
      words.push(norm);
    }
  }
  return { letters, words };
}

const REGION_HINTS: Record<number, string[]> = {
  1: ['عطر گلاب', 'آوای فواره', 'کاشی فیروزه‌ای', 'باغ چهلستون'],
  2: ['بادگیر خنک', 'کویر ستاره‌بار', 'خشت طلایی', 'واحه سبز'],
  3: ['عطر بهارنارنج', 'شعر و غزل', 'حافظیه', 'باغ ارم'],
  4: ['نگین فیروزه', 'زعفران سرخ', 'گلدسته زرین', 'طوس کهن'],
  5: ['جنگل مه‌آلود', 'باران بهاری', 'شالیزار سبز', 'ساحل خزر'],
  6: ['مروارید خلیج', 'غروب دریایی', 'بادبان سفید', 'موج نیلگون'],
  7: ['قله سپید', 'نسیم کوهستان', 'چشمه زلال', 'دشت بلوط'],
  8: ['طاق آجری', 'فرش ابریشم', 'بوی ادویه', 'بازار کهن'],
  9: ['باغ شازده', 'پسته زرین', 'کویر لوت', 'ارگ بم'],
  10: ['گلاب قمصر', 'خانه بروجردی‌ها', 'کاشی زرین', 'اوج هنر ایرانی'],
  11: ['غار علیصدر', 'کوه الوند', 'سنگ‌نبشته کهن', 'بوی زعفران'],
  12: ['قلعه عقاب', 'چهلستون قزوین', 'کوهستان بلند', 'رازهای کهن'],
  13: ['خلیج آرام', 'شن‌های نقره‌ای', 'غروب مکران', 'باد موسمی'],
  14: ['نیلوفر آبی', 'تالاب مهربان', 'ساحل بارانی', 'جنگل گیلان'],
  15: ['ستون‌های سنگی', 'شکوه هخامنشی', 'خورشید فارس', 'تاریخ جاودان'],
  16: ['بام ایران', 'برف سپید', 'آسمان بی‌کران', 'اوج استادی'],
};

interface CandidateRoot {
  root: string;
  letters: string[];
  sig: string;
  targetWords: string[];
  allDictWords: string[];
}

let cachedLevels: LevelData[] | null = null;

function generateAll800Levels(): LevelData[] {
  const rng = createSeededRng(14050401);
  const usedSignatures = new Set<string>();
  const levelMap = new Map<number, LevelData>();
  const fastTargetPool = getIndexedTargetPool();
  const fastDictPool = getIndexedDictPool();

  // 1. Place curated landmark blueprints first (strictly >= 4 words each)
  for (const raw of CURATED_BLUEPRINTS) {
    const clean = sanitizeBlueprint(raw);
    if (clean.words.length < 4) continue;
    const sig = letterSignature(clean.letters);
    if (usedSignatures.has(sig)) continue;
    usedSignatures.add(sig);

    const tier = getTierSpec(raw.id);
    const region = getRegionForLevel(raw.id);
    const sortedWords = [...clean.words].sort(
      (a, b) => a.length - b.length || a.localeCompare(b, 'fa'),
    );
    const layout = buildCrosswordLayout(sortedWords);
    const targetSet = new Set(sortedWords);
    const extraWords = getAllFormableWordsFast(clean.letters, fastDictPool).filter(
      (w) => !targetSet.has(w) && w.length >= 2,
    );
    const shuffledWheel = seededShuffle(clean.letters, createSeededRng(raw.id * 997));

    levelMap.set(raw.id, {
      id: raw.id,
      regionId: region.id,
      difficulty: tier.difficulty,
      difficultyLabel: tier.difficultyLabel,
      letters: shuffledWheel,
      signature: sig,
      words: layout.words,
      extraWords: extraWords.slice(0, 28),
      rows: layout.rows,
      cols: layout.cols,
      cells: layout.cells,
      rewardCoins: tier.rewardCoins,
      titleHint: raw.titleHint,
    });
  }

  // 2. Build rich candidate pool from TARGET_ANSWER_BANK strictly requiring >= 4 real sub-words
  const byLen = new Map<number, CandidateRoot[]>();
  const seenCandidateSigs = new Set<string>(usedSignatures);

  for (const word of TARGET_ANSWER_BANK) {
    const chars = splitPersianLetters(word);
    if (chars.length < 4 || chars.length > 7) continue;
    const sig = letterSignature(chars);
    if (seenCandidateSigs.has(sig)) continue;
    seenCandidateSigs.add(sig);

    const targetMatches = getAllFormableWordsFast(chars, fastTargetPool);
    if (targetMatches.length < 4) continue;

    const entry: CandidateRoot = {
      root: word,
      letters: chars,
      sig,
      targetWords: targetMatches,
      allDictWords: [],
    };
    const bucket = byLen.get(chars.length) ?? [];
    bucket.push(entry);
    byLen.set(chars.length, bucket);
  }

  // Score candidates to prioritize richer word variety and balanced randomness
  for (const [len, bucket] of byLen.entries()) {
    const scored = bucket.map((c) => ({ c, score: c.targetWords.length * 10 + rng() * 14 }));
    scored.sort((a, b) => b.score - a.score);
    byLen.set(
      len,
      scored.map((s) => s.c),
    );
  }

  const pickBestWordsForTier = (
    cand: CandidateRoot,
    minWords: number,
    maxWords: number,
    minWordLen: number,
  ): string[] => {
    // Always keep the root word + mix of lengths for pleasing Amirza staircase rows
    const preferred = cand.targetWords
      .filter((w) => w.length >= minWordLen || w === cand.root)
      .sort((a, b) => {
        if (a === cand.root) return -1;
        if (b === cand.root) return 1;
        return b.length - a.length || a.localeCompare(b, 'fa');
      });

    const source =
      preferred.length >= minWords
        ? preferred
        : [...cand.targetWords].sort((a, b) => {
            if (a === cand.root) return -1;
            if (b === cand.root) return 1;
            return b.length - a.length || a.localeCompare(b, 'fa');
          });

    // Vary word count organically within [minWords, maxWords] when pool supports it
    const availableMax = Math.min(source.length, maxWords);
    const desiredCount =
      availableMax <= minWords
        ? availableMax
        : minWords + Math.floor(rng() * (availableMax - minWords + 1));

    const chosen = source.slice(0, desiredCount);
    // Ensure root stays first during selection, then sort shortest -> longest for staircase rows
    return chosen.sort((a, b) => a.length - b.length || a.localeCompare(b, 'fa'));
  };

  const cursors = new Map<number, number>([
    [4, 0],
    [5, 0],
    [6, 0],
    [7, 0],
  ]);

  const tryPopFromLength = (
    len: number,
    minSubWords: number,
    minWords: number,
    maxWords: number,
    minWordLen: number,
  ): { cand: CandidateRoot; chosenWords: string[] } | null => {
    const bucket = byLen.get(len);
    if (!bucket) return null;
    let idx = cursors.get(len) ?? 0;
    while (idx < bucket.length) {
      const cand = bucket[idx++];
      if (usedSignatures.has(cand.sig)) continue;
      if (cand.targetWords.length < minSubWords) continue;
      const chosenWords = pickBestWordsForTier(cand, minWords, maxWords, minWordLen);
      if (chosenWords.length >= minWords) {
        cursors.set(len, idx);
        return { cand, chosenWords };
      }
    }
    cursors.set(len, idx);
    return null;
  };

  const fallbackPopAny = (
    preferredLengths: number[],
    minWords: number,
    maxWords: number,
    minWordLen: number,
  ): { cand: CandidateRoot; chosenWords: string[] } | null => {
    for (const len of preferredLengths) {
      const bucket = byLen.get(len);
      if (!bucket) continue;
      for (const cand of bucket) {
        if (usedSignatures.has(cand.sig)) continue;
        const chosenWords = pickBestWordsForTier(cand, Math.min(4, minWords), maxWords, minWordLen);
        if (chosenWords.length >= 4) {
          return { cand, chosenWords };
        }
      }
    }
    // Deep fallback from full Persian dictionary (still strictly >= 4 real words & unique signature)
    for (let len = 5; len <= 7; len++) {
      const pool = PERSIAN_DICTIONARY_WORDS.filter((w) => w.length === len);
      for (const word of pool) {
        const chars = splitPersianLetters(word);
        const sig = letterSignature(chars);
        if (usedSignatures.has(sig)) continue;
        const matches = getAllFormableWordsFast(chars, fastDictPool);
        if (matches.length >= 4) {
          const sorted = [word, ...matches.filter((m) => m !== word).sort((a, b) => b.length - a.length)]
            .slice(0, maxWords)
            .sort((a, b) => a.length - b.length || a.localeCompare(b, 'fa'));
          return {
            cand: { root: word, letters: chars, sig, targetWords: matches, allDictWords: matches },
            chosenWords: sorted,
          };
        }
      }
    }
    return null;
  };

  // 3. Fill levels 1..500 identically to preserve every existing player stage
  for (let id = 1; id <= 500; id++) {
    if (levelMap.has(id)) continue;

    const tier = getTierSpec(id);
    const region = getRegionForLevel(id);
    const preferredOrder: number[] = [];

    if (id <= 50) preferredOrder.push(4, 5, 6);
    else if (id <= 150) preferredOrder.push(5, 4, 6, 7);
    else if (id <= 250) preferredOrder.push(5, 6, 7, 4);
    else if (id <= 350) preferredOrder.push(6, 5, 7, 4);
    else preferredOrder.push(6, 7, 5, 4);

    let picked: { cand: CandidateRoot; chosenWords: string[] } | null = null;
    for (const len of preferredOrder) {
      picked = tryPopFromLength(len, tier.minWords, tier.minWords, tier.maxWords, tier.minWordLen);
      if (picked) break;
    }

    if (!picked) {
      picked = fallbackPopAny(preferredOrder, tier.minWords, tier.maxWords, tier.minWordLen);
    }

    if (!picked) {
      throw new Error(`Unable to generate unique Persian level ${id}`);
    }

    const { cand, chosenWords } = picked;
    usedSignatures.add(cand.sig);

    const layout = buildCrosswordLayout(chosenWords);
    const targetSet = new Set(chosenWords);
    const allDict =
      cand.allDictWords.length > 0
        ? cand.allDictWords
        : getAllFormableWordsFast(cand.letters, fastDictPool);
    const extraWords = allDict.filter((w) => !targetSet.has(w) && w.length >= 2);
    const shuffledWheel = seededShuffle(cand.letters, createSeededRng(id * 1301 + 17));
    const hintPool = REGION_HINTS[region.id] ?? REGION_HINTS[1];

    levelMap.set(id, {
      id,
      regionId: region.id,
      difficulty: tier.difficulty,
      difficultyLabel: tier.difficultyLabel,
      letters: shuffledWheel,
      signature: cand.sig,
      words: layout.words,
      extraWords: extraWords.slice(0, 32),
      rows: layout.rows,
      cols: layout.cols,
      cells: layout.cells,
      rewardCoins: 25,
      titleHint: hintPool[id % hintPool.length],
    });
  }

  // 4. Fill NEW advanced levels 501..800 (4..8 varied harder words from 25-topic curated Persian bank, unique signatures disjoint from 1..500, 75 coins reward)
  const rngAdv = createSeededRng(14050800);
  const fastCombinedCurated = getIndexedCombinedCuratedPool();
  const advCandidates: CandidateRoot[] = [];
  const advSeenSigs = new Set<string>(usedSignatures);

  // First priority: 25-topic curated thematic roots (5-7 letters)
  for (const word of THEMATIC_ANSWER_BANK) {
    const chars = splitPersianLetters(word);
    if (chars.length < 5 || chars.length > 7) continue;
    const sig = letterSignature(chars);
    if (advSeenSigs.has(sig)) continue;
    advSeenSigs.add(sig);

    const curatedMatches = getAllFormableWordsFast(chars, fastCombinedCurated);
    if (curatedMatches.length < 4) continue;

    advCandidates.push({
      root: word,
      letters: chars,
      sig,
      targetWords: curatedMatches,
      allDictWords: [],
    });
  }

  // Second priority: remaining curated TARGET_ANSWER_BANK 5-7 letter roots
  for (const word of TARGET_ANSWER_BANK) {
    const chars = splitPersianLetters(word);
    if (chars.length < 5 || chars.length > 7) continue;
    const sig = letterSignature(chars);
    if (advSeenSigs.has(sig)) continue;
    advSeenSigs.add(sig);

    const curatedMatches = getAllFormableWordsFast(chars, fastCombinedCurated);
    if (curatedMatches.length < 4) continue;

    advCandidates.push({
      root: word,
      letters: chars,
      sig,
      targetWords: curatedMatches,
      allDictWords: [],
    });
  }

  // Third priority: authentic dictionary 5-7 letter roots with >= 4 curated sub-words
  for (const word of PERSIAN_DICTIONARY_WORDS) {
    const chars = splitPersianLetters(word);
    if (chars.length < 5 || chars.length > 7) continue;
    const sig = letterSignature(chars);
    if (advSeenSigs.has(sig)) continue;
    advSeenSigs.add(sig);

    const curatedMatches = getAllFormableWordsFast(chars, fastCombinedCurated);
    if (curatedMatches.length < 4) continue;

    const mergedTargets = curatedMatches.includes(word) ? curatedMatches : [word, ...curatedMatches];
    advCandidates.push({
      root: word,
      letters: chars,
      sig,
      targetWords: mergedTargets,
      allDictWords: [],
    });
  }

  // Sort deterministically so progressively richer/longer words land in later tiers (501 -> 800)
  advCandidates.sort((a, b) => {
    const scoreA = a.targetWords.length * 4 + a.letters.length * 6 + (a.root.length >= 6 ? 8 : 0);
    const scoreB = b.targetWords.length * 4 + b.letters.length * 6 + (b.root.length >= 6 ? 8 : 0);
    return scoreA - scoreB || a.sig.localeCompare(b.sig, 'fa');
  });

  // Lightly shuffle within local windows of 14 for natural variety while keeping ascending difficulty
  const advOrdered: CandidateRoot[] = [];
  for (let start = 0; start < advCandidates.length; start += 14) {
    const slice = advCandidates.slice(start, start + 14);
    advOrdered.push(...seededShuffle(slice, createSeededRng(start * 37 + 800)));
  }

  // Pick a candidate for each level 501..800 strictly respecting [4, 8] words and tier difficulty
  let advUsed = new Set<string>();
  const pickAdvCandidate = (minDesired: number, maxWords: number, preferLen: number): { cand: CandidateRoot; chosenWords: string[] } | null => {
    // Pass 1: match preferred wheel length & minDesired words
    for (const pass of [0, 1, 2]) {
      for (const cand of advOrdered) {
        if (advUsed.has(cand.sig) || usedSignatures.has(cand.sig)) continue;
        if (pass === 0 && cand.letters.length < preferLen) continue;
        const reqMin = pass < 2 ? minDesired : 4;
        if (cand.targetWords.length < reqMin) continue;

        const sorted = [...cand.targetWords].sort((a, b) => {
          if (a === cand.root) return -1;
          if (b === cand.root) return 1;
          return b.length - a.length || a.localeCompare(b, 'fa');
        });
        const maxPossible = Math.min(sorted.length, maxWords, 8);
        const minPossible = Math.max(4, Math.min(reqMin, maxPossible));
        const count =
          maxPossible <= minPossible
            ? maxPossible
            : minPossible + Math.floor(rngAdv() * (maxPossible - minPossible + 1));
        const chosenWords = sorted
          .slice(0, count)
          .sort((a, b) => a.length - b.length || a.localeCompare(b, 'fa'));
        if (chosenWords.length >= 4 && chosenWords.length <= 8) {
          advUsed.add(cand.sig);
          return { cand, chosenWords };
        }
      }
    }
    return null;
  };

  for (let id = 501; id <= TOTAL_LEVELS; id++) {
    const tier = getTierSpec(id);
    const region = getRegionForLevel(id);
    const preferLen = id <= 600 ? 5 : 6;
    const picked = pickAdvCandidate(tier.minWords, tier.maxWords, preferLen);
    if (!picked) {
      throw new Error(`Unable to generate unique advanced Persian level ${id}`);
    }

    const { cand, chosenWords } = picked;
    usedSignatures.add(cand.sig);

    const layout = buildCrosswordLayout(chosenWords);
    const targetSet = new Set(chosenWords);
    const allDict = getAllFormableWordsFast(cand.letters, fastDictPool);
    const extraWords = allDict.filter((w) => !targetSet.has(w) && w.length >= 2);
    const shuffledWheel = seededShuffle(cand.letters, createSeededRng(id * 1607 + 53));
    const hintPool = REGION_HINTS[region.id] ?? REGION_HINTS[11];

    levelMap.set(id, {
      id,
      regionId: region.id,
      difficulty: tier.difficulty,
      difficultyLabel: tier.difficultyLabel,
      letters: shuffledWheel,
      signature: cand.sig,
      words: layout.words,
      extraWords: extraWords.slice(0, 32),
      rows: layout.rows,
      cols: layout.cols,
      cells: layout.cells,
      rewardCoins: 75,
      titleHint: hintPool[id % hintPool.length],
    });
  }

  const ordered: LevelData[] = [];
  for (let id = 1; id <= TOTAL_LEVELS; id++) {
    const lv = levelMap.get(id);
    if (!lv) throw new Error(`Missing generated level ${id}`);
    ordered.push(lv);
  }
  return ordered;
}

export function getAllLevels(): LevelData[] {
  if (!cachedLevels) {
    cachedLevels = generateAll800Levels();
  }
  return cachedLevels;
}

export function getLevelById(levelId: number): LevelData {
  const levels = getAllLevels();
  const idx = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(levelId))) - 1;
  return levels[idx];
}

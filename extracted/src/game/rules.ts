import { getWordCellCoord } from './crossword';
import { canFormWord, countLetters, formatCellKey, normalizePersian } from './persian';
import { isValidPersianWord } from './persianDictionary';
import {
  AchievementDef,
  CoinTransaction,
  LevelData,
  LevelProgress,
  MissionDef,
  PlayerProgress,
  ShopItem,
  WheelSlice,
} from './types';

export const PROGRESS_VERSION = 5;
export const STAGE_COMPLETE_REWARD_COINS = 25;
export const HIGH_STAGE_COMPLETE_REWARD_COINS = 75;
export const HIGH_STAGE_REWARD_START_LEVEL = 501;
export const INITIAL_COINS = 300;
export const LETTER_HINT_COST = 50;
export const WORD_HINT_COST = 120;
export const EXTRA_WORD_COINS = 5;
export const DAILY_BONUS_COINS = 100;
export const TARGET_WORD_BONUS_COINS = 0;
export const FREE_LETTER_HINTS_INITIAL = 3;
export const FREE_WORD_HINTS_INITIAL = 3;
export const WHEEL_COOLDOWN_MS = 5 * 60 * 60 * 1000; // 5 hours
export const MAX_COIN_HISTORY = 80;

export function getStageRewardCoins(levelId: number): number {
  return levelId >= HIGH_STAGE_REWARD_START_LEVEL
    ? HIGH_STAGE_COMPLETE_REWARD_COINS
    : STAGE_COMPLETE_REWARD_COINS;
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'letter_hint_1',
    name: 'راهنمای حرف',
    description: 'آشکار کردن یک خانه خالی از جدول',
    price: 50,
    kind: 'letter_hint',
    amount: 1,
    icon: 'bulb',
  },
  {
    id: 'word_hint_1',
    name: 'راهنمای کلمه',
    description: 'آشکار کردن کامل یک کلمه پنهان',
    price: 120,
    kind: 'word_hint',
    amount: 1,
    badge: 'محبوب',
    icon: 'scroll',
  },
  {
    id: 'hint_bundle_5',
    name: 'بسته ۵ راهنمای حرف',
    description: 'پنج راهنمای حرف با ۲۰٪ صرفه‌جویی',
    price: 200,
    kind: 'hint_bundle',
    amount: 5,
    badge: '۲۰٪ تخفیف',
    icon: 'sparkles',
  },
  {
    id: 'word_hint_3',
    name: 'بسته ۳ راهنمای کلمه',
    description: 'سه راهنمای کامل برای مراحل دشوار',
    price: 300,
    kind: 'word_hint',
    amount: 3,
    badge: 'ویژه',
    icon: 'chest',
  },
];

/**
 * Exact 5 Lucky Wheel slices and exact requested Persian outcome messages.
 */
export const WHEEL_SLICES: WheelSlice[] = [
  {
    id: 'none',
    label: 'بدون جایزه',
    type: 'none',
    amount: 0,
    message: 'ای بابا، چه شانس بدی!',
    color: '#475569',
    textColor: '#f8fafc',
  },
  {
    id: 'c10',
    label: '۱۰ سکه',
    type: 'coins',
    amount: 10,
    message: 'بد نبود، ولی اون‌جور شانسی هم نداشتی!',
    color: '#0d9488',
    textColor: '#fef9c3',
  },
  {
    id: 'c30',
    label: '۳۰ سکه',
    type: 'coins',
    amount: 30,
    message: 'شانست خوبه!',
    color: '#2563eb',
    textColor: '#fef9c3',
  },
  {
    id: 'c50',
    label: '۵۰ سکه',
    type: 'coins',
    amount: 50,
    message: 'شانست خوبه، آفرین!',
    color: '#7c3aed',
    textColor: '#fef9c3',
  },
  {
    id: 'c80',
    label: '۸۰ سکه',
    type: 'coins',
    amount: 80,
    message: 'چه شانسی! عالیه، بنازم!',
    color: '#ea580c',
    textColor: '#fef9c3',
  },
];

/**
 * Purely offline device missions (zero friend invites or server calls).
 */
export const MISSIONS: MissionDef[] = [
  {
    id: 'reach_level_10',
    title: 'رسیدن به مرحله ۱۰',
    description: 'با پیشروی در باغ فیروزه‌ای اصفهان به مرحله ۱۰ برسید.',
    rewardCoins: 50,
  },
  {
    id: 'rename_profile',
    title: 'تغییر نام پروفایل',
    description: 'در صفحه پروفایل یک نام دلخواه برای خودتان ذخیره کنید.',
    rewardCoins: 20,
  },
  {
    id: 'reach_level_100',
    title: 'رسیدن به مرحله ۱۰۰',
    description: 'با حل مراحل کویر یزد به مرحله ۱۰۰ برسید.',
    rewardCoins: 250,
  },
  {
    id: 'reach_level_300',
    title: 'رسیدن به مرحله ۳۰۰',
    description: 'با عبور از سواحل جنوب به مرحله ۳۰۰ برسید.',
    rewardCoins: 550,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_win',
    title: 'نخستین گام',
    description: 'تکمیل مرحله ۱',
    rewardCoins: 40,
    target: 1,
    metric: 'completedLevels',
  },
  {
    id: 'levels_10',
    title: 'واژه‌شناس نوآموز',
    description: 'تکمیل ۱۰ مرحله',
    rewardCoins: 100,
    target: 10,
    metric: 'completedLevels',
  },
  {
    id: 'levels_50',
    title: 'استاد باغ فیروزه',
    description: 'تکمیل ۵۰ مرحله',
    rewardCoins: 250,
    target: 50,
    metric: 'completedLevels',
  },
  {
    id: 'extra_10',
    title: 'گنج‌یاب کلمات',
    description: 'یافتن ۱۰ کلمه اضافی',
    rewardCoins: 80,
    target: 10,
    metric: 'totalExtraWords',
  },
  {
    id: 'words_50',
    title: 'شاعر خوش‌سخن',
    description: 'کشف ۵۰ کلمه صحیح',
    rewardCoins: 150,
    target: 50,
    metric: 'totalWords',
  },
  {
    id: 'stars_30',
    title: 'درخشش ستارگان',
    description: 'کسب ۳۰ ستاره طلایی',
    rewardCoins: 180,
    target: 30,
    metric: 'totalStars',
  },
];

export const PLAYER_AVATARS = [
  { id: 'simorgh', label: 'سیمرغ', bg: 'from-teal-600 to-emerald-800' },
  { id: 'gol', label: 'گل محمدی', bg: 'from-rose-500 to-pink-800' },
  { id: 'kavir', label: 'آفتاب کویر', bg: 'from-amber-500 to-orange-800' },
  { id: 'firoozeh', label: 'نگین فیروزه', bg: 'from-cyan-500 to-blue-800' },
];

export function createEmptyLevelProgress(): LevelProgress {
  return {
    completed: false,
    stars: 0,
    bestHintsUsed: 99,
    foundWords: [],
    revealedCells: [],
    extraWordsFound: [],
  };
}

export function createInitialProgress(todayStr?: string): PlayerProgress {
  const today = todayStr ?? getTodayKey();
  return {
    version: PROGRESS_VERSION,
    playerName: 'واژه‌پژوه',
    profileRenamed: false,
    avatarId: 'firoozeh',
    coins: INITIAL_COINS,
    xp: 0,
    currentLevel: 1,
    highestUnlockedLevel: 1,
    totalWordsFound: 0,
    totalExtraWords: 0,
    totalHintsUsed: 0,
    levels: {},
    inventory: {
      freeLetterHints: FREE_LETTER_HINTS_INITIAL,
      freeWordHints: FREE_WORD_HINTS_INITIAL,
      letterHints: 0,
      wordHints: 0,
      tileErasers: 0,
    },
    settings: {
      musicEnabled: true,
      sfxEnabled: true,
      richBackground: true,
      vibrationEnabled: true,
      language: 'fa',
    },
    lastDailyBonusDate: null,
    lastWheelSpinDate: null,
    lastWheelSpinTimestamp: null,
    claimedAchievements: [],
    claimedMissions: [],
    coinHistory: [],
    processedPurchaseTokens: [],
    streakDays: 1,
    lastActiveDate: today,
  };
}

export function appendCoinTransaction(
  history: CoinTransaction[],
  amount: number,
  reason: string,
  category: CoinTransaction['category'],
  timestamp: number = Date.now(),
): CoinTransaction[] {
  if (amount === 0) return history;
  const entry: CoinTransaction = {
    id: `${category}-${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
    amount,
    reason,
    category,
  };
  return [entry, ...history].slice(0, MAX_COIN_HISTORY);
}

export function getTotalLetterHints(progress: PlayerProgress): number {
  return progress.inventory.freeLetterHints + progress.inventory.letterHints;
}

export function getTotalWordHints(progress: PlayerProgress): number {
  return progress.inventory.freeWordHints + progress.inventory.wordHints;
}

/**
 * Consumes a hint with strict priority: Free permanent -> Purchased -> Coins.
 */
export function consumeHint(
  progress: PlayerProgress,
  kind: 'letter' | 'word',
  nowMs: number = Date.now(),
): {
  ok: boolean;
  source?: 'free' | 'purchased' | 'coins';
  progress: PlayerProgress;
  error?: string;
} {
  if (kind === 'letter') {
    if (progress.inventory.freeLetterHints > 0) {
      return {
        ok: true,
        source: 'free',
        progress: {
          ...progress,
          totalHintsUsed: progress.totalHintsUsed + 1,
          inventory: {
            ...progress.inventory,
            freeLetterHints: progress.inventory.freeLetterHints - 1,
          },
        },
      };
    }
    if (progress.inventory.letterHints > 0) {
      return {
        ok: true,
        source: 'purchased',
        progress: {
          ...progress,
          totalHintsUsed: progress.totalHintsUsed + 1,
          inventory: {
            ...progress.inventory,
            letterHints: progress.inventory.letterHints - 1,
          },
        },
      };
    }
    if (progress.coins < LETTER_HINT_COST) {
      return { ok: false, progress, error: 'سکه کافی ندارید!' };
    }
    return {
      ok: true,
      source: 'coins',
      progress: {
        ...progress,
        coins: progress.coins - LETTER_HINT_COST,
        totalHintsUsed: progress.totalHintsUsed + 1,
        coinHistory: appendCoinTransaction(
          progress.coinHistory,
          -LETTER_HINT_COST,
          'استفاده از راهنمای حرف',
          'hint',
          nowMs,
        ),
      },
    };
  }

  // kind === 'word'
  if (progress.inventory.freeWordHints > 0) {
    return {
      ok: true,
      source: 'free',
      progress: {
        ...progress,
        totalHintsUsed: progress.totalHintsUsed + 1,
        inventory: {
          ...progress.inventory,
          freeWordHints: progress.inventory.freeWordHints - 1,
        },
      },
    };
  }
  if (progress.inventory.wordHints > 0) {
    return {
      ok: true,
      source: 'purchased',
      progress: {
        ...progress,
        totalHintsUsed: progress.totalHintsUsed + 1,
        inventory: {
          ...progress.inventory,
          wordHints: progress.inventory.wordHints - 1,
        },
      },
    };
  }
  if (progress.coins < WORD_HINT_COST) {
    return { ok: false, progress, error: 'سکه کافی ندارید!' };
  }
  return {
    ok: true,
    source: 'coins',
    progress: {
      ...progress,
      coins: progress.coins - WORD_HINT_COST,
      totalHintsUsed: progress.totalHintsUsed + 1,
      coinHistory: appendCoinTransaction(
        progress.coinHistory,
        -WORD_HINT_COST,
        'استفاده از راهنمای کلمه',
        'hint',
        nowMs,
      ),
    },
  };
}

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateStars(hintsUsed: number): number {
  if (hintsUsed <= 1) return 3;
  if (hintsUsed <= 3) return 2;
  return 1;
}

export function getPlayerRank(xp: number): { level: number; title: string; progressPct: number } {
  const level = Math.max(1, Math.floor(xp / 120) + 1);
  const progressPct = Math.round(((xp % 120) / 120) * 100);
  let title = 'نوآموز واژه‌ها';
  if (level >= 40) title = 'فرزانه سخن';
  else if (level >= 25) title = 'ادیب برجسته';
  else if (level >= 15) title = 'شاعر باغ ایرانی';
  else if (level >= 8) title = 'واژه‌شناس ماهر';
  else if (level >= 4) title = 'کلمه‌ساز کوشا';
  return { level, title, progressPct };
}

export function getTotalStars(progress: PlayerProgress): number {
  let total = 0;
  for (const lv of Object.values(progress.levels)) {
    total += lv.stars || 0;
  }
  return total;
}

export function getCompletedLevelsCount(progress: PlayerProgress): number {
  let count = 0;
  for (const lv of Object.values(progress.levels)) {
    if (lv.completed) count++;
  }
  return count;
}

export function getAchievementMetricValue(
  progress: PlayerProgress,
  metric: AchievementDef['metric'],
): number {
  switch (metric) {
    case 'completedLevels':
      return getCompletedLevelsCount(progress);
    case 'totalWords':
      return progress.totalWordsFound;
    case 'totalExtraWords':
      return progress.totalExtraWords;
    case 'totalStars':
      return getTotalStars(progress);
  }
}

export function isMissionCompleted(progress: PlayerProgress, missionId: MissionDef['id']): boolean {
  const completedCount = getCompletedLevelsCount(progress);
  switch (missionId) {
    case 'reach_level_10':
      return progress.highestUnlockedLevel >= 10 || completedCount >= 9;
    case 'rename_profile':
      return progress.profileRenamed;
    case 'reach_level_100':
      return progress.highestUnlockedLevel >= 100 || completedCount >= 99;
    case 'reach_level_300':
      return progress.highestUnlockedLevel >= 300 || completedCount >= 299;
  }
}

export function getMissionProgressInfo(
  progress: PlayerProgress,
  missionId: MissionDef['id'],
): { current: number; target: number } {
  switch (missionId) {
    case 'reach_level_10':
      return { current: Math.min(10, progress.highestUnlockedLevel), target: 10 };
    case 'rename_profile':
      return { current: progress.profileRenamed ? 1 : 0, target: 1 };
    case 'reach_level_100':
      return { current: Math.min(100, progress.highestUnlockedLevel), target: 100 };
    case 'reach_level_300':
      return { current: Math.min(300, progress.highestUnlockedLevel), target: 300 };
  }
}

export function getClaimableMissionsCount(progress: PlayerProgress): number {
  return MISSIONS.filter(
    (m) => isMissionCompleted(progress, m.id) && !progress.claimedMissions.includes(m.id),
  ).length;
}

export function claimMissionReward(
  progress: PlayerProgress,
  missionId: MissionDef['id'],
  nowMs: number = Date.now(),
): { ok: boolean; rewardCoins: number; progress: PlayerProgress; error?: string } {
  const mission = MISSIONS.find((m) => m.id === missionId);
  if (!mission) return { ok: false, rewardCoins: 0, progress, error: 'مأموریت یافت نشد.' };
  if (progress.claimedMissions.includes(missionId)) {
    return { ok: false, rewardCoins: 0, progress, error: 'پاداش این مأموریت قبلاً دریافت شده است.' };
  }
  if (!isMissionCompleted(progress, missionId)) {
    return { ok: false, rewardCoins: 0, progress, error: 'شرط این مأموریت هنوز تکمیل نشده است.' };
  }

  return {
    ok: true,
    rewardCoins: mission.rewardCoins,
    progress: {
      ...progress,
      coins: progress.coins + mission.rewardCoins,
      claimedMissions: [...progress.claimedMissions, missionId],
      coinHistory: appendCoinTransaction(
        progress.coinHistory,
        mission.rewardCoins,
        `پاداش مأموریت: ${mission.title}`,
        'mission',
        nowMs,
      ),
    },
  };
}

export type WordCheckOutcome =
  | { kind: 'target_found'; word: string; completedLevel: boolean; coinReward: number }
  | { kind: 'already_found'; word: string }
  | { kind: 'extra_found'; word: string; coinReward: number }
  | { kind: 'extra_already_found'; word: string }
  | { kind: 'invalid'; word: string };

/**
 * Evaluates a player's submitted Persian word against the level's words & dictionary.
 * Replaying an already-completed level grants zero bonus coins to prevent farming.
 */
export function evaluateSubmittedWord(
  rawWord: string,
  level: LevelData,
  levelProgress: LevelProgress,
): WordCheckOutcome {
  const norm = normalizePersian(rawWord);
  if (norm.length < 2) return { kind: 'invalid', word: norm };

  const target = level.words.find((w) => w.normalized === norm);
  if (target) {
    if (levelProgress.foundWords.includes(norm)) {
      return { kind: 'already_found', word: norm };
    }
    const nextFoundCount = levelProgress.foundWords.length + 1;
    const completedLevel = nextFoundCount >= level.words.length;
    return {
      kind: 'target_found',
      word: norm,
      completedLevel,
      coinReward: TARGET_WORD_BONUS_COINS,
    };
  }

  const available = countLetters(level.letters);
  if (
    canFormWord(norm, available) &&
    (level.extraWords.includes(norm) || isValidPersianWord(norm))
  ) {
    if (levelProgress.extraWordsFound.includes(norm)) {
      return { kind: 'extra_already_found', word: norm };
    }
    return {
      kind: 'extra_found',
      word: norm,
      coinReward: levelProgress.completed ? 0 : EXTRA_WORD_COINS,
    };
  }

  return { kind: 'invalid', word: norm };
}

export function formatRowCellKey(wordNormalized: string, letterIndex: number): string {
  return `w:${wordNormalized}:${letterIndex}`;
}

export function pickLetterHintCell(
  level: LevelData,
  levelProgress: LevelProgress,
): {
  row: number;
  col: number;
  letter: string;
  wordNormalized: string;
  letterIndex: number;
  rowKey: string;
} | null {
  const foundSet = new Set(levelProgress.foundWords);
  const revealedSet = new Set(levelProgress.revealedCells);

  const sortedWords = [...level.words].sort(
    (a, b) => a.length - b.length || a.normalized.localeCompare(b.normalized, 'fa'),
  );

  for (const word of sortedWords) {
    if (foundSet.has(word.normalized)) continue;
    const chars = Array.from(word.normalized);
    for (let i = 0; i < chars.length; i++) {
      const rowKey = formatRowCellKey(word.normalized, i);
      const [r, c] = getWordCellCoord(word.row, word.col, word.direction, i);
      const gridKey = formatCellKey(r, c);
      if (!revealedSet.has(rowKey) && !revealedSet.has(gridKey)) {
        return {
          row: r,
          col: c,
          letter: chars[i],
          wordNormalized: word.normalized,
          letterIndex: i,
          rowKey,
        };
      }
    }
  }
  return null;
}

export function isRowWordFullyRevealed(
  wordNormalized: string,
  revealedCells: Set<string>,
): boolean {
  const chars = Array.from(wordNormalized);
  if (chars.length === 0) return false;
  for (let i = 0; i < chars.length; i++) {
    if (!revealedCells.has(formatRowCellKey(wordNormalized, i))) return false;
  }
  return true;
}

export function pickWordHintTarget(level: LevelData, levelProgress: LevelProgress): string | null {
  const foundSet = new Set(levelProgress.foundWords);
  const candidate = level.words.find((w) => !foundSet.has(w.normalized));
  return candidate ? candidate.normalized : null;
}

export function isWordFullyRevealed(
  wordId: number,
  level: LevelData,
  revealedCells: Set<string>,
): boolean {
  const word = level.words.find((w) => w.id === wordId);
  if (!word) return false;
  for (let i = 0; i < word.length; i++) {
    const [r, c] = getWordCellCoord(word.row, word.col, word.direction, i);
    if (!revealedCells.has(formatCellKey(r, c))) return false;
  }
  return true;
}

export function applyPurchase(
  progress: PlayerProgress,
  itemId: string,
  nowMs: number = Date.now(),
): { ok: boolean; progress: PlayerProgress; error?: string } {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, progress, error: 'کالای مورد نظر یافت نشد.' };
  if (progress.coins < item.price) {
    return { ok: false, progress, error: 'سکه کافی ندارید!' };
  }

  const nextInventory = { ...progress.inventory };
  if (item.kind === 'letter_hint' || item.kind === 'hint_bundle') {
    nextInventory.letterHints += item.amount;
  } else if (item.kind === 'word_hint') {
    nextInventory.wordHints += item.amount;
  }

  return {
    ok: true,
    progress: {
      ...progress,
      coins: progress.coins - item.price,
      inventory: nextInventory,
      coinHistory: appendCoinTransaction(
        progress.coinHistory,
        -item.price,
        `خرید ${item.name}`,
        'shop',
        nowMs,
      ),
    },
  };
}

export function getWheelCooldownRemainingMs(
  progress: PlayerProgress,
  nowMs: number = Date.now(),
): number {
  if (!progress.lastWheelSpinTimestamp) return 0;
  const elapsed = nowMs - progress.lastWheelSpinTimestamp;
  if (elapsed < 0) return WHEEL_COOLDOWN_MS;
  return Math.max(0, WHEEL_COOLDOWN_MS - elapsed);
}

export function canSpinWheelFree(
  progress: PlayerProgress,
  nowMs: number = Date.now(),
): boolean {
  return getWheelCooldownRemainingMs(progress, nowMs) === 0;
}

export function formatCooldownHMS(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function applyWheelPrize(
  progress: PlayerProgress,
  slice: WheelSlice,
  nowMs: number = Date.now(),
): PlayerProgress {
  const nextCoins = progress.coins + (slice.type === 'coins' ? slice.amount : 0);
  const nextHistory =
    slice.type === 'coins' && slice.amount > 0
      ? appendCoinTransaction(
          progress.coinHistory,
          slice.amount,
          `گردونه شانس: ${slice.label}`,
          'wheel',
          nowMs,
        )
      : progress.coinHistory;

  return {
    ...progress,
    coins: nextCoins,
    lastWheelSpinTimestamp: nowMs,
    lastWheelSpinDate: getTodayKey(new Date(nowMs)),
    coinHistory: nextHistory,
  };
}

export function canClaimDailyBonus(
  progress: PlayerProgress,
  todayStr: string = getTodayKey(),
): boolean {
  return progress.lastDailyBonusDate !== todayStr;
}

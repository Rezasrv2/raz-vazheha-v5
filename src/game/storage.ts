import { TOTAL_LEVELS } from './levels';
import {
  createInitialProgress,
  FREE_LETTER_HINTS_INITIAL,
  FREE_WORD_HINTS_INITIAL,
  MAX_COIN_HISTORY,
  PROGRESS_VERSION,
} from './rules';
import { CoinTransaction, PlayerProgress } from './types';

const STORAGE_KEY = 'raz_vazheha_save_v1';
const BACKUP_STORAGE_KEY = 'raz_vazheha_save_backup_v5';

function sanitizeCoinHistory(raw: unknown): CoinTransaction[] {
  if (!Array.isArray(raw)) return [];
  const validCategories = new Set(['level', 'extra', 'mission', 'wheel', 'shop', 'hint']);
  const list: CoinTransaction[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const t = item as Partial<CoinTransaction>;
    if (
      typeof t.id === 'string' &&
      typeof t.timestamp === 'number' &&
      Number.isFinite(t.timestamp) &&
      typeof t.amount === 'number' &&
      Number.isFinite(t.amount) &&
      typeof t.reason === 'string' &&
      typeof t.category === 'string' &&
      validCategories.has(t.category)
    ) {
      list.push({
        id: t.id,
        timestamp: t.timestamp,
        amount: Math.floor(t.amount),
        reason: t.reason.slice(0, 80),
        category: t.category as CoinTransaction['category'],
      });
    }
    if (list.length >= MAX_COIN_HISTORY) break;
  }
  return list;
}

/**
 * Safely merges persisted data over fresh defaults and migrates v1/v2/v3/v4 saves to v5
 * without losing player coins, stars, completed stages, or hints.
 */
export function sanitizeLoadedProgress(raw: unknown): PlayerProgress {
  const base = createInitialProgress();
  if (!raw || typeof raw !== 'object') return base;

  const data = raw as Partial<PlayerProgress> & {
    inventory?: Partial<PlayerProgress['inventory']>;
  };
  const savedVersion = typeof data.version === 'number' ? data.version : 1;
  const isLegacyV1 = savedVersion < 2;

  const rawLevels = data.levels && typeof data.levels === 'object' ? data.levels : {};
  const migratedLevels: PlayerProgress['levels'] = {};
  for (const [k, v] of Object.entries(rawLevels)) {
    if (!v || typeof v !== 'object') continue;
    const lvNum = Number(k);
    if (!Number.isInteger(lvNum) || lvNum < 1 || lvNum > TOTAL_LEVELS) continue;
    if (v.completed || !isLegacyV1) {
      migratedLevels[lvNum] = v;
    }
  }

  // Migrate v1/v2 hints cleanly into separate free + purchased pools
  const rawFreeLetter = data.inventory?.freeLetterHints;
  const rawFreeWord = data.inventory?.freeWordHints;
  const rawPaidLetter = data.inventory?.letterHints;
  const rawPaidWord = data.inventory?.wordHints;

  const freeLetterHints =
    typeof rawFreeLetter === 'number' && Number.isFinite(rawFreeLetter) && rawFreeLetter >= 0
      ? Math.floor(rawFreeLetter)
      : FREE_LETTER_HINTS_INITIAL;

  const freeWordHints =
    typeof rawFreeWord === 'number' && Number.isFinite(rawFreeWord) && rawFreeWord >= 0
      ? Math.floor(rawFreeWord)
      : FREE_WORD_HINTS_INITIAL;

  const letterHints =
    typeof rawPaidLetter === 'number' && Number.isFinite(rawPaidLetter) && rawPaidLetter >= 0
      ? Math.floor(rawPaidLetter)
      : 0;

  const wordHints =
    typeof rawPaidWord === 'number' && Number.isFinite(rawPaidWord) && rawPaidWord >= 0
      ? Math.floor(rawPaidWord)
      : 0;

  const playerName =
    typeof data.playerName === 'string' && data.playerName.trim().length > 0
      ? data.playerName.trim().slice(0, 24)
      : base.playerName;

  const profileRenamed =
    typeof data.profileRenamed === 'boolean'
      ? data.profileRenamed
      : playerName !== 'واژه‌پژوه';

  const lastWheelSpinTimestamp =
    typeof data.lastWheelSpinTimestamp === 'number' &&
    Number.isFinite(data.lastWheelSpinTimestamp) &&
    data.lastWheelSpinTimestamp > 0
      ? data.lastWheelSpinTimestamp
      : null;

  return {
    version: PROGRESS_VERSION,
    playerName,
    profileRenamed,
    avatarId: typeof data.avatarId === 'string' ? data.avatarId : base.avatarId,
    coins:
      typeof data.coins === 'number' && Number.isFinite(data.coins) && data.coins >= 0
        ? Math.floor(data.coins)
        : base.coins,
    xp:
      typeof data.xp === 'number' && Number.isFinite(data.xp) && data.xp >= 0
        ? Math.floor(data.xp)
        : base.xp,
    currentLevel:
      typeof data.currentLevel === 'number' &&
      data.currentLevel >= 1 &&
      data.currentLevel <= TOTAL_LEVELS
        ? Math.floor(data.currentLevel)
        : base.currentLevel,
    highestUnlockedLevel:
      typeof data.highestUnlockedLevel === 'number' &&
      data.highestUnlockedLevel >= 1 &&
      data.highestUnlockedLevel <= TOTAL_LEVELS
        ? Math.floor(data.highestUnlockedLevel)
        : base.highestUnlockedLevel,
    totalWordsFound:
      typeof data.totalWordsFound === 'number' && data.totalWordsFound >= 0
        ? Math.floor(data.totalWordsFound)
        : 0,
    totalExtraWords:
      typeof data.totalExtraWords === 'number' && data.totalExtraWords >= 0
        ? Math.floor(data.totalExtraWords)
        : 0,
    totalHintsUsed:
      typeof data.totalHintsUsed === 'number' && data.totalHintsUsed >= 0
        ? Math.floor(data.totalHintsUsed)
        : 0,
    levels: migratedLevels,
    inventory: {
      freeLetterHints,
      freeWordHints,
      letterHints,
      wordHints,
      tileErasers:
        typeof data.inventory?.tileErasers === 'number' && data.inventory.tileErasers >= 0
          ? Math.floor(data.inventory.tileErasers)
          : 0,
    },
    settings: {
      musicEnabled:
        typeof data.settings?.musicEnabled === 'boolean'
          ? data.settings.musicEnabled
          : base.settings.musicEnabled,
      sfxEnabled:
        typeof data.settings?.sfxEnabled === 'boolean'
          ? data.settings.sfxEnabled
          : base.settings.sfxEnabled,
      richBackground:
        typeof data.settings?.richBackground === 'boolean'
          ? data.settings.richBackground
          : base.settings.richBackground,
      vibrationEnabled:
        typeof data.settings?.vibrationEnabled === 'boolean'
          ? data.settings.vibrationEnabled
          : base.settings.vibrationEnabled,
      language: 'fa',
    },
    lastDailyBonusDate:
      typeof data.lastDailyBonusDate === 'string' ? data.lastDailyBonusDate : null,
    lastWheelSpinDate: typeof data.lastWheelSpinDate === 'string' ? data.lastWheelSpinDate : null,
    lastWheelSpinTimestamp,
    claimedAchievements: Array.isArray(data.claimedAchievements)
      ? data.claimedAchievements.filter((id): id is string => typeof id === 'string')
      : [],
    claimedMissions: Array.isArray(data.claimedMissions)
      ? data.claimedMissions.filter((id): id is string => typeof id === 'string')
      : [],
    coinHistory: sanitizeCoinHistory(data.coinHistory),
    bazaarPurchaseTokens: Array.isArray(data.bazaarPurchaseTokens)
      ? data.bazaarPurchaseTokens
          .filter((token): token is string => typeof token === 'string' && token.length > 0 && token.length <= 512)
          .slice(-2000)
      : [],
    streakDays: typeof data.streakDays === 'number' && data.streakDays >= 1 ? data.streakDays : 1,
    lastActiveDate: typeof data.lastActiveDate === 'string' ? data.lastActiveDate : base.lastActiveDate,
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  const keys = [STORAGE_KEY, BACKUP_STORAGE_KEY];
  for (const key of keys) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const sanitized = sanitizeLoadedProgress(parsed);
        // Self-heal primary key if recovered from backup
        if (key === BACKUP_STORAGE_KEY) {
          saveProgress(sanitized);
        }
        return sanitized;
      }
    } catch {
      // Try backup key if primary save was corrupted by sudden process termination
    }
  }
  return createInitialProgress();
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(progress);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function clearProgress(): PlayerProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

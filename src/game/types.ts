export type GameScreen =
  | 'home'
  | 'playing'
  | 'map'
  | 'shop'
  | 'missions'
  | 'wheel'
  | 'settings'
  | 'help'
  | 'profile'
  | 'owner_login'
  | 'owner_panel';

export type DifficultyTier =
  | 'very_easy'
  | 'easy'
  | 'medium'
  | 'medium_hard'
  | 'hard';

export interface RegionInfo {
  id: number;
  name: string;
  subtitle: string;
  startLevel: number;
  endLevel: number;
  accentHex: string;
  bgGradient: string;
}

export interface GridCell {
  row: number;
  col: number;
  letter: string;
  wordIds: number[];
}

export interface PlacedWord {
  id: number;
  word: string;
  normalized: string;
  row: number;
  /** Starting column (for RTL horizontal words, this is the RIGHTMOST column). */
  col: number;
  direction: 'horizontal' | 'vertical';
  length: number;
}

export interface LevelData {
  id: number;
  regionId: number;
  difficulty: DifficultyTier;
  difficultyLabel: string;
  /** Exact multiset of letters shown on the circular wheel. */
  letters: string[];
  /** Signature string uniquely identifying the wheel letter multiset. */
  signature: string;
  /** Target words placed inside the crossword grid. */
  words: PlacedWord[];
  /** Valid extra Persian words formable from the same wheel letters. */
  extraWords: string[];
  rows: number;
  cols: number;
  cells: GridCell[];
  rewardCoins: number;
  titleHint: string;
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestHintsUsed: number;
  foundWords: string[];
  revealedCells: string[];
  extraWordsFound: string[];
}

export interface GameSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  richBackground: boolean;
  vibrationEnabled: boolean;
  language: 'fa';
}

export interface Inventory {
  /** Permanent free allowances (3 each for a new player). */
  freeLetterHints: number;
  freeWordHints: number;
  /** Purchased hints (via coins in Shop). */
  letterHints: number;
  wordHints: number;
  tileErasers: number;
}

export interface CoinTransaction {
  id: string;
  timestamp: number;
  amount: number;
  reason: string;
  category: 'level' | 'extra' | 'mission' | 'wheel' | 'shop' | 'hint';
}

export interface PlayerProgress {
  version: number;
  playerName: string;
  profileRenamed: boolean;
  avatarId: string;
  coins: number;
  xp: number;
  currentLevel: number;
  highestUnlockedLevel: number;
  totalWordsFound: number;
  totalExtraWords: number;
  totalHintsUsed: number;
  levels: Record<number, LevelProgress>;
  inventory: Inventory;
  settings: GameSettings;
  lastDailyBonusDate: string | null;
  lastWheelSpinDate: string | null;
  /** Epoch milliseconds of the last lucky wheel spin (persists across reboots). */
  lastWheelSpinTimestamp: number | null;
  claimedAchievements: string[];
  claimedMissions: string[];
  coinHistory: CoinTransaction[];
  /** Purchase tokens already credited on this device to prevent duplicate coin grants. */
  bazaarPurchaseTokens: string[];
  streakDays: number;
  lastActiveDate: string | null;
}

export interface WheelSlice {
  id: string;
  label: string;
  type: 'none' | 'coins';
  amount: number;
  message: string;
  color: string;
  textColor: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  kind: 'letter_hint' | 'word_hint' | 'hint_bundle' | 'coin_gift';
  amount: number;
  badge?: string;
  icon: 'bulb' | 'scroll' | 'chest' | 'sparkles';
}

export interface CoinPackage {
  id: string;
  coins: number;
  priceToman: number;
  priceLabel: string;
  badge?: string;
}

export interface MissionDef {
  id: 'reach_level_10' | 'rename_profile' | 'reach_level_100' | 'reach_level_300';
  title: string;
  description: string;
  rewardCoins: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  target: number;
  metric: 'completedLevels' | 'totalWords' | 'totalExtraWords' | 'totalStars';
}

import React from 'react';
import { formatPersianNumber, toPersianDigits } from '../game/persian';
import { getRegionForLevel } from '../game/levels';
import { calculateStars, LETTER_HINT_COST, WORD_HINT_COST } from '../game/rules';
import { LevelData, LevelProgress } from '../game/types';
import { CrosswordBoard } from './CrosswordBoard';
import { LetterWheel } from './LetterWheel';
import { CoinIcon, CornerFiligree, GoldStarIcon, LightbulbIcon } from './ui/OrnateIcons';
import { LivingGardenOverlay } from './ui/PersianChrome';
import { ArrowRight, Plus, ScrollText, Shuffle, Sparkles } from 'lucide-react';

import gameplayBgImg from '../assets/images/persian_gameplay_bg_1797676042909.jpg';

interface GameplayScreenProps {
  level: LevelData;
  wheelLetters: string[];
  levelProgress: LevelProgress;
  coins: number;
  hintInventoryCount: number;
  wordHintInventoryCount: number;
  selectedIndices: number[];
  previewWord: string;
  feedbackState: 'idle' | 'success' | 'extra' | 'error';
  justRevealedWord: string | null;
  justHintedCellKey: string | null;
  hintsUsedThisRun: number;
  richBackground: boolean;
  onSelectionChange: (next: number[]) => void;
  onSubmitWord: (indices: number[]) => void;
  onShuffleWheel: () => void;
  onUseLetterHint: () => void;
  onUseWordHint: () => void;
  onOpenPause: () => void;
  onOpenShop: () => void;
  onOpenExtraWords: () => void;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  level,
  wheelLetters,
  levelProgress,
  coins,
  hintInventoryCount,
  wordHintInventoryCount,
  selectedIndices,
  previewWord,
  feedbackState,
  justRevealedWord,
  justHintedCellKey,
  hintsUsedThisRun,
  richBackground,
  onSelectionChange,
  onSubmitWord,
  onShuffleWheel,
  onUseLetterHint,
  onUseWordHint,
  onOpenPause,
  onOpenShop,
  onOpenExtraWords,
}) => {
  const region = getRegionForLevel(level.id);
  const currentStars = calculateStars(hintsUsedThisRun);
  const foundCount = levelProgress.foundWords.length;
  const totalWords = level.words.length;
  const progressPct = totalWords > 0 ? Math.round((foundCount / totalWords) * 100) : 0;

  const previewToneClass =
    feedbackState === 'success'
      ? 'from-emerald-500 to-emerald-700 border-yellow-200 text-white scale-105'
      : feedbackState === 'extra'
        ? 'from-amber-400 to-orange-600 border-white text-[#3b1905] scale-105'
        : feedbackState === 'error'
          ? 'from-rose-600 to-red-800 border-rose-200 text-white animate-shake'
          : 'from-[#0b4b5c] to-[#062834] border-amber-300 text-amber-50';

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden">
      {/* Sunlit Persian courtyard backdrop tinted by the active region */}
      {richBackground ? (
        <img
          src={gameplayBgImg}
          alt={region.name}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none animate-bg-breeze"
        />
      ) : (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, #0c5868 0%, #052530 100%)' }}
        />
      )}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${region.bgGradient} opacity-45 pointer-events-none`}
      />
      <LivingGardenOverlay enabled={richBackground} />

      {/* ZONE 1: Top HUD Bar + Stage Progress Bar (comfortable top clearance, zero overlap) */}
      <header className="relative z-20 flex flex-col gap-1.5 px-3 pt-[max(0.95rem,env(safe-area-inset-top))] sm:pt-3.5 pb-1 shrink-0">
        <div className="flex items-center justify-between gap-1.5">
          {/* Back / Pause button */}
          <button
            type="button"
            onClick={onOpenPause}
            aria-label="توقف و بازگشت"
            className="w-10 h-10 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer shrink-0"
          >
            <ArrowRight className="w-5 h-5 stroke-[2.6]" />
          </button>

          {/* Stage number + Stars */}
          <div className="hud-pill px-3 py-1 rounded-full flex items-center gap-1.5 shrink-0">
            <span
              data-testid="current-level-label"
              className="font-display text-[1.05rem] sm:text-[1.15rem] leading-none text-amber-100 whitespace-nowrap pt-[1px]"
            >
              مرحله {toPersianDigits(level.id)}
            </span>
            <div className="flex items-center gap-0.5" aria-label={`${currentStars} ستاره`}>
              {[1, 2, 3].map((s) => (
                <GoldStarIcon
                  key={s}
                  filled={s <= currentStars}
                  className="w-4 h-4 sm:w-5 sm:h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
                />
              ))}
            </div>
          </div>

          {/* Coins counter + shop shortcut */}
          <button
            type="button"
            onClick={onOpenShop}
            aria-label={`سکه‌ها: ${coins}. خرید از فروشگاه`}
            className="hud-pill flex items-center gap-1 rounded-full pr-1 pl-1 py-0.5 cursor-pointer active:scale-95 transition-transform min-h-[40px] shrink-0"
          >
            <CoinIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <span
              data-testid="hud-coins"
              className="text-xs sm:text-sm font-black text-amber-100 tabular-nums min-w-[26px] text-center"
            >
              {formatPersianNumber(coins)}
            </span>
            <span className="w-5 h-5 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-700 border border-yellow-200 flex items-center justify-center text-white">
              <Plus className="w-3 h-3 stroke-[3]" />
            </span>
          </button>
        </div>

        {/* Stage Progress Bar + Region Label */}
        <div className="flex items-center gap-2 px-1">
          <span className="px-2 py-0.5 rounded-full bg-[#04232d]/76 border border-amber-300/40 text-[10px] font-bold text-amber-50 truncate shrink max-w-[46%] whitespace-nowrap">
            {region.name}
          </span>

          <div
            className="flex-1 h-2.5 rounded-full bg-[#041f27]/88 border border-amber-300/55 overflow-hidden p-[1px]"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="پیشرفت مرحله"
          >
            <div
              className="h-full rounded-full bg-gradient-to-l from-yellow-200 via-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${Math.max(progressPct, 4)}%` }}
            />
          </div>

          <span
            data-testid="word-progress-count"
            className="px-2 py-0.5 rounded-full bg-[#04232d]/76 border border-amber-300/40 text-[10px] font-bold text-amber-100 tabular-nums whitespace-nowrap shrink-0"
          >
            {toPersianDigits(foundCount)} از {toPersianDigits(totalWords)}
          </span>
        </div>
      </header>

      {/* ZONE 2: Dedicated Main Word Board (Amirza Independent Rows, zero overlap) */}
      <section className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-2 py-1">
        <div className="relative w-full flex-1 min-h-0 rounded-[22px] bg-[#041f29]/56 border-[1.5px] border-amber-300/45 shadow-[inset_0_1px_0_rgba(254,240,138,0.22),0_12px_28px_rgba(0,0,0,0.4)] backdrop-blur-[2px] px-1 py-1 flex items-center justify-center overflow-hidden">
          <CornerFiligree className="absolute top-1 right-1 opacity-45 w-6 h-6" />
          <CornerFiligree className="absolute top-1 left-1 -scale-x-100 opacity-45 w-6 h-6" />
          <CornerFiligree className="absolute bottom-1 right-1 -scale-y-100 opacity-45 w-6 h-6" />
          <CornerFiligree className="absolute bottom-1 left-1 -scale-100 opacity-45 w-6 h-6" />
          <CrosswordBoard
            level={level}
            levelProgress={levelProgress}
            justRevealedWord={justRevealedWord}
            justHintedCellKey={justHintedCellKey}
          />
        </div>
      </section>

      {/* ZONE 3: Fixed-Height Live Word Preview Slot */}
      <div className="relative z-20 h-9 flex items-center justify-center gap-2 px-3 shrink-0">
        {previewWord.length > 0 ? (
          <div
            data-testid="preview-word"
            className={`px-5 py-0.5 rounded-xl border-2 bg-gradient-to-b shadow-[0_4px_14px_rgba(0,0,0,0.45)] transition-all duration-150 ${previewToneClass}`}
          >
            <span className="font-display text-[1.25rem] sm:text-[1.4rem] leading-none">
              {previewWord}
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenExtraWords}
            className="px-3 py-0.5 rounded-full bg-[#04232d]/72 border border-amber-300/45 text-amber-100 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer hover:brightness-110"
          >
            <Sparkles className="w-3 h-3 text-yellow-300" />
            <span className="tabular-nums">
              کلمات اضافی: {toPersianDigits(levelProgress.extraWordsFound.length)}
            </span>
          </button>
        )}
      </div>

      {/* ZONE 4: Bottom Control Dock — elevated for thumb comfort above mobile navigation bar */}
      <footer className="relative z-20 flex items-center justify-between gap-2 px-3 pt-1 pb-[max(1.65rem,env(safe-area-inset-bottom))] [@media(min-height:700px)]:pb-8 sm:pb-7 shrink-0">
        {/* Right side in RTL: Dual Uniform Hint Buttons (raised & aligned cleanly beside wheel) */}
        <div className="flex flex-col items-center gap-2.5 self-start pt-1 shrink-0 w-[68px]">
          <button
            type="button"
            data-testid="btn-hint-letter"
            onClick={onUseLetterHint}
            aria-label={`راهنمای حرف (${hintInventoryCount > 0 ? `${hintInventoryCount} موجود` : `${LETTER_HINT_COST} سکه`})`}
            className="relative flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
          >
            <span className="w-12 h-12 rounded-full hud-pill flex items-center justify-center border-2 border-amber-300 shadow-[0_6px_14px_rgba(0,0,0,0.5)]">
              <LightbulbIcon className="w-6 h-6" />
            </span>
            <span className="absolute -top-1 -left-1 min-w-[20px] h-[18px] px-1 rounded-full bg-gradient-to-b from-rose-500 to-red-700 border border-yellow-200 text-white text-[9.5px] font-black flex items-center justify-center tabular-nums shadow">
              {hintInventoryCount > 0
                ? toPersianDigits(hintInventoryCount)
                : toPersianDigits(LETTER_HINT_COST)}
            </span>
            <span className="px-1.5 py-[1px] rounded-full bg-[#041e27]/78 border border-amber-300/30 text-[9.5px] font-extrabold text-amber-50 whitespace-nowrap shadow">
              راهنمای حرف
            </span>
          </button>

          <button
            type="button"
            data-testid="btn-hint-word"
            onClick={onUseWordHint}
            aria-label={`راهنمای کلمه (${wordHintInventoryCount > 0 ? `${wordHintInventoryCount} موجود` : `${WORD_HINT_COST} سکه`})`}
            className="relative flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
          >
            <span className="w-12 h-12 rounded-full hud-pill flex items-center justify-center border-2 border-cyan-300 shadow-[0_6px_14px_rgba(0,0,0,0.5)]">
              <ScrollText className="w-5 h-5 text-cyan-200" />
            </span>
            <span className="absolute -top-1 -left-1 min-w-[20px] h-[18px] px-1 rounded-full bg-gradient-to-b from-blue-500 to-indigo-800 border border-yellow-200 text-white text-[9.5px] font-black flex items-center justify-center tabular-nums shadow">
              {wordHintInventoryCount > 0
                ? toPersianDigits(wordHintInventoryCount)
                : toPersianDigits(WORD_HINT_COST)}
            </span>
            <span className="px-1.5 py-[1px] rounded-full bg-[#041e27]/78 border border-cyan-300/30 text-[9.5px] font-extrabold text-amber-50 whitespace-nowrap shadow">
              راهنمای کلمه
            </span>
          </button>
        </div>

        {/* Center: Elevated Responsive Circular Letter Wheel */}
        <div
          className="relative shrink-0 mx-auto -mt-1"
          style={{
            width: 'clamp(172px, min(52vw, 30dvh), 224px)',
            height: 'clamp(172px, min(52vw, 30dvh), 224px)',
          }}
        >
          <LetterWheel
            letters={wheelLetters}
            selectedIndices={selectedIndices}
            feedbackState={feedbackState}
            onSelectionChange={onSelectionChange}
            onSubmit={onSubmitWord}
          />
        </div>

        {/* Left side in RTL: Uniform Shuffle Button (raised & matched symmetrically with top hint button) */}
        <div className="flex flex-col items-center justify-start self-start pt-1 shrink-0 w-[68px]">
          <button
            type="button"
            data-testid="btn-shuffle"
            onClick={onShuffleWheel}
            aria-label="جابه‌جایی ترتیب حروف"
            className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
          >
            <span className="w-12 h-12 rounded-full hud-pill flex items-center justify-center border-2 border-emerald-300 shadow-[0_6px_14px_rgba(0,0,0,0.5)]">
              <Shuffle className="w-5 h-5 text-emerald-200" />
            </span>
            <span className="px-2 py-[1px] rounded-full bg-[#041e27]/78 border border-emerald-300/30 text-[9.5px] font-extrabold text-amber-50 whitespace-nowrap shadow">
              جابه‌جایی
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};

import React from 'react';
import { formatPersianNumber, toPersianDigits } from '../game/persian';
import { LETTER_HINT_COST, WORD_HINT_COST } from '../game/rules';
import { CoinIcon, CornerFiligree, GoldStarIcon, LightbulbIcon, RoseCluster } from './ui/OrnateIcons';
import { Home, Map, Play, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';

interface PauseModalProps {
  levelId: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenMap: () => void;
  onGoHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  levelId,
  musicEnabled,
  sfxEnabled,
  onToggleMusic,
  onToggleSfx,
  onResume,
  onRestart,
  onOpenMap,
  onGoHome,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02141a]/75 p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-label="توقف بازی"
      className="panel-turquoise relative w-full max-w-[330px] rounded-[28px] p-5 text-center"
    >
      <CornerFiligree className="absolute top-1.5 right-1.5" />
      <CornerFiligree className="absolute top-1.5 left-1.5 -scale-x-100" />
      <CornerFiligree className="absolute bottom-1.5 right-1.5 -scale-y-100" />
      <CornerFiligree className="absolute bottom-1.5 left-1.5 -scale-100" />

      <button
        type="button"
        onClick={onResume}
        aria-label="بستن و ادامه بازی"
        className="absolute -top-3 -left-3 w-10 h-10 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
      >
        <X className="w-5 h-5 stroke-[3]" />
      </button>

      <h2 className="font-display text-[2rem] text-amber-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
        توقف بازی
      </h2>
      <p className="text-sm font-bold text-cyan-100 mt-0.5 mb-4 tabular-nums">
        مرحله {toPersianDigits(levelId)}
      </p>

      <div className="flex items-center justify-center gap-3 mb-4">
        <button
          type="button"
          onClick={onToggleMusic}
          className={`px-3.5 py-2 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            musicEnabled
              ? 'bg-emerald-700/80 border-yellow-200 text-amber-50'
              : 'bg-slate-800/80 border-slate-500 text-slate-300'
          }`}
        >
          {musicEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          موسیقی
        </button>
        <button
          type="button"
          onClick={onToggleSfx}
          className={`px-3.5 py-2 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            sfxEnabled
              ? 'bg-emerald-700/80 border-yellow-200 text-amber-50'
              : 'bg-slate-800/80 border-slate-500 text-slate-300'
          }`}
        >
          {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          افکت صدا
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="btn-emerald w-full py-3 rounded-2xl text-white font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
        >
          <Play className="w-5 h-5 fill-white stroke-white rotate-180" />
          ادامه بازی
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="btn-wood w-full py-2.5 rounded-xl text-amber-50 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
        >
          <RotateCcw className="w-4 h-4 text-amber-300" />
          شروع مجدد مرحله
        </button>
        <button
          type="button"
          onClick={onOpenMap}
          className="btn-royal w-full py-2.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
        >
          <Map className="w-4 h-4" />
          نقشه مراحل
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="btn-wood w-full py-2.5 rounded-xl text-amber-100 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
        >
          <Home className="w-4 h-4 text-amber-300" />
          صفحه اصلی
        </button>
      </div>
    </div>
  </div>
);

interface LevelCompleteModalProps {
  levelId: number;
  stars: number;
  rewardCoins: number;
  totalCoins: number;
  wordsFoundCount: number;
  extraWordsCount: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onOpenMap: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  levelId,
  stars,
  rewardCoins,
  totalCoins,
  wordsFoundCount,
  extraWordsCount,
  hasNextLevel,
  onNextLevel,
  onOpenMap,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#041820]/80 p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تکمیل مرحله"
      className="panel-parchment relative w-full max-w-[345px] rounded-[30px] pt-10 pb-6 px-5 text-center"
    >
      {/* Rose garlands matching reference screenshot */}
      <RoseCluster className="w-16 h-16 absolute -top-5 -right-5" />
      <RoseCluster className="w-16 h-16 absolute -top-5 -left-5 -scale-x-100" />
      <RoseCluster className="w-14 h-14 absolute -bottom-4 -right-4 rotate-90" />
      <RoseCluster className="w-14 h-14 absolute -bottom-4 -left-4 -rotate-90 -scale-x-100" />

      {/* Three giant gold stars */}
      <div className="flex items-end justify-center gap-1 -mt-14 mb-1">
        <GoldStarIcon
          filled={stars >= 1}
          className="w-14 h-14 -rotate-12 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] animate-star-1"
        />
        <GoldStarIcon
          filled={stars >= 2}
          className="w-20 h-20 -mb-1 drop-shadow-[0_8px_14px_rgba(0,0,0,0.5)] animate-star-2"
        />
        <GoldStarIcon
          filled={stars >= 3}
          className="w-14 h-14 rotate-12 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] animate-star-3"
        />
      </div>

      {/* Crimson celebration ribbon */}
      <div
        className="mx-auto -mt-1 mb-3 px-6 py-1.5 rounded-2xl border-2 border-yellow-200 shadow-[0_6px_16px_rgba(127,29,29,0.55)] inline-block"
        style={{ background: 'linear-gradient(180deg, #ef4444 0%, #b91c1c 58%, #7f1d1d 100%)' }}
      >
        <h2 className="font-display text-[2rem] leading-none text-amber-50 drop-shadow-[0_2px_2px_rgba(0,0,0,0.65)]">
          عالی بود!
        </h2>
      </div>

      <p className="text-[14px] font-extrabold text-[#4a260a] mb-4 tabular-nums">
        مرحله {toPersianDigits(levelId)} را با موفقیت گذراندید
      </p>

      {/* Rewards summary on parchment */}
      <div className="flex flex-col gap-2 mb-5 px-2">
        <div className="flex items-center justify-between text-[#3e1f08] font-extrabold text-[15px] border-b border-amber-800/20 pb-2">
          <span>جایزه مرحله:</span>
          {rewardCoins > 0 ? (
            <span className="flex items-center gap-1.5 tabular-nums" dir="ltr">
              <CoinIcon className="w-6 h-6" />
              <span>+{formatPersianNumber(rewardCoins)}</span>
            </span>
          ) : (
            <span className="text-xs font-bold text-[#7c3d12]">قبلاً دریافت شده است</span>
          )}
        </div>
        <div className="flex items-center justify-between text-[#3e1f08] font-extrabold text-[15px] border-b border-amber-800/20 pb-2">
          <span>جمع سکه‌ها:</span>
          <span className="flex items-center gap-1.5 tabular-nums">
            <CoinIcon className="w-6 h-6" />
            {formatPersianNumber(totalCoins)}
          </span>
        </div>
        <div className="flex items-center justify-between text-[#5c3112] font-bold text-[13px]">
          <span>کلمات پیدا‌شده: {toPersianDigits(wordsFoundCount)}</span>
          <span>کلمات اضافی: {toPersianDigits(extraWordsCount)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          data-start="true"
          data-testid="btn-next-level"
          onClick={onNextLevel}
          className="btn-emerald w-full py-3.5 rounded-2xl text-white font-display text-[1.5rem] leading-none flex items-center justify-center gap-2 cursor-pointer min-h-[54px]"
        >
          <Play className="w-5 h-5 fill-white stroke-white rotate-180" />
          <span className="-mt-0.5">{hasNextLevel ? 'مرحله بعد' : 'بازگشت به شروع'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenMap}
          className="btn-royal w-full py-2.5 rounded-2xl text-white font-extrabold text-[15px] flex items-center justify-center gap-2 cursor-pointer min-h-[46px]"
        >
          <Map className="w-4 h-4" />
          بازگشت به نقشه
        </button>
      </div>
    </div>
  </div>
);

interface HintModalProps {
  coins: number;
  letterHints: number;
  wordHints: number;
  previewLetter: string;
  hasUnsolved: boolean;
  onUseLetterHint: () => void;
  onUseWordHint: () => void;
  onClose: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({
  coins,
  letterHints,
  wordHints,
  previewLetter,
  hasUnsolved,
  onUseLetterHint,
  onUseWordHint,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02141a]/75 p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-label="راهنما"
      className="panel-turquoise relative w-full max-w-[335px] rounded-[28px] p-5 text-center"
    >
      <CornerFiligree className="absolute top-1.5 right-1.5" />
      <CornerFiligree className="absolute top-1.5 left-1.5 -scale-x-100" />
      <CornerFiligree className="absolute bottom-1.5 right-1.5 -scale-y-100" />
      <CornerFiligree className="absolute bottom-1.5 left-1.5 -scale-100" />

      <button
        type="button"
        onClick={onClose}
        aria-label="بستن راهنما"
        className="absolute -top-3 -left-3 w-10 h-10 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
      >
        <X className="w-5 h-5 stroke-[3]" />
      </button>

      <h2 className="font-display text-[2rem] text-amber-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
        راهنما
      </h2>
      <p className="text-[13px] font-bold text-cyan-100 mt-1 mb-4">
        یکی از حروف یا کلمات پنهان جدول را نشان می‌دهد.
      </p>

      {/* Glowing golden tile preview */}
      <div className="flex items-center justify-center mb-5">
        <div className="w-20 h-20 rounded-2xl tile-revealed flex items-center justify-center shadow-[0_0_28px_rgba(250,204,21,0.55)]">
          <span className="font-display text-[2.8rem] text-[#3b1905] leading-none -mt-1">
            {previewLetter || '؟'}
          </span>
        </div>
      </div>

      {/* Reveal 1 letter button */}
      <button
        type="button"
        data-testid="confirm-letter-hint"
        disabled={!hasUnsolved || (letterHints <= 0 && coins < LETTER_HINT_COST)}
        onClick={onUseLetterHint}
        className="btn-emerald w-full py-3 px-4 rounded-2xl text-white font-extrabold text-[15px] flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[52px] mb-2.5"
      >
        <span className="flex items-center gap-2">
          <LightbulbIcon className="w-6 h-6" />
          دریافت یک حرف
        </span>
        {letterHints > 0 ? (
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-yellow-200 text-xs tabular-nums">
            موجودی: {toPersianDigits(letterHints)}
          </span>
        ) : (
          <span className="flex items-center gap-1 tabular-nums text-sm">
            <CoinIcon className="w-5 h-5" />
            {toPersianDigits(LETTER_HINT_COST)}
          </span>
        )}
      </button>

      {/* Reveal full word button */}
      <button
        type="button"
        data-testid="confirm-word-hint"
        disabled={!hasUnsolved || (wordHints <= 0 && coins < WORD_HINT_COST)}
        onClick={onUseWordHint}
        className="btn-royal w-full py-3 px-4 rounded-2xl text-white font-extrabold text-[14px] flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px]"
      >
        <span className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-300" />
          آشکارسازی یک کلمه
        </span>
        {wordHints > 0 ? (
          <span className="px-2.5 py-0.5 rounded-full bg-blue-950/70 border border-yellow-200 text-xs tabular-nums">
            موجودی: {toPersianDigits(wordHints)}
          </span>
        ) : (
          <span className="flex items-center gap-1 tabular-nums text-sm">
            <CoinIcon className="w-5 h-5" />
            {toPersianDigits(WORD_HINT_COST)}
          </span>
        )}
      </button>
    </div>
  </div>
);

interface ExtraWordsModalProps {
  words: string[];
  onClose: () => void;
}

export const ExtraWordsModal: React.FC<ExtraWordsModalProps> = ({ words, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02141a]/75 p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-label="کلمات اضافی"
      className="panel-turquoise relative w-full max-w-[330px] rounded-[28px] p-5 text-center"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="بستن"
        className="absolute -top-3 -left-3 w-10 h-10 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
      >
        <X className="w-5 h-5 stroke-[3]" />
      </button>

      <h2 className="font-display text-[1.8rem] text-amber-200 mb-1">کلمات اضافی کشف‌شده</h2>
      <p className="text-xs font-bold text-cyan-100 mb-4">
        هر کلمه اضافی جدید در اولین اجرای مرحله ۵ سکه جایزه دارد!
      </p>

      <div className="flex flex-wrap justify-center gap-2 max-h-48 overflow-y-auto py-1">
        {words.length === 0 ? (
          <p className="text-sm text-amber-100/80 py-4">هنوز کلمه اضافی پیدا نکرده‌اید.</p>
        ) : (
          words.map((w) => (
            <span
              key={w}
              className="px-3.5 py-1.5 rounded-xl bg-amber-300/95 border border-yellow-100 text-[#3b1905] font-extrabold text-sm shadow"
            >
              {w}
            </span>
          ))
        )}
      </div>
    </div>
  </div>
);

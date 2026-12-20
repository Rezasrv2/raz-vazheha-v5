import React, { useState } from 'react';
import { formatPersianNumber, toPersianDigits } from '../game/persian';
import {
  ACHIEVEMENTS,
  getAchievementMetricValue,
  getCompletedLevelsCount,
  getPlayerRank,
  getTotalStars,
  PLAYER_AVATARS,
} from '../game/rules';
import { TOTAL_LEVELS } from '../game/levels';
import { GameScreen, PlayerProgress } from '../game/types';
import { CoinIcon, CornerFiligree, GoldStarIcon } from './ui/OrnateIcons';
import { PersianSwitch } from './ui/PersianChrome';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Music,
  Trash2,
  Volume2,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsScreenProps {
  progress: PlayerProgress;
  onUpdateSettings: (patch: Partial<PlayerProgress['settings']>) => void;
  onNavigate: (screen: GameScreen) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  progress,
  onUpdateSettings,
  onNavigate,
  onResetProgress,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement),
  );
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore browsers disallowing fullscreen
    }
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-between overflow-y-auto px-4 py-4"
      style={{ background: 'linear-gradient(180deg, #0b5161 0%, #052530 100%)' }}
    >
      <div className="w-full flex items-center justify-between shrink-0 mb-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت"
          className="w-11 h-11 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
        >
          <ArrowRight className="w-6 h-6 stroke-[2.5]" />
        </button>
        <h1 className="font-display text-[1.9rem] text-amber-200 drop-shadow">تنظیمات</h1>
        <div className="w-11" />
      </div>

      <div className="panel-turquoise relative w-full max-w-[355px] rounded-[28px] p-5 flex flex-col gap-3.5 my-auto">
        <CornerFiligree className="absolute top-1.5 right-1.5" />
        <CornerFiligree className="absolute top-1.5 left-1.5 -scale-x-100" />
        <CornerFiligree className="absolute bottom-1.5 right-1.5 -scale-y-100" />
        <CornerFiligree className="absolute bottom-1.5 left-1.5 -scale-100" />

        {/* Music toggle */}
        <div className="flex items-center justify-between gap-3 py-2 border-b border-amber-300/20">
          <div className="flex items-center gap-2.5 text-amber-50 font-bold text-sm">
            <Music className="w-5 h-5 text-amber-300" />
            <span>موسیقی ایرانی</span>
          </div>
          <PersianSwitch
            checked={progress.settings.musicEnabled}
            onChange={(v) => onUpdateSettings({ musicEnabled: v })}
            label="موسیقی ایرانی"
          />
        </div>

        {/* SFX toggle */}
        <div className="flex items-center justify-between gap-3 py-2 border-b border-amber-300/20">
          <div className="flex items-center gap-2.5 text-amber-50 font-bold text-sm">
            <Volume2 className="w-5 h-5 text-amber-300" />
            <span>افکت صدا</span>
          </div>
          <PersianSwitch
            checked={progress.settings.sfxEnabled}
            onChange={(v) => onUpdateSettings({ sfxEnabled: v })}
            label="افکت صدا"
          />
        </div>

        {/* Rich background toggle */}
        <div className="flex items-center justify-between gap-3 py-2 border-b border-amber-300/20">
          <div className="flex items-center gap-2.5 text-amber-50 font-bold text-sm">
            <ImageIcon className="w-5 h-5 text-amber-300" />
            <span>پس‌زمینه زیبا</span>
          </div>
          <PersianSwitch
            checked={progress.settings.richBackground}
            onChange={(v) => onUpdateSettings({ richBackground: v })}
            label="پس‌زمینه زیبا"
          />
        </div>

        {/* Fullscreen mode toggle */}
        <div className="flex items-center justify-between gap-3 py-2 border-b border-amber-300/20">
          <div className="flex items-center gap-2.5 text-amber-50 font-bold text-sm">
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5 text-amber-300" />
            ) : (
              <Maximize2 className="w-5 h-5 text-amber-300" />
            )}
            <span>نمایش تمام‌صفحه</span>
          </div>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="btn-wood px-3 py-1.5 rounded-xl text-amber-100 text-xs font-bold cursor-pointer"
          >
            {isFullscreen ? 'خروج' : 'فعال‌سازی'}
          </button>
        </div>

        {/* Language indicator */}
        <div className="flex items-center justify-between gap-3 py-2 border-b border-amber-300/20">
          <span className="text-amber-50 font-bold text-sm">زبان بازی</span>
          <span className="text-sm font-extrabold text-amber-300">فارسی (راست‌به‌چپ)</span>
        </div>

        {/* In-app PWA install prompt */}
        {!isInstalled && isInstallable && (
          <button
            type="button"
            onClick={install}
            className="btn-emerald w-full py-2.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            نصب آفلاین روی دستگاه
          </button>
        )}
        {!isInstalled && isIOS && !isInstallable && (
          <p className="text-[11px] font-bold text-cyan-100 text-center bg-cyan-950/60 rounded-xl p-2 border border-amber-300/30">
            برای نصب روی آیفون، دکمه اشتراک‌گذاری و سپس «Add to Home Screen» را بزنید.
          </p>
        )}

        {/* Help button */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onNavigate('help')}
            className="btn-royal w-full py-2.5 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
          >
            <BookOpen className="w-4 h-4" />
            راهنمای بازی
          </button>
        </div>

        {/* Inline 2-step reset confirmation (zero window.confirm) */}
        <div className="pt-2 border-t border-amber-300/20">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-2 rounded-xl border border-rose-400/60 bg-rose-950/40 text-rose-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-rose-900/50"
            >
              <Trash2 className="w-4 h-4" />
              بازنشانی تمام پیشرفت‌ها
            </button>
          ) : (
            <div className="flex flex-col gap-2 bg-rose-950/70 p-2.5 rounded-xl border border-rose-400/70 text-center">
              <p className="text-xs font-bold text-rose-100">
                آیا مطمئن هستید؟ تمام سکه‌ها و مراحل صفر می‌شوند.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="py-2 rounded-lg bg-rose-600 text-white font-extrabold text-xs cursor-pointer"
                >
                  بله، پاک شود
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="py-2 rounded-lg bg-slate-700 text-slate-100 font-bold text-xs cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="btn-gold w-full max-w-[355px] py-3 rounded-2xl text-[#3b1905] font-display text-[1.45rem] leading-none cursor-pointer mt-4 shrink-0"
      >
        بازگشت
      </button>
    </div>
  );
};

export const HelpScreen: React.FC<{ onStart: () => void; onBack: () => void }> = ({
  onStart,
  onBack,
}) => (
  <div
    className="relative w-full h-full flex flex-col overflow-y-auto px-4 py-4"
    style={{ background: 'linear-gradient(180deg, #0b5161 0%, #052530 100%)' }}
  >
    <div className="w-full flex items-center justify-between mb-3 shrink-0">
      <button
        type="button"
        onClick={onBack}
        aria-label="بازگشت"
        className="w-11 h-11 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
      >
        <ArrowRight className="w-6 h-6 stroke-[2.5]" />
      </button>
      <h1 className="font-display text-[1.85rem] text-amber-200">راهنمای بازی</h1>
      <div className="w-11" />
    </div>

    <div className="panel-turquoise rounded-[26px] p-5 flex flex-col gap-3.5 text-right my-auto">
      {[
        {
          title: '۱. اتصال حروف',
          desc: 'انگشت یا ماوس خود را روی یک حرف بگذارید و بدون رها کردن به حروف بعدی بکشید تا یک کلمه فارسی ساخته شود. با برگشت به حرف قبلی می‌توانید انتخاب آخر را لغو کنید.',
        },
        {
          title: '۲. تکمیل جدول',
          desc: 'جدول کلمات از راست به چپ و بالا به پایین چیده شده است. با یافتن همه کلمات اصلی جدول، مرحله تکمیل شده و ۳ ستاره و سکه می‌گیرید.',
        },
        {
          title: '۳. کلمات اضافی و جابه‌جایی',
          desc: 'ساخت کلمه فارسی معتبر خارج از جدول در اولین اجرای هر مرحله ۵ سکه جایزه دارد. با دکمه «جابه‌جایی» می‌توانید ترتیب حروف روی چرخ را بدون تغییر پاسخ‌ها عوض کنید.',
        },
        {
          title: '۴. راهنمای حرف و کلمه',
          desc: 'هر بازیکن ۳ راهنمای حرف رایگان و ۳ راهنمای کلمه رایگان دائمی دارد. پس از آن می‌توانید از راهنماهای خریداری‌شده یا سکه استفاده کنید. هر ۵ ساعت یک‌بار گردونه شانس رایگان فعال است!',
        },
      ].map((step) => (
        <div key={step.title} className="border-b border-amber-300/20 pb-3 last:border-none last:pb-0">
          <h2 className="font-extrabold text-[15px] text-amber-200 mb-1">{step.title}</h2>
          <p className="text-[12.5px] font-medium text-cyan-50/95 leading-relaxed">{step.desc}</p>
        </div>
      ))}
    </div>

    <div className="grid grid-cols-2 gap-2.5 mt-4 shrink-0">
      <button
        type="button"
        onClick={onStart}
        className="btn-emerald py-3 rounded-2xl text-white font-display text-xl cursor-pointer"
      >
        شروع بازی
      </button>
      <button
        type="button"
        onClick={onBack}
        className="btn-gold py-3 rounded-2xl text-[#3b1905] font-display text-xl cursor-pointer"
      >
        بازگشت
      </button>
    </div>
  </div>
);

interface ProfileScreenProps {
  progress: PlayerProgress;
  onUpdateProfile: (name: string, avatarId: string) => void;
  onClaimAchievement: (id: string, rewardCoins: number) => void;
  onBack: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  progress,
  onUpdateProfile,
  onClaimAchievement,
  onBack,
}) => {
  const [nameInput, setNameInput] = useState(progress.playerName);
  const rank = getPlayerRank(progress.xp);
  const completedCount = getCompletedLevelsCount(progress);
  const totalStars = getTotalStars(progress);

  return (
    <div
      className="relative w-full h-full flex flex-col overflow-hidden px-4 py-4"
      style={{ background: 'linear-gradient(180deg, #0b5161 0%, #052530 100%)' }}
    >
      <div className="w-full flex items-center justify-between mb-3 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت"
          className="w-11 h-11 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
        >
          <ArrowRight className="w-6 h-6 stroke-[2.5]" />
        </button>
        <h1 className="font-display text-[1.85rem] text-amber-200">پروفایل و دستاوردها</h1>
        <div className="w-11" />
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-3 pb-3">
        {/* Editable name & avatar */}
        <div className="panel-turquoise rounded-[24px] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="player-name" className="text-xs font-extrabold text-amber-200">
              نام بازیکن
            </label>
            <span className="text-xs font-bold text-cyan-100">
              {rank.title} · سطح {toPersianDigits(rank.level)}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              id="player-name"
              type="text"
              maxLength={20}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="flex-1 rounded-xl bg-[#041d26] border border-amber-300/70 px-3 py-2 text-sm font-bold text-amber-50 focus:outline-none focus:ring-2 focus:ring-yellow-300"
            />
            <button
              type="button"
              onClick={() => onUpdateProfile(nameInput.trim() || 'واژه‌پژوه', progress.avatarId)}
              className="btn-emerald px-4 rounded-xl text-white font-bold text-xs cursor-pointer"
            >
              ذخیره
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2 pt-1">
            {PLAYER_AVATARS.map((av) => (
              <button
                key={av.id}
                type="button"
                onClick={() => onUpdateProfile(nameInput.trim() || progress.playerName, av.id)}
                className={`p-2 rounded-xl border-2 flex flex-col items-center gap-1 cursor-pointer ${
                  progress.avatarId === av.id
                    ? 'border-yellow-200 bg-amber-400/20'
                    : 'border-amber-500/30 bg-black/20'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full bg-gradient-to-br ${av.bg} border border-yellow-100`}
                />
                <span className="text-[10px] font-bold text-amber-100 whitespace-nowrap">
                  {av.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 gap-2">
          <div className="panel-turquoise rounded-2xl p-2.5 text-center">
            <p className="font-display text-xl text-amber-200 tabular-nums">
              {toPersianDigits(progress.currentLevel)} از {toPersianDigits(TOTAL_LEVELS)}
            </p>
            <p className="text-[10px] font-bold text-cyan-100">مرحله فعلی</p>
          </div>
          <div className="panel-turquoise rounded-2xl p-2.5 text-center">
            <p className="font-display text-xl text-yellow-300 tabular-nums flex items-center justify-center gap-1">
              <CoinIcon className="w-4 h-4" />
              {formatPersianNumber(progress.coins)}
            </p>
            <p className="text-[10px] font-bold text-cyan-100">موجودی سکه</p>
          </div>
          <div className="panel-turquoise rounded-2xl p-2.5 text-center">
            <p className="font-display text-xl text-emerald-300 tabular-nums">
              {toPersianDigits(completedCount)}
            </p>
            <p className="text-[10px] font-bold text-cyan-100">مراحل تکمیل‌شده</p>
          </div>
          <div className="panel-turquoise rounded-2xl p-2.5 text-center">
            <p className="font-display text-xl text-amber-100 tabular-nums">
              {formatPersianNumber(progress.totalWordsFound)}
            </p>
            <p className="text-[10px] font-bold text-cyan-100">کلمات پیداشده</p>
          </div>
        </div>
        <div className="panel-turquoise rounded-2xl p-2.5 flex items-center justify-around text-[11px] font-bold text-cyan-100 tabular-nums">
          <span>راهنمای حرف: {toPersianDigits(progress.inventory.freeLetterHints)} رایگان · {toPersianDigits(progress.inventory.letterHints)} خریداری</span>
          <span>کلمه: {toPersianDigits(progress.inventory.freeWordHints)} رایگان · {toPersianDigits(progress.inventory.wordHints)} خریداری</span>
        </div>

        {/* Achievements list */}
        <div className="panel-turquoise rounded-[24px] p-4 flex flex-col gap-2.5">
          <h2 className="font-display text-lg text-amber-200">دستاوردها</h2>
          {ACHIEVEMENTS.map((ach) => {
            const value = getAchievementMetricValue(progress, ach.metric);
            const reached = value >= ach.target;
            const claimed = progress.claimedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className="flex items-center justify-between gap-2 py-2 border-b border-amber-300/15 last:border-none"
              >
                <div className="text-right">
                  <p className="font-extrabold text-[13px] text-amber-50">{ach.title}</p>
                  <p className="text-[11px] font-bold text-cyan-100 tabular-nums">
                    {ach.description} ({toPersianDigits(Math.min(value, ach.target))}/
                    {toPersianDigits(ach.target)})
                  </p>
                </div>
                {claimed ? (
                  <span className="flex items-center gap-1 text-emerald-300 text-xs font-bold shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    دریافت شد
                  </span>
                ) : reached ? (
                  <button
                    type="button"
                    onClick={() => onClaimAchievement(ach.id, ach.rewardCoins)}
                    className="btn-gold px-3 py-1.5 rounded-xl text-[#3b1905] text-xs font-black flex items-center gap-1 cursor-pointer shrink-0 tabular-nums"
                  >
                    <CoinIcon className="w-4 h-4" />
                    +{toPersianDigits(ach.rewardCoins)}
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-amber-300/80 flex items-center gap-1 shrink-0 tabular-nums">
                    <CoinIcon className="w-4 h-4 opacity-70" />
                    {toPersianDigits(ach.rewardCoins)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

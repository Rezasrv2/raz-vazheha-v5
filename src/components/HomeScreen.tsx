import React, { useEffect, useState } from 'react';
import { formatPersianNumber, toPersianDigits } from '../game/persian';
import {
  canSpinWheelFree,
  getClaimableMissionsCount,
  getPlayerRank,
  getTotalStars,
  PLAYER_AVATARS,
} from '../game/rules';
import { GameScreen, PlayerProgress } from '../game/types';
import { CoinIcon, TitleEmblem } from './ui/OrnateIcons';
import { LivingGardenOverlay } from './ui/PersianChrome';
import { BookOpen, Gift, Map, Play, Plus, Settings, ShoppingCart, Target } from 'lucide-react';

import homeBgImg from '../assets/images/persian_home_bg_1797676044063.jpg';
import guideCharImg from '../assets/images/persian_guide_char_1797676044219.jpg';

interface HomeScreenProps {
  progress: PlayerProgress;
  onStartPlay: () => void;
  onNavigate: (screen: GameScreen) => void;
  onOpenOwnerLogin: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  onStartPlay,
  onNavigate,
  onOpenOwnerLogin,
}) => {
  const rank = getPlayerRank(progress.xp);
  const totalStars = getTotalStars(progress);
  const wheelFree = canSpinWheelFree(progress);
  const claimableMissions = getClaimableMissionsCount(progress);
  const avatar = PLAYER_AVATARS.find((a) => a.id === progress.avatarId) ?? PLAYER_AVATARS[0];

  // Hidden owner unlock sequence: exactly 10 taps on title, then 10 taps on guide character.
  const [titleTaps, setTitleTaps] = useState(0);
  const [charTaps, setCharTaps] = useState(0);

  useEffect(() => {
    return () => {
      setTitleTaps(0);
      setCharTaps(0);
    };
  }, []);

  const resetOwnerSequence = () => {
    if (titleTaps !== 0 || charTaps !== 0) {
      setTitleTaps(0);
      setCharTaps(0);
    }
  };

  const handleTitleTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (charTaps > 0) {
      setTitleTaps(1);
      setCharTaps(0);
      return;
    }
    setTitleTaps((prev) => Math.min(10, prev + 1));
  };

  const handleCharacterTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (titleTaps !== 10) {
      resetOwnerSequence();
      return;
    }
    const next = charTaps + 1;
    if (next >= 10) {
      setTitleTaps(0);
      setCharTaps(0);
      onOpenOwnerLogin();
    } else {
      setCharTaps(next);
    }
  };

  return (
    <div
      onClick={resetOwnerSequence}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden"
    >
      {/* Persian arched garden backdrop */}
      {progress.settings.richBackground ? (
        <img
          src={homeBgImg}
          alt="باغ ایرانی راز واژه‌ها"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none animate-bg-breeze"
        />
      ) : (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, #0b5a69 0%, #062b38 100%)' }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-[#04232d]/32 via-transparent to-[#041f27]/82 pointer-events-none" />
      <LivingGardenOverlay enabled={progress.settings.richBackground} />

      {/* Top HUD: Profile + Coins — spaced comfortably below top screen/status edge */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-3.5 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-4 pb-1 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-label={`پروفایل ${progress.playerName}`}
          className="hud-pill flex items-center gap-1.5 rounded-full pl-2.5 pr-1 py-0.5 cursor-pointer active:scale-95 transition-transform min-h-[40px]"
        >
          <span
            className={`w-7 h-7 rounded-full bg-gradient-to-br ${avatar.bg} border-2 border-amber-200 flex items-center justify-center font-display text-xs text-amber-50 shrink-0`}
          >
            {progress.playerName.charAt(0)}
          </span>
          <div className="flex flex-col items-start text-right leading-tight">
            <span className="text-[11px] font-extrabold text-amber-50 max-w-[82px] truncate">
              {progress.playerName}
            </span>
            <span className="text-[9.5px] font-bold text-amber-300 tabular-nums whitespace-nowrap">
              سطح {toPersianDigits(rank.level)} · {toPersianDigits(totalStars)} ★
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('shop')}
          aria-label={`سکه‌ها: ${progress.coins}. رفتن به فروشگاه`}
          className="hud-pill flex items-center gap-1 rounded-full pr-1.5 pl-1 py-0.5 cursor-pointer active:scale-95 transition-transform min-h-[40px]"
        >
          <CoinIcon className="w-6 h-6 shrink-0" />
          <span
            data-testid="home-coins"
            className="text-xs sm:text-sm font-black text-amber-100 tabular-nums min-w-[30px] text-center"
          >
            {formatPersianNumber(progress.coins)}
          </span>
          <span className="w-5 h-5 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-700 border border-yellow-200 flex items-center justify-center text-white">
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
          </span>
        </button>
      </div>

      {/* Scroll-safe middle zone so logo and buttons NEVER collide even on 480px tall Chrome frames */}
      <div className="relative z-20 flex-1 min-h-0 flex flex-col justify-between overflow-y-auto px-3 py-1">
        {/* Title Lockup: clean spacing with ZERO overlap across all mobile heights */}
        <div className="flex flex-col items-center justify-center shrink-0 pt-1 pb-2 scale-[0.84] [@media(min-height:640px)]:scale-[0.94] [@media(min-height:740px)]:scale-100 origin-top">
          <div
            data-testid="home-title-tap-target"
            onClick={handleTitleTap}
            className="select-none"
          >
            <TitleEmblem />
          </div>
        </div>

        {/* Lower Split: Menu Buttons (right in RTL) + Iranian Guide Character (left in RTL) — lifted upward for mobile reach & visibility */}
        <div className="flex items-end justify-between gap-2.5 pt-2 pb-3 [@media(min-height:660px)]:pb-5 mt-auto min-h-0">
          {/* Primary Menu Buttons */}
          <div className="flex flex-col gap-1.5 [@media(min-height:660px)]:gap-2.5 w-[58%] max-w-[230px] shrink-0">
            <button
              type="button"
              data-start="true"
              onClick={onStartPlay}
              className="btn-emerald w-full py-2.5 [@media(min-height:660px)]:py-3.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-white font-display text-[1.45rem] [@media(min-height:660px)]:text-[1.7rem] leading-none cursor-pointer transition-transform hover:brightness-105 min-h-[46px]"
            >
              <Play className="w-5 h-5 fill-white stroke-white shrink-0 rotate-180" />
              <span className="-mt-0.5 whitespace-nowrap">شروع بازی</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="btn-wood w-full py-1.5 [@media(min-height:660px)]:py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 text-amber-50 font-extrabold text-[13.5px] [@media(min-height:660px)]:text-[15px] cursor-pointer hover:brightness-110 min-h-[38px]"
            >
              <Map className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="whitespace-nowrap">نقشه مراحل</span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('wheel')}
                className="btn-wood relative py-1.5 [@media(min-height:660px)]:py-2.5 px-2 rounded-xl flex items-center justify-center gap-1 text-amber-50 font-extrabold text-[12px] [@media(min-height:660px)]:text-[13px] cursor-pointer hover:brightness-110 min-h-[38px]"
              >
                <Gift className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
                <span className="whitespace-nowrap">گردونه شانس</span>
                {wheelFree && (
                  <span className="absolute -left-0.5 -top-2.5 px-1.5 py-[1px] rounded-full bg-gradient-to-b from-rose-500 to-red-700 border border-yellow-200 text-[8px] font-black text-white shadow leading-tight">
                    رایگان
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="btn-missions"
                onClick={() => onNavigate('missions')}
                className="btn-wood relative py-1.5 [@media(min-height:660px)]:py-2.5 px-2 rounded-xl flex items-center justify-center gap-1 text-amber-50 font-extrabold text-[12px] [@media(min-height:660px)]:text-[13px] cursor-pointer hover:brightness-110 min-h-[38px]"
              >
                <Target className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span className="whitespace-nowrap">مأموریت‌ها</span>
                {claimableMissions > 0 && (
                  <span className="absolute -left-1 -top-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-700 border border-yellow-200 text-[9px] font-black text-white flex items-center justify-center shadow tabular-nums">
                    {toPersianDigits(claimableMissions)}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="btn-wood w-full py-1.5 [@media(min-height:660px)]:py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 text-amber-50 font-extrabold text-[13.5px] [@media(min-height:660px)]:text-[15px] cursor-pointer hover:brightness-110 min-h-[38px]"
            >
              <ShoppingCart className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="whitespace-nowrap">فروشگاه</span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="btn-wood py-1.5 [@media(min-height:660px)]:py-2 px-2 rounded-xl flex items-center justify-center gap-1 text-amber-100 font-bold text-[12px] cursor-pointer hover:brightness-110 min-h-[36px]"
              >
                <Settings className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="whitespace-nowrap">تنظیمات</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('help')}
                className="btn-wood py-1.5 [@media(min-height:660px)]:py-2 px-2 rounded-xl flex items-center justify-center gap-1 text-amber-100 font-bold text-[12px] cursor-pointer hover:brightness-110 min-h-[36px]"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="whitespace-nowrap">راهنما</span>
              </button>
            </div>
          </div>

          {/* Iranian Guide Character — scales proportionally to available viewport height */}
          <div className="relative flex-1 max-w-[165px] h-[205px] [@media(min-height:620px)]:h-[250px] [@media(min-height:720px)]:h-[295px] flex items-end justify-center shrink">
            <div
              data-testid="home-guide-tap-target"
              onClick={handleCharacterTap}
              className="relative w-full h-full rounded-[24px] overflow-hidden border-[3px] border-amber-300 ring-1 ring-yellow-100/55 shadow-[0_14px_28px_rgba(0,0,0,0.65),inset_0_0_16px_rgba(254,240,138,0.2)] select-none"
              style={{
                background: 'linear-gradient(180deg, #0b4f5c 0%, #062b38 100%)',
              }}
            >
              <img
                src={guideCharImg}
                alt="راهنمای بازی راز واژه‌ها"
                draggable={false}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                className="w-full h-full object-cover object-top scale-[1.04] pointer-events-none"
              />
              <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#04212b]/95 via-[#04212b]/50 to-transparent flex flex-col justify-end p-1.5 text-center">
                <p className="text-[9.5px] font-bold text-amber-100 leading-tight">
                  حروف را وصل کن و رازها را بگشا!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom XP Progress Strip — generous lift above Android gesture/navigation bar */}
      <div className="relative z-20 px-4 pt-1 pb-[max(1.35rem,env(safe-area-inset-bottom))] sm:pb-5 shrink-0">
        <div className="flex items-center justify-between text-[10.5px] font-bold text-amber-200 mb-1 drop-shadow">
          <span>{rank.title}</span>
          <span className="tabular-nums">{toPersianDigits(rank.progressPct)}٪ تا سطح بعد</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#041f27]/90 border border-amber-400/70 overflow-hidden p-[1px]">
          <div
            className="h-full rounded-full bg-gradient-to-l from-yellow-200 via-amber-400 to-emerald-400 transition-all duration-500"
            style={{ width: `${Math.max(4, rank.progressPct)}%` }}
          />
        </div>
      </div>
    </div>
  );
};

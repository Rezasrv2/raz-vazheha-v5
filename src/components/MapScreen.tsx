import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getRegionForLevel, REGIONS, TOTAL_LEVELS } from '../game/levels';
import { formatPersianNumber, toPersianDigits } from '../game/persian';
import { getCompletedLevelsCount, getTotalStars } from '../game/rules';
import { PlayerProgress } from '../game/types';
import { CoinIcon, GoldStarIcon } from './ui/OrnateIcons';
import { ArrowRight, Lock } from 'lucide-react';

import mapBgImg from '../assets/images/persian_map_bg_1797676043417.jpg';

interface MapScreenProps {
  progress: PlayerProgress;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({
  progress,
  onSelectLevel,
  onBack,
}) => {
  const initialRegion = getRegionForLevel(progress.currentLevel).id;
  const [selectedRegionId, setSelectedRegionId] = useState<number>(initialRegion);
  const activeRegionBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeRegionBtnRef.current?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
    });
  }, [selectedRegionId]);

  const activeRegion = REGIONS.find((r) => r.id === selectedRegionId) ?? REGIONS[0];

  const regionLevels = useMemo(() => {
    const arr: number[] = [];
    for (let id = activeRegion.startLevel; id <= activeRegion.endLevel; id++) {
      arr.push(id);
    }
    return arr;
  }, [activeRegion]);

  const completedTotal = getCompletedLevelsCount(progress);
  const totalStars = getTotalStars(progress);

  // Winding S-curve horizontal offset percentages for authentic adventure map feel
  const getNodeOffsetPct = (idx: number): number => {
    const pattern = [0, 24, 34, 20, -4, -26, -32, -16];
    return pattern[idx % pattern.length];
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden">
      {/* Illustrated Iranian adventure landscape */}
      {progress.settings.richBackground ? (
        <img
          src={mapBgImg}
          alt="نقشه مناطق ایران"
          loading="eager"
          decoding="sync"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none animate-bg-breeze"
        />
      ) : (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, #0b5a69 0%, #052630 100%)' }}
        />
      )}
      <div className={`absolute inset-0 bg-gradient-to-b ${activeRegion.bgGradient} opacity-65 pointer-events-none`} />

      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-3 pt-3 pb-2 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت به خانه"
          className="w-11 h-11 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer shrink-0"
        >
          <ArrowRight className="w-6 h-6 stroke-[2.5]" />
        </button>

        <div className="hud-pill px-4 py-1.5 rounded-full text-center">
          <h1 className="font-display text-[1.25rem] leading-none text-amber-100 -mt-0.5">
            نقشه مراحل ({toPersianDigits(TOTAL_LEVELS)})
          </h1>
        </div>

        <div className="hud-pill flex items-center gap-1 rounded-full px-2.5 py-1.5 min-h-[44px]">
          <CoinIcon className="w-5 h-5" />
          <span className="text-xs font-black text-amber-100 tabular-nums">
            {formatPersianNumber(progress.coins)}
          </span>
        </div>
      </div>

      {/* Overall progress summary */}
      <div className="relative z-20 flex items-center justify-center gap-4 px-4 pb-2 text-[11.5px] font-extrabold text-amber-50 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] shrink-0">
        <span className="tabular-nums">
          تکمیل‌شده: {toPersianDigits(completedTotal)} از {toPersianDigits(TOTAL_LEVELS)}
        </span>
        <span className="w-px h-3 bg-amber-200/55" aria-hidden="true" />
        <span className="flex items-center gap-1 tabular-nums">
          <GoldStarIcon className="w-4 h-4" />
          {toPersianDigits(totalStars)} ستاره
        </span>
      </div>

      {/* Horizontal scrollable 10 Iranian Regions selector */}
      <div className="relative z-20 flex gap-2 overflow-x-auto px-3 pb-2.5 shrink-0 no-scrollbar">
        {REGIONS.map((region) => {
          const isSelected = region.id === selectedRegionId;
          const isUnlocked = progress.highestUnlockedLevel >= region.startLevel;
          return (
            <button
              key={region.id}
              ref={isSelected ? activeRegionBtnRef : null}
              type="button"
              onClick={() => setSelectedRegionId(region.id)}
              className={`px-3 py-1.5 rounded-xl border-2 text-[12px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-all min-h-[38px] ${
                isSelected
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-white text-[#3b1905] shadow-md'
                  : isUnlocked
                    ? 'bg-[#062b36]/85 border-amber-400/70 text-amber-100'
                    : 'bg-slate-900/75 border-slate-600/80 text-slate-300'
              }`}
            >
              {region.name}
            </button>
          );
        })}
      </div>

      {/* Active Region Banner with live region progress */}
      {(() => {
        const regionDone = regionLevels.filter((id) => progress.levels[id]?.completed).length;
        const regionPct = Math.round((regionDone / regionLevels.length) * 100);
        return (
          <div className="relative z-20 mx-3 mb-2 px-4 py-2 rounded-2xl bg-[#05232d]/85 border border-amber-300/70 flex flex-col gap-1.5 shrink-0 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-base text-amber-200 leading-tight truncate">
                  {activeRegion.name}
                </p>
                <p className="text-[11px] font-bold text-cyan-100 truncate">
                  {activeRegion.subtitle}
                </p>
              </div>
              <span className="text-xs font-extrabold text-amber-100 tabular-nums whitespace-nowrap shrink-0">
                {toPersianDigits(regionDone)} / {toPersianDigits(regionLevels.length)}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#041b23]/90 border border-amber-300/40 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-yellow-200 via-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${Math.max(regionPct, regionDone > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        );
      })()}

      {/* Smooth scrolling winding path of the 50 levels in the active region */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-3 pb-10">
        <div className="flex flex-col items-center gap-3.5 max-w-[340px] mx-auto">
          {regionLevels.map((levelId, idx) => {
            const lp = progress.levels[levelId];
            const isCompleted = !!lp?.completed;
            const stars = lp?.stars ?? 0;
            const isUnlocked = levelId <= progress.highestUnlockedLevel;
            const isCurrent = levelId === progress.highestUnlockedLevel;
            const offset = getNodeOffsetPct(idx);

            return (
              <div
                key={levelId}
                className="w-full flex flex-col items-center"
                style={{ transform: `translateX(${offset}%)` }}
              >
                <button
                  type="button"
                  data-testid={`map-level-${levelId}`}
                  disabled={!isUnlocked}
                  aria-label={
                    isUnlocked
                      ? `مرحله ${levelId}${isCompleted ? '، تکمیل‌شده' : ''}`
                      : `مرحله ${levelId} قفل است`
                  }
                  onClick={() => onSelectLevel(levelId)}
                  className={`relative w-[68px] h-[68px] rounded-full flex flex-col items-center justify-center font-display transition-transform active:scale-95 ${
                    isCurrent
                      ? 'btn-emerald text-white scale-110 ring-4 ring-yellow-200/70 cursor-pointer'
                      : isCompleted
                        ? 'btn-gold text-[#3b1905] cursor-pointer'
                        : isUnlocked
                          ? 'btn-royal text-white cursor-pointer'
                          : 'bg-slate-800/85 border-2 border-slate-500/80 text-slate-400 cursor-not-allowed shadow-md'
                  }`}
                >
                  {isUnlocked ? (
                    <span className="text-[1.45rem] leading-none -mt-0.5 tabular-nums">
                      {toPersianDigits(levelId)}
                    </span>
                  ) : (
                    <>
                      <Lock className="w-5 h-5 mb-0.5" />
                      <span className="text-[11px] leading-none tabular-nums">
                        {toPersianDigits(levelId)}
                      </span>
                    </>
                  )}

                  {isCurrent && (
                    <span className="absolute -bottom-2.5 px-2 py-0.5 rounded-full bg-amber-300 border border-amber-900 text-[9px] font-black text-[#3b1905] whitespace-nowrap">
                      مرحله فعلی
                    </span>
                  )}
                </button>

                {/* Stars underneath completed levels */}
                {isCompleted && (
                  <div className="flex items-center gap-0.5 -mt-1.5 z-10 pointer-events-none">
                    {[1, 2, 3].map((s) => (
                      <GoldStarIcon key={s} filled={s <= stars} className="w-4 h-4 drop-shadow" />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

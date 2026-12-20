import React from 'react';
import { formatPersianNumber, toPersianDigits } from '../game/persian';
import {
  getMissionProgressInfo,
  isMissionCompleted,
  MISSIONS,
} from '../game/rules';
import { MissionDef, PlayerProgress } from '../game/types';
import { CoinIcon, CornerFiligree } from './ui/OrnateIcons';
import { ArrowRight, Award, CheckCircle2, Crown, Flag, UserCheck } from 'lucide-react';

interface MissionsScreenProps {
  progress: PlayerProgress;
  onClaimMission: (missionId: MissionDef['id']) => void;
  onOpenProfile: () => void;
  onBack: () => void;
}

const getMissionIcon = (id: MissionDef['id']) => {
  switch (id) {
    case 'reach_level_10':
      return <Flag className="w-6 h-6 text-emerald-300" />;
    case 'rename_profile':
      return <UserCheck className="w-6 h-6 text-amber-300" />;
    case 'reach_level_100':
      return <Award className="w-6 h-6 text-cyan-200" />;
    case 'reach_level_300':
      return <Crown className="w-6 h-6 text-yellow-300" />;
  }
};

export const MissionsScreen: React.FC<MissionsScreenProps> = ({
  progress,
  onClaimMission,
  onOpenProfile,
  onBack,
}) => {
  const claimedCount = progress.claimedMissions.length;

  return (
    <div
      className="relative w-full h-full flex flex-col overflow-hidden px-4 py-4"
      style={{
        background: 'radial-gradient(circle at 50% 0%, #0f6272 0%, #083847 52%, #071e26 100%)',
      }}
    >
      {/* Top Bar */}
      <div className="relative z-20 w-full flex items-center justify-between gap-2 mb-3 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت"
          className="w-11 h-11 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer shrink-0"
        >
          <ArrowRight className="w-6 h-6 stroke-[2.5]" />
        </button>

        <h1 className="font-display text-[1.9rem] text-amber-200 drop-shadow">مأموریت‌ها</h1>

        <div className="hud-pill px-3 py-1.5 rounded-full flex items-center gap-1.5 shrink-0">
          <CoinIcon className="w-5 h-5" />
          <span
            data-testid="missions-coins"
            className="text-sm font-black text-amber-100 tabular-nums"
          >
            {formatPersianNumber(progress.coins)}
          </span>
        </div>
      </div>

      {/* Offline summary pill */}
      <div className="relative z-10 mx-auto mb-3 px-4 py-1.5 rounded-full bg-[#04232d]/80 border border-amber-300/45 text-xs font-bold text-cyan-100 shrink-0 tabular-nums">
        تکمیل‌شده و دریافت‌شده: {toPersianDigits(claimedCount)} از {toPersianDigits(MISSIONS.length)}
      </div>

      {/* Missions List */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col gap-3 pb-3">
        {MISSIONS.map((mission) => {
          const completed = isMissionCompleted(progress, mission.id);
          const claimed = progress.claimedMissions.includes(mission.id);
          const info = getMissionProgressInfo(progress, mission.id);
          const pct = Math.round((info.current / info.target) * 100);

          return (
            <div
              key={mission.id}
              data-testid={`mission-card-${mission.id}`}
              className="panel-turquoise relative rounded-[24px] p-4 flex flex-col gap-2.5"
            >
              <CornerFiligree className="absolute top-1 right-1 opacity-60" />
              <CornerFiligree className="absolute bottom-1 left-1 -scale-100 opacity-60" />

              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 text-right">
                  <span className="w-11 h-11 rounded-2xl bg-[#042029]/80 border border-amber-300/50 flex items-center justify-center shrink-0">
                    {getMissionIcon(mission.id)}
                  </span>
                  <div>
                    <h2 className="font-extrabold text-[15px] text-amber-50 leading-snug">
                      {mission.title}
                    </h2>
                    <p className="text-[11.5px] font-medium text-cyan-100/90 mt-0.5 leading-relaxed">
                      {mission.description}
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/60 flex items-center gap-1 text-xs font-black text-amber-200 shrink-0 tabular-nums">
                  <CoinIcon className="w-4 h-4" />
                  {toPersianDigits(mission.rewardCoins)}
                </span>
              </div>

              {/* Progress bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2.5 rounded-full bg-[#041d26] border border-amber-300/45 overflow-hidden p-[1px]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      completed
                        ? 'bg-gradient-to-l from-yellow-200 to-emerald-400'
                        : 'bg-gradient-to-l from-amber-300 to-teal-400'
                    }`}
                    style={{ width: `${Math.max(pct, 4)}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-amber-100 tabular-nums whitespace-nowrap shrink-0">
                  {toPersianDigits(info.current)} از {toPersianDigits(info.target)}
                </span>
              </div>

              {/* Action row */}
              {claimed ? (
                <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-400/50 text-emerald-300 text-xs font-extrabold">
                  <CheckCircle2 className="w-4 h-4" />
                  پاداش دریافت شده است
                </div>
              ) : completed ? (
                <button
                  type="button"
                  data-testid={`claim-mission-${mission.id}`}
                  onClick={() => onClaimMission(mission.id)}
                  className="btn-gold w-full py-2.5 rounded-xl text-[#3b1905] font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer tabular-nums"
                >
                  <CoinIcon className="w-5 h-5" />
                  دریافت {toPersianDigits(mission.rewardCoins)} سکه
                </button>
              ) : mission.id === 'rename_profile' ? (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="btn-royal w-full py-2 rounded-xl text-white font-bold text-xs cursor-pointer"
                >
                  رفتن به پروفایل و تغییر نام
                </button>
              ) : (
                <div className="py-1.5 rounded-xl bg-[#042029]/60 border border-amber-300/25 text-center text-[11px] font-bold text-cyan-100/80">
                  در حال پیشروی...
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Back Button */}
      <div className="relative z-20 pt-2 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="btn-gold w-full py-3 rounded-2xl text-[#3b1905] font-display text-[1.45rem] leading-none cursor-pointer min-h-[48px]"
        >
          بازگشت
        </button>
      </div>
    </div>
  );
};

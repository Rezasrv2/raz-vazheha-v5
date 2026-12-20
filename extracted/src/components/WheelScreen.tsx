import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../game/audio';
import { formatPersianNumber, toPersianDigits } from '../game/persian';
import {
  formatCooldownHMS,
  getWheelCooldownRemainingMs,
  WHEEL_SLICES,
} from '../game/rules';
import { PlayerProgress, WheelSlice } from '../game/types';
import { CoinIcon, GoldStarIcon } from './ui/OrnateIcons';
import { ArrowRight, Clock, Play } from 'lucide-react';

interface WheelScreenProps {
  progress: PlayerProgress;
  onSpinWin: (slice: WheelSlice, nowMs: number) => void;
  onBack: () => void;
}

export const WheelScreen: React.FC<WheelScreenProps> = ({
  progress,
  onSpinWin,
  onBack,
}) => {
  const [rotationDeg, setRotationDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wonSlice, setWonSlice] = useState<WheelSlice | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const tickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      window.clearInterval(id);
      if (tickTimerRef.current !== null) {
        window.clearInterval(tickTimerRef.current);
      }
    };
  }, []);

  const remainingMs = getWheelCooldownRemainingMs(progress, nowMs);
  const freeAvailable = remainingMs === 0;
  const sliceAngle = 360 / WHEEL_SLICES.length;

  const startSpin = () => {
    if (spinning || !freeAvailable) return;

    const winningIdx = Math.floor(Math.random() * WHEEL_SLICES.length);
    const chosen = WHEEL_SLICES[winningIdx];

    // Calculate target rotation so chosen slice lands cleanly under top pointer (0 deg)
    const sliceCenterAngle = winningIdx * sliceAngle + sliceAngle / 2;
    const extraTurns = 360 * 5;
    const currentMod = rotationDeg % 360;
    const targetRotation = rotationDeg + extraTurns + (360 - sliceCenterAngle - currentMod);

    setSpinning(true);
    setWonSlice(null);
    setRotationDeg(targetRotation);

    let tickCount = 0;
    tickTimerRef.current = window.setInterval(() => {
      tickCount++;
      audioEngine.playWheelTick();
      if (tickCount > 18 && tickTimerRef.current !== null) {
        window.clearInterval(tickTimerRef.current);
        tickTimerRef.current = null;
      }
    }, 175);

    window.setTimeout(() => {
      if (tickTimerRef.current !== null) {
        window.clearInterval(tickTimerRef.current);
        tickTimerRef.current = null;
      }
      const finishTime = Date.now();
      setNowMs(finishTime);
      setSpinning(false);
      setWonSlice(chosen);
      if (chosen.amount > 0) {
        audioEngine.playLevelComplete();
      } else {
        audioEngine.playWordWrong();
      }
      onSpinWin(chosen, finishTime);
    }, 3700);
  };

  const wedgePath = (index: number) => {
    const start = ((index * sliceAngle - 90) * Math.PI) / 180;
    const end = (((index + 1) * sliceAngle - 90) * Math.PI) / 180;
    const r = 92;
    const x1 = 100 + r * Math.cos(start);
    const y1 = 100 + r * Math.sin(start);
    const x2 = 100 + r * Math.cos(end);
    const y2 = 100 + r * Math.sin(end);
    return `M100,100 L${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2} Z`;
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-between overflow-hidden px-4 py-3"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #7c3aed 0%, #3b0764 48%, #091d2c 100%)',
      }}
    >
      {/* Top Bar */}
      <div className="relative z-20 w-full flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت"
          className="w-10 h-10 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
        >
          <ArrowRight className="w-5 h-5 stroke-[2.5]" />
        </button>

        <div className="hud-pill px-3.5 py-1.5 rounded-full flex items-center gap-1.5">
          <CoinIcon className="w-5 h-5" />
          <span
            data-testid="wheel-coins"
            className="text-sm font-black text-amber-100 tabular-nums"
          >
            {formatPersianNumber(progress.coins)}
          </span>
        </div>
      </div>

      {/* Crimson Ribbon Title */}
      <div className="relative z-20 flex flex-col items-center shrink-0">
        <div
          className="px-7 py-1.5 rounded-2xl border-2 border-yellow-200 shadow-[0_8px_22px_rgba(0,0,0,0.55)]"
          style={{ background: 'linear-gradient(180deg, #ef4444 0%, #b91c1c 60%, #7f1d1d 100%)' }}
        >
          <h1 className="font-display text-[1.85rem] leading-none text-amber-50 -mt-0.5">
            گردونه شانس
          </h1>
        </div>
        <p className="text-[11.5px] font-bold text-amber-100 mt-1.5 flex items-center gap-1.5">
          {freeAvailable ? (
            'چرخش رایگان هر ۵ ساعت یک‌بار آماده است!'
          ) : (
            <>
              <Clock className="w-3.5 h-3.5 text-yellow-300" />
              <span data-testid="wheel-countdown" className="tabular-nums" dir="ltr">
                {toPersianDigits(formatCooldownHMS(remainingMs))}
              </span>
              <span>تا چرخش بعدی</span>
            </>
          )}
        </p>
      </div>

      {/* Wheel Stage — scales gracefully on short Chrome screens */}
      <div
        className="relative z-10 flex items-center justify-center shrink-0"
        style={{
          width: 'clamp(220px, min(70vw, 44dvh), 286px)',
          height: 'clamp(220px, min(70vw, 44dvh), 286px)',
        }}
      >
        {/* Golden top pointer */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30">
          <svg viewBox="0 0 36 36" className="w-9 h-9 drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)]" aria-hidden="true">
            <path d="M18 34L4 8Q18 1 32 8Z" fill="#facc15" stroke="#fffbeb" strokeWidth="2.5" />
          </svg>
        </div>

        {/* Spinning SVG Wheel */}
        <div
          className="w-full h-full rounded-full"
          style={{
            transform: `rotate(${rotationDeg}deg)`,
            transition: spinning ? 'transform 3.6s cubic-bezier(0.14, 0.85, 0.16, 1)' : 'none',
          }}
        >
          <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.65)]">
            <circle cx="100" cy="100" r="98" fill="#78350f" stroke="#fde047" strokeWidth="4" />
            {WHEEL_SLICES.map((slice, idx) => {
              const midDeg = idx * sliceAngle + sliceAngle / 2 - 90;
              const rad = (midDeg * Math.PI) / 180;
              const tx = 100 + Math.cos(rad) * 58;
              const ty = 100 + Math.sin(rad) * 58;
              const isLower = midDeg > 0 && midDeg < 180;
              const textAngle = isLower ? midDeg - 90 : midDeg + 90;
              return (
                <g key={slice.id}>
                  <path d={wedgePath(idx)} fill={slice.color} stroke="#fef08a" strokeWidth="2" />
                  <text
                    x={tx}
                    y={ty}
                    fill={slice.textColor}
                    fontSize={slice.type === 'none' ? '9.8' : '11.8'}
                    fontWeight="900"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textAngle} ${tx} ${ty})`}
                  >
                    {slice.label}
                  </text>
                </g>
              );
            })}
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i * 2 * Math.PI) / 10;
              return (
                <circle
                  key={i}
                  cx={100 + Math.cos(a) * 95}
                  cy={100 + Math.sin(a) * 95}
                  r="3"
                  fill="#fef9c3"
                />
              );
            })}
          </svg>
        </div>

        {/* Center Star Hub */}
        <div className="absolute w-14 h-14 rounded-full btn-gold flex items-center justify-center z-20 pointer-events-none">
          <GoldStarIcon className="w-9 h-9" />
        </div>
      </div>

      {/* Exact Requested Outcome Message Banner */}
      <div className="min-h-[48px] flex items-center justify-center px-2 shrink-0">
        {wonSlice && (
          <div
            data-testid="wheel-result-banner"
            className={`px-4 py-2 rounded-2xl border-2 text-center shadow-xl animate-tile-pop ${
              wonSlice.amount > 0
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-white text-[#3b1905]'
                : 'bg-gradient-to-b from-slate-600 to-slate-800 border-slate-300 text-slate-50'
            }`}
          >
            <p className="font-extrabold text-sm leading-snug">{wonSlice.message}</p>
            <p className="text-[11px] font-bold opacity-90">{wonSlice.label}</p>
          </div>
        )}
      </div>

      {/* Primary Spin CTA */}
      <div className="w-full max-w-[300px] pb-1 shrink-0">
        <button
          type="button"
          data-testid="btn-spin-wheel"
          disabled={spinning || !freeAvailable}
          onClick={startSpin}
          className="btn-gold w-full py-3 rounded-2xl text-[#3b1905] font-display text-[1.45rem] leading-none flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed min-h-[50px]"
        >
          {freeAvailable && !spinning && (
            <Play className="w-5 h-5 fill-[#3b1905] stroke-[#3b1905] rotate-180" />
          )}
          <span className="-mt-0.5 tabular-nums">
            {spinning
              ? 'در حال چرخش...'
              : freeAvailable
                ? 'چرخش رایگان'
                : `منتظر بمانید (${toPersianDigits(formatCooldownHMS(remainingMs))})`}
          </span>
        </button>
      </div>
    </div>
  );
};

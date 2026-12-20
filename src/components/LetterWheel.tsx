import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../game/audio';

interface LetterWheelProps {
  letters: string[];
  selectedIndices: number[];
  feedbackState?: 'idle' | 'success' | 'extra' | 'error';
  onSelectionChange: (nextIndices: number[]) => void;
  onSubmit: (indices: number[]) => void;
  disabled?: boolean;
}

interface DiscPos {
  index: number;
  letter: string;
  x: number; // % in 0..100
  y: number; // % in 0..100
}

export const LetterWheel: React.FC<LetterWheelProps> = ({
  letters,
  selectedIndices,
  feedbackState = 'idle',
  onSelectionChange,
  onSubmit,
  disabled = false,
}) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const selectedRef = useRef<number[]>(selectedIndices);
  const didDragMoveRef = useRef(false);
  const [pointerPct, setPointerPct] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    selectedRef.current = selectedIndices;
  }, [selectedIndices]);

  // Symmetrical circular disc coordinates scaling smoothly inside ANY square container
  const discs: DiscPos[] = useMemo(() => {
    const count = letters.length;
    const radiusPct = count <= 4 ? 31 : count <= 5 ? 32.5 : count === 6 ? 34 : 34.5;
    return letters.map((letter, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
      return {
        index,
        letter,
        x: 50 + Math.cos(angle) * radiusPct,
        y: 50 + Math.sin(angle) * radiusPct,
      };
    });
  }, [letters]);

  // Tighter inner hit radius prevents accidental diagonal grabs during fast swipes
  const hitRadiusPct = letters.length <= 4 ? 15.2 : letters.length <= 5 ? 13.6 : 12.2;
  const discPct =
    letters.length <= 4 ? 27 : letters.length <= 5 ? 24.5 : letters.length === 6 ? 22 : 20;

  const getRelativePct = useCallback((clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  }, []);

  const findHitDisc = useCallback(
    (pct: { x: number; y: number }): number | null => {
      let bestIdx: number | null = null;
      let bestDist = Infinity;
      for (const d of discs) {
        const dist = Math.hypot(pct.x - d.x, pct.y - d.y);
        if (dist <= hitRadiusPct && dist < bestDist) {
          bestDist = dist;
          bestIdx = d.index;
        }
      }
      return bestIdx;
    },
    [discs, hitRadiusPct],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const pct = getRelativePct(e.clientX, e.clientY);
    if (!pct) return;

    const hit = findHitDisc(pct);
    if (hit === null) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }

    draggingRef.current = true;
    didDragMoveRef.current = false;
    setPointerPct(pct);

    const current = selectedRef.current;
    if (!current.includes(hit)) {
      const next = [...current, hit];
      selectedRef.current = next;
      onSelectionChange(next);
      audioEngine.playLetterSelect(next.length - 1);
    } else if (current.length > 0 && current[current.length - 1] !== hit) {
      const next = [hit];
      selectedRef.current = next;
      onSelectionChange(next);
      audioEngine.playLetterSelect(0);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || disabled) return;
    const pct = getRelativePct(e.clientX, e.clientY);
    if (!pct) return;

    e.preventDefault();
    setPointerPct(pct);

    const hit = findHitDisc(pct);
    if (hit === null) return;

    const current = selectedRef.current;
    const last = current[current.length - 1];
    const prev = current[current.length - 2];

    if (hit === last) return;

    // Backtracking to previous letter removes tail selection smoothly
    if (hit === prev) {
      didDragMoveRef.current = true;
      const next = current.slice(0, -1);
      selectedRef.current = next;
      onSelectionChange(next);
      audioEngine.playClick();
      return;
    }

    // Prevent using the same disc more than once
    if (!current.includes(hit)) {
      didDragMoveRef.current = true;
      const next = [...current, hit];
      selectedRef.current = next;
      onSelectionChange(next);
      audioEngine.playLetterSelect(next.length - 1);
    }
  };

  const finishGesture = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setPointerPct(null);

    const current = selectedRef.current;
    if (didDragMoveRef.current && current.length >= 2) {
      onSubmit(current);
    }
  };

  const handleKeyDiscClick = (idx: number) => {
    if (disabled) return;
    const current = selectedRef.current;
    if (current[current.length - 1] === idx) {
      const next = current.slice(0, -1);
      selectedRef.current = next;
      onSelectionChange(next);
      return;
    }
    if (!current.includes(idx)) {
      const next = [...current, idx];
      selectedRef.current = next;
      onSelectionChange(next);
      audioEngine.playLetterSelect(next.length - 1);
    }
  };

  const linePoints = useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [];
    for (const idx of selectedIndices) {
      const d = discs[idx];
      if (d) pts.push({ x: d.x, y: d.y });
    }
    return pts;
  }, [selectedIndices, discs]);

  return (
    <div
      ref={wheelRef}
      data-testid="letter-wheel"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishGesture}
      onPointerCancel={finishGesture}
      className={`relative w-full h-full rounded-full select-none touch-none transition-shadow duration-200 ${
        feedbackState === 'success' || feedbackState === 'extra' ? 'animate-wheel-success' : ''
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 40%, #106577 0%, #073342 62%, #031c26 100%)',
        boxShadow:
          'inset 0 0 24px rgba(56, 189, 248, 0.28), 0 12px 28px rgba(0, 0, 0, 0.62)',
      }}
      dir="ltr"
    >
      {/* Ornate Persian gold arabesque ring */}
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="wheelGoldRingV2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="30%" stopColor="#facc15" />
            <stop offset="70%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="95" fill="none" stroke="url(#wheelGoldRingV2)" strokeWidth="6.5" />
        <circle cx="100" cy="100" r="87" fill="none" stroke="#eab308" strokeWidth="1.2" opacity="0.58" strokeDasharray="4 4" />
        <g className="animate-shamsa-spin" opacity="0.24" stroke="#38bdf8" strokeWidth="1.35" fill="none">
          <rect x="64" y="64" width="72" height="72" />
          <rect x="64" y="64" width="72" height="72" transform="rotate(45 100 100)" />
          <circle cx="100" cy="100" r="22" />
        </g>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 2 * Math.PI) / 12;
          return (
            <circle
              key={i}
              cx={100 + Math.cos(a) * 95}
              cy={100 + Math.sin(a) * 95}
              r="2.2"
              fill="#fffbeb"
              opacity="0.88"
            />
          );
        })}
      </svg>

      {/* Glowing SVG connection line */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
        aria-hidden="true"
      >
        {linePoints.length > 0 && (
          <>
            {linePoints.slice(0, -1).map((pt, idx) => {
              const next = linePoints[idx + 1];
              return (
                <g key={idx}>
                  <line
                    x1={pt.x}
                    y1={pt.y}
                    x2={next.x}
                    y2={next.y}
                    stroke="#38bdf8"
                    strokeWidth="6.2"
                    strokeLinecap="round"
                    opacity="0.58"
                  />
                  <line
                    x1={pt.x}
                    y1={pt.y}
                    x2={next.x}
                    y2={next.y}
                    stroke="#fef08a"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
            {pointerPct && draggingRef.current && (
              <g>
                <line
                  x1={linePoints[linePoints.length - 1].x}
                  y1={linePoints[linePoints.length - 1].y}
                  x2={pointerPct.x}
                  y2={pointerPct.y}
                  stroke="#38bdf8"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  opacity="0.48"
                />
                <line
                  x1={linePoints[linePoints.length - 1].x}
                  y1={linePoints[linePoints.length - 1].y}
                  x2={pointerPct.x}
                  y2={pointerPct.y}
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            )}
          </>
        )}
      </svg>

      {/* Center tap-to-submit button when user taps letters sequentially */}
      {selectedIndices.length >= 2 && !draggingRef.current && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSubmit(selectedIndices);
          }}
          aria-label="ثبت کلمه"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 px-2.5 py-1 rounded-full btn-emerald text-white text-[11px] font-extrabold whitespace-nowrap cursor-pointer"
        >
          ثبت ✓
        </button>
      )}

      {/* Proportional 3D Golden Letter Discs */}
      {discs.map((d) => {
        const isSelected = selectedIndices.includes(d.index);
        return (
          <button
            key={`${d.index}-${d.letter}`}
            type="button"
            data-testid={`wheel-letter-${d.index}`}
            aria-label={`حرف ${d.letter}`}
            aria-pressed={isSelected}
            onClick={(e) => {
              if (e.detail === 0) handleKeyDiscClick(d.index);
            }}
            style={{
              left: `${d.x}%`,
              top: `${d.y}%`,
              width: `${discPct}%`,
              height: `${discPct}%`,
              fontSize: 'clamp(1.2rem, 5.2vw, 1.85rem)',
              transform: isSelected
                ? 'translate(-50%, -50%) scale(1.12)'
                : 'translate(-50%, -50%) scale(1)',
            }}
            className={`absolute z-20 rounded-full flex items-center justify-center font-display text-[#3b1905] transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isSelected ? 'wheel-disc-active' : 'wheel-disc hover:brightness-105'
            }`}
          >
            <span className="pt-[2px] leading-none pointer-events-none">{d.letter}</span>
          </button>
        );
      })}
    </div>
  );
};

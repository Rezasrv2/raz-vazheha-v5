import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getSortedWordRows } from '../game/levels';
import { formatRowCellKey } from '../game/rules';
import { LevelData, LevelProgress } from '../game/types';

interface CrosswordBoardProps {
  level: LevelData;
  levelProgress: LevelProgress;
  justRevealedWord: string | null;
  justHintedCellKey: string | null;
}

/**
 * Clean, Amirza-style independent RTL word rows board.
 * Every answer word owns its own centered row of uniform square tiles,
 * strictly ordered Right-to-Left (Persian reading order) and automatically
 * sized using live container measurements so nothing ever overlaps or clips
 * even inside compact mobile Chrome viewports (~480px tall).
 */
export const CrosswordBoard: React.FC<CrosswordBoardProps> = ({
  level,
  levelProgress,
  justRevealedWord,
  justHintedCellKey,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [boxSize, setBoxSize] = useState<{ w: number; h: number }>({ w: 340, h: 240 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBoxSize({ w: rect.width, h: rect.height });
      }
    };
    update();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const rows = useMemo(() => getSortedWordRows(level), [level]);
  const foundSet = useMemo(() => new Set(levelProgress.foundWords), [levelProgress.foundWords]);
  const hintedSet = useMemo(
    () => new Set(levelProgress.revealedCells),
    [levelProgress.revealedCells],
  );

  // Use a clean 2-column grid only when a stage has many words (7+) or short height with 5+ words
  const maxWordLen = useMemo(
    () => rows.reduce((m, w) => Math.max(m, w.length), 3),
    [rows],
  );

  const useTwoColumns =
    rows.length >= 7 || (rows.length >= 5 && boxSize.h < 225);

  const rowsPerCol = useTwoColumns ? Math.ceil(rows.length / 2) : rows.length;
  const colGap = useTwoColumns ? 12 : 0;
  const rowGap = rowsPerCol >= 5 ? 5 : 7;
  const tileGap = maxWordLen >= 6 ? 4 : 6;

  // Dynamically compute larger, crisp uniform square tiles fitting BOTH width and height!
  const availW = useTwoColumns
    ? Math.max(120, (boxSize.w - colGap - 10) / 2)
    : Math.max(200, boxSize.w - 10);
  const availH = Math.max(110, boxSize.h - 6);

  const maxTileByW = (availW - (maxWordLen - 1) * tileGap) / maxWordLen;
  const maxTileByH = (availH - (rowsPerCol - 1) * rowGap) / rowsPerCol;
  const tileSize = Math.max(26, Math.min(54, Math.floor(Math.min(maxTileByW, maxTileByH))));
  const fontSize = Math.max(15, Math.round(tileSize * 0.58));
  const radius = tileSize >= 44 ? 12 : tileSize >= 36 ? 10 : 8;

  const leftColRows = useTwoColumns ? rows.slice(rowsPerCol) : [];
  const rightColRows = useTwoColumns ? rows.slice(0, rowsPerCol) : rows;

  const renderWordRow = (wordObj: (typeof rows)[number], rowIdx: number) => {
    const isFound = foundSet.has(wordObj.normalized);
    const isJustFound = justRevealedWord === wordObj.normalized;
    const chars = Array.from(wordObj.normalized);

    return (
      <div
        key={wordObj.normalized}
        data-testid={`word-row-${wordObj.normalized}`}
        data-found={isFound ? 'true' : 'false'}
        aria-label={`ردیف ${rowIdx + 1}: ${chars.length} حرف${isFound ? `، پیدا شده: ${wordObj.normalized}` : ''}`}
        dir="rtl"
        className="flex items-center justify-center shrink-0"
        style={{ gap: `${tileGap}px` }}
      >
        {chars.map((letter, charIdx) => {
          const rowKey = formatRowCellKey(wordObj.normalized, charIdx);
          const isHinted = hintedSet.has(rowKey);
          const showLetter = isFound || isHinted;
          const isAnimating = isJustFound || justHintedCellKey === rowKey;

          return (
            <div
              key={rowKey}
              data-testid={`row-cell-${rowIdx}-${charIdx}`}
              data-revealed={showLetter ? 'true' : 'false'}
              style={{
                width: `${tileSize}px`,
                height: `${tileSize}px`,
                fontSize: `${fontSize}px`,
                borderRadius: `${radius}px`,
                animationDelay: isJustFound ? `${charIdx * 45}ms` : '0ms',
              }}
              className={`flex items-center justify-center font-display leading-none select-none shrink-0 transition-transform duration-150 ${
                isFound
                  ? 'tile-revealed text-[#3b1905]'
                  : isHinted
                    ? 'tile-hint text-[#082f49]'
                    : 'tile-hidden text-transparent'
              } ${isAnimating ? 'animate-tile-pop' : ''}`}
            >
              <span className="pt-[2px]">{showLetter ? letter : ''}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      data-testid="crossword-board"
      className="w-full h-full min-h-0 overflow-y-auto flex items-center justify-center px-2 py-1"
      dir="rtl"
    >
      {useTwoColumns ? (
        <div
          className="flex items-start justify-center my-auto w-full"
          style={{ gap: `${colGap}px` }}
        >
          <div className="flex flex-col items-center" style={{ gap: `${rowGap}px` }}>
            {rightColRows.map((w, idx) => renderWordRow(w, idx))}
          </div>
          <div className="flex flex-col items-center" style={{ gap: `${rowGap}px` }}>
            {leftColRows.map((w, idx) => renderWordRow(w, idx + rowsPerCol))}
          </div>
        </div>
      ) : (
        <div
          className="flex flex-col items-center justify-center my-auto"
          style={{ gap: `${rowGap}px` }}
        >
          {rightColRows.map((w, idx) => renderWordRow(w, idx))}
        </div>
      )}
    </div>
  );
};

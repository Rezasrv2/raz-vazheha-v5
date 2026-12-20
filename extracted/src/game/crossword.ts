import { GridCell, PlacedWord } from './types';
import { splitPersianLetters } from './persian';

interface TempWord {
  word: string;
  normalized: string;
  chars: string[];
  row: number;
  col: number; // for horizontal RTL: RIGHTMOST column; for vertical: column
  direction: 'horizontal' | 'vertical';
}

interface PlacementCandidate {
  row: number;
  col: number;
  direction: 'horizontal' | 'vertical';
  intersections: number;
  score: number;
}

function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

/**
 * Returns the (row, col) coordinate for letter index `i` of a word.
 * Horizontal words flow RIGHT-TO-LEFT (standard Persian crossword direction).
 * Vertical words flow TOP-TO-BOTTOM.
 */
export function getWordCellCoord(
  row: number,
  col: number,
  direction: 'horizontal' | 'vertical',
  index: number,
): [number, number] {
  if (direction === 'horizontal') {
    return [row, col - index];
  }
  return [row + index, col];
}

function canPlaceWord(
  grid: Map<string, string>,
  dirs: Map<string, Set<'horizontal' | 'vertical'>>,
  chars: string[],
  row: number,
  col: number,
  direction: 'horizontal' | 'vertical',
): { valid: boolean; intersections: number } {
  let intersections = 0;

  // Check cells immediately before start and after end
  const [beforeR, beforeC] = getWordCellCoord(row, col, direction, -1);
  const [afterR, afterC] = getWordCellCoord(row, col, direction, chars.length);
  if (grid.has(cellKey(beforeR, beforeC)) || grid.has(cellKey(afterR, afterC))) {
    return { valid: false, intersections: 0 };
  }

  for (let i = 0; i < chars.length; i++) {
    const [r, c] = getWordCellCoord(row, col, direction, i);
    const key = cellKey(r, c);
    const existing = grid.get(key);

    if (existing !== undefined) {
      if (existing !== chars[i]) return { valid: false, intersections: 0 };
      const existingDirs = dirs.get(key);
      // Do not overlap along the same direction
      if (existingDirs?.has(direction)) return { valid: false, intersections: 0 };
      intersections++;
    } else {
      // Ensure perpendicular side neighbors are empty (no accidental merged letters)
      if (direction === 'horizontal') {
        if (grid.has(cellKey(r - 1, c)) || grid.has(cellKey(r + 1, c))) {
          return { valid: false, intersections: 0 };
        }
      } else {
        if (grid.has(cellKey(r, c - 1)) || grid.has(cellKey(r, c + 1))) {
          return { valid: false, intersections: 0 };
        }
      }
    }
  }

  return { valid: true, intersections };
}

function writeWord(
  grid: Map<string, string>,
  dirs: Map<string, Set<'horizontal' | 'vertical'>>,
  tw: TempWord,
): void {
  for (let i = 0; i < tw.chars.length; i++) {
    const [r, c] = getWordCellCoord(tw.row, tw.col, tw.direction, i);
    const key = cellKey(r, c);
    grid.set(key, tw.chars[i]);
    let set = dirs.get(key);
    if (!set) {
      set = new Set();
      dirs.set(key, set);
    }
    set.add(tw.direction);
  }
}

function boundsScore(
  grid: Map<string, string>,
  chars: string[],
  row: number,
  col: number,
  direction: 'horizontal' | 'vertical',
): number {
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;

  for (const key of grid.keys()) {
    const [r, c] = key.split(',').map(Number);
    if (r < minR) minR = r;
    if (r > maxR) maxR = r;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }

  for (let i = 0; i < chars.length; i++) {
    const [r, c] = getWordCellCoord(row, col, direction, i);
    if (r < minR) minR = r;
    if (r > maxR) maxR = r;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }

  const height = maxR - minR + 1;
  const width = maxC - minC + 1;
  const area = height * width;
  const aspectPenalty = Math.abs(width - height) * 1.4;
  return -(area + aspectPenalty);
}

/**
 * Builds a clean, connected, RTL-correct Persian crossword layout.
 * All placed words after the first must intersect an existing word whenever possible.
 * If a word cannot intersect cleanly without collision, it is placed on an airy
 * separate row so the level remains 100% solvable and visually balanced.
 */
export function buildCrosswordLayout(wordList: string[]): {
  words: PlacedWord[];
  cells: GridCell[];
  rows: number;
  cols: number;
  connectedCount: number;
} {
  const unique = new Map<string, string>();
  for (const w of wordList) {
    const chars = splitPersianLetters(w);
    if (chars.length < 2) continue;
    const norm = chars.join('');
    if (!unique.has(norm)) unique.set(norm, w);
  }

  // Sort longest first for strongest crossword anchor
  const ordered = Array.from(unique.entries())
    .map(([normalized, word]) => ({ normalized, word, chars: splitPersianLetters(normalized) }))
    .sort((a, b) => b.chars.length - a.chars.length || a.normalized.localeCompare(b.normalized));

  if (ordered.length === 0) {
    return { words: [], cells: [], rows: 0, cols: 0, connectedCount: 0 };
  }

  const grid = new Map<string, string>();
  const dirs = new Map<string, Set<'horizontal' | 'vertical'>>();
  const placed: TempWord[] = [];

  // Place first word horizontally (RTL: starts at rightmost column)
  const first = ordered[0];
  const firstTemp: TempWord = {
    word: first.word,
    normalized: first.normalized,
    chars: first.chars,
    row: 0,
    col: first.chars.length - 1,
    direction: 'horizontal',
  };
  writeWord(grid, dirs, firstTemp);
  placed.push(firstTemp);

  let connectedCount = 1;
  const unplaced: typeof ordered = [];

  // Attempt up to 2 passes so a word skipped early may hook onto a later word
  let remaining = ordered.slice(1);
  for (let pass = 0; pass < 2 && remaining.length > 0; pass++) {
    const nextRemaining: typeof ordered = [];

    for (const entry of remaining) {
      let best: PlacementCandidate | null = null;

      for (const existing of placed) {
        const targetDir: 'horizontal' | 'vertical' =
          existing.direction === 'horizontal' ? 'vertical' : 'horizontal';

        for (let ei = 0; ei < existing.chars.length; ei++) {
          const [er, ec] = getWordCellCoord(existing.row, existing.col, existing.direction, ei);
          const sharedChar = existing.chars[ei];

          for (let ci = 0; ci < entry.chars.length; ci++) {
            if (entry.chars[ci] !== sharedChar) continue;

            const startR = targetDir === 'horizontal' ? er : er - ci;
            const startC = targetDir === 'horizontal' ? ec + ci : ec;

            const check = canPlaceWord(grid, dirs, entry.chars, startR, startC, targetDir);
            if (!check.valid || check.intersections === 0) continue;

            const score =
              check.intersections * 18 + boundsScore(grid, entry.chars, startR, startC, targetDir);

            if (!best || score > best.score) {
              best = {
                row: startR,
                col: startC,
                direction: targetDir,
                intersections: check.intersections,
                score,
              };
            }
          }
        }
      }

      if (best) {
        const tw: TempWord = {
          word: entry.word,
          normalized: entry.normalized,
          chars: entry.chars,
          row: best.row,
          col: best.col,
          direction: best.direction,
        };
        writeWord(grid, dirs, tw);
        placed.push(tw);
        connectedCount++;
      } else {
        nextRemaining.push(entry);
      }
    }

    remaining = nextRemaining;
  }

  unplaced.push(...remaining);

  // Place any unplaced word cleanly below the existing grid with a blank gap row
  if (unplaced.length > 0) {
    let maxR = -Infinity;
    let maxC = -Infinity;
    for (const key of grid.keys()) {
      const [r, c] = key.split(',').map(Number);
      if (r > maxR) maxR = r;
      if (c > maxC) maxC = c;
    }

    let nextRow = maxR + 2;
    for (const entry of unplaced) {
      const startCol = Math.max(maxC, entry.chars.length - 1);
      const tw: TempWord = {
        word: entry.word,
        normalized: entry.normalized,
        chars: entry.chars,
        row: nextRow,
        col: startCol,
        direction: 'horizontal',
      };
      writeWord(grid, dirs, tw);
      placed.push(tw);
      nextRow += 2;
    }
  }

  // Normalize coordinates so minRow = 0, minCol = 0
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;
  for (const key of grid.keys()) {
    const [r, c] = key.split(',').map(Number);
    if (r < minR) minR = r;
    if (r > maxR) maxR = r;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }

  const finalWords: PlacedWord[] = placed.map((tw, id) => ({
    id,
    word: tw.word,
    normalized: tw.normalized,
    row: tw.row - minR,
    col: tw.col - minC,
    direction: tw.direction,
    length: tw.chars.length,
  }));

  const cellMap = new Map<string, GridCell>();
  for (const fw of finalWords) {
    const chars = splitPersianLetters(fw.normalized);
    for (let i = 0; i < chars.length; i++) {
      const [r, c] = getWordCellCoord(fw.row, fw.col, fw.direction, i);
      const key = cellKey(r, c);
      const existing = cellMap.get(key);
      if (existing) {
        existing.wordIds.push(fw.id);
      } else {
        cellMap.set(key, {
          row: r,
          col: c,
          letter: chars[i],
          wordIds: [fw.id],
        });
      }
    }
  }

  const cells = Array.from(cellMap.values()).sort((a, b) => a.row - b.row || a.col - b.col);

  return {
    words: finalWords,
    cells,
    rows: maxR - minR + 1,
    cols: maxC - minC + 1,
    connectedCount,
  };
}

/**
 * Verifies every cell and word in a built crossword matches with 100% consistency.
 */
export function validateCrossword(
  words: PlacedWord[],
  cells: GridCell[],
  rows: number,
  cols: number,
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const cellLookup = new Map<string, GridCell>();

  for (const cell of cells) {
    if (cell.row < 0 || cell.row >= rows || cell.col < 0 || cell.col >= cols) {
      errors.push(`Cell out of bounds: (${cell.row},${cell.col})`);
    }
    const key = cellKey(cell.row, cell.col);
    if (cellLookup.has(key)) {
      errors.push(`Duplicate cell at (${cell.row},${cell.col})`);
    }
    cellLookup.set(key, cell);
  }

  for (const w of words) {
    const chars = splitPersianLetters(w.normalized);
    if (chars.length !== w.length) {
      errors.push(`Length mismatch for ${w.normalized}`);
    }
    for (let i = 0; i < chars.length; i++) {
      const [r, c] = getWordCellCoord(w.row, w.col, w.direction, i);
      const cell = cellLookup.get(cellKey(r, c));
      if (!cell) {
        errors.push(`Missing cell (${r},${c}) for word ${w.normalized}`);
      } else if (cell.letter !== chars[i]) {
        errors.push(
          `Letter conflict at (${r},${c}): expected ${chars[i]} for ${w.normalized}, found ${cell.letter}`,
        );
      } else if (!cell.wordIds.includes(w.id)) {
        errors.push(`Cell (${r},${c}) missing wordId ${w.id}`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

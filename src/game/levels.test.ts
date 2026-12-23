import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCrossword } from './crossword';
import { getAllLevels, getDifficultyBandLabel, getLevelById, REGIONS, TOTAL_LEVELS } from './levels';
import { PERSIAN_DICTIONARY_SET } from './persianDictionary';
import { canFormWord, countLetters, letterSignature, normalizePersian } from './persian';
import { THEMATIC_PERSIAN_CATEGORIES } from './thematicWords';

const EXPECTED_FIRST_10_REGIONS = [
  'باغ فیروزه‌ای اصفهان',
  'کویر یزد',
  'باغ‌های شیراز',
  'خراسان',
  'جنگل‌های شمال',
  'سواحل جنوب',
  'کوهستان‌های زاگرس',
  'تبریز',
  'کرمان',
  'شهر تاریخی کاشان',
];

test('defines 16 Iranian regions preserving the first 10 and covering levels 1 to 800', () => {
  assert.equal(REGIONS.length, 16);
  assert.deepEqual(
    REGIONS.slice(0, 10).map((r) => r.name),
    EXPECTED_FIRST_10_REGIONS,
  );
  assert.equal(REGIONS[0].startLevel, 1);
  assert.equal(REGIONS[9].endLevel, 500);
  assert.equal(REGIONS[10].startLevel, 501);
  assert.equal(REGIONS[15].endLevel, 800);
});

test('generates exactly 800 distinct, valid, solvable Persian levels with exact 25/75 rewards', () => {
  const levels = getAllLevels();
  assert.equal(levels.length, TOTAL_LEVELS);
  assert.equal(levels.length, 800);

  const seenSignatures = new Set<string>();

  for (const level of levels) {
    assert.ok(level.id >= 1 && level.id <= 800, `Invalid level id: ${level.id}`);
    assert.ok(
      level.letters.length >= 4 && level.letters.length <= 7,
      `Level ${level.id} letters count out of range: ${level.letters.length}`,
    );

    if (level.id <= 500) {
      assert.equal(level.rewardCoins, 25, `Level ${level.id} should reward 25 coins`);
    } else {
      assert.equal(level.rewardCoins, 75, `Level ${level.id} should reward 75 coins`);
    }

    const expectedRange =
      level.id <= 100 ? [4, 6] :
      level.id <= 200 ? [5, 7] :
      level.id <= 300 ? [5, 7] :
      level.id <= 600 ? [6, 8] :
      level.id <= 700 ? [7, 9] : [8, 10];
    assert.ok(
      level.words.length >= expectedRange[0] && level.words.length <= expectedRange[1],
      `Level ${level.id} word count ${level.words.length} outside [${expectedRange[0]}, ${expectedRange[1]}]`,
    );

    // Ensure zero duplicate letter-multiset signatures across ALL 800 levels
    const sig = letterSignature(level.letters);
    assert.equal(
      seenSignatures.has(sig),
      false,
      `Duplicate wheel letter signature detected at level ${level.id}: ${sig}`,
    );
    seenSignatures.add(sig);

    // Every target word must be strictly formable from the wheel's letters
    const available = countLetters(level.letters);
    for (const w of level.words) {
      assert.equal(
        canFormWord(w.normalized, available),
        true,
        `Level ${level.id} target word "${w.normalized}" cannot be formed from [${level.letters.join(',')}]`,
      );
    }

    // Legacy crossword metadata remains consistent
    const check = validateCrossword(level.words, level.cells, level.rows, level.cols);
    assert.equal(check.ok, true, `Level ${level.id} invalid crossword: ${check.errors.join('; ')}`);

    // Extra words must also be strictly formable & disjoint from target words
    const targetSet = new Set(level.words.map((w) => w.normalized));
    for (const ew of level.extraWords) {
      assert.equal(targetSet.has(ew), false, `Level ${level.id} extra word "${ew}" duplicates target`);
      assert.equal(canFormWord(ew, available), true, `Level ${level.id} extra word "${ew}" not formable`);
    }
  }
});

test('Stage 1, Stage 27, Stage 501, and Stage 800 remain curated and valid', () => {
  const lv1 = getLevelById(1);
  assert.ok(lv1.words.map((w) => w.normalized).includes('بهار'), 'Stage 1 should include بهار');
  assert.ok(lv1.words.length >= 4, 'Stage 1 should have at least 4 words');

  const lv27 = getLevelById(27);
  assert.equal(lv27.id, 27);
  const words = lv27.words.map((w) => w.normalized);
  assert.ok(words.includes('بهاری'), 'Stage 27 should include بهاری');
  assert.ok(words.includes('بهار'), 'Stage 27 should include بهار');
  assert.ok(words.includes('راه'), 'Stage 27 should include راه');

  const lv501 = getLevelById(501);
  assert.equal(lv501.rewardCoins, 75);
  assert.ok(lv501.words.length >= 6 && lv501.words.length <= 8);

  const lv800 = getLevelById(800);
  assert.equal(lv800.rewardCoins, 75);
  assert.ok(lv800.words.length >= 8 && lv800.words.length <= 10);
});

test('difficulty scales across tiers from early to late stages (1-50 vs 501-800)', () => {
  const levels = getAllLevels();
  const earlyAvgWords =
    levels.slice(0, 50).reduce((s, l) => s + l.words.length, 0) / 50;
  const lateAvgWords =
    levels.slice(500, 800).reduce((s, l) => s + l.words.length, 0) / 300;
  assert.ok(
    lateAvgWords > earlyAvgWords,
    `Expected levels 501-800 (${lateAvgWords}) to have more words than early levels (${earlyAvgWords})`,
  );

  const earlyAvgLetters =
    levels.slice(0, 50).reduce((s, l) => s + l.letters.length, 0) / 50;
  const lateAvgLetters =
    levels.slice(500, 800).reduce((s, l) => s + l.letters.length, 0) / 300;
  assert.ok(
    lateAvgLetters > earlyAvgLetters,
    `Expected levels 501-800 (${lateAvgLetters}) to have more letters than early levels (${earlyAvgLetters})`,
  );
});

test('all 25 thematic categories exist and zero blocked/duplicate target words appear in 800 levels', () => {
  assert.equal(THEMATIC_PERSIAN_CATEGORIES.length, 25);
  for (const cat of THEMATIC_PERSIAN_CATEGORIES) {
    assert.ok(cat.title.trim().length > 0);
    assert.ok(cat.words.length >= 15, `Category ${cat.id} (${cat.title}) has too few words`);
  }

  const forbidden = new Set(
    [
      'منج', 'انج', 'ممه', 'نکت', 'کیر', 'کون', 'گوه', 'جیش', 'شاش', 'دیوث', 'شیرپ', 'دوشیز',
      'ردف', 'رخی', 'سلط', 'شبت', 'صاب', 'عسر', 'مطر', 'مند',
      'نوب', 'نول', 'هاد', 'گال', 'گبر', 'زمن', 'دیم', 'دهق', 'توب',
    ].map((w) => normalizePersian(w)),
  );

  for (const lv of getAllLevels()) {
    const seen = new Set<string>();
    for (const w of lv.words) {
      assert.equal(
        seen.has(w.normalized),
        false,
        `Level ${lv.id} has duplicate target word "${w.normalized}"`,
      );
      seen.add(w.normalized);
      assert.equal(
        forbidden.has(w.normalized),
        false,
        `Level ${lv.id} contains blocked word "${w.normalized}"`,
      );
    }
  }
});

test('v5.0.0 enforces exact 8-band difficulty labels and letter-length integrity across 800 levels', () => {
  const levels = getAllLevels();
  const expectedBand = (id: number): string => {
    if (id <= 100) return 'بسیار آسان';
    if (id <= 200) return 'آسان';
    if (id <= 300) return 'متوسط';
    if (id <= 400) return 'متوسط رو به سخت';
    if (id <= 500) return 'سخت';
    if (id <= 600) return 'خیلی سخت';
    if (id <= 700) return 'حرفه‌ای';
    return 'فوق‌سخت';
  };

  for (const lv of levels) {
    assert.equal(
      lv.difficultyLabel,
      expectedBand(lv.id),
      `Level ${lv.id} expected difficultyLabel "${expectedBand(lv.id)}", got "${lv.difficultyLabel}"`,
    );
    assert.ok(lv.words.length >= 4, `Level ${lv.id} must have at least 4 valid words`);
    for (const w of lv.words) {
      assert.equal(
        w.length,
        Array.from(w.normalized).length,
        `Level ${lv.id} word "${w.normalized}" length mismatch`,
      );
    }
  }
});


test('difficulty labels advance exactly every 100 levels', () => {
  const boundaries: Array<[number, string]> = [
    [1, 'بسیار آسان'], [100, 'بسیار آسان'],
    [101, 'آسان'], [200, 'آسان'],
    [201, 'متوسط'], [300, 'متوسط'],
    [301, 'متوسط رو به سخت'], [400, 'متوسط رو به سخت'],
    [401, 'سخت'], [500, 'سخت'],
    [501, 'خیلی سخت'], [600, 'خیلی سخت'],
    [601, 'حرفه‌ای'], [700, 'حرفه‌ای'],
    [701, 'فوق‌سخت'], [800, 'فوق‌سخت'],
  ];
  for (const [level, expected] of boundaries) {
    assert.equal(getDifficultyBandLabel(level), expected, `Unexpected difficulty at level ${level}`);
  }
});

test('level answers and bonus words use only reviewed vocabulary', () => {
  const levels = getAllLevels();
  const rawFragments = ['آتا', 'آتی', 'آخد', 'کخ', 'رخی'];
  for (const raw of rawFragments) {
    assert.equal(PERSIAN_DICTIONARY_SET.has(normalizePersian(raw)), false, `Raw fragment ${raw} must not be accepted`);
  }
  const restoredWords = ['ابر', 'ارز', 'تحت', 'فضای', 'طلای'];
  for (const word of restoredWords) {
    assert.equal(PERSIAN_DICTIONARY_SET.has(normalizePersian(word)), true, `Valid word ${word} should remain available`);
  }
  for (const level of levels) {
    for (const entry of level.words) {
      assert.equal(PERSIAN_DICTIONARY_SET.has(entry.normalized), true, `Level ${level.id} contains an unreviewed answer: ${entry.normalized}`);
    }
    for (const entry of level.extraWords) {
      assert.equal(PERSIAN_DICTIONARY_SET.has(entry), true, `Level ${level.id} contains an unreviewed bonus word: ${entry}`);
    }
  }
});

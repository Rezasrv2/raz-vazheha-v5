import test from 'node:test';
import assert from 'node:assert/strict';
import { applyVerifiedCoinPurchase, COIN_PACKAGES } from './billing';
import { getLevelById } from './levels';
import {
  createSaltedOwnerCredential,
  formatArtifactSize,
  INVALID_OWNER_CREDS_MSG,
  isOwnerUsernameValid,
  isSafeDownloadUrl,
  verifyCredentialRecord,
} from './ownerAuth';
import { canFormWord, countLetters, normalizePersian, toPersianDigits } from './persian';
import {
  applyPurchase,
  applyWheelPrize,
  calculateStars,
  claimMissionReward,
  consumeHint,
  createEmptyLevelProgress,
  createInitialProgress,
  evaluateSubmittedWord,
  formatCooldownHMS,
  formatRowCellKey,
  FREE_LETTER_HINTS_INITIAL,
  FREE_WORD_HINTS_INITIAL,
  getStageRewardCoins,
  getWheelCooldownRemainingMs,
  HIGH_STAGE_COMPLETE_REWARD_COINS,
  INITIAL_COINS,
  isMissionCompleted,
  isRowWordFullyRevealed,
  MISSIONS,
  pickLetterHintCell,
  pickWordHintTarget,
  PROGRESS_VERSION,
  STAGE_COMPLETE_REWARD_COINS,
  WHEEL_COOLDOWN_MS,
  WHEEL_SLICES,
} from './rules';
import { sanitizeLoadedProgress } from './storage';

test('initial coins equal exactly 300 and stage rewards return 25 (1-500) or 75 (501-800)', () => {
  const p = createInitialProgress('2026-12-19');
  assert.equal(INITIAL_COINS, 300);
  assert.equal(p.coins, 300);
  assert.equal(STAGE_COMPLETE_REWARD_COINS, 25);
  assert.equal(HIGH_STAGE_COMPLETE_REWARD_COINS, 75);
  assert.equal(getStageRewardCoins(1), 25);
  assert.equal(getStageRewardCoins(500), 25);
  assert.equal(getStageRewardCoins(501), 75);
  assert.equal(getStageRewardCoins(800), 75);
});

test('Persian normalization handles Arabic variants, alef forms, ZWNJ, and diacritics', () => {
  assert.equal(normalizePersian('كِتاب'), 'کتاب');
  assert.equal(normalizePersian('آسمان'), 'اسمان');
  assert.equal(normalizePersian('می‌روم'), 'میروم');
  assert.equal(normalizePersian('مدينه'), 'مدینه');
  assert.equal(normalizePersian('أحمد'), 'احمد');
  assert.equal(toPersianDigits(580), '۵۸۰');
});

test('multiset word check prevents reusing a single letter twice', () => {
  const letters = countLetters(['ب', 'ا', 'ر']);
  assert.equal(canFormWord('بار', letters), true);
  assert.equal(canFormWord('باب', letters), false);
});

test('evaluateSubmittedWord detects target words, duplicates, replay farming prevention, and invalid strings', () => {
  const lv1 = getLevelById(1);
  const lp = createEmptyLevelProgress();

  const first = evaluateSubmittedWord('بهار', lv1, lp);
  assert.equal(first.kind, 'target_found');
  if (first.kind === 'target_found') {
    assert.equal(first.coinReward, 0);
  }

  lp.foundWords.push('بهار');
  const dup = evaluateSubmittedWord('بهار', lv1, lp);
  assert.equal(dup.kind, 'already_found');

  const invalid = evaluateSubmittedWord('براربر', lv1, lp);
  assert.equal(invalid.kind, 'invalid');
});

test('free permanent hints (3 each) consume before purchased hints, then coins, and log coin history', () => {
  let p = createInitialProgress('2026-12-19');
  assert.equal(p.coins, 300);
  assert.equal(p.inventory.freeLetterHints, FREE_LETTER_HINTS_INITIAL);
  assert.equal(p.inventory.freeWordHints, FREE_WORD_HINTS_INITIAL);
  assert.equal(p.inventory.letterHints, 0);
  assert.equal(p.inventory.wordHints, 0);

  // Buy 1 letter hint -> goes to purchased pool, NOT free pool
  const bought = applyPurchase(p, 'letter_hint_1', 1000);
  assert.equal(bought.ok, true);
  p = bought.progress;
  assert.equal(p.coins, 250);
  assert.equal(p.inventory.letterHints, 1);
  assert.equal(p.inventory.freeLetterHints, 3);
  assert.equal(p.coinHistory.length, 1);
  assert.equal(p.coinHistory[0].amount, -50);

  // Consume 3 free letter hints first
  for (let i = 0; i < 3; i++) {
    const res = consumeHint(p, 'letter', 2000 + i);
    assert.equal(res.ok, true);
    assert.equal(res.source, 'free');
    p = res.progress;
  }
  assert.equal(p.inventory.freeLetterHints, 0);
  assert.equal(p.inventory.letterHints, 1);

  // Next consumes purchased hint
  const paid = consumeHint(p, 'letter', 3000);
  assert.equal(paid.ok, true);
  assert.equal(paid.source, 'purchased');
  p = paid.progress;
  assert.equal(p.inventory.letterHints, 0);

  // Next consumes coins (50)
  const viaCoins = consumeHint(p, 'letter', 4000);
  assert.equal(viaCoins.ok, true);
  assert.equal(viaCoins.source, 'coins');
  assert.equal(viaCoins.progress.coins, 200);
  assert.equal(viaCoins.progress.coinHistory[0].amount, -50);
});

test('Lucky Wheel enforces exact 5 slices/messages and persistent 5-hour cooldown', () => {
  assert.equal(WHEEL_SLICES.length, 5);
  assert.deepEqual(
    WHEEL_SLICES.map((s) => s.amount),
    [0, 10, 30, 50, 80],
  );
  assert.equal(WHEEL_SLICES[0].message, 'ای بابا، چه شانس بدی!');
  assert.equal(WHEEL_SLICES[4].message, 'چه شانسی! عالیه، بنازم!');

  const t0 = 1_700_000_000_000;
  const p0 = createInitialProgress('2026-12-19');
  assert.equal(getWheelCooldownRemainingMs(p0, t0), 0);

  const afterSpin = applyWheelPrize(p0, WHEEL_SLICES[4], t0); // +80
  assert.equal(afterSpin.coins, p0.coins + 80);
  assert.equal(afterSpin.lastWheelSpinTimestamp, t0);
  assert.equal(getWheelCooldownRemainingMs(afterSpin, t0 + 1000), WHEEL_COOLDOWN_MS - 1000);
  assert.equal(formatCooldownHMS(WHEEL_COOLDOWN_MS), '05:00:00');
  assert.equal(getWheelCooldownRemainingMs(afterSpin, t0 + WHEEL_COOLDOWN_MS), 0);
});

test('offline missions including reach_level_300 (550 coins) unlock cleanly and pay strictly once', () => {
  assert.equal(MISSIONS.length, 4);
  let p = createInitialProgress('2026-12-19');
  assert.equal(isMissionCompleted(p, 'reach_level_10'), false);
  assert.equal(isMissionCompleted(p, 'rename_profile'), false);
  assert.equal(isMissionCompleted(p, 'reach_level_100'), false);
  assert.equal(isMissionCompleted(p, 'reach_level_300'), false);

  const earlyClaim = claimMissionReward(p, 'reach_level_300');
  assert.equal(earlyClaim.ok, false);

  p = { ...p, profileRenamed: true, highestUnlockedLevel: 300 };
  const c1 = claimMissionReward(p, 'rename_profile');
  assert.equal(c1.ok, true);
  assert.equal(c1.rewardCoins, 20);
  p = c1.progress;

  const dup = claimMissionReward(p, 'rename_profile');
  assert.equal(dup.ok, false);

  const c2 = claimMissionReward(p, 'reach_level_10');
  assert.equal(c2.ok, true);
  assert.equal(c2.rewardCoins, 50);
  p = c2.progress;

  const c300 = claimMissionReward(p, 'reach_level_300');
  assert.equal(c300.ok, true);
  assert.equal(c300.rewardCoins, 550);
  assert.equal(c300.progress.coins, 300 + 20 + 50 + 550);

  const dup300 = claimMissionReward(c300.progress, 'reach_level_300');
  assert.equal(dup300.ok, false);
});

test('CafeBazaar/Myket billing packages match spec and reject duplicate purchase tokens', () => {
  assert.deepEqual(
    COIN_PACKAGES.map((c) => [c.coins, c.priceToman]),
    [
      [100, 3000],
      [300, 9000],
      [500, 16000],
      [800, 23000],
      [1000, 30000],
      [1500, 40000],
    ],
  );

  const p0 = createInitialProgress('2026-12-19');
  const first = applyVerifiedCoinPurchase(p0, COIN_PACKAGES[0], 'tok_abc_123');
  assert.equal(first.ok, true);
  assert.equal(first.progress.coins, p0.coins + 100);

  const dup = applyVerifiedCoinPurchase(first.progress, COIN_PACKAGES[0], 'tok_abc_123');
  assert.equal(dup.ok, false);
  assert.equal(dup.duplicate, true);
  assert.equal(dup.progress.coins, p0.coins + 100);
});

test('row-based letter hints and word hints track Amirza rows accurately', () => {
  const lv27 = getLevelById(27);
  const lp = createEmptyLevelProgress();
  lp.foundWords.push('بهار');

  const hint1 = pickLetterHintCell(lv27, lp);
  assert.ok(hint1, 'Expected an unrevealed letter hint');
  assert.notEqual(hint1.wordNormalized, 'بهار');
  assert.equal(hint1.rowKey, formatRowCellKey(hint1.wordNormalized, hint1.letterIndex));

  const revealed = new Set<string>();
  const sampleWord = 'راه';
  const chars = Array.from(sampleWord);
  for (let i = 0; i < chars.length - 1; i++) {
    revealed.add(formatRowCellKey(sampleWord, i));
  }
  assert.equal(isRowWordFullyRevealed(sampleWord, revealed), false);
  revealed.add(formatRowCellKey(sampleWord, chars.length - 1));
  assert.equal(isRowWordFullyRevealed(sampleWord, revealed), true);

  const target = pickWordHintTarget(lv27, lp);
  assert.ok(target && target !== 'بهار');

  lp.foundWords = lv27.words.map((w) => w.normalized);
  assert.equal(pickLetterHintCell(lv27, lp), null);
  assert.equal(pickWordHintTarget(lv27, lp), null);
});

test('star rating and v1/v2/v3->v4 storage migration support up to 800 levels', () => {
  assert.equal(calculateStars(0), 3);
  assert.equal(calculateStars(1), 3);
  assert.equal(calculateStars(2), 2);
  assert.equal(calculateStars(4), 1);

  const p0 = createInitialProgress('2026-12-19');
  const recovered = sanitizeLoadedProgress({ coins: -50, currentLevel: 999 });
  assert.equal(recovered.coins, p0.coins);
  assert.equal(recovered.currentLevel, 1);

  const migrated = sanitizeLoadedProgress({
    version: 3,
    playerName: 'رضا',
    coins: 420,
    currentLevel: 650,
    highestUnlockedLevel: 720,
    inventory: { letterHints: 2, wordHints: 1, tileErasers: 0 },
    levels: {
      1: {
        completed: true,
        stars: 3,
        bestHintsUsed: 0,
        foundWords: ['بهار', 'ابر', 'بار', 'راه'],
        revealedCells: [],
        extraWordsFound: [],
      },
      650: {
        completed: true,
        stars: 2,
        bestHintsUsed: 2,
        foundWords: [],
        revealedCells: [],
        extraWordsFound: [],
      },
    },
  });
  assert.equal(PROGRESS_VERSION, 5);
  assert.equal(migrated.version, PROGRESS_VERSION);
  assert.equal(migrated.coins, 420);
  assert.equal(migrated.currentLevel, 650);
  assert.equal(migrated.highestUnlockedLevel, 720);
  assert.equal(migrated.profileRenamed, true);
  assert.equal(migrated.inventory.freeLetterHints, 3);
  assert.equal(migrated.inventory.freeWordHints, 3);
  assert.equal(migrated.inventory.letterHints, 2);
  assert.equal(migrated.inventory.wordHints, 1);
  assert.equal(migrated.levels[1]?.completed, true);
  assert.equal(migrated.levels[650]?.completed, true);

  const fromV4 = sanitizeLoadedProgress({
    version: 4,
    coins: 990,
    currentLevel: 400,
    highestUnlockedLevel: 400,
    claimedMissions: ['reach_level_300'],
  });
  assert.equal(fromV4.version, 5);
  assert.equal(fromV4.coins, 990);
  assert.equal(fromV4.claimedMissions.includes('reach_level_300'), true);
});

test('owner auth username and safe release download URL checks work accurately', () => {
  assert.equal(isOwnerUsernameValid('Reza'), true);
  assert.equal(isOwnerUsernameValid(' Reza '), true);
  assert.equal(isOwnerUsernameValid('reza'), false);
  assert.equal(isOwnerUsernameValid('admin'), false);

  assert.equal(isSafeDownloadUrl('/downloads/raz-vazheha.apk'), true);
  assert.equal(isSafeDownloadUrl('https://example.com/raz-vazheha.apk'), true);
  assert.equal(isSafeDownloadUrl('javascript:alert(1)'), false);
  assert.equal(isSafeDownloadUrl('data:text/html,hi'), false);
  assert.equal(isSafeDownloadUrl('//evil.example/a.apk'), false);
  assert.equal(formatArtifactSize(null), 'تولید نشده');
  assert.equal(formatArtifactSize(12 * 1024 * 1024), '12.0 مگابایت');
});

test('salted PBKDF2-SHA256 owner verification accepts only exact creds and returns exact error message', async () => {
  const samplePass = 'UnitTest#Pass2026';
  const credA = await createSaltedOwnerCredential(samplePass, 20_000);
  const credB = await createSaltedOwnerCredential(samplePass, 20_000);

  assert.notEqual(credA.saltHex, credB.saltHex, 'Each credential must use a unique random salt');
  assert.equal(credA.hashHex.length, 64);
  assert.equal(JSON.stringify(credA).includes(samplePass), false, 'Plaintext password must never be stored');

  const ok = await verifyCredentialRecord('Reza', samplePass, credA);
  assert.equal(ok.ok, true);

  const wrongPw = await verifyCredentialRecord('Reza', 'WrongPass#999', credA);
  assert.equal(wrongPw.ok, false);
  assert.equal(wrongPw.error, INVALID_OWNER_CREDS_MSG);
  assert.equal(wrongPw.error, 'نام کاربری یا رمز عبور اشتباه است');

  const wrongUser = await verifyCredentialRecord('reza', samplePass, credA);
  assert.equal(wrongUser.ok, false);
  assert.equal(wrongUser.error, 'نام کاربری یا رمز عبور اشتباه است');

  const emptyCred = await verifyCredentialRecord('Reza', samplePass, null);
  assert.equal(emptyCred.ok, false);
  assert.equal(emptyCred.error, 'نام کاربری یا رمز عبور اشتباه است');
});



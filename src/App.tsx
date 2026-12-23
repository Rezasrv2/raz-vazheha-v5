import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { GameplayScreen } from './components/GameplayScreen';
import { HomeScreen } from './components/HomeScreen';
import { MapScreen } from './components/MapScreen';
import {
  ExtraWordsModal,
  LevelCompleteModal,
  PauseModal,
} from './components/Modals';
import {
  HelpScreen,
  ProfileScreen,
  SettingsScreen,
} from './components/SettingsHelpProfile';
import { MissionsScreen } from './components/MissionsScreen';
import { OwnerLoginScreen, OwnerPanelScreen } from './components/OwnerPanel';
import { ShopScreen } from './components/ShopScreen';
import { FloatingPetals, GameToast, ToastMessage } from './components/ui/PersianChrome';
import { WheelScreen } from './components/WheelScreen';
import { audioEngine } from './game/audio';
import { COIN_PACKAGES } from './game/coinPackages';
import {
  consumeBazaarPurchase,
  getCoinPackageForBazaarPurchase,
  getPendingBazaarCoinPurchases,
  purchaseBazaarCoinPackage,
} from './game/bazaarBilling';
import type { PurchaseInfo } from 'capacitor-poolakey';
import { getLevelById, TOTAL_LEVELS } from './game/levels';
import { toPersianDigits } from './game/persian';
import {
  appendCoinTransaction,
  applyPurchase,
  applyWheelPrize,
  calculateStars,
  claimMissionReward,
  consumeHint,
  createEmptyLevelProgress,
  evaluateSubmittedWord,
  formatRowCellKey,
  getStageRewardCoins,
  getTotalLetterHints,
  getTotalWordHints,
  isRowWordFullyRevealed,
  pickLetterHintCell,
  pickWordHintTarget,
} from './game/rules';
import { clearProgress, loadProgress, saveProgress } from './game/storage';
import { GameScreen, MissionDef, PlayerProgress, WheelSlice } from './game/types';

import desktopAmbientBg from './assets/images/persian_home_bg_1797676044063.jpg';
import gameplayPreloadBg from './assets/images/persian_gameplay_bg_1797676042909.jpg';
import guidePreloadChar from './assets/images/persian_guide_char_1797676044219.jpg';
import mapPreloadBg from './assets/images/persian_map_bg_1797676043417.jpg';

export default function App() {
  const [initialProgress] = useState<PlayerProgress>(() => loadProgress());
  const [progress, setProgress] = useState<PlayerProgress>(initialProgress);
  const [coinPurchaseLoadingId, setCoinPurchaseLoadingId] = useState<string | null>(null);
  const [screen, setScreen] = useState<GameScreen>('home');
  const [activeLevelId, setActiveLevelId] = useState<number>(initialProgress.currentLevel);
  const [previousScreen, setPreviousScreen] = useState<GameScreen>('home');

  // Preload and warm-decode all bundled offline images on startup so transitions never flash
  useEffect(() => {
    const sources = [desktopAmbientBg, guidePreloadChar, gameplayPreloadBg, mapPreloadBg];
    sources.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, []);

  // Active gameplay UI states
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'success' | 'extra' | 'error'>('idle');
  const [justRevealedWord, setJustRevealedWord] = useState<string | null>(null);
  const [justHintedCellKey, setJustHintedCellKey] = useState<string | null>(null);
  const [hintsUsedThisRun, setHintsUsedThisRun] = useState<number>(0);

  // Modals
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showExtraModal, setShowExtraModal] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Android system Back opens an in-game confirmation instead of closing immediately.
  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return;

    let isActive = true;
    let backButtonHandle: { remove: () => Promise<void> } | undefined;

    CapacitorApp.addListener('backButton', () => {
      setShowExitConfirm(true);
    }).then((handle) => {
      if (isActive) backButtonHandle = handle;
      else void handle.remove();
    });

    return () => {
      isActive = false;
      if (backButtonHandle) void backButtonHandle.remove();
    };
  }, []);
  const [completedSnapshot, setCompletedSnapshot] = useState<{
    levelId: number;
    stars: number;
    rewardCoins: number;
    totalCoins: number;
    wordsFoundCount: number;
    extraWordsCount: number;
  } | null>(null);

  // Toast notifications
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const activeLevel = useMemo(() => getLevelById(activeLevelId), [activeLevelId]);
  const activeLevelProgress = progress.levels[activeLevelId] ?? createEmptyLevelProgress();

  // Display order of letters on the wheel (shuffle never mutates level answers!)
  const [wheelLetters, setWheelLetters] = useState<string[]>(() =>
    [...getLevelById(initialProgress.currentLevel).letters],
  );
  useEffect(() => {
    setWheelLetters([...activeLevel.letters]);
  }, [activeLevel]);

  // Persist every progress update immediately for 100% offline durability
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Configure procedural Persian audio engine whenever settings change
  useEffect(() => {
    audioEngine.configure(progress.settings.musicEnabled, progress.settings.sfxEnabled);
  }, [progress.settings.musicEnabled, progress.settings.sfxEnabled]);

  // Mirror high-level game state to body[data-state]
  useEffect(() => {
    if (screen === 'home') {
      document.body.dataset.state = 'title';
    } else if (screen === 'playing') {
      if (completedSnapshot) document.body.dataset.state = 'gameover';
      else if (showPauseModal || showExtraModal) {
        document.body.dataset.state = 'paused';
      } else {
        document.body.dataset.state = 'playing';
      }
    } else {
      document.body.dataset.state = screen;
    }
  }, [screen, completedSnapshot, showPauseModal, showExtraModal]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const unlockAudio = useCallback(() => {
    audioEngine.unlockAndStartMusic();
  }, []);

  const navigateTo = useCallback(
    (next: GameScreen) => {
      unlockAudio();
      audioEngine.playClick();
      setPreviousScreen(screen);
      setShowPauseModal(false);
      setShowExtraModal(false);
      setCompletedSnapshot(null);
      setSelectedIndices([]);
      setScreen(next);
    },
    [screen, unlockAudio],
  );

  const openLevel = useCallback(
    (levelId: number) => {
      unlockAudio();
      audioEngine.playClick();
      const clamped = Math.max(1, Math.min(TOTAL_LEVELS, levelId));
      setActiveLevelId(clamped);
      setSelectedIndices([]);
      setFeedbackState('idle');
      setJustRevealedWord(null);
      setJustHintedCellKey(null);
      setHintsUsedThisRun(0);
      setCompletedSnapshot(null);
      setShowPauseModal(false);
      setShowExtraModal(false);
      setProgress((prev) => ({ ...prev, currentLevel: clamped }));
      setScreen('playing');
    },
    [unlockAudio],
  );

  const startFromHome = useCallback(() => {
    openLevel(progress.currentLevel);
  }, [openLevel, progress.currentLevel]);

  const completeLevelWithProgress = useCallback(
    (
      prev: PlayerProgress,
      levelId: number,
      nextFoundWords: string[],
      nextRevealedCells: string[],
      nextExtraWords: string[],
      hintsUsed: number,
      extraCoinEarned: number,
      extraXpEarned: number,
    ): { updated: PlayerProgress; snapshot: NonNullable<typeof completedSnapshot> } => {
      const lv = getLevelById(levelId);
      const stars = calculateStars(hintsUsed);
      const prevLv = prev.levels[levelId] ?? createEmptyLevelProgress();
      // Exact 25 coins (1..500) or 75 coins (501..800) on FIRST completion only; replaying grants 0!
      const isFirstCompletion = !prevLv.completed;
      const stageReward = isFirstCompletion ? getStageRewardCoins(levelId) : 0;
      const totalEarned = extraCoinEarned + stageReward;
      const totalNewCoins = prev.coins + totalEarned;
      const nextHighest = Math.min(TOTAL_LEVELS, Math.max(prev.highestUnlockedLevel, levelId + 1));

      const nextHistory =
        stageReward > 0
          ? appendCoinTransaction(
              prev.coinHistory,
              stageReward,
              `تکمیل مرحله ${toPersianDigits(lv.id)}`,
              'level',
            )
          : prev.coinHistory;

      const updated: PlayerProgress = {
        ...prev,
        coins: totalNewCoins,
        xp: prev.xp + extraXpEarned + (isFirstCompletion ? 40 : 10),
        highestUnlockedLevel: nextHighest,
        currentLevel: levelId < TOTAL_LEVELS ? levelId + 1 : levelId,
        totalWordsFound: prev.totalWordsFound + 1,
        coinHistory: nextHistory,
        levels: {
          ...prev.levels,
          [levelId]: {
            completed: true,
            stars: Math.max(prevLv.stars, stars),
            bestHintsUsed: Math.min(prevLv.bestHintsUsed, hintsUsed),
            foundWords: nextFoundWords,
            revealedCells: nextRevealedCells,
            extraWordsFound: nextExtraWords,
          },
        },
      };

      return {
        updated,
        snapshot: {
          levelId,
          stars,
          rewardCoins: totalEarned,
          totalCoins: totalNewCoins,
          wordsFoundCount: nextFoundWords.length,
          extraWordsCount: nextExtraWords.length,
        },
      };
    },
    [],
  );

  const previewWord = useMemo(
    () => selectedIndices.map((idx) => wheelLetters[idx] ?? '').join(''),
    [selectedIndices, wheelLetters],
  );

  const handleShuffleWheel = useCallback(() => {
    unlockAudio();
    audioEngine.playShuffle();
    setSelectedIndices([]);
    setWheelLetters((prev) => {
      if (prev.length <= 1) return prev;
      const copy = [...prev];
      // Fisher-Yates shuffle guaranteed to change display order whenever possible
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      if (copy.join('') === prev.join('')) {
        const first = copy.shift()!;
        copy.push(first);
      }
      return copy;
    });
  }, [unlockAudio]);

  const handleSubmitWord = useCallback(
    (indices: number[]) => {
      if (indices.length < 2 || completedSnapshot) {
        setSelectedIndices([]);
        return;
      }
      unlockAudio();
      const rawWord = indices.map((idx) => wheelLetters[idx] ?? '').join('');
      const lvProg = progress.levels[activeLevelId] ?? createEmptyLevelProgress();
      const outcome = evaluateSubmittedWord(rawWord, activeLevel, lvProg);

      if (outcome.kind === 'target_found') {
        audioEngine.playWordCorrect();
        setFeedbackState('success');
        setJustRevealedWord(outcome.word);

        // Also mark any words whose cells are now all revealed
        const nextFound = [...lvProg.foundWords, outcome.word];
        const revealedSet = new Set(lvProg.revealedCells);

        if (outcome.completedLevel || nextFound.length >= activeLevel.words.length) {
          const { updated, snapshot } = completeLevelWithProgress(
            progress,
            activeLevelId,
            nextFound,
            Array.from(revealedSet),
            lvProg.extraWordsFound,
            hintsUsedThisRun,
            outcome.coinReward,
            25,
          );
          setProgress(updated);
          window.setTimeout(() => {
            audioEngine.playLevelComplete();
            if (activeLevelId % 50 === 0 && activeLevelId < TOTAL_LEVELS) {
              window.setTimeout(() => audioEngine.playRegionUnlock(), 420);
            }
            setCompletedSnapshot(snapshot);
            setSelectedIndices([]);
            setFeedbackState('idle');
          }, 480);
        } else {
          setProgress((prev) => ({
            ...prev,
            coins: prev.coins + outcome.coinReward,
            xp: prev.xp + 15,
            totalWordsFound: prev.totalWordsFound + 1,
            levels: {
              ...prev.levels,
              [activeLevelId]: {
                ...lvProg,
                foundWords: nextFound,
              },
            },
          }));
          showToast(`آفرین! «${outcome.word}» پیدا شد`, 'success');
          window.setTimeout(() => {
            setSelectedIndices([]);
            setFeedbackState('idle');
            setJustRevealedWord(null);
          }, 340);
        }
        return;
      }

      if (outcome.kind === 'extra_found') {
        audioEngine.playExtraWord();
        if (outcome.coinReward > 0) audioEngine.playCoin();
        setFeedbackState('extra');
        setProgress((prev) => {
          const curr = prev.levels[activeLevelId] ?? createEmptyLevelProgress();
          return {
            ...prev,
            coins: prev.coins + outcome.coinReward,
            xp: prev.xp + 10,
            totalExtraWords: prev.totalExtraWords + 1,
            coinHistory:
              outcome.coinReward > 0
                ? appendCoinTransaction(
                    prev.coinHistory,
                    outcome.coinReward,
                    `کلمه اضافی: «${outcome.word}»`,
                    'extra',
                  )
                : prev.coinHistory,
            levels: {
              ...prev.levels,
              [activeLevelId]: {
                ...curr,
                extraWordsFound: [...curr.extraWordsFound, outcome.word],
              },
            },
          };
        });
        showToast(
          outcome.coinReward > 0
            ? `کلمه اضافی «${outcome.word}» (${toPersianDigits(outcome.coinReward)} سکه)`
            : `کلمه اضافی! «${outcome.word}» ثبت شد`,
          'bonus',
        );
        window.setTimeout(() => {
          setSelectedIndices([]);
          setFeedbackState('idle');
        }, 360);
        return;
      }

      if (outcome.kind === 'already_found' || outcome.kind === 'extra_already_found') {
        audioEngine.playClick();
        setFeedbackState('idle');
        showToast('این کلمه قبلاً پیدا شده است', 'info');
        setSelectedIndices([]);
        return;
      }

      // Invalid word: soft shake + clean reset without freezing
      audioEngine.playWordWrong();
      setFeedbackState('error');
      window.setTimeout(() => {
        setSelectedIndices([]);
        setFeedbackState('idle');
      }, 340);
    },
    [
      activeLevel,
      activeLevelId,
      completedSnapshot,
      completeLevelWithProgress,
      hintsUsedThisRun,
      progress,
      showToast,
      unlockAudio,
      wheelLetters,
    ],
  );

  // Use 1-letter hint (priority: Free -> Purchased -> Coins)
  const handleUseLetterHint = useCallback(() => {
    unlockAudio();
    const lvProg = progress.levels[activeLevelId] ?? createEmptyLevelProgress();
    const target = pickLetterHintCell(activeLevel, lvProg);
    if (!target) {
      showToast('تمام حروف این مرحله آشکار شده‌اند!', 'info');
      return;
    }

    const spent = consumeHint(progress, 'letter');
    if (!spent.ok) {
      audioEngine.playWordWrong();
      showToast(spent.error ?? 'سکه کافی ندارید!', 'error');
      return;
    }

    audioEngine.playHint();
    const key = target.rowKey;
    const nextRevealed = Array.from(new Set([...lvProg.revealedCells, key]));
    const revealedSet = new Set(nextRevealed);

    const newlyCompletedWords: string[] = [];
    for (const w of activeLevel.words) {
      if (
        !lvProg.foundWords.includes(w.normalized) &&
        isRowWordFullyRevealed(w.normalized, revealedSet)
      ) {
        newlyCompletedWords.push(w.normalized);
      }
    }
    const nextFound = [...lvProg.foundWords, ...newlyCompletedWords];
    const nextHintsRun = hintsUsedThisRun + 1;
    setHintsUsedThisRun(nextHintsRun);
    setJustHintedCellKey(key);

    if (nextFound.length >= activeLevel.words.length) {
      const { updated, snapshot } = completeLevelWithProgress(
        spent.progress,
        activeLevelId,
        nextFound,
        nextRevealed,
        lvProg.extraWordsFound,
        nextHintsRun,
        0,
        15,
      );
      setProgress(updated);
      window.setTimeout(() => {
        audioEngine.playLevelComplete();
        setCompletedSnapshot(snapshot);
      }, 450);
    } else {
      setProgress({
        ...spent.progress,
        totalWordsFound: spent.progress.totalWordsFound + newlyCompletedWords.length,
        levels: {
          ...spent.progress.levels,
          [activeLevelId]: {
            ...lvProg,
            foundWords: nextFound,
            revealedCells: nextRevealed,
          },
        },
      });
      showToast(`حرف «${target.letter}» آشکار شد!`, 'info');
    }
  }, [
    activeLevel,
    activeLevelId,
    completeLevelWithProgress,
    hintsUsedThisRun,
    progress,
    showToast,
    unlockAudio,
  ]);

  // Use Full-Word Hint (priority: Free -> Purchased -> Coins)
  const handleUseWordHint = useCallback(() => {
    unlockAudio();
    const lvProg = progress.levels[activeLevelId] ?? createEmptyLevelProgress();
    const targetWord = pickWordHintTarget(activeLevel, lvProg);
    if (!targetWord) {
      showToast('تمام کلمات پیدا شده‌اند!', 'info');
      return;
    }

    const spent = consumeHint(progress, 'word');
    if (!spent.ok) {
      audioEngine.playWordWrong();
      showToast(spent.error ?? 'سکه کافی ندارید!', 'error');
      return;
    }

    audioEngine.playHint();
    audioEngine.playWordCorrect();

    const revealedSet = new Set(lvProg.revealedCells);
    const chars = Array.from(targetWord);
    for (let i = 0; i < chars.length; i++) {
      revealedSet.add(formatRowCellKey(targetWord, i));
    }

    const nextFound = [...lvProg.foundWords, targetWord];
    const nextHintsRun = hintsUsedThisRun + 1;
    setHintsUsedThisRun(nextHintsRun);
    setJustRevealedWord(targetWord);

    if (nextFound.length >= activeLevel.words.length) {
      const { updated, snapshot } = completeLevelWithProgress(
        spent.progress,
        activeLevelId,
        nextFound,
        Array.from(revealedSet),
        lvProg.extraWordsFound,
        nextHintsRun,
        0,
        20,
      );
      setProgress(updated);
      window.setTimeout(() => {
        audioEngine.playLevelComplete();
        setCompletedSnapshot(snapshot);
      }, 450);
    } else {
      setProgress({
        ...spent.progress,
        totalWordsFound: spent.progress.totalWordsFound + 1,
        levels: {
          ...spent.progress.levels,
          [activeLevelId]: {
            ...lvProg,
            foundWords: nextFound,
            revealedCells: Array.from(revealedSet),
          },
        },
      });
      showToast(`کلمه «${targetWord}» آشکار شد!`, 'success');
    }
  }, [
    activeLevel,
    activeLevelId,
    completeLevelWithProgress,
    hintsUsedThisRun,
    progress,
    showToast,
    unlockAudio,
  ]);

  const handleRestartLevel = useCallback(() => {
    setProgress((prev) => {
      const existing = prev.levels[activeLevelId];
      return {
        ...prev,
        levels: {
          ...prev.levels,
          [activeLevelId]: {
            ...createEmptyLevelProgress(),
            completed: existing?.completed ?? false,
            stars: existing?.stars ?? 0,
            bestHintsUsed: existing?.bestHintsUsed ?? 99,
          },
        },
      };
    });
    setSelectedIndices([]);
    setHintsUsedThisRun(0);
    setShowPauseModal(false);
    setCompletedSnapshot(null);
    showToast('مرحله از نو آغاز شد', 'info');
  }, [activeLevelId, showToast]);

  const handleBuyItem = useCallback(
    (itemId: string) => {
      const res = applyPurchase(progress, itemId);
      if (!res.ok) {
        audioEngine.playWordWrong();
        showToast(res.error ?? 'سکه کافی ندارید!', 'error');
        return;
      }
      audioEngine.playCoin();
      setProgress(res.progress);
      showToast('خرید با موفقیت انجام شد!', 'success');
    },
    [progress, showToast],
  );


  // Credit only verified Bazaar purchases. Save the purchase token with the balance
  // before consumption, so an interrupted consume can be retried without double credit.
  const applyVerifiedBazaarPurchase = useCallback(async (purchase: PurchaseInfo): Promise<boolean> => {
    const coinPackage = getCoinPackageForBazaarPurchase(purchase);
    const purchaseToken = purchase?.purchaseToken?.trim();
    if (!coinPackage || !purchaseToken) {
      throw new Error('اطلاعات خرید کافه‌بازار معتبر نیست.');
    }

    const currentProgress = loadProgress();
    const alreadyCredited = currentProgress.bazaarPurchaseTokens.includes(purchaseToken);

    if (!alreadyCredited) {
      const updatedProgress: PlayerProgress = {
        ...currentProgress,
        coins: currentProgress.coins + coinPackage.coins,
        coinHistory: appendCoinTransaction(
          currentProgress.coinHistory,
          coinPackage.coins,
          `خرید بسته ${toPersianDigits(coinPackage.coins)} سکه از کافه‌بازار`,
          'shop',
        ),
        bazaarPurchaseTokens: [...currentProgress.bazaarPurchaseTokens, purchaseToken].slice(-2000),
      };
      saveProgress(updatedProgress);
      setProgress(updatedProgress);
      audioEngine.playCoin();
    }

    try {
      await consumeBazaarPurchase(purchaseToken);
    } catch {
      // The unconsumed purchase is checked again on the next purchase attempt.
    }

    return !alreadyCredited;
  }, []);

  const handleBuyCoinPackage = useCallback(async (productId: string) => {
    if (Capacitor.getPlatform() !== 'android') {
      showToast('خرید سکه فقط در نسخه اندرویدی بازی امکان‌پذیر است.', 'info');
      return;
    }

    const selectedPackage = COIN_PACKAGES.find((item) => item.id === productId);
    if (!selectedPackage || coinPurchaseLoadingId !== null) return;

    setCoinPurchaseLoadingId(productId);
    try {
      const pendingPurchases = await getPendingBazaarCoinPurchases();
      for (const pendingPurchase of pendingPurchases) {
        await applyVerifiedBazaarPurchase(pendingPurchase);
      }

      const purchase = await purchaseBazaarCoinPackage(productId);
      const credited = await applyVerifiedBazaarPurchase(purchase);
      if (credited) {
        showToast(`${toPersianDigits(selectedPackage.coins)} سکه با موفقیت به بازی اضافه شد.`, 'success');
      } else {
        showToast('این خرید قبلاً ثبت شده بود؛ سکه دوباره اضافه نشد.', 'info');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
      if (message.includes('cancel')) {
        showToast('خرید لغو شد.', 'info');
      } else {
        showToast('پرداخت انجام نشد. اتصال اینترنت و نصب بودن کافه‌بازار را بررسی کنید و دوباره تلاش کنید.', 'error');
      }
    } finally {
      setCoinPurchaseLoadingId(null);
    }
  }, [applyVerifiedBazaarPurchase, coinPurchaseLoadingId, showToast]);

  const handleClaimMission = useCallback(
    (missionId: MissionDef['id']) => {
      const res = claimMissionReward(progress, missionId);
      if (!res.ok) {
        showToast(res.error ?? 'امکان دریافت پاداش وجود ندارد', 'info');
        return;
      }
      audioEngine.playRewardClaim();
      setProgress(res.progress);
      showToast(`پاداش مأموریت دریافت شد: ${toPersianDigits(res.rewardCoins)} سکه`, 'bonus');
    },
    [progress, showToast],
  );

  const handleWheelWin = useCallback(
    (slice: WheelSlice, nowMs: number) => {
      setProgress((prev) => applyWheelPrize(prev, slice, nowMs));
      showToast(slice.message, slice.amount > 0 ? 'bonus' : 'info');
    },
    [showToast],
  );

  // Global keyboard shortcuts (Enter/Space on Title, Escape/P for Pause, Enter to submit, Backspace to undo)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (screen === 'home' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startFromHome();
        return;
      }

      if (screen === 'playing') {
        if (completedSnapshot && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          openLevel(completedSnapshot.levelId < TOTAL_LEVELS ? completedSnapshot.levelId + 1 : 1);
          return;
        }
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          if (showExtraModal) setShowExtraModal(false);
          else setShowPauseModal((v) => !v);
          return;
        }
        if (e.key === 'Enter' && selectedIndices.length >= 2) {
          e.preventDefault();
          handleSubmitWord(selectedIndices);
          return;
        }
        if (e.key === 'Backspace' && selectedIndices.length > 0) {
          e.preventDefault();
          setSelectedIndices((prev) => prev.slice(0, -1));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    completedSnapshot,
    showExtraModal,
    selectedIndices,
    startFromHome,
    openLevel,
    handleSubmitWord,
  ]);

  return (
    <div
      className="relative w-full h-dvh flex items-center justify-center overflow-hidden bg-[#041d26]"
      dir="rtl"
    >
      {/* Full-bleed atmospheric Persian garden sanctuary backdrop for wide desktop viewports */}
      <img
        src={desktopAmbientBg}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="hidden sm:block absolute inset-0 w-full h-full object-cover scale-105 opacity-35 blur-[2px] pointer-events-none"
      />
      <div className="hidden sm:block absolute inset-0 bg-gradient-to-br from-[#04232c]/80 via-[#052a36]/55 to-[#1a0f07]/80 pointer-events-none" />

      {/* Centered Portrait Game Viewport (100% fullscreen on mobile; ornate gold-framed on desktop) */}
      <main
        className="relative z-10 w-full h-full sm:w-[440px] sm:h-[92dvh] sm:max-h-[860px] sm:rounded-[34px] overflow-hidden sm:border-[3px] sm:border-amber-300/90 sm:shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        style={{ backgroundColor: '#062b38' }}
      >
        <FloatingPetals enabled={progress.settings.richBackground} />

        {screen === 'home' && (
          <HomeScreen
            progress={progress}
            onStartPlay={startFromHome}
            onNavigate={navigateTo}
            onOpenOwnerLogin={() => navigateTo('owner_login')}
          />
        )}

        {screen === 'playing' && (
          <GameplayScreen
            level={activeLevel}
            wheelLetters={wheelLetters}
            levelProgress={activeLevelProgress}
            coins={progress.coins}
            hintInventoryCount={getTotalLetterHints(progress)}
            wordHintInventoryCount={getTotalWordHints(progress)}
            selectedIndices={selectedIndices}
            previewWord={previewWord}
            feedbackState={feedbackState}
            justRevealedWord={justRevealedWord}
            justHintedCellKey={justHintedCellKey}
            hintsUsedThisRun={hintsUsedThisRun}
            richBackground={progress.settings.richBackground}
            onSelectionChange={setSelectedIndices}
            onSubmitWord={handleSubmitWord}
            onShuffleWheel={handleShuffleWheel}
            onUseLetterHint={handleUseLetterHint}
            onUseWordHint={handleUseWordHint}
            onOpenPause={() => {
              audioEngine.playClick();
              setShowPauseModal(true);
            }}
            onOpenShop={() => navigateTo('shop')}
            onOpenExtraWords={() => setShowExtraModal(true)}
          />
        )}

        {screen === 'map' && (
          <MapScreen
            progress={progress}
            onSelectLevel={openLevel}
            onBack={() => navigateTo('home')}
          />
        )}

        {screen === 'shop' && (
          <ShopScreen
            progress={progress}
            onBuyItem={handleBuyItem}
            onBuyCoinPackage={handleBuyCoinPackage}
            coinPurchaseLoadingId={coinPurchaseLoadingId}
            canPurchaseCoins={Capacitor.getPlatform() === 'android'}
            onBack={() => navigateTo(previousScreen === 'playing' ? 'playing' : 'home')}
          />
        )}

        {screen === 'missions' && (
          <MissionsScreen
            progress={progress}
            onClaimMission={handleClaimMission}
            onOpenProfile={() => navigateTo('profile')}
            onBack={() => navigateTo('home')}
          />
        )}

        {screen === 'wheel' && (
          <WheelScreen
            progress={progress}
            onSpinWin={handleWheelWin}
            onBack={() => navigateTo('home')}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            progress={progress}
            onUpdateSettings={(patch) => {
              setProgress((prev) => ({
                ...prev,
                settings: { ...prev.settings, ...patch },
              }));
            }}
            onNavigate={navigateTo}
            onResetProgress={() => {
              const fresh = clearProgress();
              setProgress(fresh);
              setActiveLevelId(1);
              showToast('پیشرفت‌ها بازنشانی شد', 'info');
            }}
            onBack={() => navigateTo('home')}
          />
        )}

        {screen === 'help' && (
          <HelpScreen onStart={startFromHome} onBack={() => navigateTo('home')} />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            progress={progress}
            onUpdateProfile={(name, avatarId) => {
              const trimmed = name.trim() || 'واژه‌پژوه';
              setProgress((prev) => ({
                ...prev,
                playerName: trimmed,
                avatarId,
                profileRenamed:
                  prev.profileRenamed || (trimmed !== prev.playerName && trimmed !== 'واژه‌پژوه'),
              }));
              showToast('پروفایل ذخیره شد', 'success');
            }}
            onClaimAchievement={(id, rewardCoins) => {
              audioEngine.playRewardClaim();
              setProgress((prev) => ({
                ...prev,
                coins: prev.coins + rewardCoins,
                claimedAchievements: [...prev.claimedAchievements, id],
                coinHistory: appendCoinTransaction(
                  prev.coinHistory,
                  rewardCoins,
                  'پاداش دستاورد',
                  'mission',
                ),
              }));
              showToast(`جایزه دستاورد دریافت شد: ${toPersianDigits(rewardCoins)} سکه`, 'bonus');
            }}
            onBack={() => navigateTo('home')}
          />
        )}

        {screen === 'owner_login' && (
          <OwnerLoginScreen
            onAuthenticated={() => navigateTo('owner_panel')}
            onBack={() => navigateTo('home')}
          />
        )}

        {screen === 'owner_panel' && (
          <OwnerPanelScreen onExit={() => navigateTo('home')} />
        )}

        {/* Modals */}
        {showPauseModal && screen === 'playing' && (
          <PauseModal
            levelId={activeLevelId}
            musicEnabled={progress.settings.musicEnabled}
            sfxEnabled={progress.settings.sfxEnabled}
            onToggleMusic={() =>
              setProgress((prev) => ({
                ...prev,
                settings: { ...prev.settings, musicEnabled: !prev.settings.musicEnabled },
              }))
            }
            onToggleSfx={() =>
              setProgress((prev) => ({
                ...prev,
                settings: { ...prev.settings, sfxEnabled: !prev.settings.sfxEnabled },
              }))
            }
            onResume={() => setShowPauseModal(false)}
            onRestart={handleRestartLevel}
            onOpenMap={() => navigateTo('map')}
            onGoHome={() => navigateTo('home')}
          />
        )}

        {showExtraModal && screen === 'playing' && (
          <ExtraWordsModal
            words={activeLevelProgress.extraWordsFound}
            onClose={() => setShowExtraModal(false)}
          />
        )}

        {completedSnapshot && screen === 'playing' && (
          <LevelCompleteModal
            levelId={completedSnapshot.levelId}
            stars={completedSnapshot.stars}
            rewardCoins={completedSnapshot.rewardCoins}
            totalCoins={completedSnapshot.totalCoins}
            wordsFoundCount={completedSnapshot.wordsFoundCount}
            extraWordsCount={completedSnapshot.extraWordsCount}
            hasNextLevel={completedSnapshot.levelId < TOTAL_LEVELS}
            onNextLevel={() =>
              openLevel(
                completedSnapshot.levelId < TOTAL_LEVELS ? completedSnapshot.levelId + 1 : 1,
              )
            }
            onOpenMap={() => navigateTo('map')}
          />
        )}
        {showExitConfirm && (
          <div
            className="absolute inset-0 z-[100] flex items-center justify-center bg-black/75 px-5 py-6 backdrop-blur-sm"
            role="presentation"
            onClick={() => setShowExitConfirm(false)}
          >
            <section
              dir="rtl"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="exit-confirm-title"
              aria-describedby="exit-confirm-description"
              className="w-full max-w-[340px] rounded-[26px] border-[3px] border-amber-300 bg-gradient-to-b from-[#126071] via-[#08404d] to-[#052832] p-5 text-center shadow-[0_20px_60px_rgba(0,0,0,0.7)]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-200 bg-amber-400/15 text-3xl">
                <span aria-hidden="true">؟</span>
              </div>
              <h2 id="exit-confirm-title" className="font-display text-2xl text-amber-200">
                خروج از بازی
              </h2>
              <p id="exit-confirm-description" className="mt-3 text-sm leading-7 text-white/90">
                آیا مطمئنی می‌خواهی از بازی خارج شوی؟
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="btn-emerald min-h-12 rounded-xl px-4 font-display text-base text-white"
                  onClick={() => {
                    setShowExitConfirm(false);
                    if (Capacitor.getPlatform() === 'android') {
                      void CapacitorApp.exitApp();
                    }
                  }}
                >
                  بله، خروج
                </button>
                <button
                  type="button"
                  autoFocus
                  className="btn-gold min-h-12 rounded-xl px-4 font-display text-base text-[#422006]"
                  onClick={() => setShowExitConfirm(false)}
                >
                  خیر، ادامه بازی
                </button>
              </div>
            </section>
          </div>
        )}
        <GameToast toast={toast} />
      </main>
    </div>
  );
}

import { Capacitor, registerPlugin } from '@capacitor/core';
import { CoinPackage, PlayerProgress } from './types';

/**
 * Five Myket consumable coin products.
 * Prices are displayed in Toman; the corresponding Myket panel prices are in Rial.
 */
export const COIN_PACKAGES: CoinPackage[] = [
  { id: 'coins_300', coins: 300, priceToman: 9000, priceLabel: '۹٬۰۰۰ تومان' },
  { id: 'coins_500', coins: 500, priceToman: 16000, priceLabel: '۱۶٬۰۰۰ تومان', badge: 'محبوب' },
  { id: 'coins_800', coins: 800, priceToman: 23000, priceLabel: '۲۳٬۰۰۰ تومان' },
  { id: 'coins_1000', coins: 1000, priceToman: 30000, priceLabel: '۳۰٬۰۰۰ تومان', badge: 'صرفه‌جویی' },
  { id: 'coins_1500', coins: 1500, priceToman: 40000, priceLabel: '۴۰٬۰۰۰ تومان', badge: 'بهترین ارزش' },
];

interface MyketPendingPurchase {
  sku: string;
  purchaseToken: string;
}

interface MyketBillingPlugin {
  purchaseSku(options: { sku: string }): Promise<{ sku: string; purchaseToken: string }>;
  restorePendingPurchases(): Promise<{ purchases: MyketPendingPurchase[] }>;
  consumePurchase(options: {
    sku: string;
    purchaseToken: string;
  }): Promise<{ consumed: boolean; alreadyConsumed?: boolean }>;
  isInternetAvailable(): Promise<{ connected: boolean }>;
  openInternetSettings(): Promise<{ connected: boolean }>;
}

const MyketBilling = registerPlugin<MyketBillingPlugin>('MyketBilling');

export type BillingResult =
  | { status: 'success'; purchaseToken: string; store: 'myket' }
  | { status: 'unavailable'; message: string }
  | { status: 'offline'; message: string }
  | { status: 'failed'; message: string };

export async function requestCoinPackagePurchase(pkg: CoinPackage): Promise<BillingResult> {
  if (Capacitor.getPlatform() !== 'android') {
    return {
      status: 'unavailable',
      message:
        'خرید واقعی فقط در نسخه اندرویدی نصب‌شده از مایکت فعال است. نسخه وب و حالت آفلاین بازی بدون پرداخت قابل استفاده‌اند.',
    };
  }

  try {
    const network = await MyketBilling.isInternetAvailable();
    if (!network.connected) {
      return {
        status: 'offline',
        message: 'برای خرید بسته سکه، ابتدا اینترنت گوشی را روشن کن.',
      };
    }

    const result = await MyketBilling.purchaseSku({ sku: pkg.id });
    if (result.sku === pkg.id && result.purchaseToken?.trim()) {
      return { status: 'success', purchaseToken: result.purchaseToken, store: 'myket' };
    }
    return { status: 'failed', message: 'مایکت اطلاعات معتبر خرید را برنگرداند.' };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'پرداخت در مایکت ناموفق بود.';
    return { status: 'failed', message };
  }
}

/**
 * Opens Android internet settings and resumes only after the user returns.
 * The native plugin verifies connectivity and refreshes Myket billing first.
 */
export async function openInternetSettingsAndWait(): Promise<boolean> {
  if (Capacitor.getPlatform() !== 'android') return false;
  const result = await MyketBilling.openInternetSettings();
  return result.connected === true;
}

/** Returns Myket's verified, still-unconsumed products after an interrupted app run. */
export async function restorePendingMyketPurchases(): Promise<MyketPendingPurchase[]> {
  if (Capacitor.getPlatform() !== 'android') return [];
  const result = await MyketBilling.restorePendingPurchases();
  if (!Array.isArray(result.purchases)) return [];

  return result.purchases.filter(
    (purchase) =>
      typeof purchase?.sku === 'string' &&
      typeof purchase?.purchaseToken === 'string' &&
      purchase.purchaseToken.trim().length > 0,
  );
}

/** Acknowledge the consumable after its coin grant has been saved locally. */
export async function consumeMyketPurchase(sku: string, purchaseToken: string): Promise<void> {
  if (Capacitor.getPlatform() !== 'android') {
    throw new Error('Myket billing is available only in the Android app.');
  }
  await MyketBilling.consumePurchase({ sku, purchaseToken });
}

/** Credits a verified native Myket purchase strictly once per purchaseToken. */
export function applyVerifiedCoinPurchase(
  progress: PlayerProgress,
  pkg: CoinPackage,
  purchaseToken: string,
  nowMs: number = Date.now(),
): { ok: boolean; duplicate?: boolean; progress: PlayerProgress } {
  const cleanToken = purchaseToken.trim();
  if (!cleanToken) return { ok: false, progress };
  if (progress.processedPurchaseTokens.includes(cleanToken)) {
    return { ok: false, duplicate: true, progress };
  }

  const nextHistory = [
    {
      id: `iap-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowMs,
      amount: pkg.coins,
      reason: `خرید بسته ${pkg.coins.toLocaleString('fa-IR')} سکه`,
      category: 'shop' as const,
    },
    ...progress.coinHistory,
  ].slice(0, 80);

  return {
    ok: true,
    progress: {
      ...progress,
      coins: progress.coins + pkg.coins,
      processedPurchaseTokens: [...progress.processedPurchaseTokens.slice(-199), cleanToken],
      coinHistory: nextHistory,
    },
  };
}

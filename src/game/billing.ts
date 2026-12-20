import { CoinPackage, PlayerProgress } from './types';

/**
 * Official Toman coin packages requested for CafeBazaar & Myket releases.
 * In this offline web/PWA build no fake coins are granted — purchases only
 * succeed when verified by a real native CafeBazaar or Myket billing SDK bridge.
 */
export const COIN_PACKAGES: CoinPackage[] = [
  { id: 'coins_100', coins: 100, priceToman: 3000, priceLabel: '۳٬۰۰۰ تومان' },
  { id: 'coins_300', coins: 300, priceToman: 9000, priceLabel: '۹٬۰۰۰ تومان' },
  { id: 'coins_500', coins: 500, priceToman: 16000, priceLabel: '۱۶٬۰۰۰ تومان', badge: 'محبوب' },
  { id: 'coins_800', coins: 800, priceToman: 23000, priceLabel: '۲۳٬۰۰۰ تومان' },
  { id: 'coins_1000', coins: 1000, priceToman: 30000, priceLabel: '۳۰٬۰۰۰ تومان', badge: 'صرفه‌جویی' },
  { id: 'coins_1500', coins: 1500, priceToman: 40000, priceLabel: '۴۰٬۰۰۰ تومان', badge: 'بهترین ارزش' },
];

export type BillingStore = 'cafebazaar' | 'myket' | 'none';

export interface NativeBillingBridge {
  purchaseSku: (sku: string) => Promise<{ ok: boolean; purchaseToken?: string; error?: string }>;
}

declare global {
  interface Window {
    CafeBazaarBilling?: NativeBillingBridge;
    MyketBilling?: NativeBillingBridge;
  }
}

export function detectNativeBillingStore(): BillingStore {
  if (typeof window === 'undefined') return 'none';
  if (window.CafeBazaarBilling && typeof window.CafeBazaarBilling.purchaseSku === 'function') {
    return 'cafebazaar';
  }
  if (window.MyketBilling && typeof window.MyketBilling.purchaseSku === 'function') {
    return 'myket';
  }
  return 'none';
}

export type BillingResult =
  | { status: 'success'; purchaseToken: string; store: 'cafebazaar' | 'myket' }
  | { status: 'unavailable'; message: string }
  | { status: 'failed'; message: string };

export async function requestCoinPackagePurchase(pkg: CoinPackage): Promise<BillingResult> {
  const store = detectNativeBillingStore();
  if (store === 'none') {
    return {
      status: 'unavailable',
      message:
        'خرید واقعی بسته‌های سکه تنها از طریق نسخه اندرویدی متصل به SDK رسمی کافه‌بازار یا مایکت انجام می‌شود. در نسخه آفلاین وب، سکه‌ای بدون تأیید پرداخت اضافه نمی‌شود.',
    };
  }

  const bridge = store === 'cafebazaar' ? window.CafeBazaarBilling : window.MyketBilling;
  try {
    const res = await bridge!.purchaseSku(pkg.id);
    if (res.ok && res.purchaseToken) {
      return { status: 'success', purchaseToken: res.purchaseToken, store };
    }
    return {
      status: 'failed',
      message: res.error ?? 'پرداخت توسط فروشگاه تأیید نشد.',
    };
  } catch {
    return {
      status: 'failed',
      message: 'خطا در ارتباط با درگاه پرداخت فروشگاه مقصد.',
    };
  }
}

/**
 * Credits a verified native store purchase strictly once per purchaseToken.
 */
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

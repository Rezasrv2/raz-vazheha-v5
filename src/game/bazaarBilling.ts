import { Capacitor } from '@capacitor/core';
import { Poolakey, type PurchaseInfo } from 'capacitor-poolakey';
import { COIN_PACKAGES } from './coinPackages';

const APP_PACKAGE_NAME = 'com.razvazheha.wordgame';
const RSA_PUBLIC_KEY = 'MIHNMA0GCSqGSIb3DQEBAQUAA4G7ADCBtwKBrwCYJDbhTLXbR/7wrXXG0Is2e76gkgfG8kb/nGjvuKOzxtfmnOeAOCB9YGTDosO0o7ObcmiEjFPVVvrNVNSj2mKwrjfA+BL/fKJjQJXHy2UhzD9OAd7S8izjtejuvXdVXn6AbPGwoG+qRqpsf/gvfpEhf39MDZtaySFnJqAa9CYzCjWa2JW0itkgW/hqhZkIOKLpker3PTBb1BQFqIC4xTenPIciHwII8sfH7nRv1RMCAwEAAQ==';

const coinProductIds = new Set(COIN_PACKAGES.map((item) => item.id));
let connectionPromise: Promise<void> | null = null;

export function isBazaarBillingAvailable(): boolean {
  return Capacitor.getPlatform() === 'android';
}

async function ensureBazaarConnection(): Promise<void> {
  if (!isBazaarBillingAvailable()) {
    throw new Error('پرداخت کافه‌بازار فقط در نسخه اندرویدی بازی در دسترس است.');
  }

  if (!connectionPromise) {
    connectionPromise = Poolakey.connectPayment(RSA_PUBLIC_KEY).catch((error: unknown) => {
      connectionPromise = null;
      throw error;
    });
  }

  await connectionPromise;
}

export async function getPendingBazaarCoinPurchases(): Promise<PurchaseInfo[]> {
  await ensureBazaarConnection();

  try {
    const response = await Poolakey.getPurchasedProducts();
    return (response.list ?? []).filter((purchase) =>
      coinProductIds.has(purchase.productId) &&
      purchase.packageName === APP_PACKAGE_NAME &&
      typeof purchase.purchaseToken === 'string' &&
      purchase.purchaseToken.length > 0
    );
  } catch (error) {
    connectionPromise = null;
    throw error;
  }
}

export async function purchaseBazaarCoinPackage(productId: string): Promise<PurchaseInfo> {
  if (!coinProductIds.has(productId)) {
    throw new Error('شناسه بسته سکه معتبر نیست.');
  }

  await ensureBazaarConnection();
  return Poolakey.purchaseProduct(productId, `raz-vazheha:${productId}`);
}

export async function consumeBazaarPurchase(purchaseToken: string): Promise<void> {
  await ensureBazaarConnection();
  await Poolakey.consumeProduct(purchaseToken);
}

export function getCoinPackageForBazaarPurchase(purchase: PurchaseInfo) {
  if (
    !purchase ||
    purchase.packageName !== APP_PACKAGE_NAME ||
    typeof purchase.purchaseToken !== 'string' ||
    purchase.purchaseToken.trim().length === 0
  ) {
    return null;
  }

  return COIN_PACKAGES.find((item) => item.id === purchase.productId) ?? null;
}

import React, { useState } from 'react';
import {
  COIN_PACKAGES,
  openInternetSettingsAndWait,
  requestCoinPackagePurchase,
} from '../game/billing';
import { formatPersianNumber, toPersianDigits } from '../game/persian';
import { SHOP_ITEMS } from '../game/rules';
import { CoinPackage, PlayerProgress, ShopItem } from '../game/types';
import { CoinIcon, LightbulbIcon } from './ui/OrnateIcons';
import {
  ArrowDownLeft,
  ArrowUpRight,
  History,
  Info,
  Package,
  ScrollText,
  Sparkles,
  X,
  WifiOff,
} from 'lucide-react';

interface ShopScreenProps {
  progress: PlayerProgress;
  onBuyItem: (itemId: string) => void;
  onVerifiedCoinPurchase: (pkg: CoinPackage, token: string) => void;
  onBack: () => void;
}

type ShopTab = 'hints' | 'coins' | 'history';

const renderItemIcon = (icon: ShopItem['icon']) => {
  switch (icon) {
    case 'bulb':
      return <LightbulbIcon className="w-10 h-10 drop-shadow" />;
    case 'scroll':
      return <ScrollText className="w-9 h-9 text-amber-700 drop-shadow" />;
    case 'sparkles':
      return <Sparkles className="w-9 h-9 text-emerald-600 drop-shadow" />;
    case 'chest':
      return <Package className="w-9 h-9 text-amber-800 drop-shadow" />;
  }
};

function formatTxTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const ShopScreen: React.FC<ShopScreenProps> = ({
  progress,
  onBuyItem,
  onVerifiedCoinPurchase,
  onBack,
}) => {
  const [tab, setTab] = useState<ShopTab>('hints');
  const [billingNotice, setBillingNotice] = useState<string | null>(null);
  const [offlinePackage, setOfflinePackage] = useState<CoinPackage | null>(null);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [openingInternetSettings, setOpeningInternetSettings] = useState(false);

  const handleCoinPackClick = async (pkg: CoinPackage) => {
    setPurchasingId(pkg.id);
    const result = await requestCoinPackagePurchase(pkg);
    setPurchasingId(null);

    if (result.status === 'success') {
      onVerifiedCoinPurchase(pkg, result.purchaseToken);
    } else if (result.status === 'offline') {
      setOfflinePackage(pkg);
    } else {
      setBillingNotice(result.message);
    }
  };

  const handleEnableInternet = async () => {
    const pkg = offlinePackage;
    if (!pkg || openingInternetSettings) return;

    setOfflinePackage(null);
    setOpeningInternetSettings(true);
    setPurchasingId(pkg.id);

    try {
      const connected = await openInternetSettingsAndWait();
      if (!connected) {
        setOfflinePackage(pkg);
        return;
      }

      // Continue with the exact package the player selected before opening settings.
      const result = await requestCoinPackagePurchase(pkg);
      if (result.status === 'success') {
        onVerifiedCoinPurchase(pkg, result.purchaseToken);
      } else if (result.status === 'offline') {
        setOfflinePackage(pkg);
      } else {
        setBillingNotice(result.message);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'بازگشت از تنظیمات اینترنت ناموفق بود.';
      setBillingNotice(message);
    } finally {
      setPurchasingId(null);
      setOpeningInternetSettings(false);
    }
  };

  return (
    <div
      className="relative w-full h-full flex flex-col overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 50% 0%, #0f6272 0%, #083847 52%, #1d1208 100%)',
      }}
    >
      {/* Festive Persian bazaar awning stripes */}
      <div className="relative z-20 w-full h-9 flex overflow-hidden border-b-4 border-amber-400 shadow-lg shrink-0">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-full rounded-b-xl ${
              i % 2 === 0
                ? 'bg-gradient-to-b from-rose-600 to-red-800'
                : 'bg-gradient-to-b from-amber-50 to-amber-200'
            }`}
          />
        ))}
      </div>

      {/* Wooden Bazaar Sign & Balances */}
      <div className="relative z-20 flex flex-col items-center -mt-3.5 px-3 shrink-0">
        <div
          className="px-7 py-1.5 rounded-2xl border-[2.5px] border-amber-300 shadow-[0_8px_18px_rgba(0,0,0,0.55)]"
          style={{ background: 'linear-gradient(180deg, #6b3c17 0%, #3d1f09 100%)' }}
        >
          <h1 className="font-display text-[1.75rem] leading-none text-amber-100 -mt-0.5">
            فروشگاه
          </h1>
        </div>

        <div className="mt-2 hud-pill px-3.5 py-1 rounded-full flex items-center gap-2 text-xs">
          <CoinIcon className="w-5 h-5" />
          <span
            data-testid="shop-coins"
            className="text-sm font-black text-amber-100 tabular-nums"
          >
            {formatPersianNumber(progress.coins)}
          </span>
          <span className="text-[10.5px] font-bold text-cyan-100 border-r border-amber-300/30 pr-2 tabular-nums whitespace-nowrap">
            حرف: {toPersianDigits(progress.inventory.freeLetterHints)}+
            {toPersianDigits(progress.inventory.letterHints)} · کلمه:{' '}
            {toPersianDigits(progress.inventory.freeWordHints)}+
            {toPersianDigits(progress.inventory.wordHints)}
          </span>
        </div>

        {/* 3 Clean Shop Tabs */}
        <div className="mt-2.5 w-full grid grid-cols-3 gap-1.5">
          {[
            { id: 'hints' as const, label: 'راهنماها' },
            { id: 'coins' as const, label: 'بسته‌های سکه' },
            { id: 'history' as const, label: 'تاریخچه سکه' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              data-testid={`shop-tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`py-1.5 px-2 rounded-xl text-[11.5px] font-extrabold transition-all cursor-pointer whitespace-nowrap border ${
                tab === t.id
                  ? 'btn-gold text-[#3b1905] border-yellow-100'
                  : 'bg-[#042029]/80 text-amber-100 border-amber-300/35 hover:brightness-110'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-3.5 py-3 flex flex-col gap-2.5 pb-4">
        {tab === 'hints' && (
          <>
            {/* Free vs Purchased Hint Breakdown */}
            <div className="rounded-2xl bg-[#04222c]/85 border border-amber-300/35 p-2.5 grid grid-cols-2 gap-2 text-center text-[11px]">
              <div>
                <p className="font-extrabold text-amber-200">راهنمای حرف</p>
                <p className="text-cyan-100 font-bold tabular-nums mt-0.5">
                  رایگان: {toPersianDigits(progress.inventory.freeLetterHints)} · خریداری: {toPersianDigits(progress.inventory.letterHints)}
                </p>
              </div>
              <div className="border-r border-amber-300/25">
                <p className="font-extrabold text-amber-200">راهنمای کلمه</p>
                <p className="text-cyan-100 font-bold tabular-nums mt-0.5">
                  رایگان: {toPersianDigits(progress.inventory.freeWordHints)} · خریداری: {toPersianDigits(progress.inventory.wordHints)}
                </p>
              </div>
            </div>

            {/* 2x2 Tactile Parchment Shop Cards */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {SHOP_ITEMS.map((item) => {
                const affordable = progress.coins >= item.price;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`shop-item-${item.id}`}
                    onClick={() => onBuyItem(item.id)}
                    className={`panel-parchment relative rounded-[20px] p-2.5 flex flex-col items-center justify-between text-center gap-1.5 transition-transform cursor-pointer active:scale-95 min-h-[148px] ${
                      affordable ? 'hover:brightness-105' : 'opacity-85'
                    }`}
                  >
                    {item.badge && (
                      <span className="absolute -top-2.5 px-2 py-0.5 rounded-full bg-gradient-to-b from-rose-500 to-red-700 border border-yellow-200 text-[9.5px] font-black text-white shadow">
                        {item.badge}
                      </span>
                    )}
                    <div className="mt-1">{renderItemIcon(item.icon)}</div>
                    <div>
                      <h2 className="font-extrabold text-[13px] text-[#3b1905] leading-snug">
                        {item.name}
                      </h2>
                      <p className="text-[10px] font-bold text-[#6e3d19] mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    </div>
                    <div
                      className={`w-full py-1.5 rounded-xl border flex items-center justify-center gap-1 font-black text-xs tabular-nums ${
                        affordable
                          ? 'bg-[#4a260a] border-amber-300 text-amber-100'
                          : 'bg-stone-600 border-stone-400 text-stone-200'
                      }`}
                    >
                      <CoinIcon className="w-4 h-4" />
                      {formatPersianNumber(item.price)}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {tab === 'coins' && (
          <>
            <div className="rounded-2xl bg-[#04222c]/85 border border-amber-300/35 px-3 py-2 flex items-start gap-2 text-[11px] font-bold text-cyan-100 leading-relaxed">
              <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                بسته‌های سکه در نسخه نهایی از طریق درگاه رسمی کافه‌بازار و مایکت پرداخت می‌شوند. بدون تأیید پرداخت، سکه‌ای اضافه نمی‌شود.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {COIN_PACKAGES.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  data-testid={`coin-pack-${pkg.id}`}
                  disabled={purchasingId !== null}
                  onClick={() => handleCoinPackClick(pkg)}
                  className="panel-parchment relative rounded-[20px] p-3 flex flex-col items-center justify-between gap-2 text-center cursor-pointer active:scale-95 transition-transform min-h-[126px] hover:brightness-105"
                >
                  {pkg.badge && (
                    <span className="absolute -top-2.5 px-2 py-0.5 rounded-full bg-gradient-to-b from-emerald-500 to-emerald-700 border border-yellow-200 text-[9.5px] font-black text-white shadow">
                      {pkg.badge}
                    </span>
                  )}
                  <div className="flex items-center gap-1.5 mt-1">
                    <CoinIcon className="w-7 h-7" />
                    <span className="font-display text-[1.45rem] leading-none text-[#3b1905] tabular-nums">
                      {formatPersianNumber(pkg.coins)}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-[#6e3d19]">سکه طلایی</p>
                  <div className="w-full py-1.5 rounded-xl bg-[#4a260a] border border-amber-300 text-amber-100 font-black text-xs tabular-nums">
                    {pkg.priceLabel}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {tab === 'history' && (
          <div className="panel-turquoise rounded-[22px] p-3 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-amber-200 font-extrabold text-sm border-b border-amber-300/20 pb-2">
              <History className="w-4 h-4" />
              <span>گردش سکه روی این دستگاه</span>
            </div>

            {progress.coinHistory.length === 0 ? (
              <p className="text-center text-xs font-bold text-cyan-100/80 py-6">
                هنوز تراکنش سکه‌ای ثبت نشده است.
              </p>
            ) : (
              progress.coinHistory.map((tx) => {
                const isGain = tx.amount > 0;
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 py-1.5 border-b border-amber-300/15 last:border-none"
                  >
                    <div className="flex items-center gap-2 text-right min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          isGain
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {isGain ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-amber-50 truncate">{tx.reason}</p>
                        <p className="text-[10px] text-cyan-100/75 tabular-nums">
                          {formatTxTime(tx.timestamp)}
                        </p>
                      </div>
                    </div>

                    <span
                      dir="ltr"
                      className={`text-xs font-black tabular-nums shrink-0 ${
                        isGain ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {isGain ? '+' : '−'}
                      {formatPersianNumber(Math.abs(tx.amount))}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Golden Back Button */}
      <div className="relative z-20 px-4 pb-3 pt-2.5 border-t border-amber-300/30 bg-[#140d06]/75 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="btn-gold w-full py-2.5 rounded-2xl text-[#3b1905] font-display text-[1.45rem] leading-none cursor-pointer min-h-[48px]"
        >
          بازگشت
        </button>
      </div>

      {/* Offline purchase prompt: opening settings resumes the selected purchase. */}
      {offlinePackage && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-[#02141a]/85 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="روشن کردن اینترنت برای خرید"
            className="panel-turquoise relative w-full max-w-[330px] rounded-[26px] p-5 text-center flex flex-col gap-3"
          >
            <WifiOff className="w-11 h-11 text-amber-300 mx-auto" />
            <h2 className="font-display text-xl text-amber-200">اینترنت خاموش است</h2>
            <p className="text-xs font-bold text-cyan-50 leading-relaxed">
              برای خرید بسته {formatPersianNumber(offlinePackage.coins)} سکه، باید اینترنت گوشی روشن باشد.
              روی «باشه» بزن تا تنظیمات اینترنت باز شود. اینترنت را روشن کن و به بازی برگرد؛
              خرید همین بسته به‌صورت خودکار ادامه پیدا می‌کند.
            </p>
            <button
              type="button"
              disabled={openingInternetSettings}
              onClick={() => void handleEnableInternet()}
              className="btn-gold w-full py-3 rounded-xl text-[#3b1905] font-extrabold text-sm cursor-pointer disabled:opacity-60"
            >
              باشه
            </button>
            <button
              type="button"
              disabled={openingInternetSettings}
              onClick={() => setOfflinePackage(null)}
              className="w-full py-2 rounded-xl border border-amber-200/30 text-cyan-50 font-bold text-xs disabled:opacity-60"
            >
              انصراف
            </button>
          </div>
        </div>
      )}

      {/* Honest Native Store Billing Notice Modal */}
      {billingNotice && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#02141a]/80 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="وضعیت پرداخت"
            className="panel-turquoise relative w-full max-w-[320px] rounded-[26px] p-5 text-center flex flex-col gap-3"
          >
            <button
              type="button"
              onClick={() => setBillingNotice(null)}
              aria-label="بستن"
              className="absolute -top-3 -left-3 w-9 h-9 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[3]" />
            </button>
            <Info className="w-10 h-10 text-amber-300 mx-auto" />
            <h2 className="font-display text-xl text-amber-200">پرداخت رسمی فروشگاه</h2>
            <p className="text-xs font-bold text-cyan-50 leading-relaxed">{billingNotice}</p>
            <button
              type="button"
              onClick={() => setBillingNotice(null)}
              className="btn-gold w-full py-2.5 rounded-xl text-[#3b1905] font-extrabold text-sm cursor-pointer"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

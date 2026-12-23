import { CoinPackage } from './types';

/** Coin package display data. Purchases stay disabled until CafeBazaar billing is connected. */
export const COIN_PACKAGES: CoinPackage[] = [
  { id: 'coins_300', coins: 300, priceToman: 9000, priceLabel: '۹٬۰۰۰ تومان' },
  { id: 'coins_500', coins: 500, priceToman: 16000, priceLabel: '۱۶٬۰۰۰ تومان', badge: 'محبوب' },
  { id: 'coins_800', coins: 800, priceToman: 23000, priceLabel: '۲۳٬۰۰۰ تومان' },
  { id: 'coins_1000', coins: 1000, priceToman: 30000, priceLabel: '۳۰٬۰۰۰ تومان', badge: 'صرفه‌جویی' },
  { id: 'coins_1500', coins: 1500, priceToman: 40000, priceLabel: '۴۰٬۰۰۰ تومان', badge: 'بهترین ارزش' },
];

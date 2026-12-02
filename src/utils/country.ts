import type { MarketCode } from '@/types/market';

/** The selected market as the ISO code the server reads. The site's market code for the United Kingdom is "uk"; ISO says "GB". */
export const marketIso = (market: MarketCode): string =>
  market === 'uk' ? 'GB' : market.toUpperCase();

/** A city option such as "All cities" is a filter, not a place. */
export const isRealPlace = (city: string): boolean =>
  Boolean(city) && !/^(All |Developer coverage)/.test(city);

/** True when something that carries an ISO code (a sample report) is in the selected market. */
export const inMarket = (iso: string | undefined, market: MarketCode): boolean =>
  !iso || iso.toUpperCase() === marketIso(market);

// Seasonal offers: 11.11, Black Friday → Cyber Monday, then Christmas.
//
// NEXT_PUBLIC_SEASON ('nov11' | 'blackfriday' | 'xmas' | '') is fixed at build time —
// next.config.js derives it from today's Irish date and season-dates.json,
// and a Vercel env var overrides it. Being inlined, the server render and
// the browser always agree (no date checks in a first render — that is how
// hydration breaks). The offer changes when the site is rebuilt on the day.

import SEASON_DATES from './season-dates.json';

export type Season = 'nov11' | 'blackfriday' | 'xmas' | '';
const RAW = process.env.NEXT_PUBLIC_SEASON;
export const SEASON: Season = RAW === 'nov11' || RAW === 'blackfriday' || RAW === 'xmas' ? RAW : '';

/** A discount offer is running (either season). */
export const OFFER_ON = SEASON !== '';
/** Christmas look: snow, Santa hat, garland, glow. */
export const XMAS_ON = SEASON === 'xmas';
/** Black Friday look and its CarPlay deal (Wi-Fi antenna included). */
export const BF_ON = SEASON === 'blackfriday';
/** 11.11: a one-day booking offer. */
export const NOV11_ON = SEASON === 'nov11';

// Offers announced ahead of their dates (owner, 5 Nov: "people need to see
// it's coming"). Teasers only — no price on the site changes until the day.
const SOON = (process.env.NEXT_PUBLIC_UPCOMING ?? '').split(',');
export const NOV11_SOON = SOON.includes('nov11');
export const BF_SOON = SOON.includes('blackfriday');

// localStorage keys of the floating notice (Announcement) — here, not in the
// client component, because the layout's pre-paint script needs the strings.
// Bump a key when the wording changes so a dismissal never hides a newer one.
export const NOTICE_KEY = 'bmw-notice-mobile-live';
export const XMAS_NOTICE_KEY = 'bmw-notice-xmas-2026';
export const BF_NOTICE_KEY = 'bmw-notice-blackfriday-2026';
export const NOV11_NOTICE_KEY = 'bmw-notice-1111-2026';
export const NOV11_SOON_NOTICE_KEY = 'bmw-notice-1111-soon-2026';
export const BF_SOON_NOTICE_KEY = 'bmw-notice-blackfriday-soon-2026';

export const XMAS = {
  pct: 10,
  /** Last day of the offer, as shown to customers. */
  until: '6 January',
  /** Where the Santa hat sits: on the car in the logo, on the logo's "B",
   *  on the hero badge, or nowhere. */
  hat: 'car' as 'car' | 'b' | 'badge' | 'none',
  // The owner's own choices from the Christmas Look Studio (saved 23 Oct).
  snow: 'medium' as 'off' | 'light' | 'medium' | 'heavy',
  garland: true,
  glow: true,
  tag: 'outline' as 'filled' | 'outline',
} as const;

/** Black Friday → Cyber Monday (owner, 25 Oct; brought forward on 18 Nov to
 *  start at midnight on 19 Nov): 10% off jobs DONE on 19–30 November, and
 *  CarPlay activation includes the Wi-Fi antenna in the price — for every
 *  car, not only builds that need it. Not on top of the 11.11 discount. */
export const BF = {
  pct: 10,
  until: '30 November',
  dates: '19–30 November',
  short: '19–30 Nov',
} as const;

/** When Black Friday starts and ends, for the countdowns. Irish midnight is
 *  UTC midnight from late October to late March, which covers every offer. */
export const BF_STARTS_AT = `${SEASON_DATES.blackfriday[0]}T00:00:00Z`;
export const BF_ENDS_AT = new Date(Date.parse(`${SEASON_DATES.blackfriday[1]}T00:00:00Z`) + 86400000).toISOString();

/** 11.11 (owner, 5 Nov): 10% off the work for anyone who BOOKS on 11
 *  November; the job itself can be done any day up to 26 November, so it
 *  never runs into Black Friday. The call-out is not discounted. */
export const NOV11 = {
  pct: 10,
  until: '11 November',
  doneBy: '26 November',
} as const;

/** What the price displays, the calculator, the assistants and the bot say. */
export const OFFER = NOV11_ON
  ? { name: '11.11', emoji: '🛍️', pct: NOV11.pct, until: NOV11.until, untilShort: 'today', accent: '#ff7a1a', tag: 'filled' as const, noticeKey: NOV11_NOTICE_KEY }
  : BF_ON
  ? { name: 'Black Friday', emoji: '🏷️', pct: BF.pct, until: BF.until, untilShort: '30 Nov', accent: '#ffd23f', tag: 'filled' as const, noticeKey: BF_NOTICE_KEY }
  : { name: 'Christmas', emoji: '🎄', pct: XMAS.pct, until: XMAS.until, untilShort: '6 Jan', accent: '#ff5a6a', tag: XMAS.tag, noticeKey: XMAS_NOTICE_KEY };

export const offerPrice = (eur: number): number => Math.round((eur * (100 - OFFER.pct)) / 100);

export type PricePart = { text: string } | { was: number; now: number };

/**
 * "From €150 · €220 on MGU" → text and price pieces, so each whole-euro
 * amount can be shown struck through with the offer price next to it.
 * Amounts with cents (the €1.25/km call-out rate) are left alone.
 */
export function priceParts(text: string): PricePart[] {
  const out: PricePart[] = [];
  const re = /€\s?(\d{1,5})(?![.,]\d)/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    const was = Number(m[1]);
    out.push({ was, now: offerPrice(was) });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

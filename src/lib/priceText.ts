import { ADD_ONS, CALL_OUT, PRICE_ITEMS, comboPrice } from './pricing';

// Price lines for the service pages, built from pricing.ts so the pages, the
// calculator and the FAQ cannot drift apart. The base prices go through
// OfferPrice (struck through with the offer price and end date during an
// offer). Extras are listed separately: work (the ID6 update) is discounted
// like any other work, parts and travel (the antenna, the call-out) never are
// — OFFER_RULE in pricing.ts.

const base = (id: string, unit: 'nbt-evo' | 'mgu') => PRICE_ITEMS.find((i) => i.id === id)?.price[unit] ?? 0;

export const CARPLAY_PRICE = { nbt: base('carplay', 'nbt-evo'), mgu: base('carplay', 'mgu') };
export const JAPAN_PRICE = { nbt: base('japan', 'nbt-evo'), mgu: base('japan', 'mgu') };
export const MINI_ID6_PRICE = { from: base('mini-id6', 'nbt-evo'), to: 500 };
const ANTENNA = ADD_ONS.find((a) => a.id === 'wifi-antenna')?.price ?? 0;
/** The ID4/ID5 → ID6 update next to the Japan conversion on NBT Evo. */
const ID6_WITH_JAPAN = comboPrice(['japan', 'id6'], 'id6', 'nbt-evo')?.amount ?? 0;

/** One extra charge; `discounted` when an offer applies to it (work). */
export type ExtraPart = { text: string; discounted?: boolean };

export const CALL_OUT_TEXT = `call-out €${CALL_OUT.base} around Dublin, €${CALL_OUT.perKm.toFixed(2)}/km beyond`;

export const CARPLAY_EXTRAS: ExtraPart[] = [
  { text: `Wi-Fi antenna +€${ANTENNA} if your build needs one for wireless CarPlay` },
  { text: CALL_OUT_TEXT },
  { text: 'remote: no call-out' },
];
export const JAPAN_EXTRAS: ExtraPart[] = [
  { text: `NBT Evo still on ID4/ID5: ID6 update +€${ID6_WITH_JAPAN} (€${JAPAN_PRICE.nbt + ID6_WITH_JAPAN} together)`, discounted: true },
  { text: CALL_OUT_TEXT },
  { text: 'remote: no call-out' },
];
export const JAPAN_DEALER_EXTRAS: ExtraPart[] = [
  { text: `ID6 update +€${ID6_WITH_JAPAN} per car on NBT Evo still on ID4/ID5 (€${JAPAN_PRICE.nbt + ID6_WITH_JAPAN} together)`, discounted: true },
  { text: `one call-out per visit: €${CALL_OUT.base} around Dublin, €${CALL_OUT.perKm.toFixed(2)}/km beyond` },
];
export const CODING_EXTRAS: ExtraPart[] = [{ text: CALL_OUT_TEXT }, { text: 'remote: no call-out' }];

const NBT_WIRED = PRICE_ITEMS.find((i) => i.id === 'nbt-wired')?.price.nbt ?? 0;
/** The older NBT's own line beside the CarPlay / Android Auto price — never
 *  struck through: a fixed price that offers do not discount (owner, 7 Dec 2026). */
export const NBT_WIRED_TEXT = `Older NBT (iDrive 4, roughly 2013–2016): wired CarPlay + Android Auto together €${NBT_WIRED} — a fixed price, not part of offers`;

/** Body text (included lists, FAQs) for the ID6 update next to the conversion. */
export const ID6_WITH_JAPAN_TEXT = `+€${ID6_WITH_JAPAN} (€${JAPAN_PRICE.nbt + ID6_WITH_JAPAN} together)`;

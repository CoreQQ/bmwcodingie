import { ADD_ONS, CALL_OUT, PRICE_ITEMS, comboPrice } from './pricing';

// Price lines for the service pages, built from pricing.ts so the pages, the
// calculator and the FAQ cannot drift apart. The base prices go through
// OfferPrice (struck through with the offer price and end date during an
// offer); the extras are separate lines at their regular price — the call-out
// is never discounted.

const base = (id: string, unit: 'nbt-evo' | 'mgu') => PRICE_ITEMS.find((i) => i.id === id)?.price[unit] ?? 0;

export const CARPLAY_PRICE = { nbt: base('carplay', 'nbt-evo'), mgu: base('carplay', 'mgu') };
export const JAPAN_PRICE = { nbt: base('japan', 'nbt-evo'), mgu: base('japan', 'mgu') };
const ANTENNA = ADD_ONS.find((a) => a.id === 'wifi-antenna')?.price ?? 0;
/** The ID4/ID5 → ID6 update next to the Japan conversion on NBT Evo. */
const ID6_WITH_JAPAN = comboPrice(['japan', 'id6'], 'id6', 'nbt-evo')?.amount ?? 0;

export const CALL_OUT_TEXT = `call-out €${CALL_OUT.base} around Dublin, €${CALL_OUT.perKm.toFixed(2)}/km beyond`;

export const CARPLAY_EXTRAS = `Extras, only if your car needs them: Wi-Fi antenna +€${ANTENNA} (some builds, for wireless CarPlay) · ${CALL_OUT_TEXT} · remote: no call-out`;
export const JAPAN_EXTRAS = `Extras: NBT Evo still on ID4/ID5 — ID6 update +€${ID6_WITH_JAPAN} · ${CALL_OUT_TEXT} · remote: no call-out`;
export const JAPAN_DEALER_EXTRAS = `Extras: ID6 update +€${ID6_WITH_JAPAN} per car on NBT Evo still on ID4/ID5 · one call-out per visit: €${CALL_OUT.base} around Dublin, €${CALL_OUT.perKm.toFixed(2)}/km beyond`;

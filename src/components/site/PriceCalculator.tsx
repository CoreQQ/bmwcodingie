'use client';

import { useMemo, useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import {
  ADD_ONS,
  CALL_OUT,
  HEAD_UNITS,
  isFromUnit,
  MIN_JOB,
  OFFER_RULE,
  PRICE_ITEMS,
  antennaInAndroidAuto,
  comboPrice,
  isBundledOut,
  type HeadUnit,
} from '@/lib/pricing';
import { BF, BF_ON, NOV11, NOV11_ON, OFFER, OFFER_ON, offerPrice } from '@/lib/season';

// Instant estimate so visitors never have to ask "how much?" — the number one
// reason people leave a service site. Prices come from src/lib/pricing.ts, the
// same list the AI agents quote from.
export function PriceCalculator({ contactHref = '/#contact' }: { contactHref?: string }) {
  const [unit, setUnit] = useState<HeadUnit>('unknown');
  const [picked, setPicked] = useState<string[]>([]);
  const [addOns, setAddOns] = useState<string[]>([]);
  const [mobile, setMobile] = useState(false);

  const priceUnit: Exclude<HeadUnit, 'unknown'> =
    unit === 'unknown' ? 'nbt-evo' : unit;
  // iDrive 8 is too build-dependent to publish a number for: what is codable
  // varies with the software version, so every job is quoted from the VIN.
  const quoteOnly = unit === 'mgu-id8';

  // The antenna is part of CarPlay + Android Auto together on NBT Evo, and of
  // CarPlay on Black Friday.
  const antennaWith = (id: string) =>
    id !== 'wifi-antenna'
      ? ''
      : antennaInAndroidAuto(picked, unit)
        ? 'CarPlay + Android Auto'
        : BF_ON && picked.includes('carplay')
          ? 'CarPlay'
          : '';

  const toggle = (list: string[], set: (v: string[]) => void, id: string) =>
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const { total, anyFrom, lines, discount, parts } = useMemo(() => {
    const lines: { label: string; amount: number | null; bundled?: boolean }[] = [];
    // The work (every service, the ID6 update included) and the parts (the
    // Wi-Fi antenna) are kept apart: an offer discounts the work only
    // (OFFER_RULE in pricing.ts) — the antenna is always €30.
    let total = 0;
    let parts = 0;
    // On iDrive 8.5 nothing is a fixed figure, so the whole estimate is a
    // starting point rather than a quote.
    let anyFrom = isFromUnit(unit);

    for (const item of PRICE_ITEMS) {
      if (!picked.includes(item.id)) continue;
      const combo = item.price[priceUnit] === null ? undefined : comboPrice(picked, item.id, unit);
      const amount = combo?.amount ?? item.price[priceUnit];
      if (amount === null) {
        lines.push({ label: item.label, amount: null });
        continue;
      }
      if (isBundledOut(picked, item.id, unit)) {
        lines.push({ label: item.label, amount: 0, bundled: true });
        continue;
      }
      const small = item.small?.[priceUnit];
      lines.push({ label: combo ? `${item.label} (${combo.with})` : small ? `${item.label} (${small})` : item.label, amount });
      total += amount;
      // A fixed price (the NBT wired CarPlay) is kept out of any offer, like a part.
      if (item.noDiscount) parts += amount;
      if (item.from || item.fromOn?.includes(priceUnit) || combo?.from) anyFrom = true;
    }
    for (const a of ADD_ONS) {
      // Included with CarPlay + Android Auto on NBT Evo (and with CarPlay on Black Friday), ticked or not.
      if (antennaWith(a.id)) {
        lines.push({ label: a.label, amount: 0, bundled: true });
        continue;
      }
      if (!addOns.includes(a.id)) continue;
      lines.push({ label: a.label, amount: a.price });
      total += a.price;
      parts += a.price;
    }
    // One €40 setting on its own is not a job: the work comes to at least the
    // minimum, and the line says so — adding another setting costs nothing extra.
    if (total > 0 && total < MIN_JOB) {
      lines.push({ label: `Minimum job is €${MIN_JOB} — add another setting at no extra cost`, amount: MIN_JOB - total });
      total = MIN_JOB;
    }
    // Black Friday / Christmas: 10% off the work. Not the antenna (a part) and
    // not the call-out (travel) — the same rule as the pages and the bot.
    let discount = 0;
    const work = total - parts;
    if (OFFER_ON && work > 0) {
      discount = work - offerPrice(work);
      lines.push({
        label: BF_ON
          ? `${OFFER.emoji} Black Friday −${OFFER.pct}% on the work (jobs done ${BF.short})`
          : NOV11_ON
            ? `${OFFER.emoji} 11.11 −${OFFER.pct}% on the work (book today, work done by ${NOV11.doneBy})`
            : `${OFFER.emoji} ${OFFER.name} offer −${OFFER.pct}% on the work (until ${OFFER.until})`,
        amount: -discount,
      });
    }
    if (mobile) {
      lines.push({ label: 'Call-out around Dublin', amount: CALL_OUT.base });
      total += CALL_OUT.base;
    }
    return { total, anyFrom, lines, discount, parts };
  }, [picked, addOns, mobile, priceUnit, unit]);

  const summary = picked
    .map((id) => PRICE_ITEMS.find((i) => i.id === id)?.label)
    .filter(Boolean)
    .join(', ');

  const bookHref = summary
    ? `${contactHref}?service=${encodeURIComponent(summary)}`
    : contactHref;

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="space-y-6 lg:col-span-7">
        {/* Head unit */}
        <div>
          <p className="label mb-3">1 · Your iDrive</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {HEAD_UNITS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setUnit(h.id)}
                className={`border p-3 text-left transition-colors duration-200 ${
                  unit === h.id
                    ? 'border-bmw bg-bmw/10 text-ink'
                    : 'border-white/10 bg-graphite-800/40 text-muted hover:border-white/25'
                }`}
              >
                <span className="block font-mono text-[11px] uppercase tracking-wider">{h.label}</span>
                <span className="mt-1 block text-[11px] text-faint">{h.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Services */}
        <div>
          <p className="label mb-3">2 · What you want</p>
          <div className="space-y-2">
            {PRICE_ITEMS.map((item) => {
              const combo = item.price[priceUnit] === null ? undefined : comboPrice(picked, item.id, unit);
              const amount = combo?.amount ?? item.price[priceUnit];
              const unavailable = amount === null;
              const on = picked.includes(item.id);
              const bundled = isBundledOut(picked, item.id, unit) && on;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={unavailable}
                  onClick={() => toggle(picked, setPicked, item.id)}
                  className={`flex w-full items-start gap-3 border p-3 text-left transition-colors duration-200 ${
                    unavailable
                      ? 'cursor-not-allowed border-white/5 bg-graphite-800/20 opacity-50'
                      : on
                        ? 'border-bmw bg-bmw/10'
                        : 'border-white/10 bg-graphite-800/40 hover:border-white/25'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                      on ? 'border-bmw bg-bmw text-white' : 'border-white/25'
                    }`}
                  >
                    {on && <Check size={11} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-ink">{item.label}</span>
                    {item.note && <span className="mt-0.5 block text-[11px] leading-snug text-faint">{item.note}</span>}
                  </span>
                  <span className="shrink-0 text-right font-mono text-xs text-muted">
                    {unavailable
                      ? 'n/a'
                      : bundled
                        ? 'included'
                        : `${item.from || item.fromOn?.includes(priceUnit) || combo?.from ? 'from ' : combo ? '+' : ''}€${amount}`}
                    {!unavailable && !bundled && !combo && item.small?.[priceUnit] && (
                      <span className="mt-0.5 block max-w-[7.5rem] font-sans text-[10px] leading-tight text-faint">
                        ({item.small[priceUnit]})
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Add-ons + call-out */}
        <div>
          <p className="label mb-3">3 · Extras</p>
          <div className="space-y-2">
            {ADD_ONS.map((a) => {
              const on = addOns.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggle(addOns, setAddOns, a.id)}
                  className={`flex w-full items-center gap-3 border p-3 text-left transition-colors duration-200 ${
                    on ? 'border-bmw bg-bmw/10' : 'border-white/10 bg-graphite-800/40 hover:border-white/25'
                  }`}
                >
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center border ${on ? 'border-bmw bg-bmw text-white' : 'border-white/25'}`}>
                    {on && <Check size={11} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-ink">{a.label}</span>
                    {a.note && <span className="mt-0.5 block text-[11px] text-faint">{a.note}</span>}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-muted">
                    {antennaWith(a.id) ? `included with ${antennaWith(a.id)}` : `+€${a.price}`}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobile(!mobile)}
              className={`flex w-full items-center gap-3 border p-3 text-left transition-colors duration-200 ${
                mobile ? 'border-bmw bg-bmw/10' : 'border-white/10 bg-graphite-800/40 hover:border-white/25'
              }`}
            >
              <span className={`flex h-4 w-4 shrink-0 items-center justify-center border ${mobile ? 'border-bmw bg-bmw text-white' : 'border-white/25'}`}>
                {mobile && <Check size={11} strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-ink">Come to my car (around Dublin)</span>
                <span className="mt-0.5 block text-[11px] text-faint">
                  Outside Dublin it is €{CALL_OUT.perKm.toFixed(2)}/km from our base in west Dublin
                </span>
              </span>
              <span className="shrink-0 font-mono text-xs text-muted">+€{CALL_OUT.base}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Estimate */}
      <div className="lg:sticky lg:top-24 lg:col-span-5">
        <div className="border border-white/10 bg-graphite-800/60 p-5">
          <p className="label mb-4">Your estimate</p>

          {quoteOnly ? (
            <p className="text-sm leading-relaxed text-muted">
              <span className="font-semibold text-ink">iDrive 8 is quoted per car.</span> What can be
              coded depends on the exact software version, so we confirm the price from your VIN before
              anything is booked. Tell us the model, year and what you want and you get a firm number back.
            </p>
          ) : lines.length === 0 ? (
            <p className="text-sm text-muted">Pick what you need and the price appears here.</p>
          ) : (
            <ul className="space-y-2 border-b border-white/10 pb-4">
              {lines.map((l, i) => (
                <li key={i} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">{l.label}</span>
                  <span className="shrink-0 font-mono text-xs text-ink">
                    {l.amount === null
                      ? 'n/a'
                      : l.bundled
                        ? 'included'
                        : l.amount < 0
                          ? `−€${-l.amount}`
                          : l.label.startsWith('Minimum job')
                            ? `+€${l.amount}`
                            : `€${l.amount}`}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {!quoteOnly && (
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-mono text-[11px] uppercase tracking-widest text-faint">Total</span>
              <span className="font-display text-4xl leading-none">
                {anyFrom && total > 0 ? 'from ' : ''}
                {discount > 0 && (
                  <s className="mr-2 text-2xl text-faint decoration-[#e23b4a]/80 decoration-2">€{total}</s>
                )}
                €{total - discount}
              </span>
            </div>
          )}

          <p className="mt-3 text-[11px] leading-relaxed text-faint">
            An estimate, not a quote. The exact price is confirmed from your model, year and VIN
            before anything is booked — and you pay on completion, once you have seen it working.
            {unit === 'unknown' && ' Prices shown assume NBT Evo; MGU differs on some items.'}
            {OFFER_ON && (parts > 0 || mobile) && ` The −${OFFER.pct}% is ${OFFER_RULE}.`}
          </p>

          <a href={bookHref} className="btn-primary mt-5 w-full">
            Book this <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}

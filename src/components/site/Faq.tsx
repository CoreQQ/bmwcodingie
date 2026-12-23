'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Reveal } from './Reveal';
import { PRICE_ITEMS } from '@/lib/pricing';
import { OFFER, XMAS_ON, offerPrice } from '@/lib/season';

/** The regular price of an item on a head unit, from pricing.ts. */
const base = (id: string, unit: 'nbt-evo' | 'mgu') => PRICE_ITEMS.find((i) => i.id === id)?.price[unit] ?? 0;

export function Faq() {
  const t = useTranslations('Faq');
  // 8–11 answer the searches people actually type (Nov 2026): what coding is,
  // what it costs, "near me", and doing it with an app.
  // 12: "Do you code MINI Cooper too?" (owner, 7 Dec 2026).
  // 13: "Do you have a garage?" — answered before they have to ask (21 Dec 2026).
  const FAQS = [8, 9, 13, 12, 10, 1, 2, 3, 4, 5, 6, 7, 11].map((i) => ({
    q: t(`q${i}` as Parameters<typeof t>[0]),
    a: t(`a${i}` as Parameters<typeof t>[0]),
    // The price answer keeps the regular prices; during the Christmas offer
    // the offer prices and the end date sit under it, worked out from
    // pricing.ts so they can never disagree with the rest of the site.
    note:
      i === 9 && XMAS_ON
        ? t('xmasNote', {
            pct: OFFER.pct,
            cpNbt: offerPrice(base('carplay', 'nbt-evo')),
            cpMgu: offerPrice(base('carplay', 'mgu')),
            jpNbt: offerPrice(base('japan', 'nbt-evo')),
            jpMgu: offerPrice(base('japan', 'mgu')),
          })
        : '',
  }));
  const [open, setOpen] = useState<number | null>(0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <section className="relative border-t border-white/5 py-20 md:py-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c').replace(/>/g, '\\u003e'),
        }}
      />
      <div className="mx-auto max-w-edge px-5 md:px-8">
        <div className="grid grid-cols-12 gap-x-4 md:gap-x-10 gap-y-10">
          <Reveal className="col-span-12 md:col-span-4">
            <div className="mb-4 flex items-center gap-3">
              <span className="label">{t('eyebrow')}</span>
              <span className="m-stripe h-[2px] w-10" />
            </div>
            <h2 className="text-balance font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.9]">
              {t('heading1')} <br /> {t('heading2')}
            </h2>
          </Reveal>

          <div className="col-span-12 md:col-span-8">
            <ul className="border-t border-white/8">
              {FAQS.map((f, i) => {
                const isOpen = open === i;
                return (
                  <li key={i} className="border-b border-white/8">
                    <button
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-6 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="text-lg font-semibold text-ink">{f.q}</span>
                      <Plus
                        size={20}
                        className={`shrink-0 text-bmw transition-transform duration-300 ${
                          isOpen ? 'rotate-45' : ''
                        }`}
                      />
                    </button>
                    <div
                      className="grid transition-all duration-300 ease-out"
                      style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                    >
                      <div className="overflow-hidden">
                        <p className={`max-w-2xl leading-relaxed text-muted ${f.note ? 'pb-3' : 'pb-6'}`}>{f.a}</p>
                        {f.note && (
                          <p className="max-w-2xl pb-6 text-sm font-semibold leading-relaxed" style={{ color: OFFER.accent }}>
                            {f.note}
                          </p>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

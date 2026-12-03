import { Check, MessageCircle, ScanSearch } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { SiteSettings } from '@/lib/types';
import { WA_DEFAULT_MESSAGE, waHref } from '@/lib/waMessage';
import { BF_ON, BF_SOON, NOV11_ON, NOV11_SOON, XMAS, XMAS_ON } from '@/lib/season';
import { Snowfall, XmasGlow } from './Snowfall';
import { SantaHat } from './SantaHat';
import { GoogleRatingBadge } from './GoogleRatingBadge';

// First screen per the owner's brief: what we do, the services in one line,
// two actions (check your BMW, or WhatsApp), and four reasons to trust it.
// Prices start two blocks down, on the service cards.
export async function Hero({ settings }: { settings: SiteSettings }) {
  const t = await getTranslations('Hero');
  const benefits = [t('benefit1'), t('benefit2'), t('benefit3'), t('benefit4')];

  return (
    <section id="top" className="relative overflow-hidden">
      {/* No background of its own: the site-wide photo shows through, which
          is the whole point of the glass direction. */}
      <div className="mx-auto max-w-edge px-5 pb-14 pt-24 sm:pt-28 md:px-8 md:pb-24 md:pt-40">
        <div className="max-w-3xl">
          {XMAS_ON ? (
            <a
              href="/bmw-coding-price-calculator"
              className="relative mb-6 inline-flex items-center gap-2 rounded-full border border-[#c8102e]/60 bg-[#c8102e]/15 px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-[#c8102e]/25 sm:text-[13px]"
            >
              {XMAS.hat === 'badge' && (
                <SantaHat className="pointer-events-none absolute -left-3 -top-4 w-8 -rotate-[18deg]" />
              )}
              <span aria-hidden="true">🎄</span> {t('xmasBadge')}
              <span className="text-[9px] font-normal text-muted">{t('xmasBadgeDates')}</span>
            </a>
          ) : BF_ON ? (
            <a
              href="#black-friday"
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#ffd23f]/70 bg-black/70 px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-black sm:text-[13px]"
            >
              <span className="rounded-sm bg-[#ffd23f] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-black">
                Black Friday
              </span>
              {t('bfBadge')}
              <span className="text-[9px] font-normal text-muted">{t('bfBadgeDates')}</span>
            </a>
          ) : NOV11_ON ? (
            <a
              href="#eleven-eleven"
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#ff7a1a]/70 bg-black/70 px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-black sm:text-[13px]"
            >
              <span className="rounded-sm bg-[#ff7a1a] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-black">
                11.11
              </span>
              {t('nov11Badge')}
              <span className="text-[9px] font-normal text-muted">{t('nov11BadgeDates')}</span>
            </a>
          ) : NOV11_SOON || BF_SOON ? (
            <a
              href={NOV11_SOON ? '#eleven-eleven' : '#black-friday'}
              className="mb-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/20 bg-black/70 px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-black sm:text-[13px]"
            >
              {NOV11_SOON && (
                <span className="rounded-sm bg-[#ff7a1a] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-black">11.11</span>
              )}
              {BF_SOON && (
                <span className="rounded-sm bg-[#ffd23f] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-black">
                  Black Friday
                </span>
              )}
              {t('soonBadge')}
            </a>
          ) : (
            <div className="mb-6 flex items-center gap-3">
              <span className="m-stripe h-[3px] w-12" />
              <span className="label text-muted">{t('eyebrow')}</span>
            </div>
          )}

          <h1 className="font-display text-[clamp(2.1rem,7.4vw,4.4rem)]">
            <span className="block">{t('title1')}</span>
            {/* Read as one heading ("BMW Coding Ireland — CarPlay, …") by crawlers and screen readers. */}
            <span className="sr-only"> — </span>
            <span className="block text-[#9cc7ff]">{t('title2')}</span>
          </h1>

          <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.18em] text-ink sm:text-sm">
            {t('servicesLine')}
          </p>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{t('lead')}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#vin-check" className="btn-primary inline-flex items-center gap-2">
              <ScanSearch size={16} /> {t('ctaCheck')}
            </a>
            <a
              href={waHref(settings.whatsapp, WA_DEFAULT_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost inline-flex items-center gap-2"
            >
              <MessageCircle size={16} /> {t('ctaWhatsapp')}
            </a>
          </div>

          {/* The live Google rating, once the Places key is set (renders nothing before). */}
          <div>
            <GoogleRatingBadge />
          </div>

          {/* Quiet secondary paths for people not ready to message yet. */}
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            {/* Opens the short price form (model, service, WhatsApp) — not the booking form. */}
            <a href="#quote" className="underline-offset-4 hover:text-ink hover:underline">{t('quoteLink')}</a>
            <span aria-hidden="true">·</span>
            <a href="#services" className="underline-offset-4 hover:text-ink hover:underline">{t('servicesLink')}</a>
            <span aria-hidden="true">·</span>
            <Link href="/projects" className="underline-offset-4 hover:text-ink hover:underline">{t('projectsLink')}</Link>
          </p>

          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2 sm:flex sm:flex-wrap">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-2 text-sm text-ink">
                <Check size={15} className="shrink-0 text-bmw" /> {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* After the content on purpose: the notice spacing rule targets #top's first child. */}
      <XmasGlow />
      <Snowfall />
    </section>
  );
}

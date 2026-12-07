import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { getCatalog, getReviews, getSettings } from '@/lib/data';
import { CookieConsent } from '@/components/site/CookieConsent';
import { SectionTime } from '@/components/site/SectionTime';
import { CallHours } from '@/components/site/CallHours';
import { WhatsAppFloat } from '@/components/site/WhatsAppFloat';
import { Announcement } from '@/components/site/Announcement';
import { isMobileOnly } from '@/lib/transition';
import {
  BF_ON,
  BF_SOON,
  BF_SOON_NOTICE_KEY,
  NOTICE_KEY,
  NOV11_ON,
  NOV11_SOON,
  NOV11_SOON_NOTICE_KEY,
  OFFER,
  OFFER_ON,
  XMAS_ON,
  BF_ENDS_AT,
  BF_STARTS_AT,
} from '@/lib/season';
import { GOOGLE_MAPS_URL } from '@/lib/googleProfile';
import { getHours } from '@/lib/stats';
import { getSupabaseAdmin } from '@/lib/supabase';
import { DEFAULT_HOURS, type HoursMap } from '@/lib/hours';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bmwcoding.ie';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enables static rendering for everything under [locale]: getLocale() (used
  // by getSettings/getCatalog and the client provider) reads from this store
  // instead of request headers, so the pages can be prerendered and cached.
  setRequestLocale(locale);

  const [settings, catalog, reviews, tCookie, tNotice, tOffer, tSoon, tBf] = await Promise.all([
    getSettings(),
    getCatalog(),
    getReviews(),
    getTranslations('CookieConsent'),
    getTranslations('Announcement'),
    getTranslations(NOV11_ON ? 'ElevenEleven' : BF_ON ? 'BlackFriday' : 'Christmas'),
    getTranslations('OffersSoon'),
    getTranslations('BlackFriday'),
  ]);
  // Black Friday notices count down: to the start while announced, to the end while running.
  const bfUnits = { d: tBf('unitD'), h: tBf('unitH'), m: tBf('unitM'), s: tBf('unitS') };

  // The floating notice: the running offer, else the next one coming, else
  // the "we come to you" card. Each has its own dismissal key.
  const notice = OFFER_ON
    ? {
        title: tOffer('title'),
        body: tOffer('body'),
        cta: tOffer('cta'),
        href: NOV11_ON ? '/#eleven-eleven' : BF_ON ? '/#black-friday' : '/bmw-coding-price-calculator',
        storageKey: OFFER.noticeKey,
        variant: (XMAS_ON ? 'xmas' : NOV11_ON ? 'nov11' : 'blackfriday') as 'xmas' | 'nov11' | 'blackfriday',
        countdown: BF_ON ? { to: BF_ENDS_AT, label: tBf('countdownEnds'), done: tBf('countdownOver'), units: bfUnits } : undefined,
      }
    : NOV11_SOON
      ? { title: tSoon('nov11Notice'), body: tSoon('nov11Fine'), cta: tSoon('noticeCta'), href: '/#eleven-eleven', storageKey: NOV11_SOON_NOTICE_KEY, variant: 'nov11' as const }
      : BF_SOON
        ? {
            title: tSoon('bfNotice'),
            body: tSoon('bfFine'),
            cta: tSoon('noticeCta'),
            href: '/#black-friday',
            storageKey: BF_SOON_NOTICE_KEY,
            variant: 'blackfriday' as const,
            countdown: { to: BF_STARTS_AT, label: tBf('countdownStarts'), done: tBf('countdownLive'), units: bfUnits, reloadWhenDone: true },
          }
        : null;

  // '2' = the notice carries a countdown line and needs more room in the hero (globals.css).
  const noticeRoom = notice && 'countdown' in notice && notice.countdown ? '2' : '1';

  const mobileOnly = isMobileOnly();

  // Opening hours in the schema come from the same table the booking diary
  // uses (admin → hours), not from a copy typed into this file.
  const sbAdmin = getSupabaseAdmin();
  const hours: HoursMap = sbAdmin ? await getHours(sbAdmin).catch(() => DEFAULT_HOURS) : DEFAULT_HOURS;
  const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const hh = (n: number) => `${String(Math.min(n, 23)).padStart(2, '0')}:${n >= 24 ? '59' : '00'}`;
  const byWindow = new Map<string, string[]>();
  for (let d = 0; d < 7; d++) {
    const w = hours[d];
    if (!w) continue;
    const key = `${hh(w[0])}-${hh(w[1])}`;
    byWindow.set(key, [...(byWindow.get(key) ?? []), DAY[d]]);
  }
  const openingHoursSpecification = [...byWindow.entries()].map(([k, days]) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days,
    opens: k.split('-')[0],
    closes: k.split('-')[1],
  }));

  const sameAs = [
    GOOGLE_MAPS_URL,
    settings.instagram ? `https://instagram.com/${settings.instagram.replace(/^@/, '')}` : null,
    settings.telegram ? `https://t.me/${settings.telegram.replace(/^@/, '')}` : null,
  ].filter(Boolean) as string[];

  // Only emit rating data when there are real reviews — never fabricate it.
  const ratingData =
    reviews.length > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: (
              reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length
            ).toFixed(1),
            reviewCount: reviews.length,
            bestRating: 5,
          },
          review: reviews.slice(0, 8).map((r) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.author },
            reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
            reviewBody: r.body,
          })),
        }
      : {};

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      // WebSite entity — the primary signal Google uses to show "BMW Coding"
      // (not the bare domain) as the site name in results.
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'BMW Coding',
        alternateName: ['BMW Coding IE', 'BMW Coding Dublin'],
        url: SITE_URL,
        publisher: { '@id': `${SITE_URL}/#business` },
      },
      {
        '@type': 'AutoRepair',
        '@id': `${SITE_URL}/#business`,
        name: 'BMW Coding',
        alternateName: ['BMW Coding IE', 'BMW Coding Dublin'],
        description:
          'Independent BMW and MINI coding, diagnostics and retrofit specialist — mobile around Dublin and surrounding counties, or remotely anywhere in Ireland over ENET.',
        // The makes we work on (owner, 7 Dec 2026: MINI Cooper too).
        brand: [
          { '@type': 'Brand', name: 'BMW' },
          { '@type': 'Brand', name: 'MINI' },
        ],
        slogan: 'Dealer-level BMW coding, diagnostics and retrofits — Dublin and across Ireland',
        url: SITE_URL,
        telephone: settings.phone,
        email: settings.email,
        image: `${SITE_URL}/og.jpg`,
        logo: `${SITE_URL}/logo.png`,
        priceRange: '€€',
        areaServed: [
          { '@type': 'City', name: 'Dublin' },
          { '@type': 'City', name: 'Cork' },
          { '@type': 'City', name: 'Waterford' },
          { '@type': 'AdministrativeArea', name: 'County Dublin' },
          { '@type': 'AdministrativeArea', name: 'Kildare' },
          { '@type': 'AdministrativeArea', name: 'Wicklow' },
          { '@type': 'AdministrativeArea', name: 'Meath' },
          { '@type': 'Country', name: 'Ireland' },
        ],
        // A service-area business must not publish premises it no longer has —
        // Google suspends profiles for it, and customers turn up at a stranger's
        // unit. Only the town and country remain.
        address: mobileOnly
          ? { '@type': 'PostalAddress', addressLocality: 'Dublin', addressCountry: 'IE' }
          : {
              '@type': 'PostalAddress',
              streetAddress: 'Grants View, Greenogue Business Park',
              addressLocality: 'Rathcoole',
              addressRegion: 'Co. Dublin',
              addressCountry: 'IE',
            },
        ...(mobileOnly
          ? {}
          : { geo: { '@type': 'GeoCoordinates', latitude: 53.3000625, longitude: -6.4818572 } }),
        ...(openingHoursSpecification.length ? { openingHoursSpecification } : {}),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'BMW coding & retrofit services',
          itemListElement: catalog.flatMap((cat) =>
            cat.services.map((s) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: s.title, areaServed: 'Ireland' },
            })),
          ),
        },
        sameAs,
        hasMap: GOOGLE_MAPS_URL,
        ...ratingData,
      },
    ],
  };

  return (
    <NextIntlClientProvider>
      {/* The <html> element is rendered statically as lang="en" in the root
          layout; correct it to the active locale on the client for a11y/SEO. */}
      {locale !== 'en' && (
        <script
          dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(locale)}` }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c').replace(/>/g, '\\u003e'),
        }}
      />
      {/* Reserve the notice's space in the hero before first paint; doing it
          after hydration shifted the whole page (CLS). Key matches Announcement. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(localStorage.getItem(${JSON.stringify(notice ? notice.storageKey : NOTICE_KEY)})!=='seen')document.documentElement.dataset.notice='${noticeRoom}'}catch(e){document.documentElement.dataset.notice='${noticeRoom}'}`,
        }}
      />
      {/* During an offer, or before one, its notice replaces the "we come to you" one. */}
      {notice ? (
        <Announcement
          title={notice.title}
          body={notice.body}
          cta={notice.cta}
          href={notice.href}
          dismissLabel={tNotice('dismiss')}
          storageKey={notice.storageKey}
          variant={notice.variant}
          countdown={'countdown' in notice ? notice.countdown : undefined}
        />
      ) : (
        <Announcement
          title={tNotice('title')}
          body={tNotice('body')}
          cta={tNotice('cta')}
          href="/find-us"
          dismissLabel={tNotice('dismiss')}
        />
      )}
      {children}
      <SectionTime />
      <CallHours whatsapp={settings.whatsapp} />
      <WhatsAppFloat whatsapp={settings.whatsapp} />
      <CookieConsent
        text={tCookie('text')}
        necessaryOnly={tCookie('necessaryOnly')}
        acceptAll={tCookie('acceptAll')}
      />
    </NextIntlClientProvider>
  );
}

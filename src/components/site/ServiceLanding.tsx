import type { CSSProperties } from 'react';
import { ArrowRight, Check, MapPin, MessageCircle } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { getCatalog, getGallery, getSettings, waLink } from '@/lib/data';
import { Header } from './Header';
import { Footer } from './Footer';
import { HONEST_COMPATIBILITY_NOTE } from '@/lib/servicePages';
import { ALL_LANDINGS } from '@/lib/landings';
import { MobileActionBar } from './MobileActionBar';
import Image from 'next/image';
import { BLOG_POSTS } from '@/lib/blog';
import { OfferPrice } from './OfferPrice';
import { OFFER, OFFER_ON } from '@/lib/season';
import { OFFER_RULE } from '@/lib/pricing';
import { Snowfall, XmasGlow } from './Snowfall';
import { QuoteLink } from './QuoteLink';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bmwcoding.ie';
const DEFAULT_AREA = ['Dublin', 'Kildare', 'Wicklow', 'Meath', 'Ireland'];

export async function ServiceLanding({
  slug,
  /** Page-scoped accent. Defaults to the BMW blue, so other landings are
   *  untouched; pages with their own identity (e.g. Japan imports) pass a
   *  colour that meets 4.5:1 on the graphite background. */
  accent = '#1C69D4',
  accentSoft = '#A1A6AD',
}: {
  slug: string;
  accent?: string;
  accentSoft?: string;
}) {
  const p = ALL_LANDINGS[slug];
  if (!p) return null;
  const AREA = p.area ?? DEFAULT_AREA;
  const settings = await getSettings();
  // Real jobs from the owner's gallery whose caption mentions this service
  // or chassis — the brief asks for genuine photos on every landing.
  const words = (p.galleryMatch ?? []).map((w) => w.toLowerCase());
  const work = words.length
    ? (await getGallery()).filter((g) => {
        const c = g.caption.toLowerCase();
        return words.some((w) => (/^[a-z]\d{2}$/.test(w) ? new RegExp(`\\b${w}\\b`).test(c) : c.includes(w)));
      }).slice(0, 4)
    : [];

  const wa = waLink(settings.whatsapp, p.waMessage);
  // One rule for every offer (pricing.ts) — and the prices written in the
  // page text are the regular ones, so say so.
  const regularNote = `Struck-through prices are the regular ones, as are the prices in the text below. ${OFFER.name} offer until ${OFFER.until}: −${OFFER.pct}% ${OFFER_RULE}.`;
  // The job this page is about, filled into the form on the home page: the
  // catalogue's own name for it when there is one, so the booking form can
  // tell whether it may be done remotely.
  const titles = p.quoteService ? (await getCatalog()).flatMap((c) => c.services.map((s) => s.title)) : [];
  const quoteService = p.quoteService
    ? titles.find((t) => t.toLowerCase().includes(p.quoteService!.toLowerCase())) ?? p.serviceName.replace(/^BMW\s+/i, '')
    : undefined;
  // Guides that point at this page (each post lists the services it relates
  // to) — so every service page links back to the articles that explain it.
  const guides = BLOG_POSTS.filter((post) => post.related.some((r) => r.slug === p.slug)).slice(0, 4);
  const url = `${SITE_URL}/${p.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: p.serviceName,
        serviceType: p.serviceName,
        description: p.metaDescription,
        url,
        areaServed: AREA.map((name) => ({ '@type': 'AdministrativeArea', name })),
        // The business entity is defined once in the layout; point at it so
        // Google sees one provider, not a second, thinner copy per page.
        provider: { '@id': `${SITE_URL}/#business` },
        brand: { '@type': 'Brand', name: p.brand ?? 'BMW' },
        ...(p.price?.amount
          ? {
              offers: {
                '@type': 'Offer',
                priceCurrency: 'EUR',
                priceSpecification: { '@type': 'PriceSpecification', minPrice: p.price.amount, priceCurrency: 'EUR' },
                url,
              },
            }
          : {}),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: p.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: p.serviceName, item: url },
        ],
      },
    ],
  };

  // A function, not a shared element: rendering one JSX object in two places
  // trips React's server-payload de-duplication in Next 14 — dev crashed with
  // "reading 'is'" and production logged 8×#418 + #423 on every landing page.
  // Booking and a price are separate paths: "Book" opens the booking form,
  // "Request a quote" the three-field price form — both with this page's job
  // filled in. Dealers get one WhatsApp button for a batch instead.
  const quoteLine = () => (
    <p className="mt-4 text-sm text-muted">
      Just want a price first?{' '}
      <QuoteLink mode="quote" service={quoteService} className="font-semibold text-[color:var(--page-accent)] underline-offset-4 hover:underline">
        Request a quote →
      </QuoteLink>
    </p>
  );
  const ctaRow = () =>
    p.bulkCta ? (
      <div className="mt-8">
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={waLink(settings.whatsapp, p.bulkCta.waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2"
          >
            <MessageCircle size={16} /> {p.bulkCta.label}
          </a>
          <QuoteLink mode="book" service={quoteService} className="btn-ghost">
            Book BMW Coding
          </QuoteLink>
        </div>
        <p className="mt-3 text-sm text-muted">{p.bulkCta.note}</p>
      </div>
    ) : (
      <div className="mt-8">
        <div className="flex flex-wrap items-center gap-4">
          <QuoteLink mode="book" service={quoteService} className="btn-primary">
            Book BMW Coding
          </QuoteLink>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2">
            <MessageCircle size={16} /> WhatsApp Your BMW Details
          </a>
        </div>
        {quoteLine()}
      </div>
    );

  return (
    <div
      className="grain relative min-h-screen"
      style={{ '--page-accent': accent, '--page-accent-soft': accentSoft } as CSSProperties}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c').replace(/>/g, '\\u003e'),
        }}
      />
      <Header />

      <main>
        {/* Hero */}
        <section className="notice-room relative overflow-hidden border-b border-white/5 pb-14 pt-28 md:pb-20 md:pt-40">
          <div className="absolute inset-0 -z-10">
            <div className="blueprint absolute inset-0 opacity-60" />
            <div className="absolute inset-0 hero-glow" />
            <XmasGlow />
            <Snowfall />
          </div>
          <div className="mx-auto max-w-edge px-5 md:px-8">
            <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-faint">
              <Link href="/" className="transition-colors hover:text-ink">Home</Link>
              <span>/</span>
              <span className="text-muted">{p.serviceName}</span>
            </nav>
            <div className="mb-5 flex items-center gap-3">
              <span className="m-stripe h-[3px] w-12" />
              <span className="label text-[color:var(--page-accent-soft)]">{p.eyebrow}</span>
            </div>
            <h1 className="max-w-4xl font-display text-[clamp(2.1rem,6vw,4.2rem)] leading-[0.95]">{p.h1}</h1>
            {/* What the customer gets, straight under the heading (Japan page brief, 2 Dec 2026). */}
            {p.heroPoints && (
              <ul className="mt-6 grid max-w-2xl gap-2 sm:grid-cols-2">
                {p.heroPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-[15px] text-ink">
                    <Check size={17} className="mt-0.5 shrink-0 text-[color:var(--page-accent)]" aria-hidden="true" /> {pt}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{p.heroSub}</p>
            {p.price && (
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                {/* inline-block, not flex: flex items drop the spaces between the
                    struck price and the words after it ("€135on NBT Evo"). */}
                <p className="inline-block rounded-[20px] border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-semibold leading-relaxed text-ink">
                  <OfferPrice text={p.price.text} />
                </p>
                {p.priceLink && (
                  <Link
                    href={`/${p.priceLink.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[color:var(--page-accent)] underline-offset-4 hover:underline"
                  >
                    {p.priceLink.label} <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}
            {/* A fixed price beside the main one (the older NBT), never struck through. */}
            {p.fixedPrice && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{p.fixedPrice}</p>}
            {/* Extra charges on their own line: work (the ID6 update) with its
                offer price, parts and the call-out at their own price. */}
            {p.extras && (
              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-faint">
                Extras:{' '}
                {p.extras.map((x, i) => (
                  <span key={i}>
                    {i > 0 && ' · '}
                    {x.discounted ? <OfferPrice text={x.text} tag={false} /> : x.text}
                  </span>
                ))}
              </p>
            )}
            {/* During an offer, say which figure is which and what the discount covers. */}
            {OFFER_ON && p.price?.text.includes('€') && (
              <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-faint">{regularNote}</p>
            )}
            {ctaRow()}
            <p className="mt-6 flex items-center gap-2 text-sm text-faint">
              <MapPin size={15} className="text-[color:var(--page-accent)]" /> In person across Dublin, Kildare, Wicklow &amp; Meath · remote across Ireland
            </p>
          </div>
        </section>

        {/* Intro */}
        <section className="border-b border-white/5 py-16 md:py-20">
          <div className="mx-auto max-w-edge px-5 md:px-8">
            <div className="grid grid-cols-12 gap-y-8 lg:gap-x-10">
              <div className="col-span-12 lg:col-span-7">
                {p.intro.map((para, i) => (
                  <p key={i} className="mb-5 max-w-2xl text-base leading-relaxed text-muted">{para}</p>
                ))}
              </div>
              <div className="col-span-12 lg:col-span-5">
                <div className="border border-white/10 bg-graphite-800">
                  <div className="m-stripe h-1 w-full" />
                  <div className="p-6">
                    <h2 className="label mb-4 border-l-2 border-[color:var(--page-accent)] pl-3">{p.includedHeading}</h2>
                    <ul className="space-y-2.5">
                      {p.included.map((it) => (
                        <li key={it} className="flex items-start gap-2.5 text-sm text-ink">
                          <Check size={16} className="mt-0.5 shrink-0 text-[color:var(--page-accent)]" /> {it}
                        </li>
                      ))}
                    </ul>
                    {OFFER_ON && p.included.some((it) => it.includes('€')) && (
                      <p className="mt-4 text-[12px] leading-relaxed text-faint">
                        Regular prices — −{OFFER.pct}% on the work until {OFFER.until}.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Supported models */}
        <section className="border-b border-white/5 py-16 md:py-20">
          <div className="mx-auto max-w-edge px-5 md:px-8">
            <h2 className="font-display text-[clamp(1.8rem,4vw,3rem)] leading-tight">{p.modelsHeading}</h2>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {p.models.map((m) => (
                <li key={m} className="flex items-start gap-3 border border-white/8 bg-graphite-800/40 p-4 text-sm text-muted">
                  <span className="mt-1 h-3 w-[3px] shrink-0 bg-[color:var(--page-accent)]" /> {m}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Upgrade paths (model pages) */}
        {p.upgrades && p.upgrades.length > 0 && (
          <section className="border-b border-white/5 py-16 md:py-20">
            <div className="mx-auto max-w-edge px-5 md:px-8">
              <h2 className="font-display text-[clamp(1.8rem,4vw,3rem)] leading-tight">Upgrades for this model</h2>
              <p className="mt-3 max-w-2xl text-sm text-muted">What is realistic depends on the head unit and build date — every item below is confirmed from your VIN before booking.</p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {p.upgrades.map((u) => (
                  <Link
                    key={u.title}
                    href={`/${u.slug}`}
                    className="group flex flex-col border border-white/8 bg-graphite-800/40 p-5 transition-colors hover:border-[color:var(--page-accent)]"
                  >
                    <h3 className="text-base font-semibold text-ink">{u.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{u.body}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[color:var(--page-accent)]">
                      Details <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Real work */}
        {work.length > 0 && (
          <section className="border-b border-white/5 py-16 md:py-20">
            <div className="mx-auto max-w-edge px-5 md:px-8">
              <h2 className="font-display text-[clamp(1.8rem,4vw,3rem)] leading-tight">Real work, real cars</h2>
              <p className="mt-3 max-w-2xl text-sm text-muted">Photos from jobs we have completed — not stock images.</p>
              <ul className={`mt-8 grid gap-4 ${work.length === 1 ? 'max-w-md' : 'sm:grid-cols-2'} ${work.length > 2 ? 'lg:grid-cols-4' : ''}`}>
                {work.map((g) => (
                  <li key={g.id} className="overflow-hidden border border-white/8 bg-graphite-800/40">
                    <div className="relative aspect-[4/3] w-full">
                      <Image
                        src={g.image_url}
                        alt={g.caption}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    <p className="p-3 text-sm text-muted">{g.caption}</p>
                  </li>
                ))}
              </ul>
              <Link href="/#work" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-[color:var(--page-accent)] hover:underline">
                See all our work <ArrowRight size={14} />
              </Link>
            </div>
          </section>
        )}

        {/* Process */}
        <section className="border-b border-white/5 py-16 md:py-20">
          <div className="mx-auto max-w-edge px-5 md:px-8">
            <h2 className="font-display text-[clamp(1.8rem,4vw,3rem)] leading-tight">How it works</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {p.process.map((step, i) => (
                <div key={step.title} className="border border-white/8 bg-graphite-800/40 p-5">
                  <span className="inline-flex h-6 w-6 items-center justify-center border border-[color:var(--page-accent)] font-mono text-[10px] text-[color:var(--page-accent)]">0{i + 1}</span>
                  <h3 className="mt-2 text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              ))}
            </div>
            {ctaRow()}
          </div>
        </section>

        {/* FAQ */}
        <section className="border-b border-white/5 py-16 md:py-20">
          <div className="mx-auto max-w-edge px-5 md:px-8">
            <h2 className="font-display text-[clamp(1.8rem,4vw,3rem)] leading-tight">Frequently asked questions</h2>
            <div className="mt-8 max-w-3xl divide-y divide-white/8 border-y border-white/8">
              {p.faqs.map((f) => (
                <div key={f.q} className="py-6">
                  <h3 className="text-lg font-semibold text-ink">{f.q}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{f.a}</p>
                </div>
              ))}
            </div>
            {OFFER_ON && p.faqs.some((f) => f.a.includes('€')) && (
              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-faint">
                Prices in these answers are regular prices. {OFFER.name} offer until {OFFER.until}: −{OFFER.pct}% {OFFER_RULE}.
              </p>
            )}
            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-faint">{HONEST_COMPATIBILITY_NOTE}</p>
          </div>
        </section>

        {/* Related + CTA */}
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-edge px-5 md:px-8">
            {guides.length > 0 && (
              <div className="mb-10">
                <h2 className="label mb-5">Guides on this topic</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {guides.map((g) => (
                    <li key={g.slug}>
                      <Link
                        href={`/blog/${g.slug}`}
                        className="group flex h-full items-start justify-between gap-3 border border-white/10 bg-graphite-800/40 p-4 text-sm text-muted transition-colors hover:border-[color:var(--page-accent)] hover:text-ink"
                      >
                        <span>{g.title}</span>
                        <ArrowRight size={14} className="mt-0.5 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <h2 className="label mb-5">Related BMW services</h2>
            <div className="flex flex-wrap gap-3">
              {p.related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/${r.slug}`}
                  className="inline-flex items-center gap-2 border border-white/10 px-4 py-2.5 text-sm text-muted transition-colors hover:border-[color:var(--page-accent)] hover:text-ink"
                >
                  {r.label} <ArrowRight size={14} />
                </Link>
              ))}
            </div>

            <div className="mt-12 border border-white/10 bg-graphite-800">
              <div className="m-stripe h-1 w-full" />
              <div className="flex flex-col items-start justify-between gap-5 p-7 md:flex-row md:items-center">
                <div>
                  <h2 className="font-display text-2xl text-ink">Ready when you are</h2>
                  <p className="mt-1 text-sm text-muted">Send your model, year and what you want — we’ll confirm what’s possible and the price up front.</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <QuoteLink mode="quote" service={quoteService} className="btn-primary">Request a quote</QuoteLink>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2">
                    <MessageCircle size={16} /> WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer settings={settings} />
      <MobileActionBar phone={settings.phone} whatsapp={settings.whatsapp} />
    </div>
  );
}

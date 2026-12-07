import type { Metadata } from 'next';
import { seoDescription, seoTitle } from './seoText';
import { CARPLAY_EXTRAS, CARPLAY_PRICE, ID6_WITH_JAPAN_TEXT, JAPAN_DEALER_EXTRAS, JAPAN_EXTRAS, JAPAN_PRICE, NBT_WIRED_TEXT, type ExtraPart } from './priceText';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bmwcoding.ie';

export type ServiceFaq = { q: string; a: string };
export type RelatedLink = { slug: string; label: string };

export type ServicePage = {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  serviceName: string;
  eyebrow: string;
  h1: string;
  heroSub: string;
  intro: string[];
  includedHeading: string;
  included: string[];
  modelsHeading: string;
  models: string[];
  process: { title: string; body: string }[];
  faqs: ServiceFaq[];
  related: RelatedLink[];
  /** Short, pre-filled WhatsApp message for this service. */
  waMessage: string;
  /** areaServed override for schema (defaults to Dublin + surrounding). */
  area?: string[];
  /** Shown in the hero; `amount` (EUR, lowest real price) also feeds the schema offer. */
  price?: { amount?: number; text: string };
  /** Model pages: upgrade paths for this chassis, each linking to its service page. */
  upgrades?: { title: string; body: string; slug: string }[];
  /** Case-insensitive words; gallery photos whose caption contains one are shown as real work. */
  galleryMatch?: string[];
  /** The job this page is about, filled into the form on the home page: a
   *  word that finds the catalogue service ("carplay"), else the page's own
   *  service name is used. Generic pages leave it out. */
  quoteService?: string;
  /** Extra charges, shown under the price on their own line; work in them is
   *  shown with the offer price, parts and the call-out at their own price. */
  extras?: ExtraPart[];
  /** What the customer gets, as a short checklist in the hero. */
  heroPoints?: string[];
  /** A link shown beside the price (e.g. owners' page → dealers' page). */
  priceLink?: { slug: string; label: string };
  /** Replaces the hero call to action with one WhatsApp button (dealers). */
  bulkCta?: { label: string; waMessage: string; note: string };
  /** The make in the page's schema; BMW unless set (the MINI page). */
  brand?: string;
  /** A second price line under the price, shown as written — a fixed price
   *  that offers never discount (the older NBT's wired CarPlay). */
  fixedPrice?: string;
};

// Reusable honest closing note shown on every page.
const HONEST_NOTE =
  'What is possible depends on your exact model, year, head unit (NBT, NBT Evo or MGU) and software version, plus any installed hardware. We confirm compatibility from your model, year and VIN before any work starts.';

export const SERVICE_PAGES: Record<string, ServicePage> = {
  'bmw-coding-dublin': {
    slug: 'bmw-coding-dublin',
    price: { amount: 80, text: 'From €80 per visit or session · single settings from €40, combined' },
    metaTitle: 'BMW Coding Dublin | Mobile Specialist, From €80',
    metaDescription:
      'BMW coding specialist in Dublin — we come to your home or work. Hidden features, CarPlay, iDrive and comfort coding for F & G series from €80. Pay when it works.',
    serviceName: 'BMW Coding',
    eyebrow: 'BMW Coding · Dublin & Ireland',
    h1: 'BMW Coding Dublin — Hidden Features, iDrive Coding & Retrofits',
    heroSub:
      'Independent BMW coding in Dublin for F-Series and G-Series cars. We enable hidden features, fine-tune iDrive and comfort functions, and back it with ISTA diagnostics — in person around Dublin or remotely across Ireland where supported.',
    intro: [
      'BMW coding changes software parameters that already live inside your car. Instead of swapping parts, we adjust how the existing control units behave — enabling features that are dormant from the factory, tidying up convenience functions, and tailoring the car to how you actually drive it. Everything we change is reversible, and we can return any setting to factory before a dealer visit.',
      'BMW Coding is an independent BMW coding specialist based in Dublin. Most work is done in person across Dublin, Kildare, Wicklow, Meath and Louth, and remote BMW coding is available across Ireland when your car and connection support it. You pay on completion, once the feature has been shown working on your car.',
      'Looking for BMW coding near you? There is no workshop to drive to and no dealer queue: this is a mobile BMW coding service, so the coder comes to your driveway or your work car park anywhere in Dublin — north side, south side, the city or the suburbs. Whether you call it coding, programming or unlocking features, it is the same job: one visit, every change shown working on your car, and payment only after that.',
    ],
    includedHeading: 'What BMW coding can enable',
    included: [
      'Apple CarPlay and, where supported, Android Auto activation',
      'Video in Motion — passenger media on the move (passenger use only)',
      'Comfort Access tweaks, auto-folding mirrors and one-touch windows',
      'Welcome / Coming Home lighting and ambient lighting coding',
      'Sport displays, M View instrument layouts and digital gauges',
      'Speed limit display, traffic sign recognition and Start/Stop memory',
      'Hidden menus, service functions and bespoke coding to your spec',
    ],
    modelsHeading: 'BMW models and systems we code',
    models: [
      'F-Series: F20, F21, F30, F31, F32, F36, F10, F11, F80, F82 and related chassis',
      'G-Series: G20, G30, G31, G01, G05 and other current platforms',
      'Head units: NBT (iDrive 4), NBT Evo (iDrive 5/6) and MGU (iDrive 7/8) — CarPlay on NBT Evo or newer, wired CarPlay + Android Auto on NBT (€200)',
      'Tooling: ISTA / Rheingold, E-Sys with PSdZData, BimmerCode and ENET / OBD',
    ],
    process: [
      { title: 'Send your details', body: 'Message us your model, year, VIN-derived build and what you want enabled. We confirm what is realistic on your exact car before you commit to anything.' },
      { title: 'In person or remote', body: 'We come to the car around Dublin, or you connect a laptop and ENET cable for remote coding anywhere in Ireland where supported.' },
      { title: 'Code and verify', body: 'We apply the coding, show each feature working, and document anything worth noting. Diagnostics and conversion prices are agreed up front.' },
      { title: 'Pay on completion', body: 'You see the result before you pay. Card or cash, no dealer queue and no upfront deposit.' },
    ],
    faqs: [
      { q: 'Which BMW models do you code?', a: 'F-Series and G-Series cars with NBT, NBT Evo and MGU head units (iDrive 4 to 8). Send your model, year and VIN-derived build and we will confirm exactly what is possible on your car.' },
      { q: 'Will coding affect my BMW warranty?', a: 'Coding adjusts software values that already exist in the car and is reversible. We can return any setting to factory before a dealer visit, and we will tell you up front if a request is likely to be flagged.' },
      { q: 'Can BMW coding be done remotely?', a: 'Yes, for many functions. You connect a laptop with an ENET cable to the OBD port and we code over the connection. Some coding and all hardware retrofits need to be done in person.' },
      { q: 'How long does BMW coding take?', a: 'Most coding sessions take from thirty minutes to a couple of hours depending on how many features are involved and whether diagnostics are needed first.' },
      { q: 'Is there a BMW coding specialist near me in Dublin?', a: 'Yes — and you do not have to find us, we come to you. BMW Coding is a mobile service covering all of Dublin and the commuter counties (Kildare, Wicklow, Meath). Further away, most coding can be done remotely with a laptop and an ENET cable. Send your Eircode or area and we tell you the travel cost before you book.' },
      { q: 'How much does BMW coding cost in Dublin?', a: 'A coding visit or remote session starts at €80: single settings are from €40 each and are combined into one job. Apple CarPlay activation is €150 on NBT Evo and €220 on iDrive 7. The call-out around Dublin is €20, and there is none for remote coding. You get the exact figure before you book and pay only when you have seen it working.' },
      { q: 'Is BMW coding the same as BMW programming?', a: 'People use both words. Strictly, coding switches on or changes functions that are already in the car’s software, while programming (flashing) installs newer software on a control unit — an iDrive ID4 to ID6 update is programming, folding mirrors on lock is coding. We do both, with BMW’s own tools: ISTA and E-Sys.' },
      { q: 'Can I code my BMW myself with an app like BimmerCode?', a: 'For simple comfort settings an app can work, and plenty of owners use one. It cannot do the jobs that need activation codes or new software — Apple CarPlay, navigation maps, a Japan to EU conversion, an iDrive update — and a mistake in expert mode can leave a module needing recovery. That is the work people book us for.' },
    ],
    related: [
      { slug: 'mini-cooper-coding-dublin', label: 'MINI Cooper coding' },
      { slug: 'apple-carplay-activation-dublin', label: 'Apple CarPlay activation' },
      { slug: 'bmw-diagnostics-dublin', label: 'BMW diagnostics with ISTA' },
      { slug: 'bmw-retrofits-dublin', label: 'BMW retrofits in Dublin' },
      { slug: 'remote-bmw-coding-ireland', label: 'remote BMW coding across Ireland' },
    ],
    waMessage: 'Hi — I’d like BMW coding in Dublin. My car is a ',
  },

  'apple-carplay-activation-dublin': {
    slug: 'apple-carplay-activation-dublin',
    price: { amount: CARPLAY_PRICE.nbt, text: `€${CARPLAY_PRICE.nbt} on NBT Evo · €${CARPLAY_PRICE.mgu} on iDrive 7 (MGU) · one-off, no subscription` },
    fixedPrice: NBT_WIRED_TEXT,
    extras: CARPLAY_EXTRAS,
    quoteService: 'carplay',
    galleryMatch: ['carplay'],
    metaTitle: 'BMW Apple CarPlay Activation Dublin | From €150',
    metaDescription:
      'Apple CarPlay activation in Dublin — we come to your car. €150 on NBT Evo, €220 on iDrive 7, one-off with no subscription. Compatibility checked from your VIN.',
    serviceName: 'BMW Apple CarPlay Activation',
    eyebrow: 'Apple CarPlay · Dublin & Ireland',
    h1: 'BMW Apple CarPlay Activation Dublin — Wireless CarPlay Coding',
    heroSub:
      'Full Apple CarPlay activation for supported BMWs in Dublin and across Ireland — on NBT Evo (iDrive 5/6) and MGU (iDrive 7) head units, wired or wireless where the build supports it, at your car or remotely over ENET.',
    intro: [
      'Many BMWs already have the hardware for Apple CarPlay but ship with it locked or trial-limited. We enable full, unrestricted CarPlay through coding — no subscription, no annual fee — so your iPhone connects every time you get in the car. On most NBT Evo and MGU systems this includes wireless CarPlay, with wired activation on systems that support it.',
      'Activation is available in person around Dublin and the surrounding counties, or remotely across Ireland when your car and connection allow it. We confirm your head unit and software version first so you know exactly what your car will get before booking.',
    ],
    includedHeading: 'What CarPlay activation includes',
    included: [
      'Full Apple CarPlay enabled — no trial limit, no subscription',
      'Wireless CarPlay on supported NBT Evo and MGU systems',
      'Wired CarPlay where the system supports it',
      'CarPlay integrated into the native iDrive interface',
      'Android Auto assessed and enabled where the system supports it',
      'A quick check that everything connects before you pay',
    ],
    modelsHeading: 'Supported head units and models',
    models: [
      'NBT Evo (ID5/ID6) — wired and wireless CarPlay on most builds',
      'MGU (iDrive 7/8) — wireless CarPlay; Android Auto on supported builds',
      'NBT (iDrive 4, roughly 2013–2016) — wired CarPlay and Android Auto together by coding, €200 (a fixed price, not part of offers); CIC and EntryNav — no CarPlay, and we tell you before you book',
      'Common platforms: F30, F31, F32, F36, F10, G20, G30, G01, G05 and related',
    ],
    process: [
      { title: 'Confirm your system', body: 'Send your model, year and VIN-derived build. We identify your head unit and tell you whether wired, wireless or both are possible.' },
      { title: 'Book in or go remote', body: 'We meet the car around Dublin, or you connect a laptop and ENET cable for remote activation across Ireland where supported.' },
      { title: 'Activate and pair', body: 'We code CarPlay on, pair your iPhone and confirm it works on your screen before anything else.' },
      { title: 'Pay on completion', body: 'You only pay once CarPlay is running on your car. Activation is €150 on NBT Evo and €220 on MGU.' },
    ],
    faqs: [
      { q: 'Can you activate Apple CarPlay on my BMW?', a: 'On most NBT Evo and MGU systems, yes. Send your model, year and VIN-derived build and we will confirm whether wired, wireless or both are supported on your exact car.' },
      { q: 'Is wireless CarPlay included?', a: 'On supported NBT Evo and MGU head units, wireless CarPlay is included. Some older systems support wired CarPlay only — we confirm this before booking.' },
      { q: 'Is there a subscription after activation?', a: 'No. We enable full CarPlay through coding, so there is no trial limit and no annual fee once it is activated.' },
      { q: 'Can you also activate Android Auto?', a: 'Yes — €200 on iDrive 7 (MGU), and now natively on NBT Evo with ID6: €150 for Android Auto on its own (without CarPlay activation and antenna), or €250 together with the CarPlay activation it runs on. Ask us with your build and we will confirm before booking.' },
      { q: 'Can Apple CarPlay be added to a BMW that did not come with it?', a: 'On most BMWs built from 2016 with the NBT Evo or iDrive 7 system, yes — CarPlay is activated in the car’s own iDrive, with no box or screen swap. It is an upgrade in software, not a hardware retrofit: the car already has what it needs. Before 2016, the NBT unit (iDrive 4) can have wired CarPlay and Android Auto by coding for €200; older CIC and EntryNav units cannot. Send your VIN and we tell you which case yours is.' },
      { q: 'How much does BMW Apple CarPlay cost in Ireland?', a: '€150 on NBT Evo (most 2016–2019 cars) and €220 on iDrive 7 (2020 onwards) — a one-off activation, no subscription. If your car needs the Wi-Fi antenna for wireless CarPlay it is €30 fitted. On the older NBT (iDrive 4, roughly 2013–2016) wired CarPlay and Android Auto together are €200. The call-out around Dublin is €20.' },
      { q: 'Where can I get BMW CarPlay activation near me?', a: 'We come to you: home or work, anywhere in Dublin and the surrounding counties. Elsewhere in Ireland it can be activated remotely with a laptop and an ENET cable at your end.' },
    ],
    related: [
      { slug: 'mini-cooper-coding-dublin', label: 'MINI Cooper coding' },
      { slug: 'bmw-android-auto-activation', label: 'BMW Android Auto activation' },
      { slug: 'bmw-fullscreen-carplay', label: 'fullscreen CarPlay' },
      { slug: 'bmw-id4-to-id6-upgrade', label: 'iDrive ID4 → ID6 update' },
      { slug: 'bmw-carplay-activation-ireland', label: 'CarPlay activation outside Dublin' },
      { slug: 'bmw-map-updates-fsc-codes', label: 'BMW map updates and FSC codes' },
    ],
    waMessage: 'Hi — I’d like Apple CarPlay activation on my BMW. My car is a ',
  },

  'bmw-android-auto-activation': {
    slug: 'bmw-android-auto-activation',
    fixedPrice: NBT_WIRED_TEXT,
    quoteService: 'android auto',
    // NBT Evo ID6 (owner, 10 Nov 2026): €150 for Android Auto alone, €250
    // together with the CarPlay activation and the antenna.
    price: { amount: 150, text: 'New (beta): €150 on NBT Evo (ID6), without CarPlay activation and antenna — €250 with both · €200 on iDrive 7 (MGU) · iDrive 8.5 from €400 · iDrive 8 per car' },
    galleryMatch: ['android'],
    metaTitle: 'BMW Android Auto Ireland | Now on NBT Evo ID6 & iDrive 7',
    metaDescription:
      'Native Android Auto for BMW in Ireland — now on NBT Evo ID6 (€150, or €250 with CarPlay) as well as iDrive 7 (€200). No adapter box. Mobile in Dublin or remote.',
    serviceName: 'BMW Android Auto Activation',
    eyebrow: 'Android Auto · Dublin & Ireland',
    h1: 'BMW Android Auto Activation Ireland — Now on NBT Evo ID6',
    heroSub:
      'Native Android Auto for BMW in Dublin and across Ireland — on iDrive 7 (MGU), and now on NBT Evo with ID6: the iDrive 6 cars that were always told it could not be done.',
    intro: [
      'Android Auto has always been an iDrive 7 feature, so owners of NBT Evo cars were told it could not be done. We now activate it natively on NBT Evo with ID6 software: Google Maps, Waze, Spotify, calls and messages on the car’s own screen, with no adapter box or dongle. It is €150, one-off, for Android Auto on its own — that is without the Apple CarPlay activation and the Wi-Fi antenna. Android Auto runs on CarPlay, so if CarPlay is not active on your car yet it is €250 for everything: the CarPlay activation, the Wi-Fi antenna if your car needs one, and Android Auto. It is still in testing (beta): it may not work on every car or phone, it is done at your own risk and we can’t take responsibility for how it behaves — you only pay if you see it working.',
      'On iDrive 7 (MGU) we enable Android Auto through coding for €200. Every car is checked from its VIN first, so you know before booking whether your head unit and software version support it. NBT Evo cars still on ID4/ID5 software get the ID6 update first — we confirm the price for both together. Activation is done in person around Dublin or remotely across Ireland.',
    ],
    includedHeading: 'What Android Auto activation includes',
    included: [
      'Native Android Auto on NBT Evo (ID6) — new, in beta testing, €150 (without CarPlay activation and antenna)',
      'CarPlay not active yet? €250 for everything on NBT Evo: CarPlay activation, Wi-Fi antenna (if needed) and Android Auto',
      'Android Auto on MGU (iDrive 7) — €200',
      'Integration into the car’s own iDrive screen — no adapter box',
      'A clear compatibility check from your VIN before booking',
      'Pairing and a working confirmation before you pay',
      'On iDrive 7, CarPlay can be activated in the same session',
    ],
    modelsHeading: 'Supported systems',
    models: [
      'NBT Evo (iDrive 6) with ID6 software — now supported, €150 (€250 with CarPlay activation and antenna)',
      'NBT Evo on ID4/ID5 software — ID6 update first, price for both confirmed from the VIN',
      'MGU (iDrive 7) — supported on most builds, €200',
      'iDrive 8.5 from €400 · iDrive 8 quoted per car',
    ],
    process: [
      { title: 'Compatibility check', body: 'Send your model, year and VIN. We confirm your head unit and software version, and whether it needs the ID6 update first, before anything is booked.' },
      { title: 'In person or remote', body: 'We come to the car around Dublin, or you connect a laptop and ENET cable for remote activation across Ireland where supported.' },
      { title: 'Activate and pair', body: 'We activate Android Auto, pair your phone and show it working on the iDrive screen.' },
      { title: 'Pay on completion', body: 'You pay once it is shown working: €150 on NBT Evo ID6 (€250 with CarPlay activation and antenna), €200 on iDrive 7. iDrive 8 is quoted per car from your VIN.' },
    ],
    faqs: [
      { q: 'Is Android Auto on NBT Evo finished?', a: 'Not yet — it is in beta testing. It may not work on every car or with every phone, it is done at your own risk and we cannot take responsibility for how it behaves. You only pay once you have seen it working on your car.' },
      { q: 'Can you activate Android Auto on NBT Evo (iDrive 6)?', a: 'Yes — on NBT Evo with ID6 software we now activate native Android Auto for €150. That price is Android Auto on its own, without the CarPlay activation and antenna; with both it is €250. Cars still on ID4/ID5 get the ID6 update first; we confirm it from your VIN.' },
      { q: 'Is it an adapter or a box?', a: 'No. It is activated in the car’s own iDrive system, so it runs on the original screen with nothing plugged in behind the dash.' },
      { q: 'Can I have both CarPlay and Android Auto?', a: 'Where your system supports both, yes — we can activate them in the same session. On NBT Evo the two together are €250, Wi-Fi antenna included if the car needs one. We confirm what your exact car supports beforehand.' },
      { q: 'Can this be done remotely?', a: 'Yes, where supported. You connect a laptop and ENET cable to the OBD port and we activate over the connection.' },
      { q: 'Can Android Auto be added to iDrive 6 as an upgrade?', a: 'Yes — that is the new part. On NBT Evo with ID6 software Android Auto is activated natively, with no retrofit box: €150 if Apple CarPlay is already active on the car, or €250 together with the CarPlay activation and the Wi-Fi antenna. A car still on ID4/ID5 needs the ID6 update first.' },
    ],
    related: [
      { slug: 'apple-carplay-activation-dublin', label: 'Apple CarPlay activation' },
      { slug: 'bmw-id4-to-id6-upgrade', label: 'iDrive ID4 → ID6 update' },
      { slug: 'remote-bmw-coding-ireland', label: 'remote BMW coding across Ireland' },
      { slug: 'bmw-coding-dublin', label: 'BMW coding in Dublin' },
    ],
    waMessage: 'Hi — I’d like Android Auto activation on my BMW. My car is a ',
  },

  'bmw-diagnostics-dublin': {
    slug: 'bmw-diagnostics-dublin',
    quoteService: 'diagnostics',
    price: { amount: 80, text: 'Full ISTA scan with written summary — from €80' },
    galleryMatch: ['diagnos','ista'],
    metaTitle: 'BMW Diagnostics Dublin | ISTA Fault Scan From €80',
    metaDescription:
      'Full ISTA diagnostics for BMW in Dublin: every module scanned, faults explained in plain English and a written summary. From €80, at your car or remote.',
    serviceName: 'BMW Diagnostics',
    eyebrow: 'Diagnostics · Dublin & Ireland',
    h1: 'BMW Diagnostics Dublin — ISTA Fault Scan & Coding Checks',
    heroSub:
      'Dealer-level BMW diagnostics in Dublin using ISTA / Rheingold. A full fault scan across every control unit, a clear read on what the codes mean and a written summary you can act on.',
    intro: [
      'A warning light or a vague fault is rarely the whole story. We run a complete BMW diagnostic scan with ISTA / Rheingold — the same diagnostic platform used at dealer level — reading every control unit, not just the engine. You get the actual fault codes, a plain-English explanation of what they point to, and an honest view of what is worth doing next.',
      'Diagnostics are useful before buying a used BMW, after a warning light appears, or to confirm a coding or retrofit job is clean. We work in person across Dublin and the surrounding counties, and the price is agreed before we start so there are no surprises.',
    ],
    includedHeading: 'What a diagnostic session includes',
    included: [
      'Full fault scan across all control units with ISTA / Rheingold',
      'Read and clear stored and pending fault codes',
      'Plain-English explanation of what each code points to',
      'A written summary of findings and recommended next steps',
      'A check of coding and retrofit work where relevant',
      'Honest advice on what is worth fixing and what can wait',
    ],
    modelsHeading: 'Models and tooling',
    models: [
      'F-Series and G-Series across NBT, NBT Evo and MGU systems',
      'ISTA / Rheingold for diagnostics, E-Sys for coding checks',
      'ENET / OBD connection — in person around Dublin',
      'Pre-purchase scans for used BMW buyers',
    ],
    process: [
      { title: 'Tell us the symptoms', body: 'Send your model, year and what you are seeing — a warning light, a fault, or a pre-purchase check. We confirm the price before we start.' },
      { title: 'Full ISTA scan', body: 'We connect to the car around Dublin and read every control unit, capturing stored and pending codes.' },
      { title: 'Explain and summarise', body: 'We talk you through what the codes mean and send a written summary of findings and next steps.' },
      { title: 'Pay on completion', body: 'Diagnostics start from €80, agreed up front and paid once the work is done.' },
    ],
    faqs: [
      { q: 'Can you diagnose BMW faults with ISTA?', a: 'Yes. We run a full fault scan with ISTA / Rheingold across every control unit, then explain the codes and give you a written summary of findings.' },
      { q: 'Do you do pre-purchase BMW inspections?', a: 'We offer a full diagnostic scan that is ideal before buying a used BMW — it shows stored faults and the overall health of the control units. It is a software scan, not a mechanical inspection.' },
      { q: 'Will you clear the fault codes?', a: 'We can read and clear codes, but clearing without fixing the cause only hides the issue. We explain what each code means so you can decide what to address.' },
      { q: 'What information do you need?', a: 'Your model, year, VIN-derived build and a short description of the symptoms or warning lights. That lets us prepare and confirm the price before we arrive.' },
    ],
    related: [
      { slug: 'bmw-coding-dublin', label: 'BMW coding in Dublin' },
      { slug: 'bmw-retrofits-dublin', label: 'BMW retrofits in Dublin' },
      { slug: 'japan-import-bmw-conversion-ireland', label: 'Japan import BMW conversion' },
      { slug: 'remote-bmw-coding-ireland', label: 'remote BMW coding across Ireland' },
    ],
    waMessage: 'Hi — I’d like BMW diagnostics in Dublin. My car is a ',
  },

  'bmw-retrofits-dublin': {
    slug: 'bmw-retrofits-dublin',
    price: { text: 'Quoted per car after a VIN check — ambient lighting from €400 labour plus parts' },
    galleryMatch: ['6wb','cluster','screen upgrade','retrofit'],
    metaTitle: 'BMW Retrofits Dublin | Camera, Cruise, Ambient & More',
    metaDescription:
      'BMW retrofits in Dublin: reverse camera, cruise control, ambient lighting, 6WB digital cluster and more — fitted and coded so they work like factory options.',
    serviceName: 'BMW Retrofits',
    eyebrow: 'Retrofits · Dublin & Ireland',
    h1: 'BMW Retrofits Dublin — Ambient Lighting, Cruise Control & Comfort Features',
    heroSub:
      'BMW retrofits in Dublin for F-Series and G-Series cars — ambient lighting, cruise control, Comfort Access, folding mirrors and more, fitted and coded so they work like factory.',
    intro: [
      'A retrofit adds hardware your car did not leave the factory with, then codes the car so it recognises and runs the new feature. Done properly it is indistinguishable from a factory option. We handle the wiring, the modules and the coding so the result is clean — ambient contour lighting, cruise control, Comfort Access, auto-folding mirrors and the convenience features owners miss most.',
      'Retrofits are in-person jobs around Dublin and the surrounding counties, and some need parts ordered first, so it is worth messaging early with your car details. We scope the full job up front — parts, labour and coding — so you know the cost before we begin.',
    ],
    includedHeading: 'Popular BMW retrofits',
    included: [
      'OEM-style ambient and contour lighting retrofit',
      'Cruise control retrofit and activation, including SZL and steering modules',
      'Comfort Access (keyless) tweaks and retrofit support',
      'Auto-folding mirrors on lock and Welcome / Coming Home lighting',
      'Sport displays, M View layouts and digital instrument features',
      'Coding to integrate retrofitted hardware so it runs like factory',
    ],
    modelsHeading: 'Models and what is involved',
    models: [
      'F-Series: F20, F30, F31, F32, F36, F10, F80, F82 and related chassis',
      'G-Series: G20, G30, G31, G01, G05 and related platforms',
      'Hardware retrofits are in-person and may need parts ordered first',
      'Tooling: ISTA, E-Sys with PSdZData and ENET / OBD for coding',
    ],
    process: [
      { title: 'Scope the job', body: 'Send your model, year and the feature you want. We confirm whether it is a coding job, a hardware retrofit, or both, and what parts are needed.' },
      { title: 'Order and book', body: 'Where parts are required we source them first, then arrange an in-person fit around Dublin and the surrounding counties.' },
      { title: 'Fit and code', body: 'We install the hardware, code the car to recognise it and show the feature working.' },
      { title: 'Pay on completion', body: 'The full job — parts, labour and coding — is quoted up front and paid once it is finished and shown working.' },
    ],
    faqs: [
      { q: 'Can you retrofit hardware, not just code?', a: 'Yes. Ambient lighting, cruise control and similar retrofits that need wiring or modules are a regular job. They are in-person only and some need parts ordered first.' },
      { q: 'Is a retrofit reversible?', a: 'The coding is reversible. Hardware can usually be removed, but a clean retrofit is designed to stay and run like a factory option.' },
      { q: 'How much does a BMW retrofit cost?', a: 'It depends on the feature, the parts and the labour involved. We scope the full job and quote it up front before any work or ordering begins.' },
      { q: 'Which retrofits are most popular?', a: 'Ambient lighting, cruise control, Comfort Access and auto-folding mirrors are the most requested. Tell us your car and we will confirm what is possible.' },
    ],
    related: [
      { slug: 'bmw-coding-dublin', label: 'BMW coding in Dublin' },
      { slug: 'bmw-diagnostics-dublin', label: 'ISTA diagnostics' },
      { slug: 'apple-carplay-activation-dublin', label: 'Apple CarPlay activation' },
      { slug: 'bmw-6wa-to-6wb-retrofit', label: '6WA → 6WB digital cluster' },
      { slug: 'bmw-id4-to-id6-upgrade', label: 'iDrive ID4 → ID6 update' },
      { slug: 'bmw-reverse-camera-retrofit', label: 'reverse camera retrofit' },
      { slug: 'bmw-cruise-control-retrofit', label: 'cruise control retrofit' },
    ],
    waMessage: 'Hi — I’d like a BMW retrofit in Dublin. My car is a ',
  },

  'japan-import-bmw-conversion-ireland': {
    slug: 'japan-import-bmw-conversion-ireland',
    price: { amount: JAPAN_PRICE.nbt, text: `€${JAPAN_PRICE.nbt} on NBT Evo · €${JAPAN_PRICE.mgu} on iDrive 7 (MGU) · Apple CarPlay included` },
    extras: JAPAN_EXTRAS,
    // Owner brief, 2 Dec 2026: what the customer gets, at the top.
    heroPoints: [
      'English menus instead of Japanese',
      'Irish FM stations — the full European band, not 76–90 MHz',
      'European maps and navigation',
      'Apple CarPlay on compatible systems',
    ],
    priceLink: { slug: 'japanese-import-bmw-conversion-for-dealers', label: 'Dealer with several cars? Trade conversions' },
    quoteService: 'japan',
    galleryMatch: ['japan'],
    metaTitle: 'BMW Japan to EU Conversion Ireland | Japanese Imports',
    metaDescription:
      'Japanese import BMW conversion in Ireland: EU radio bands, English, EU navigation and maps. €250 on NBT Evo, €300 on iDrive 7 — Apple CarPlay included.',
    serviceName: 'Japan to EU BMW Conversion',
    eyebrow: 'Japan Import · Dublin & Ireland',
    h1: 'Japan Import BMW Conversion Ireland — Region Change & Map Updates',
    heroSub:
      'Full Japan-to-EU conversion for imported BMWs in Ireland. Region change, navigation FSC and European maps, ETC mirror handling and TCB checks so a JDM import works properly here.',
    intro: [
      'A Japanese import BMW is built for the JDM market — its navigation, radio bands, language and some convenience modules are set up for Japan, not Ireland. Converting it is a regular job for us: we change the region so the car runs as a European model, apply the navigation FSC activation code and load European maps, and address the details that catch imports out, like the ETC mirror module and TCB considerations.',
      'The work is available in person around Dublin and the surrounding counties, or remotely anywhere in Ireland with a Windows laptop and an ENET cable at your end. Because every import is slightly different, we confirm exactly what your specific car needs first — JDM specs vary by year and build, and an honest scope up front saves time and cost.',
      'In plain terms: the menus change from Japanese to English, the radio picks up Irish stations instead of stopping at 90 MHz, the sat nav shows Ireland and Europe instead of Japan, and Apple CarPlay is activated as part of the same job.',
    ],
    includedHeading: 'What a Japan to EU conversion covers',
    included: [
      'Region change so the car runs as a European-spec model',
      'Navigation FSC activation and European map installation',
      'Radio band and language set-up for Ireland and the EU',
      'ETC mirror module handling common on JDM imports',
      'TCB and telematics considerations checked and addressed',
      'A full diagnostic scan to confirm the import is healthy',
      `NBT Evo still on ID4/ID5: the ID6 update is ${ID6_WITH_JAPAN_TEXT}`,
      'iDrive 7 extras: apps (not BMW’s own) +€100 · CarPlay / Android Auto navigation in the instrument cluster from €80',
    ],
    modelsHeading: 'Imports and systems we handle',
    models: [
      'F-Series and G-Series JDM imports with NBT, NBT Evo and MGU',
      'Navigation FSC and EU maps for compatible systems',
      'Region, band and language conversion to EU spec',
      'Tooling: ISTA, E-Sys with PSdZData and ENET / OBD',
    ],
    process: [
      { title: 'Send import details', body: 'Give us the model, year and VIN-derived build. We confirm what your JDM import needs and quote the conversion before starting.' },
      { title: 'Convert the car', body: 'We change the region, apply the FSC activation, load EU maps and address the import-specific modules around Dublin.' },
      { title: 'Verify and scan', body: 'We confirm navigation, radio and convenience features work, and run a diagnostic scan to check the car is clean.' },
      { title: 'Pay on completion', body: 'Conversions are €250 on NBT Evo and €300 on MGU (everything convertible included) with CarPlay activation included on both — paid once the work is shown done. On NBT Evo cars still on ID4/ID5 the ID6 update is ' + ID6_WITH_JAPAN_TEXT + '.' },
    ],
    faqs: [
      { q: 'Can you code Japanese import BMWs for Ireland?', a: 'Yes. Japan to EU conversion is a regular job — region change, navigation FSC, European maps, ETC mirror handling and TCB checks. Send the details and we will tell you exactly what your car needs.' },
      { q: 'Will the navigation work with European maps?', a: 'On compatible systems we apply the navigation FSC activation code and install European maps so the navigation works here. We confirm your head unit supports it before booking.' },
      { q: 'What is the ETC mirror issue on imports?', a: 'Japanese imports often have an ETC toll module tied to the mirror that can cause faults here. We handle it as part of a proper conversion.' },
      { q: 'How long does a conversion take?', a: 'Most conversions are completed in a single session, in person or remote, though map installation and FSC activation can add time depending on the system.' },
      { q: 'Can you change a BMW from Japanese to English?', a: 'Yes. The language change is part of the conversion: menus, instrument cluster messages and voice prompts move from Japanese to English (or another European language). On a Japanese-market car the English option is often missing from the settings altogether, which is why it has to be converted rather than just selected.' },
      { q: 'My Japanese import BMW radio only goes up to 90 MHz — can that be fixed?', a: 'Yes. Japan uses a different FM band, so an import only tunes 76–90 MHz and misses most Irish stations. The conversion sets the radio to the European band, with no band expander needed.' },
      { q: 'How much does a Japan to EU conversion cost?', a: '€250 on NBT Evo (most 2016–2019 cars) and €300 on iDrive 7 (2020 onwards), with Apple CarPlay activation included in both. If an NBT Evo car is still on ID4/ID5 software, the ID6 update is ' + ID6_WITH_JAPAN_TEXT + '.' },
    ],
    related: [
      { slug: 'bmw-map-updates-fsc-codes', label: 'BMW map updates and FSC codes' },
      { slug: 'japanese-import-bmw-conversion-for-dealers', label: 'conversions for dealers — several cars in one visit' },
      { slug: 'bmw-diagnostics-dublin', label: 'ISTA diagnostics' },
      { slug: 'bmw-coding-dublin', label: 'BMW coding in Dublin' },
      { slug: 'remote-bmw-coding-ireland', label: 'remote BMW coding across Ireland' },
    ],
    waMessage: 'Hi — I have a Japanese import BMW and I’d like it converted for Ireland. My car is a ',
  },

  // For the trade (16 Nov 2026). Japan → EU is the most requested job, and
  // dealers who import BMWs from Japan need it on every car — one dealer is
  // many conversions a month. Prices are the public ones; nothing here promises
  // a discount.
  'japanese-import-bmw-conversion-for-dealers': {
    slug: 'japanese-import-bmw-conversion-for-dealers',
    price: { amount: JAPAN_PRICE.nbt, text: `€${JAPAN_PRICE.nbt} per car on NBT Evo · €${JAPAN_PRICE.mgu} on iDrive 7 (MGU) · Apple CarPlay included · several cars in one visit` },
    extras: JAPAN_DEALER_EXTRAS,
    // Owner brief, 2 Dec 2026: one button to the WhatsApp chat for a batch quote.
    bulkCta: {
      label: 'Get a quote for multiple cars',
      waMessage: 'Hi — I’m a dealer and would like a quote for several Japanese import BMWs. Number of cars: … VINs: ',
      note: 'Several BMWs in one visit. One call-out fee. An invoice for each car.',
    },
    quoteService: 'japan',
    galleryMatch: ['japan'],
    metaTitle: 'Japanese Import BMW Conversion for Dealers | Ireland',
    metaDescription:
      'For dealers importing BMWs from Japan: EU language, radio, navigation and maps converted at your premises, Apple CarPlay included. Several cars in one visit.',
    serviceName: 'Japan to EU BMW Conversion for Dealers',
    eyebrow: 'For the trade · Japanese imports',
    h1: 'Japanese Import BMW Conversion for Dealers — Done at Your Premises',
    heroSub:
      'You import BMWs from Japan; we make them ready to sell in Ireland. Language, radio bands, navigation and European maps converted at your forecourt or unit, with Apple CarPlay activated on every car that supports it.',
    intro: [
      'Every BMW that arrives from Japan has the same problems on the forecourt: a Japanese menu, a radio that stops at 90 MHz, navigation that only knows Japan, and no CarPlay. A buyer notices all of it on the test drive. Converting these cars is the job we do most, so for a dealer it is routine: send the VINs, we confirm what each car has and what it costs, and we convert them where they stand.',
      'We come to you around Dublin and the surrounding counties, and several cars can be done in the same visit. Further away, most conversions can be done remotely with a laptop and an ENET cable at your end. Each car is confirmed from its VIN before we start, and you pay per car once it is shown working.',
    ],
    includedHeading: 'What each car gets',
    included: [
      'European region, English (or another EU language) and Irish radio bands',
      'Navigation activated with European maps, where the head unit supports it',
      'Apple CarPlay activation included in the price on NBT Evo and iDrive 7',
      'ETC mirror module and other Japan-only equipment handled so they do not throw faults',
      'A diagnostic scan, so you know the car is clean before it goes on sale',
      `NBT Evo cars still on ID4/ID5: the ID6 update is ${ID6_WITH_JAPAN_TEXT.replace(' (', ' per car (')}`,
      'One visit for the whole batch — the call-out is charged per visit, not per car',
      'An invoice for each car',
    ],
    modelsHeading: 'Cars we convert',
    models: [
      'F-Series and G-Series BMWs with NBT Evo (roughly 2016–2019) — €250 per car',
      'iDrive 7 / MGU cars (roughly 2020 onwards) — €300 per car, everything convertible included',
      'iDrive 8 and newer — priced per car once we see the VIN',
      'Not E-Series. NBT cars (roughly 2013–2016) get wired CarPlay and Android Auto only (€200); CIC cars no CarPlay',
    ],
    process: [
      { title: 'Send the VINs', body: 'One message with the full 17-character VIN of each car. We tell you which system each one has, what can be converted and the price per car.' },
      { title: 'Pick a day', body: 'We come to your premises around Dublin and the surrounding counties, or connect remotely elsewhere in Ireland. Cars that are in the yard the same day are done in the same visit.' },
      { title: 'Convert and check', body: 'Each car is converted, scanned and shown to you working: menus, radio, navigation and CarPlay.' },
      { title: 'Pay per car on completion', body: 'You pay for each car once it is done — €250 on NBT Evo, €300 on iDrive 7 — plus one call-out for the visit: €20 around Dublin, €1.25 per km beyond.' },
    ],
    faqs: [
      { q: 'Can you do several cars in one visit?', a: 'Yes. Send the VINs first so we know what each car needs, and we plan the day around the batch. The call-out is charged once for the visit, not for each car.' },
      { q: 'We sell cars regularly — is there a price for ongoing work?', a: 'Tell us roughly how many BMWs you bring in a month. The prices on this page are per car; for regular batches we agree the arrangement with you directly.' },
      { q: 'Can it be done before the car is registered?', a: 'Yes. The conversion is done on the car itself and does not depend on registration, VRT or NCT. Many dealers have it done as soon as the car lands, so it is photographed and advertised already converted.' },
      { q: 'Do you convert other makes?', a: 'No — the conversion is for BMW (F-Series and G-Series), which is why it is complete rather than a language change alone. We also code MINI, so for a MINI import send the VIN and we will tell you what applies.' },
      { q: 'What if a car cannot be fully converted?', a: 'We tell you from the VIN before you book it in. On the newest systems some parts of the conversion are limited, and those cars are quoted individually.' },
    ],
    related: [
      { slug: 'japan-import-bmw-conversion-ireland', label: 'Japan import conversion for owners' },
      { slug: 'apple-carplay-activation-dublin', label: 'Apple CarPlay activation' },
      { slug: 'bmw-id4-to-id6-upgrade', label: 'iDrive ID4 → ID6 update' },
      { slug: 'remote-bmw-coding-ireland', label: 'remote BMW coding across Ireland' },
    ],
    waMessage: 'Hi — I’m a dealer with Japanese import BMWs to convert. Cars / VINs: ',
  },

  'bmw-map-updates-fsc-codes': {
    slug: 'bmw-map-updates-fsc-codes',
    quoteService: 'fsc',
    price: { text: 'Quoted per car after a VIN check — depends on the system and map region' },
    galleryMatch: ['map'],
    metaTitle: 'BMW Navigation Map Update Ireland | Maps & FSC Codes',
    metaDescription:
      'BMW navigation map updates and FSC activation codes in Ireland for NBT, NBT Evo and iDrive 7. We confirm what your system needs from the VIN first.',
    serviceName: 'BMW Map Updates & FSC Codes',
    eyebrow: 'Map Updates · Dublin & Ireland',
    h1: 'BMW Map Updates & FSC Codes Ireland — Navigation Activation',
    heroSub:
      'BMW navigation map updates and FSC activation codes in Ireland. Bring your maps up to date and activate navigation on compatible NBT, NBT Evo and MGU systems.',
    intro: [
      'BMW navigation runs on map data that needs periodic updating, and each update is authorised by an FSC (Freischaltcode) tied to your car. We update the maps on compatible systems and apply the matching FSC activation code so the navigation accepts them — handy after an import, after a head-unit change, or simply when your maps are years out of date.',
      'Map and FSC work is available in Ireland, in person around Dublin and, on some systems, remotely. Compatibility depends on your head unit and current software, so we confirm what your car supports before booking and tell you honestly if an update is not worthwhile on your system.',
      'Call it a map update, a sat nav update or a navigation update — it is the same job: current European maps installed on the BMW’s own navigation, with the activation (FSC) code that makes the car accept them.',
    ],
    includedHeading: 'What map and FSC work covers',
    included: [
      'Latest compatible European map data installed',
      'Navigation FSC activation for the new map data',
      'Navigation enabled after an import or head-unit change',
      'A check that the navigation reads and runs the new maps',
      'Advice on what your specific system can and cannot take',
    ],
    modelsHeading: 'Supported systems',
    models: [
      'NBT and NBT Evo — map updates and FSC where supported',
      'MGU (iDrive 7/8) — map handling assessed per car',
      'Navigation activation after import or retrofit',
      'Tooling: E-Sys with PSdZData and ENET / OBD',
    ],
    process: [
      { title: 'Confirm your system', body: 'Send your model, year and VIN-derived build. We identify your head unit and confirm what map and FSC work is possible.' },
      { title: 'Update and activate', body: 'We install the latest compatible maps and apply the FSC activation code so the navigation accepts them, around Dublin or remotely where supported.' },
      { title: 'Verify navigation', body: 'We confirm the navigation reads the new maps and runs correctly before you pay.' },
      { title: 'Pay on completion', body: 'Priced on request depending on the system and work involved, agreed before we start.' },
    ],
    faqs: [
      { q: 'Can you update BMW maps and FSC codes?', a: 'Yes, on compatible systems. We install the latest map data and apply the navigation FSC activation code so your car accepts the update. We confirm your head unit supports it first.' },
      { q: 'What is an FSC code?', a: 'An FSC (Freischaltcode) is an authorisation code tied to your car that unlocks or validates features like navigation maps. The right FSC lets the system accept updated maps.' },
      { q: 'My import has no navigation — can you activate it?', a: 'On compatible systems we can apply the FSC activation code and install maps to activate navigation, which is common after a Japanese import. Send your build and we will confirm.' },
      { q: 'Can map updates be done remotely?', a: 'Some FSC work can be done remotely, but full map installation often needs the car in person. We tell you which applies to your system.' },
      { q: 'How much does a BMW sat nav map update cost in Ireland?', a: 'It depends on the navigation system and the map region the car needs, so it is quoted from your VIN before you book — you get one figure for the maps and the activation code together, and you pay once the new maps are shown working.' },
    ],
    related: [
      { slug: 'japan-import-bmw-conversion-ireland', label: 'Japan import BMW conversion' },
      { slug: 'apple-carplay-activation-dublin', label: 'Apple CarPlay activation' },
      { slug: 'bmw-coding-dublin', label: 'BMW coding in Dublin' },
      { slug: 'bmw-diagnostics-dublin', label: 'ISTA diagnostics' },
    ],
    waMessage: 'Hi — I’d like a BMW map update / FSC code. My car is a ',
  },

  'remote-bmw-coding-ireland': {
    slug: 'remote-bmw-coding-ireland',
    price: { text: 'Same prices as in person — no call-out fee' },
    metaTitle: 'Remote BMW Coding Ireland | ENET, Anywhere in Ireland',
    metaDescription:
      'Remote BMW coding anywhere in Ireland: connect a Windows laptop and ENET cable and we code, activate CarPlay or diagnose over a screen-share. No call-out fee.',
    serviceName: 'Remote BMW Coding',
    eyebrow: 'Remote Coding · All of Ireland',
    h1: 'Remote BMW Coding Ireland — ENET Coding for F & G Series',
    heroSub:
      'Remote BMW coding anywhere in Ireland. Connect your car with a laptop and an ENET cable and we code it over the connection — CarPlay, feature activation and supported diagnostics, no travel needed.',
    intro: [
      'If you are outside the Dublin area, you do not have to drive to us. With a laptop and an inexpensive ENET cable plugged into your car’s OBD port, we connect remotely and code the car as if we were sitting in it. It is the same coding, done over a screen-share session at a time that suits you — popular with owners in Cork, Galway, Limerick, Waterford and right across Ireland.',
      'Remote coding covers most software features: CarPlay activation, comfort and convenience coding, hidden features and many diagnostic tasks. Hardware retrofits and a small number of coding jobs still need the car in person, and we will always tell you up front which applies to your car.',
    ],
    includedHeading: 'What remote coding can do',
    included: [
      'Apple CarPlay activation on supported systems',
      'Comfort, convenience and hidden-feature coding',
      'Sport displays, M View and instrument coding',
      'Many diagnostic and fault-reading tasks over the connection',
      'A compatibility check before you commit to anything',
      'Guidance on the cheap ENET cable you need to get started',
    ],
    modelsHeading: 'What you need and what is supported',
    models: [
      'A Windows laptop and an ENET (OBD) cable — we guide you on both',
      'F-Series and G-Series with NBT, NBT Evo and MGU systems',
      'A stable connection for the screen-share session',
      'In-person only: hardware retrofits and a few coding jobs',
    ],
    process: [
      { title: 'Check compatibility', body: 'Send your model, year and VIN-derived build. We confirm what can be done remotely on your car before booking.' },
      { title: 'Get set up', body: 'You plug the ENET cable into the OBD port and connect the laptop. We guide you through it if it is your first time.' },
      { title: 'Code remotely', body: 'We connect over a screen-share session and code the car, showing each feature working as we go.' },
      { title: 'Pay on completion', body: 'You pay once the features are running, exactly as you would for an in-person session.' },
    ],
    faqs: [
      { q: 'Can BMW coding be done remotely across Ireland?', a: 'Yes. With a laptop and an ENET cable in the OBD port, we connect remotely and code the car. It covers most software features, anywhere in Ireland.' },
      { q: 'Do I need an ENET cable for remote coding?', a: 'Yes — a standard ENET (OBD) cable, which is inexpensive. We tell you exactly which one to get before the session.' },
      { q: 'What can not be done remotely?', a: 'Hardware retrofits that need wiring or modules, and a small number of coding jobs, need the car in person. We confirm what applies to your car up front.' },
      { q: 'Is remote coding as safe as in person?', a: 'Yes. It is the same coding over a stable connection. We verify each change works and can revert anything that does not suit you.' },
    ],
    related: [
      { slug: 'bmw-coding-dublin', label: 'BMW coding in Dublin' },
      { slug: 'apple-carplay-activation-dublin', label: 'Apple CarPlay activation' },
      { slug: 'bmw-diagnostics-dublin', label: 'ISTA diagnostics' },
      { slug: 'bmw-android-auto-activation', label: 'BMW Android Auto activation' },
    ],
    waMessage: 'Hi — I’d like remote BMW coding. My car is a ',
  },
};

export const HONEST_COMPATIBILITY_NOTE = HONEST_NOTE;
export const ALL_SERVICE_SLUGS = Object.keys(SERVICE_PAGES);

/** Footer / homepage internal-link list. */
export const SERVICE_NAV: { slug: string; label: string }[] = [
  { slug: 'bmw-coding-ireland', label: 'BMW Coding Ireland' },
  { slug: 'bmw-coding-dublin', label: 'BMW Coding Dublin' },
  { slug: 'apple-carplay-activation-dublin', label: 'Apple CarPlay Activation' },
  { slug: 'bmw-carplay-activation-ireland', label: 'CarPlay Activation Ireland' },
  { slug: 'bmw-fullscreen-carplay', label: 'Fullscreen CarPlay' },
  { slug: 'bmw-android-auto-activation', label: 'Android Auto Activation' },
  { slug: 'bmw-id4-to-id6-upgrade', label: 'iDrive ID4 → ID6' },
  { slug: 'bmw-idrive-upgrade-ireland', label: 'iDrive Upgrades' },
  { slug: 'bmw-6wa-to-6wb-retrofit', label: '6WA → 6WB Retrofit' },
  { slug: 'bmw-diagnostics-dublin', label: 'BMW Diagnostics' },
  { slug: 'bmw-retrofits-dublin', label: 'BMW Retrofits' },
  { slug: 'bmw-reverse-camera-retrofit', label: 'Reverse Camera Retrofit' },
  { slug: 'bmw-cruise-control-retrofit', label: 'Cruise Control Retrofit' },
  { slug: 'bmw-hidden-features', label: 'Hidden Features Coding' },
  { slug: 'mini-cooper-coding-dublin', label: 'MINI Cooper Coding' },
  { slug: 'japan-import-bmw-conversion-ireland', label: 'Japan Import Conversion' },
  { slug: 'japanese-import-bmw-conversion-for-dealers', label: 'Japan Imports · For Dealers' },
  { slug: 'bmw-map-updates-fsc-codes', label: 'Map Updates & FSC Codes' },
  { slug: 'remote-bmw-coding-ireland', label: 'Remote BMW Coding' },
  { slug: 'bmw-coding-list', label: 'BMW Coding List' },
  { slug: 'projects', label: 'Real Projects' },
  { slug: 'blog', label: 'Guides & Articles' },
  { slug: 'find-us', label: 'Find Us · Directions' },
];

/** Build metadata for any landing page object (title, description, canonical, hreflang, OG). */
export function buildLandingMetadata(p: ServicePage): Metadata {
  const url = `/${p.slug}`;
  // No hreflang here: the body is English in every locale and canonical
  // points at the English URL, so language alternates would contradict it.
  const title = seoTitle(p.metaTitle);
  const description = seoDescription(p.metaDescription);
  return {
    // absolute: the layout's "| BMW Coding" template would push it past the cut-off
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}${url}`,
      siteName: 'BMW Coding',
      title,
      description,
      images: [{ url: '/og.jpg', width: 1200, height: 630, alt: `${p.serviceName} — BMW Coding IE` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og.jpg'],
    },
  };
}

/** Metadata for the original service pages (kept for the static routes). */
export function serviceMetadata(slug: string): Metadata {
  const p = SERVICE_PAGES[slug];
  if (!p) return {};
  return buildLandingMetadata(p);
}

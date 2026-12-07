import type { ServicePage } from './servicePages';
import { CODING_EXTRAS, MINI_ID6_PRICE } from './priceText';

// Standalone service landings that don't fit the chassis or county templates:
// high-intent searches with their own dedicated pages.
export const EXTRA_LANDINGS: Record<string, ServicePage> = {
  // Owner, 7 Dec 2026: "add across the site that we do MINI Coopers too" —
  // MINI ID4/ID5 → ID6 is €400–500. F-series MINI shares BMW's electronics
  // and tools; nothing here is promised beyond what the VIN confirms.
  'mini-cooper-coding-dublin': {
    slug: 'mini-cooper-coding-dublin',
    brand: 'MINI',
    quoteService: 'MINI',
    price: { amount: 80, text: `MINI ID4/ID5 → ID6 update €${MINI_ID6_PRICE.from} to €${MINI_ID6_PRICE.to} · coding from €80 per visit or session` },
    extras: CODING_EXTRAS,
    galleryMatch: ['mini'],
    metaTitle: 'MINI Cooper Coding Dublin | CarPlay, ID6 & Hidden Features',
    metaDescription:
      `MINI Cooper coding in Dublin & Ireland: CarPlay activation, hidden features, ISTA diagnostics and the ID4/ID5 → ID6 update from €${MINI_ID6_PRICE.from}. We come to you.`,
    serviceName: 'MINI Cooper Coding',
    eyebrow: 'MINI Cooper · Dublin & Ireland',
    h1: 'MINI Cooper Coding Dublin — CarPlay, ID6 Update & Hidden Features',
    heroPoints: [
      'Apple CarPlay activation where the head unit supports it',
      'ID4/ID5 → ID6 update — the newer menus',
      'Hidden features and comfort settings',
      'ISTA diagnostics with a written summary',
    ],
    heroSub:
      'The same dealer-level coding we do on BMW, on your MINI: Apple CarPlay activation, the ID4/ID5 → ID6 update, hidden features and diagnostics — at your home or work around Dublin, or remotely across Ireland.',
    intro: [
      'MINI Cooper models from 2014 onwards share their electronics with BMW, so we code them with the same dealer-level tools we use on BMW every day: ISTA, E-Sys and genuine BMW software, not a generic OBD dongle. CarPlay activation, the ID4/ID5 → ID6 update, comfort coding and diagnostics work the same way on a MINI.',
      'We come to your MINI at home or work around Dublin, Kildare, Wicklow and Meath, and most software coding can also be done remotely anywhere in Ireland with a Windows laptop and an ENET cable. Every job starts with your VIN, so you know what your exact car can have, and what it costs, before anything is booked.',
    ],
    includedHeading: 'What we do on a MINI',
    included: [
      'Apple CarPlay activation on supported head units — one-off, no subscription',
      `ID4/ID5 → ID6 update: €${MINI_ID6_PRICE.from} to €${MINI_ID6_PRICE.to} depending on the car`,
      'Hidden features and comfort settings — mirror folding on lock, welcome lights, Start/Stop memory and more, as your build allows',
      'Video in Motion for the passenger',
      'Full ISTA diagnostic scan with a written summary',
      'Every change shown working before you pay',
    ],
    modelsHeading: 'MINI models we code',
    models: [
      'F56 Hatch (3-door), F55 Hatch (5-door) and F57 Convertible',
      'F54 Clubman and F60 Countryman',
      'Head units on ID4, ID5 and ID6 — CarPlay and the ID6 update confirmed from your VIN',
      'Older R-series MINIs (before 2014) and the newest MINI (2024 onwards): ask first — most of this list does not apply',
    ],
    process: [
      { title: 'Send your MINI’s details', body: 'Model, year and the full VIN from the logbook or the bottom of the windscreen. We confirm what your car can have and the price.' },
      { title: 'Pick a time', body: 'We come to your MINI around Dublin and the nearby counties, or set up a remote session anywhere in Ireland.' },
      { title: 'Code and check', body: 'We code the car and show you every change working on the screen.' },
      { title: 'Pay on completion', body: 'You pay once you have seen it working — card, cash or transfer.' },
    ],
    faqs: [
      { q: 'Do you code MINI as well as BMW?', a: 'Yes. F-series MINI Cooper models (2014 onwards) use the same electronics as BMW, so the coding, CarPlay activation and diagnostics we do on BMW apply to a MINI too.' },
      { q: 'How much is the ID4/ID5 → ID6 update on a MINI?', a: `€${MINI_ID6_PRICE.from} to €${MINI_ID6_PRICE.to}, depending on the car. We confirm the exact price from your VIN before booking.` },
      { q: 'Can you activate Apple CarPlay on my MINI?', a: 'On MINIs whose head unit supports it, yes — one-off, no subscription. Send the VIN and we tell you whether your car can have it, and the price, before booking.' },
      { q: 'Can MINI coding be done remotely?', a: 'Most software coding can, with a Windows laptop and an ENET cable plugged into the car. Anything that needs parts fitted is done in person.' },
      { q: 'Which MINIs can you not do?', a: 'Older R-series MINIs (before 2014) have very limited coding and no CarPlay, and the newest MINI generation (2024 onwards) runs a different system. Ask first and we will tell you honestly.' },
    ],
    related: [
      { slug: 'apple-carplay-activation-dublin', label: 'Apple CarPlay activation' },
      { slug: 'bmw-id4-to-id6-upgrade', label: 'iDrive ID4 → ID6 update' },
      { slug: 'bmw-hidden-features', label: 'hidden features coding' },
      { slug: 'bmw-diagnostics-dublin', label: 'ISTA diagnostics' },
      { slug: 'remote-bmw-coding-ireland', label: 'remote coding across Ireland' },
    ],
    waMessage: 'Hi — I’d like coding on my MINI. My car is a ',
  },
  'bmw-hidden-features': {
    slug: 'bmw-hidden-features',
    quoteService: 'hidden features',
    price: { amount: 80, text: 'From €80 per session · single settings from €40, combined' },
    metaTitle: 'BMW Hidden Features Coding Dublin | From €80',
    metaDescription: 'Enable BMW hidden features in Dublin or remotely across Ireland: Video in Motion, digital speed, folding mirrors, welcome lights and more. Reversible, pay on completion.',
    serviceName: 'BMW Hidden Features Coding',
    eyebrow: 'Coding · All F & G series',
    h1: 'BMW Hidden Features — What Your Car Can Already Do',
    heroSub:
      'Your BMW left the factory with dozens of features switched off in software. We enable them in Dublin — at your car, wherever it is parked, or remotely anywhere in Ireland.',
    intro: [
      'Every BMW ships with one software image and the options are simply toggled per market and spec. Hidden features coding turns on what is already in the car: no parts, no cutting, fully reversible. A typical session enables a personalised mix in under an hour.',
      'Send your model, year and VIN and we reply with the exact list your build supports — then you pick. You watch each feature demonstrated on the car before you pay.',
    ],
    includedHeading: 'Favourite hidden features',
    included: [
      'Video in Motion — passenger media and full menus on the move (passenger use only)',
      'Digital speed readout and sport displays in the cluster',
      'Auto-folding mirrors on lock · one-touch comfort windows',
      'Welcome light show and ambient lighting behaviour',
      'Seatbelt gong off · legal disclaimers off',
      'Auto Start/Stop memory — stays how you left it',
      'Enhanced Bluetooth, USB video playback and more',
    ],
    modelsHeading: 'Works on',
    models: [
      'All F-series (2010–2019) — full hidden-feature set',
      'All G-series (2017+) — NBT Evo up to 2019, iDrive 7/8 feature unlocks from 2020',
      'E-series is not something we work on',
      'Exact list confirmed from your VIN before booking',
    ],
    process: [
      { title: 'Send your build', body: 'Model, year and VIN — we reply with the feature list your car supports and a bundle price.' },
      { title: 'Pick your mix', body: 'Choose the features you want; bundles are priced together, not per toggle.' },
      { title: 'Code and demo', body: 'In person or remote over ENET — every feature demonstrated working before payment.' },
      { title: 'Reversible forever', body: 'Any setting can be returned to factory at any time.' },
    ],
    faqs: [
      { q: 'How many features can be enabled in one session?', a: 'As many as your build supports — a typical session enables 5–15. Bundles are priced as one job, so adding features costs little once we are connected.' },
      { q: 'Will hidden features affect my warranty or NCT?', a: 'The changes are software settings BMW themselves use in other markets, and everything is reversible before a dealer visit. Nothing we enable interferes with the NCT.' },
      { q: 'Can it be done remotely?', a: 'Yes — a Windows laptop and a €15 ENET cable is all you need, and we code over screen share anywhere in Ireland.' },
    ],
    related: [
      { slug: 'bmw-coding-list', label: 'the full coding list' },
      { slug: 'bmw-f-series-coding', label: 'F-series coding' },
      { slug: 'bmw-g-series-coding', label: 'G-series coding' },
    ],
    waMessage: "Hi — I'd like hidden features enabled on my BMW. It's a ",
  },
  'bmw-reverse-camera-retrofit': {
    slug: 'bmw-reverse-camera-retrofit',
    quoteService: 'reverse camera',
    price: { text: 'Quoted per car after a VIN check (camera, wiring and coding)' },
    metaTitle: 'BMW Reverse Camera Retrofit Dublin | OEM-Style',
    metaDescription: 'Factory-style BMW reverse camera retrofits in Dublin: OEM camera, proper wiring and iDrive coding with guidance lines. F and G series. See it working, pay on completion.',
    serviceName: 'BMW Reverse Camera Retrofit',
    eyebrow: 'Retrofit · Dublin & Ireland',
    h1: 'BMW Reverse Camera Retrofit — Genuine Look, Coded Right',
    heroSub:
      'Factory-style rear-view camera retrofits for F and G series BMWs in Dublin: proper camera, proper wiring, coded into iDrive so it works exactly like it left the factory that way.',
    intro: [
      'A camera retrofit has two halves: the hardware (camera, trunk-lid wiring, harness to the head unit) and the software (coding the car so iDrive shows guidance lines and switches automatically in reverse). We do both — no aftermarket screens, no taped-on modules.',
      'Fitted at a covered spot arranged with you when you book — usually one visit. You see it working and pay on completion.',
    ],
    includedHeading: 'What the retrofit includes',
    included: [
      'OEM-style rear camera fitted in the trunk handle strip',
      'Wiring from trunk lid to the head unit, routed factory-style',
      'Coding: automatic reverse switching + moving guidance lines',
      'Parking sensors integrated on cars that have PDC',
      'Full function demo before payment',
    ],
    modelsHeading: 'Typical cars',
    models: [
      'F30 / F31 / F32 3 & 4 Series — the most common retrofit',
      'F10 / F11 5 Series and F25 X3',
      'G20 / G30 with iDrive 7 — camera and view options',
      'Send your build for a firm parts + labour quote',
    ],
    process: [
      { title: 'Confirm the build', body: 'Model, year, head unit — we confirm the right camera kit and quote parts + labour.' },
      { title: 'Book a slot', body: 'Camera retrofits need the car for a few hours — we agree a covered place to do it when you book.' },
      { title: 'Fit, wire, code', body: 'Hardware in, then the car is coded so iDrive behaves exactly like factory.' },
      { title: 'Demo and pay', body: 'Reverse in, see the lines move, pay on completion.' },
    ],
    faqs: [
      { q: 'How much does a reverse camera retrofit cost?', a: 'Depends on the chassis and head unit — parts plus fitting and coding are quoted as one price up front from your build. Send the year and VIN for an exact figure.' },
      { q: 'Will it look factory?', a: 'Yes — the camera sits in the factory position in the trunk-handle strip and iDrive switches views automatically, with guidance lines, exactly like an original-equipment car.' },
      { q: 'Can you do it remotely?', a: 'The coding half, yes — but a camera retrofit needs hardware fitted, so this one is always an in-person job.' },
    ],
    related: [
      { slug: 'bmw-retrofits-dublin', label: 'all BMW retrofits' },
      { slug: 'apple-carplay-activation-dublin', label: 'CarPlay activation' },
      { slug: 'bmw-coding-dublin', label: 'BMW coding in Dublin' },
    ],
    waMessage: "Hi — I'm interested in a reverse camera retrofit for my BMW. It's a ",
  },
  'bmw-cruise-control-retrofit': {
    slug: 'bmw-cruise-control-retrofit',
    quoteService: 'cruise',
    price: { text: 'Quoted per car — coding only, or genuine parts plus coding' },
    metaTitle: 'BMW Cruise Control Retrofit Dublin | Coding or Parts',
    metaDescription: 'Cruise control for your BMW: free VIN check tells you if coding alone enables it or which genuine parts are needed. Mobile visit around Dublin or remote coding across Ireland.',
    serviceName: 'BMW Cruise Control Retrofit',
    eyebrow: 'Retrofit · Dublin & Ireland',
    h1: 'BMW Cruise Control Activation & Retrofit',
    heroSub:
      'Many BMWs have cruise control hardware already in the car — it just needs coding. Others need a stalk or steering-wheel buttons. Either way, we sort it in Dublin or remotely.',
    intro: [
      'On a surprising number of F and G series cars, cruise control is a software option: the DSC and steering wheel already support it, and coding enables the function. Where hardware is missing (a stalk or multifunction buttons), we fit genuine parts and then code the car.',
      'Send your VIN and we tell you straight which case your car is — coding-only (cheaper) or parts + coding — with a firm price for each.',
    ],
    includedHeading: 'What we enable',
    included: [
      'Standard cruise control activation by coding (where supported)',
      'Multifunction steering-wheel button retrofits',
      'Cruise stalk fitting on cars that use one',
      'Speed limiter function where the build supports it',
      'Full demo on a road test before payment',
    ],
    modelsHeading: 'Coding-only vs parts',
    models: [
      'Many F-series with multifunction wheels: coding-only',
      'Base wheels without buttons: buttons or stalk + coding',
      'G-series: often option-coding on existing hardware',
      'We confirm which case yours is from the VIN — free',
    ],
    process: [
      { title: 'VIN check', body: 'We read the option list from your VIN and tell you if coding alone will do it.' },
      { title: 'Parts if needed', body: 'Genuine buttons or stalk sourced and quoted before you commit.' },
      { title: 'Fit and code', body: 'At your car, or coding-only jobs remotely.' },
      { title: 'Road test', body: 'You test cruise working before you pay.' },
    ],
    faqs: [
      { q: 'My steering wheel has no cruise buttons — is it still possible?', a: 'Usually yes: we retrofit the multifunction buttons or stalk and then code the function. The VIN check tells us exactly which parts your car needs.' },
      { q: 'How much does cruise control activation cost?', a: 'Coding-only activations are the cheapest case; parts + coding depends on which hardware your car needs. Both are quoted firmly up front from the VIN — no surprises.' },
      { q: 'Can distance-keeping (ACC) be added?', a: 'Active Cruise Control needs a front radar the car was built with — we are honest about this: if your car lacks the radar, we will say so rather than sell you a half-solution.' },
    ],
    related: [
      { slug: 'bmw-retrofits-dublin', label: 'all BMW retrofits' },
      { slug: 'bmw-hidden-features', label: 'hidden features coding' },
      { slug: 'bmw-coding-list', label: 'the full coding list' },
    ],
    waMessage: "Hi — I'd like cruise control on my BMW. It's a ",
  },
};

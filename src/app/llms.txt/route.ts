const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bmwcoding.ie';

// llms.txt — a concise, LLM-friendly summary of the business (emerging
// convention, like robots.txt for AI assistants). Plain markdown.
const BODY = `# BMW Coding (bmwcoding.ie)

> Independent, fully mobile BMW coding, diagnostics and retrofit service in
> Dublin, Ireland — no workshop to visit: we come to the car across Dublin,
> Kildare, Wicklow and Meath (EUR 20 call-out around Dublin), or code remotely
> over ENET anywhere in Ireland. F-series and G-series BMWs (NBT, NBT Evo,
> MGU / iDrive 6-8) and F-series MINI Cooper. Tooling: ISTA/Rheingold,
> E-Sys + PSdZData, BimmerCode.
> Payment on completion. Not affiliated with BMW AG.

## Services
- [BMW Coding Dublin](${SITE_URL}/bmw-coding-dublin): hidden features, iDrive and comfort coding
- [Apple CarPlay Activation](${SITE_URL}/apple-carplay-activation-dublin): wired/wireless CarPlay, EUR 150 on NBT Evo, EUR 220 on MGU (iDrive 7)
- [CarPlay Activation Ireland](${SITE_URL}/bmw-carplay-activation-ireland): remote CarPlay activation anywhere in Ireland
- [Fullscreen CarPlay](${SITE_URL}/bmw-fullscreen-carplay): CarPlay across the full 10.25" widescreen where supported
- [Android Auto Activation](${SITE_URL}/bmw-android-auto-activation): EUR 150 on NBT Evo with ID6 (new, native; Android Auto on its own, without CarPlay activation and antenna — EUR 250 with both) / EUR 200 on iDrive 7 (MGU)
- [iDrive ID4 to ID6 Upgrade](${SITE_URL}/bmw-id4-to-id6-upgrade): NBT Evo software update with Apple CarPlay activation included, EUR 300 (EUR 400 together with a Japan conversion)
- [iDrive Upgrades](${SITE_URL}/bmw-idrive-upgrade-ireland): what each iDrive generation can realistically get
- [6WA to 6WB Retrofit](${SITE_URL}/bmw-6wa-to-6wb-retrofit): digital instrument cluster, mobile visit, quoted per car
- [BMW Diagnostics](${SITE_URL}/bmw-diagnostics-dublin): full ISTA fault scan with written summary, from EUR 80
- [BMW Retrofits](${SITE_URL}/bmw-retrofits-dublin): ambient lighting, cruise control, Comfort Access
- [Japan Import Conversion](${SITE_URL}/japan-import-bmw-conversion-ireland): EU radio, language and maps, EUR 250 on NBT Evo / EUR 300 on MGU, CarPlay included
- [Japanese Import Conversion for Dealers](${SITE_URL}/japanese-import-bmw-conversion-for-dealers): the same conversion at a dealer's premises, several cars in one visit, EUR 250 / EUR 300 per car, one call-out per visit
- [MINI Cooper Coding](${SITE_URL}/mini-cooper-coding-dublin): F-series MINI (F54, F55, F56, F57, F60) — CarPlay activation, hidden features, diagnostics, ID4/ID5 to ID6 update EUR 400-500
- [Map Updates & FSC Codes](${SITE_URL}/bmw-map-updates-fsc-codes): navigation activation and updates
- [Remote BMW Coding](${SITE_URL}/remote-bmw-coding-ireland): ENET sessions anywhere in Ireland

## Coverage hub
- [BMW Coding Ireland](${SITE_URL}/bmw-coding-ireland): every county and every model in one place

## By area
- [BMW Coding Dublin](${SITE_URL}/bmw-coding-dublin): in-person + remote
- Commuter belt (in person): [Kildare](${SITE_URL}/bmw-coding-kildare), [Wicklow](${SITE_URL}/bmw-coding-wicklow), [Meath](${SITE_URL}/bmw-coding-meath), [Louth](${SITE_URL}/bmw-coding-louth)
- Nationwide (remote ENET): [Cork](${SITE_URL}/bmw-coding-cork), [Galway](${SITE_URL}/bmw-coding-galway), [Limerick](${SITE_URL}/bmw-coding-limerick), [Waterford](${SITE_URL}/bmw-coding-waterford), [Kilkenny](${SITE_URL}/bmw-coding-kilkenny), [Wexford](${SITE_URL}/bmw-coding-wexford), [Westmeath](${SITE_URL}/bmw-coding-westmeath)

## By model
- 3 Series: [F30](${SITE_URL}/bmw-f30-coding), [G20](${SITE_URL}/bmw-g20-coding) · 5 Series: [F10](${SITE_URL}/bmw-f10-coding), [G30](${SITE_URL}/bmw-g30-coding)
- [F20 1 Series](${SITE_URL}/bmw-f20-coding), [F40 1 Series / F44](${SITE_URL}/bmw-f40-coding), [F32 4 Series](${SITE_URL}/bmw-f32-coding), [M3/M4](${SITE_URL}/bmw-m3-m4-coding), [7 Series](${SITE_URL}/bmw-7-series-coding)
- SUVs: [X1](${SITE_URL}/bmw-x1-coding), [X3](${SITE_URL}/bmw-x3-coding), [X5](${SITE_URL}/bmw-x5-coding)

## Reference
- [Full coding list](${SITE_URL}/bmw-coding-list): every codeable feature by category
- [Model checker](${SITE_URL}/models): what's possible per chassis and year
- [Guides](${SITE_URL}/blog): CarPlay NBT Evo vs MGU, 6WA vs 6WB, ID4 to ID6, G20 coding, fullscreen CarPlay, remote coding prep

## Booking
- Book online with a preferred time slot: ${SITE_URL}/#contact
- Hours: Mon-Fri 19:00-23:00, Sat-Sun 11:00-23:00 (Europe/Dublin)
- Compatibility is confirmed from model, year and VIN before any work.
`;

export function GET() {
  return new Response(BODY, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}

// (no address import: there is no workshop to direct anyone to)

// Canned replies the owner sends customers many times a day. Shown by the
// /reply command as tap-to-copy blocks. Plain text — they go into WhatsApp.

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bmwcoding.ie';

export type CannedReply = { key: string; label: string; text: string };

export const CANNED_REPLIES: CannedReply[] = [
  {
    key: 'directions',
    label: '📍 Where we work',
    // There is no workshop to send anyone to any more: this reply used to give
    // the old Greenogue address and route, one tap away from going to a customer.
    text: `We're a mobile service — I come to your car anywhere around Dublin (€20 call-out, €1.25/km beyond), or we meet at a spot that suits, with no call-out fee. Remote coding works anywhere in Ireland. How it works: ${SITE}/find-us`,
  },
  {
    // Owner, 21 Dec 2026: a customer dropped out right after "No, we are mobile
    // service". Lead with what they gain, not with what we do not have.
    key: 'garage',
    label: '🏠 "Do you have a garage?"',
    text: `No garage needed — that's the handy part: I come to you, at home or at work, so you don't have to drive anywhere or wait around. It's all done with a laptop plugged into the car, nothing is taken apart, and you only pay once you've seen it working. If you'd rather come to me, we can meet in Citywest.`,
  },
  {
    key: 'remote',
    label: '💻 Remote coding prep',
    text: `For remote coding you'll need: 1) a Windows laptop, 2) an ENET (OBD) cable — about €15-20 on Amazon/AliExpress, search "ENET BMW cable". Plug it into the OBD port under the dash, connect the laptop, and we do the rest over a screen-share at a time that suits you. Takes about 30-60 minutes.`,
  },
  {
    key: 'payment',
    label: '💶 Payment details',
    text: `Payment on completion — card, cash or bank transfer. Transfer details: IBAN IE53AIBK93334153254033 · BIC AIBKIE2D · Oleksandr Rudenko (please put your name in the reference). All fields tap-to-copy here: ${SITE}/payment`,
  },
  {
    key: 'book',
    label: '📅 How to book',
    text: `You can pick a slot that suits you right on the site: ${SITE}/#contact — we work Mon-Fri 19:00-23:00 and Sat-Sun 11:00-23:00. Or just tell me a day and time here and I'll pencil you in.`,
  },
  {
    key: 'checkcar',
    label: '🚗 Need car details',
    text: `To confirm exactly what's possible on your car, send me: the model, the year, and ideally the full VIN (all 17 characters — it's on the logbook and at the bottom of the windscreen). I'll check your build and tell you straight what it supports and the price.`,
  },
  {
    key: 'warranty',
    label: '🛡 Warranty question',
    text: `Coding changes software settings that already exist in the car — it's fully reversible and we can return everything to factory before any dealer visit. You see each feature working before you pay.`,
  },
];

export function getReply(key: string): CannedReply | undefined {
  return CANNED_REPLIES.find((r) => r.key === key);
}

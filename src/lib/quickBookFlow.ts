import type { SupabaseClient } from '@supabase/supabase-js';
import { getBlockedDates, getSlotDuration } from './stats';
import { windowsOverlap } from './hours';
import { sendOwnerMessage, sendOwnerWithMarkup } from './telegram';
import { markContactHandled } from './agenda';
import { ensureClient, phoneKey } from './crm';
import { parseSlot, phoneOnMessage } from './quickBook';

// The database side of "запиши сб 16" (lib/quickBook.ts reads the words):
// book the customer into the diary, send Alex the card with one-tap
// confirmation and undo. Used by the Telegram webhook.

const escapeHtml = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dayShort = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IE', { weekday: 'short', day: '2-digit', month: 'short' });

/** What a quick booking replaced, so ↩️ Undo can put it back exactly. */
export const undoKey = (id: number) => `qb_undo:${id}`;
export type UndoState = { mode: 'new' | 'booked' | 'moved'; slot_date: string | null; slot_time: string | null; status: string; others: number[] };

const BOOK_HELP =
  'Swipe the customer’s WhatsApp message or enquiry card and type the day and time — ' +
  '<code>запиши сб 16</code>, <code>запиши завтра 19:30</code>, <code>запиши 20.12 14</code>. Nothing is sent to the customer.';

/** Today in Ireland, YYYY-MM-DD. */
export const dublinToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Dublin' });

/** Insert a booking row; drops a column a pending migration has not added yet and retries (never lose it). */
async function insertBookingRow(sb: SupabaseClient, row: Record<string, unknown>): Promise<{ id: number; public_token?: string } | null> {
  const r = { ...row };
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await sb.from('bookings').insert(r).select('id, public_token').single();
    if (!res.error) return res.data as { id: number; public_token?: string };
    const missing = /'(\w+)' column|column "?(\w+)"?/i.exec(res.error.message);
    const col = missing?.[1] || missing?.[2];
    if (col && col in r && col !== 'name' && col !== 'contact') delete r[col];
    else return null;
  }
  return null;
}

/**
 * The card after a job went into the diary: who, when, what to watch out for,
 * and one tap to send the customer their confirmation (or to undo it).
 */
export async function sendBookedCard(sb: SupabaseClient, id: number, mode: UndoState['mode']): Promise<void> {
  const { data } = await sb.from('bookings').select('name, contact, service, slot_date, slot_time').eq('id', id).maybeSingle();
  const b = data as { name?: string; contact?: string; service?: string; slot_date?: string; slot_time?: string } | null;
  if (!b?.slot_date || !b.slot_time) return;
  const [{ data: sameDay }, blocked] = await Promise.all([
    sb.from('bookings').select('id, name, slot_time').eq('slot_date', b.slot_date).eq('status', 'confirmed'),
    getBlockedDates(sb).catch(() => [] as string[]),
  ]);
  const clash = ((sameDay ?? []) as { id: number; name: string; slot_time: string }[]).filter(
    (x) => x.id !== id && x.slot_time && windowsOverlap(x.slot_time, b.slot_time as string),
  );
  const lines = [
    `📅 <b>${mode === 'moved' ? 'Moved' : 'In the diary'}</b> — ${escapeHtml(String(b.name ?? ''))} · <b>${dayShort(b.slot_date)} · ${escapeHtml(b.slot_time)}</b>`,
    [b.service ? `🔧 ${escapeHtml(b.service)}` : '', b.contact ? `<code>${escapeHtml(b.contact)}</code>` : ''].filter(Boolean).join(' · '),
  ].filter(Boolean);
  if (clash.length) lines.push(`⚠️ Overlaps with ${clash.map((c) => `${escapeHtml(c.name)} (${escapeHtml(c.slot_time)})`).join(', ')}`);
  if (blocked.includes(b.slot_date)) lines.push('⚠️ That day is blocked on the site — it stays blocked for everyone else.');
  lines.push('<i>Nothing went to the customer. Their reminder goes out by itself the morning before.</i>');
  await sendOwnerWithMarkup(lines.join('\n'), {
    inline_keyboard: [
      [{ text: '✅ Send them the confirmation', callback_data: `qbs:${id}` }],
      [
        { text: '🕓 Another time', callback_data: `bkmv:${id}` },
        { text: '↩️ Undo', callback_data: `qbu:${id}` },
      ],
    ],
  });
}

/**
 * "запиши сб 16" — book the customer on the message Alex swiped (or a number
 * typed in the command) into the diary, confirmed. An open enquiry for that
 * number becomes the booking; a job they already have is moved; otherwise a
 * new booking is made. Nothing is sent to the customer from here.
 */
export async function quickBook(sb: SupabaseClient, replied: string, args: string): Promise<void> {
  const digits = phoneOnMessage(args) ?? phoneOnMessage(replied);
  if (!digits) {
    await sendOwnerMessage(`📅 Whose booking is it? ${BOOK_HELP}`);
    return;
  }
  const slotText = args.replace(/\+?\d{8,15}/, ' ').trim();
  const parsed = parseSlot(slotText, new Date(), await getSlotDuration(sb));
  if ('error' in parsed) {
    await sendOwnerMessage(`📅 I could not read the ${parsed.error === 'day' ? 'day' : 'time'} in «${escapeHtml(slotText || '…')}». ${BOOK_HELP}`);
    return;
  }
  const { date, time } = parsed;
  const today = dublinToday();
  if (date < today) {
    await sendOwnerMessage(`📅 ${dayShort(date)} has already passed — nothing changed. ${BOOK_HELP}`);
    return;
  }
  const contact = `+${digits}`;
  const key = phoneKey(contact);
  const since = new Date(Date.now() - 90 * 86400000).toISOString();
  const [{ data }, { data: chat }] = await Promise.all([
    sb
      .from('bookings')
      .select('id, name, contact, service, bmw_model, slot_date, slot_time, status, created_at')
      .in('status', ['pending', 'confirmed', 'won'])
      .gt('created_at', since)
      .order('created_at', { ascending: false })
      .limit(1000),
    sb.from('wa_chats').select('name').eq('wa_id', digits).maybeSingle(),
  ]);
  type Row = { id: number; name: string; contact: string; service: string | null; bmw_model: string | null; slot_date: string | null; slot_time: string | null; status: string };
  const mine = ((data ?? []) as Row[]).filter((r) => phoneKey(r.contact ?? '') === key);
  // A job already in the diary moves; else the newest open enquiry is booked.
  const upcoming = mine
    .filter((r) => r.slot_date && r.slot_date >= today && r.status !== 'won')
    .sort((a, b) => String(a.slot_date).localeCompare(String(b.slot_date)))[0];
  const open = mine.find((r) => !r.slot_date && r.status !== 'confirmed');

  let id: number;
  let undo: UndoState;
  if (upcoming) {
    id = upcoming.id;
    undo = { mode: 'moved', slot_date: upcoming.slot_date, slot_time: upcoming.slot_time, status: upcoming.status, others: [] };
    await sb.from('bookings').update({ slot_date: date, slot_time: time, status: 'confirmed' }).eq('id', id);
  } else if (open) {
    id = open.id;
    const others = mine.filter((r) => !r.slot_date && r.id !== id && r.status === 'pending').map((r) => r.id);
    undo = { mode: 'booked', slot_date: null, slot_time: open.slot_time, status: open.status, others };
    await sb.from('bookings').update({ slot_date: date, slot_time: time, status: 'confirmed', handled: true }).eq('id', id);
    // The rest of this person's open enquiries are the same job.
    if (others.length) await sb.from('bookings').update({ status: 'won', handled: true }).in('id', others).then(() => undefined, () => undefined);
  } else {
    const name = (chat as { name?: string | null } | null)?.name?.trim() || mine[0]?.name || `WhatsApp ${contact}`;
    const made = await insertBookingRow(sb, {
      name,
      contact,
      bmw_model: mine[0]?.bmw_model ?? '',
      service: mine.find((r) => r.service)?.service ?? '',
      message: '',
      slot_date: date,
      slot_time: time,
      status: 'confirmed',
      source: 'Telegram',
      handled: true,
    });
    if (!made) {
      await sendOwnerMessage(`❌ Could not save the booking for <code>${escapeHtml(contact)}</code> — add it in the Mini App.`);
      return;
    }
    id = made.id;
    undo = { mode: 'new', slot_date: null, slot_time: null, status: 'pending', others: [] };
    await ensureClient(sb, contact, name).catch(() => null);
  }
  await sb.from('app_config').upsert({ key: undoKey(id), value: JSON.stringify(undo) });
  await markContactHandled(sb, contact).catch(() => 0);
  await sendBookedCard(sb, id, undo.mode);
}

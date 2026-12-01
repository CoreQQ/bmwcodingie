import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { sendOwnerWithMarkup } from '@/lib/telegram';
import { jobLine, jobsOn, unansweredChats, type AgendaLead } from '@/lib/agenda';
import { goalLines, monthProgress } from '@/lib/goal';
import { readHits } from '@/lib/hits';
import { kindsLine, readAiDays, sumDays, usd } from '@/lib/aiUsage';

export const runtime = 'nodejs';
// Never prerender: without CRON_SECRET the handler reads nothing from the
// request, so Next built it as a static page — it ran once per deploy (the
// "duplicate agenda" messages) and the real 08:00 call got the cached copy.
export const dynamic = 'force-dynamic';

// Evening digest (Vercel cron, 21:00 UTC — 21:00 Irish winter time, 22:00 in
// summer; see vercel.json). One message about the last 24 hours instead of a
// Telegram ping per visitor: who came and from where, what they asked, how
// WhatsApp went, the money, and tomorrow.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Top entries of a tally as "a 5 · b 3 · c 2". */
function top(counts: Map<string, number>, n: number): string {
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k, v]) => `${esc(k)} ${v}`)
    .join(' · ');
}

function tally(values: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return m;
}

/** "google / cpc / carplay" or a referrer URL → "google"; nothing → "direct". */
function cameVia(source: string | null, referrer: string | null): string {
  if (source) return source.split(/[\s/]+/)[0].toLowerCase();
  if (!referrer) return 'direct';
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    if (host.endsWith('bmwcoding.ie')) return 'direct';
    return host.split('.').slice(-2, -1)[0] || host;
  } catch {
    return 'other';
  }
}

function channel(b: { name?: string | null; source?: string | null }): string {
  const name = (b.name ?? '').toLowerCase();
  const src = (b.source ?? '').toLowerCase();
  if (name.startsWith('vin check') || src.includes('vin')) return 'VIN check';
  if (src.includes('ai chat')) return 'site chat';
  if (src.includes('whatsapp')) return 'WhatsApp';
  if (src.includes('telegram') || src.includes('manual') || src.includes('owner')) return 'added by you';
  return 'site form';
}

export async function GET(req: Request) {
  // Vercel's cron sends "Bearer CRON_SECRET"; without the secret set, at
  // least insist on its user agent so a stranger cannot fire the run.
  const secret = process.env.CRON_SECRET;
  const fromCron = secret
    ? req.headers.get('authorization') === `Bearer ${secret}`
    : /vercel-cron/i.test(req.headers.get('user-agent') || '');
  if (!fromCron) return NextResponse.json({ ok: false }, { status: 401 });
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ ok: true, skipped: 'no-db' });

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString('en-CA', { timeZone: 'Europe/Dublin' });
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Dublin' });

  const [visits, attention, leads, wa, pays, dayJobs, waiting] = await Promise.all([
    sb.from('site_visits').select('path, referrer, source, city, is_returning').gt('created_at', since).limit(5000),
    sb.from('section_time').select('path').gt('created_at', since).limit(20000),
    sb.from('bookings').select('name, source, service').gt('created_at', since).limit(500),
    sb.from('wa_messages').select('wa_id, role, via, content').gt('created_at', since).limit(5000),
    sb.from('payments').select('amount, client').gt('created_at', since).limit(500),
    jobsOn(sb, [today, tomorrow]).catch(() => [] as AgendaLead[]),
    unansweredChats(sb).catch(() => []),
  ]);

  const day = new Date().toLocaleDateString('en-IE', { timeZone: 'Europe/Dublin', weekday: 'short', day: 'numeric', month: 'short' });
  const lines = [`🌙 <b>Day summary</b> · ${day}`, '━━━━━━━━━━━━━━━━━━━'];

  // Visitors. Until the site_visits table exists (supabase/schema.sql), the
  // section-attention pings stand in as a rough traffic signal.
  // Every visit, cookieless (lib/hits.ts) — the real number. The cookie-based
  // count below only sees people who accepted cookies.
  const hitDays = await readHits(sb, 8).catch(() => []);
  const todayHits = hitDays[hitDays.length - 1]?.hits;
  if (todayHits && todayHits.pv > 0) {
    const week = hitDays.slice(0, -1).filter((d) => d.hits.land > 0);
    const avg = week.length ? Math.round(week.reduce((a, d) => a + d.hits.land, 0) / week.length) : 0;
    const srcLine = Object.entries(todayHits.src)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([k, n]) => `${esc(k)} ${n}`)
      .join(' · ');
    lines.push(`👥 <b>Visits:</b> ${todayHits.land} (${todayHits.pv} pages)${avg ? ` · 7-day average ${avg}` : ''}${srcLine ? `\n   From: ${srcLine}` : ''}`);
  }
  type Visit = { path: string; referrer: string | null; source: string | null; city: string | null; is_returning: boolean };
  if (!visits.error) {
    const v = (visits.data ?? []) as Visit[];
    const back = v.filter((x) => x.is_returning).length;
    lines.push(`👀 <b>Accepted cookies:</b> ${v.length}${back ? ` (${back} returning)` : ''}`);
    if (v.length) {
      lines.push(`   Pages: ${top(tally(v.map((x) => x.path)), 4)}`);
      lines.push(`   Came via: ${top(tally(v.map((x) => cameVia(x.source, x.referrer))), 4)}`);
      const cities = top(tally(v.map((x) => x.city ?? '')), 3);
      if (cities) lines.push(`   From: ${cities}`);
    }
  } else {
    const a = (attention.data ?? []) as { path: string }[];
    lines.push(`👀 <b>Site activity:</b> ${a.length} section views${a.length ? ` · ${top(tally(a.map((x) => x.path)), 4)}` : ''}`);
    lines.push('   <i>Exact visitor counts start once site_visits is created in Supabase.</i>');
  }

  const l = (leads.data ?? []) as { name: string | null; source: string | null; service: string | null }[];
  lines.push('', `📥 <b>Enquiries:</b> ${l.length}${l.length ? ` — ${top(tally(l.map(channel)), 5)}` : ''}`);
  // The month against its target, every evening (lib/goal.ts).
  const progress = await monthProgress(sb).catch(() => null);
  if (progress) lines.push(...goalLines(progress));

  const m = (wa.data ?? []) as { wa_id: string; role: string; via: string | null; content: string }[];
  const fromCustomers = m.filter((x) => x.role === 'user');
  const chats = new Set(fromCustomers.map((x) => x.wa_id)).size;
  const byAi = m.filter((x) => x.via === 'ai').length;
  const byYou = m.filter((x) => x.via === 'owner' && !x.content.startsWith('[Alex] (handled')).length;
  lines.push(`💬 <b>WhatsApp:</b> ${chats} chat${chats === 1 ? '' : 's'} · ${fromCustomers.length} messages in · ${byAi} answered by the assistant · ${byYou} by you`);
  if (waiting.length) lines.push(`⏳ <b>${waiting.length} still waiting for a reply</b>`);

  // What the AI cost today (lib/aiUsage.ts) — owner, 1 Dec: "the bot burns credits".
  const aiDays = await readAiDays(sb, 31).catch(() => []);
  const aiToday = aiDays[aiDays.length - 1]?.ai;
  if (aiToday && (aiToday.calls || aiToday.slow)) {
    const aiMonth = sumDays(aiDays.filter((d) => d.day.slice(0, 7) === today.slice(0, 7)).map((d) => d.ai));
    lines.push(
      `🤖 <b>AI:</b> ${aiToday.calls} calls · ${usd(aiToday.usd)}${aiMonth.usd > aiToday.usd + 0.005 ? ` · ${usd(aiMonth.usd)} this month` : ''} — /cost\n` +
        `   ${kindsLine(aiToday.kinds)}${aiToday.slow ? ` · ${aiToday.slow}× too slow, backup answered` : ''}`,
    );
  }

  const p = (pays.data ?? []) as { amount: number; client?: string | null }[];
  if (p.length) {
    const sum = p.reduce((a, x) => a + Number(x.amount || 0), 0);
    lines.push(`💶 <b>Money:</b> €${sum.toFixed(0)} (${p.length} payment${p.length === 1 ? '' : 's'})`);
  }

  const t = dayJobs.filter((b) => b.slot_date === tomorrow);
  lines.push('', `📅 <b>Tomorrow:</b> ${t.length ? '' : 'nothing booked'}`);
  for (const b of t.slice(0, 6)) lines.push(jobLine(b));

  // Today's confirmed jobs nobody has logged money for: one tap each, while
  // he still remembers what he was paid (11 Nov 2026 — /paid was being forgotten).
  const paidNames = new Set(p.map((x) => (x.client ?? '').trim().toLowerCase()).filter(Boolean));
  const unpaid = dayJobs
    .filter((b) => b.slot_date === today && b.status === 'confirmed' && !paidNames.has((b.name ?? '').trim().toLowerCase()))
    .slice(0, 5);
  if (unpaid.length) lines.push('', `💶 <b>Today's jobs</b> — tap a name to log what you were paid.`);

  const buttons = [
    ...unpaid.map((b) => [{ text: `💶 ${(b.name ?? '').trim().slice(0, 24) || 'Job'}${b.slot_time ? ` · ${b.slot_time}` : ''}`, callback_data: `bkpaid:${b.id}` }]),
    ...(waiting.length ? [[{ text: `⏳ WhatsApp waiting (${waiting.length})`, callback_data: 'wapend' }]] : []),
    [{ text: '⏰ Agenda', callback_data: 'agenda' }],
  ];
  await sendOwnerWithMarkup(lines.join('\n'), { inline_keyboard: buttons }, 'bookings');
  return NextResponse.json({ ok: true });
}

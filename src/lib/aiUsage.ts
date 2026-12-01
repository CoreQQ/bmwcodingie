import type { SupabaseClient } from '@supabase/supabase-js';
import { waitUntil } from '@vercel/functions';
import { getSupabaseAdmin } from './supabase';
import { dublinDay } from './hits';

// What the AI costs, measured (owner, 1 Dec 2026: "the bot burns a lot of
// credits"). Every model call adds its token counts and price to one JSON
// row per Irish day in app_config (`ai:YYYY-MM-DD`), so no migration. The
// evening summary and /cost read it back.
//
// Prices are USD per million tokens from the Anthropic pricing page
// (platform.claude.com/docs/en/about-claude/pricing, checked 1 Dec 2026).
// The console's Usage page stays the bill of record; this is the breakdown
// it cannot give — which job of the bot spent the money.

type Price = { in: number; w5m: number; w1h: number; read: number; out: number };
const PRICES: [prefix: string, p: Price][] = [
  ['claude-opus-5-5', { in: 4, w5m: 5, w1h: 8, read: 0.2, out: 20 }],
  ['claude-opus-5', { in: 5, w5m: 6.25, w1h: 10, read: 0.5, out: 25 }],
  ['claude-sonnet-5-5', { in: 2, w5m: 2.5, w1h: 4, read: 0.1, out: 10 }],
  ['claude-sonnet-5', { in: 2, w5m: 2.5, w1h: 4, read: 0.2, out: 10 }],
  ['claude-haiku-5-5', { in: 0.1, w5m: 0.125, w1h: 0.2, read: 0.01, out: 0.5 }],
  ['claude-haiku-4-5', { in: 1, w5m: 1.25, w1h: 2, read: 0.1, out: 5 }],
];
// Unknown model: price it as the dearest one we use, never as free.
const FALLBACK_PRICE = PRICES[1][1];

function priceOf(model: string): Price {
  let best: [string, Price] | null = null;
  for (const row of PRICES) if (model.startsWith(row[0]) && (!best || row[0].length > best[0].length)) best = row;
  return best?.[1] ?? FALLBACK_PRICE;
}

/** The parts of `response.usage` we read. */
export type ApiUsage = {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
  cache_creation?: { ephemeral_5m_input_tokens?: number | null; ephemeral_1h_input_tokens?: number | null } | null;
};

/** One day: calls, dollars, tokens (in = full price, cw = cache writes,
 *  cr = cache reads, out = output incl. thinking), and per job. `slow`
 *  counts main-model calls that failed or timed out — the backup answered,
 *  and the slow call may be billed as well. */
export type AiDay = {
  calls: number;
  usd: number;
  in: number;
  cw: number;
  cr: number;
  out: number;
  slow: number;
  kinds: Record<string, { n: number; usd: number }>;
};

const emptyDay = (): AiDay => ({ calls: 0, usd: 0, in: 0, cw: 0, cr: 0, out: 0, slow: 0, kinds: {} });
const key = (day: string) => `ai:${day}`;

export function costOf(model: string, u: ApiUsage, assumeTtl: '5m' | '1h' = '5m'): number {
  const p = priceOf(model);
  const cw = u.cache_creation_input_tokens ?? 0;
  const w1h = u.cache_creation?.ephemeral_1h_input_tokens ?? (assumeTtl === '1h' ? cw : 0);
  const w5m = Math.max(0, cw - w1h);
  return (
    ((u.input_tokens ?? 0) * p.in + w5m * p.w5m + w1h * p.w1h + (u.cache_read_input_tokens ?? 0) * p.read + (u.output_tokens ?? 0) * p.out) /
    1_000_000
  );
}

async function record(
  sb: SupabaseClient,
  e: { kind: string; model?: string; usage?: ApiUsage; assumeTtl?: '5m' | '1h'; slow?: boolean },
): Promise<void> {
  const k = key(dublinDay());
  const usd = e.model && e.usage ? costOf(e.model, e.usage, e.assumeTtl) : 0;
  // Compare-and-swap, as in hits.ts: two calls at once both count.
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data } = await sb.from('app_config').select('value').eq('key', k).maybeSingle();
    const stored = (data as { value?: string } | null)?.value;
    let day: AiDay;
    try {
      day = { ...emptyDay(), ...(stored ? (JSON.parse(stored) as AiDay) : {}) };
    } catch {
      day = emptyDay();
    }
    if (e.slow) day.slow += 1;
    if (e.usage) {
      const u = e.usage;
      day.calls += 1;
      day.usd = Math.round((day.usd + usd) * 1e6) / 1e6;
      day.in += u.input_tokens ?? 0;
      day.cw += u.cache_creation_input_tokens ?? 0;
      day.cr += u.cache_read_input_tokens ?? 0;
      day.out += u.output_tokens ?? 0;
      const kind = (day.kinds[e.kind] ??= { n: 0, usd: 0 });
      kind.n += 1;
      kind.usd = Math.round((kind.usd + usd) * 1e6) / 1e6;
    }
    const value = JSON.stringify(day);
    if (stored === undefined) {
      const ins = await sb.from('app_config').insert({ key: k, value });
      if (!ins.error) return;
    } else {
      const upd = await sb.from('app_config').update({ value }).eq('key', k).eq('value', stored).select('key');
      if (!upd.error && upd.data?.length) return;
    }
  }
}

/** Count one model call in the background — never slows or breaks a reply. */
export function trackAi(e: { kind: string; model?: string; usage?: ApiUsage | null; assumeTtl?: '5m' | '1h'; slow?: boolean }): void {
  const sb = getSupabaseAdmin();
  if (!sb || (!e.usage && !e.slow)) return;
  const job = record(sb, { ...e, usage: e.usage ?? undefined }).catch((err) => console.warn('[aiUsage] not recorded:', err));
  try {
    waitUntil(job);
  } catch {
    /* outside a request: the promise still runs */
  }
}

/** The last `days` Irish days, oldest first; days with no calls are zero. */
export async function readAiDays(sb: SupabaseClient, days: number): Promise<{ day: string; ai: AiDay }[]> {
  const list: string[] = [];
  const now = Date.now();
  for (let i = days - 1; i >= 0; i--) list.push(dublinDay(new Date(now - i * 86400000)));
  const uniq = [...new Set(list)];
  const { data } = await sb.from('app_config').select('key, value').in('key', uniq.map(key));
  const byKey = new Map(((data ?? []) as { key: string; value: string }[]).map((r) => [r.key, r.value]));
  return uniq.map((day) => {
    let ai = emptyDay();
    try {
      const v = byKey.get(key(day));
      if (v) ai = { ...ai, ...(JSON.parse(v) as AiDay) };
    } catch {
      /* keep zero */
    }
    return { day, ai };
  });
}

export const usd = (n: number) => `$${n >= 10 ? n.toFixed(0) : n.toFixed(2)}`;

/** "replies 12 · follow-ups 4 · …", dearest job first. */
export function kindsLine(kinds: AiDay['kinds']): string {
  return Object.entries(kinds)
    .sort((a, b) => b[1].usd - a[1].usd)
    .map(([k, v]) => `${k} ${v.n} (${usd(v.usd)})`)
    .join(' · ');
}

/** Sum several days into one. */
export function sumDays(days: AiDay[]): AiDay {
  const t = emptyDay();
  for (const d of days) {
    t.calls += d.calls;
    t.usd += d.usd;
    t.in += d.in;
    t.cw += d.cw;
    t.cr += d.cr;
    t.out += d.out;
    t.slow += d.slow;
    for (const [k, v] of Object.entries(d.kinds)) {
      const x = (t.kinds[k] ??= { n: 0, usd: 0 });
      x.n += v.n;
      x.usd += v.usd;
    }
  }
  return t;
}

const k = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
const dayLabel = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-IE', { timeZone: 'Europe/Dublin', weekday: 'short', day: 'numeric', month: 'short' }).replace(/,/g, '');

/** /cost in the bot: the last week day by day, what each job costs, and the
 *  month so far. Telegram HTML. */
export async function aiCostReport(sb: SupabaseClient): Promise<string> {
  const days = await readAiDays(sb, 31);
  const week = days.slice(-7);
  const w = sumDays(week.map((d) => d.ai));
  const month = sumDays(days.filter((d) => d.day.slice(0, 7) === dublinDay().slice(0, 7)).map((d) => d.ai));
  if (!w.calls && !w.slow) {
    return '🤖 <b>AI cost</b>\nNothing counted yet — counting started on 1 Dec. Each WhatsApp reply, follow-up, draft and site-chat answer is added as it happens.';
  }
  const lines = ['🤖 <b>AI cost</b> · last 7 days', ''];
  for (const { day, ai } of week) lines.push(`${dayLabel(day)} — ${ai.calls ? `${ai.calls} calls · ${usd(ai.usd)}` : '—'}`);
  const replies = w.kinds.replies;
  const input = w.in + w.cw + w.cr;
  lines.push(
    '',
    `<b>7 days:</b> ${usd(w.usd)} · <b>${new Date().toLocaleDateString('en-IE', { timeZone: 'Europe/Dublin', month: 'long' })}:</b> ${usd(month.usd)}`,
    `<b>By job:</b> ${kindsLine(w.kinds)}`,
  );
  if (replies?.n) lines.push(`<b>One WhatsApp answer:</b> about ${usd(replies.usd / replies.n)}`);
  lines.push(
    `<b>Tokens:</b> ${k(input)} in (${input ? Math.round((w.cr / input) * 100) : 0}% from cache) · ${k(w.out)} out (thinking + reply)`,
  );
  if (w.slow) lines.push(`⚠️ ${w.slow} time${w.slow === 1 ? '' : 's'} the main model was too slow and the backup answered — the slow call may be billed too.`);
  lines.push('', '<i>Estimated from the token counts at list prices. The bill itself is in the Anthropic console → Usage.</i>');
  return lines.join('\n');
}

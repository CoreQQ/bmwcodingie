import { customWindow, DEFAULT_SLOT_DURATION } from './hours';

// "запиши сб 16" — the owner books a customer into the diary by swiping their
// message in Telegram and typing a day and a time (owner, 15 Dec 2026: "not
// everyone wants to book a slot, and I'm tired of pressing buttons"). Plain
// parsing, no AI: Russian and English day words, dates, and times the way he
// types them. Pure functions — the bot route does the database work.

/** The words after the trigger ("запиши", "/b" …), or null when the message
 *  is not a booking command. Commands never reach a customer. */
export function bookingCommandArgs(text: string): string | null {
  const m = /^(?:\/b(?:ook)?(?:@\w+)?|📅|запиши|записать|запишем|бронь)(?=[\s,:-]|$)[\s,:-]*([\s\S]*)$/iu.exec(text.trim());
  return m ? m[1].trim() : null;
}

const RU_DAYS: [RegExp, number][] = [
  [/^(пн|пон|понедельник[а-я]*)$/, 1],
  [/^(вт|вто|вторник[а-я]*)$/, 2],
  [/^(ср|сре|сред[а-я]*)$/, 3],
  [/^(чт|чет|четверг[а-я]*)$/, 4],
  [/^(пт|пят|пятниц[а-я]*)$/, 5],
  [/^(сб|суб|суббот[а-я]*)$/, 6],
  [/^(вс|вск|воскр|воскресень[а-я]*)$/, 0],
];
const EN_DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MONTHS: [RegExp, number][] = [
  [/^(янв[а-я]*|jan[a-z]*)$/, 1],
  [/^(фев[а-я]*|feb[a-z]*)$/, 2],
  [/^(мар[а-я]*|mar[a-z]*)$/, 3],
  [/^(апр[а-я]*|apr[a-z]*)$/, 4],
  [/^(ма[йя]|may)$/, 5],
  [/^(июн[а-я]*|jun[a-z]*)$/, 6],
  [/^(июл[а-я]*|jul[a-z]*)$/, 7],
  [/^(авг[а-я]*|aug[a-z]*)$/, 8],
  [/^(сен[а-я]*|sep[a-z]*)$/, 9],
  [/^(окт[а-я]*|oct[a-z]*)$/, 10],
  [/^(ноя[а-я]*|nov[a-z]*)$/, 11],
  [/^(дек[а-я]*|dec[a-z]*)$/, 12],
];
// Words people put around a day and a time that mean nothing here.
const FILLER = /^(в|во|на|к|at|on|the|this|next|с|from|around|около|часов|час|ч|h)$/;

const ymd = (d: Date) => d.toISOString().slice(0, 10);
/** Today in Ireland as a UTC-midnight Date, so adding days never trips on DST. */
function dublinToday(now: Date): Date {
  return new Date(`${now.toLocaleDateString('en-CA', { timeZone: 'Europe/Dublin' })}T00:00:00Z`);
}
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

export type ParsedSlot = { date: string; time: string } | { error: string };

/**
 * "сб 16", "завтра 19:30", "20.12 14", "20 дек в 4", "sat 4pm",
 * "пт 18-20" → a date and a window label ("16:00–18:00"). A bare hour from 1
 * to 8 is the afternoon or evening (the business works 11:00–23:00), unless
 * "утра"/"am" says otherwise.
 */
export function parseSlot(input: string, now = new Date(), duration = DEFAULT_SLOT_DURATION): ParsedSlot {
  const today = dublinToday(now);
  const words = input
    .toLowerCase()
    .replace(/[,;]/g, ' ')
    .replace(/(\d)\s*(am|pm|утра|вечера|дня)\b/gu, '$1 $2')
    .split(/\s+/)
    .filter(Boolean);
  let date: Date | null = null;
  let weekday: number | null = null;
  let ampm: 'am' | 'pm' | null = null;
  const rest: string[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/\.$/, '');
    if (FILLER.test(w)) continue;
    if (/^(am|утра|утром)$/.test(w)) { ampm = 'am'; continue; }
    if (/^(pm|вечера|вечером|дня)$/.test(w)) { ampm = 'pm'; continue; }
    if (/^(сегодня|today|tonight)$/.test(w)) { date = today; continue; }
    if (/^(завтра|tomorrow|tmrw|tmr)$/.test(w)) { date = addDays(today, 1); continue; }
    if (/^послезавтра$/.test(w)) { date = addDays(today, 2); continue; }
    const ru = RU_DAYS.find(([re]) => re.test(w));
    if (ru) { weekday = ru[1]; continue; }
    const en = EN_DAYS.findIndex((d) => w.startsWith(d) && /^[a-z]+$/.test(w));
    if (en >= 0) { weekday = en; continue; }
    // "20 дек" / "dec 20"
    const mon = MONTHS.find(([re]) => re.test(w));
    if (mon) {
      const prev = rest.length ? rest[rest.length - 1] : '';
      const next = words[i + 1] ?? '';
      if (/^\d{1,2}$/.test(prev)) { date = dateFor(today, Number(rest.pop()), mon[1]); if (date) continue; }
      if (/^\d{1,2}$/.test(next)) { date = dateFor(today, Number(next), mon[1]); if (date) { i++; continue; } }
    }
    // "20.12", "20/12", "20.12.2026" — only when no weekday word was given and the month is real.
    // "16.30" stays a time (no month 30), and with a weekday word given the
    // number is the time too ("сб 16.10").
    const dm = /^(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?$/.exec(w);
    if (dm && weekday === null && date === null && !rest.length) {
      const year = dm[3] ? Number(dm[3].length === 2 ? `20${dm[3]}` : dm[3]) : undefined;
      const d = dateFor(today, Number(dm[1]), Number(dm[2]), year);
      if (d) {
        date = d;
        continue;
      }
    }
    rest.push(w);
  }

  if (weekday !== null && !date) {
    const diff = (weekday - today.getUTCDay() + 7) % 7;
    date = addDays(today, diff);
  }
  if (!date) return { error: 'day' };

  // What is left should be the time: "16", "16:30", "16-18", "4pm", "19:00–21:00".
  let timeText = rest.join(' ').replace(/^(\d{1,2})(pm|am)$/, '$1');
  if (!timeText) return { error: 'time' };
  const single = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(timeText);
  if (single) {
    let h = Number(single[1]);
    if ((ampm === 'pm' && h < 12) || (ampm === null && h >= 1 && h <= 8)) h += 12;
    if (ampm === 'am' && h === 12) h = 0;
    timeText = `${h}${single[2] ? `:${single[2]}` : ''}`;
  } else {
    // A range typed with small hours ("4-6") is the afternoon too.
    const range = /^(\d{1,2})(?:[:.](\d{2}))?\s*[-–—]\s*(\d{1,2})(?:[:.](\d{2}))?$/.exec(timeText);
    if (range && Number(range[1]) <= 8 && Number(range[3]) <= 10 && ampm !== 'am') {
      timeText = `${Number(range[1]) + 12}${range[2] ? `:${range[2]}` : ''}-${Number(range[3]) + 12}${range[4] ? `:${range[4]}` : ''}`;
    }
  }
  const time = customWindow(timeText, duration);
  if (!time) return { error: 'time' };

  // A weekday that is today, at an hour already gone, means next week.
  const iso = ymd(date);
  if (weekday !== null && iso === ymd(today)) {
    const nowHour = Number(now.toLocaleString('en-GB', { timeZone: 'Europe/Dublin', hour: '2-digit', hour12: false }));
    if (Number(time.slice(0, 2)) <= nowHour) return { date: ymd(addDays(date, 7)), time };
  }
  return { date: iso, time };
}

/** Day and month → the next such date (this year, or next year once it has passed). */
function dateFor(today: Date, day: number, month: number, year?: number): Date | null {
  if (day < 1 || day > 31 || month < 1 || month > 12) return null;
  let y = year ?? today.getUTCFullYear();
  let d = new Date(Date.UTC(y, month - 1, day));
  if (d.getUTCMonth() !== month - 1) return null; // 31 April
  if (!year && d.getTime() < today.getTime() - 7 * 86400000) {
    y += 1;
    d = new Date(Date.UTC(y, month - 1, day));
  }
  return d;
}

/** A phone number shown on a bot message (the customer's), as digits. */
export function phoneOnMessage(text: string): string | null {
  return /\+(\d{8,15})\b/.exec(text)?.[1] ?? null;
}

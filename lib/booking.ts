import { query } from '@/lib/db';

/** Call slots, Monday to Friday only, in West Africa Time (UTC+1, no DST). */
export const SLOTS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
export const CALL_MINUTES = 30;
export const BOOKING_DAYS = 14;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The next BOOKING_DAYS weekdays, starting tomorrow in Lagos time. */
export function bookableDates(now = new Date()): string[] {
  const todayLagos = now.toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
  const cursor = new Date(`${todayLagos}T12:00:00Z`);
  const out: string[] = [];
  while (out.length < BOOKING_DAYS) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const dow = cursor.getUTCDay();
    if (dow !== 0 && dow !== 6) out.push(cursor.toISOString().slice(0, 10));
  }
  return out;
}

export function isBookable(isoDate: string, time: string) {
  return ISO_DATE.test(isoDate) && SLOTS.includes(time) && bookableDates().includes(isoDate);
}

/** UTC start of a WAT slot. */
export function slotStart(isoDate: string, time: string) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  return new Date(Date.UTC(y, m - 1, d, h - 1, mi));
}

/** Slots taken by earlier website bookings, as "YYYY-MM-DD HH:MM". */
async function bookedSlots(dates: string[]) {
  const rows = await query<{ slot_date: string; slot_time: string }>(
    "select slot_date, slot_time from call_bookings where status = 'booked' and slot_date = any($1::date[])",
    [dates],
  );
  return rows.map(r => `${r.slot_date} ${r.slot_time}`);
}

/* ---- Busy times from the owner's calendar (optional) ----
   CALENDAR_BUSY_ICS is the calendar's secret iCal address (Google Calendar:
   Settings → the calendar → "Secret address in iCal format"). One-off events
   and all-day events marked busy are honoured; repeating events are not. */

type Busy = { start: number; end: number };
let busyCache: { at: number; busy: Busy[] } | null = null;

function parseIcsDate(value: string, params: string): number | null {
  const v = value.trim();
  if (/^\d{8}$/.test(v)) { // all-day: treat the whole Lagos day as busy
    return Date.UTC(+v.slice(0, 4), +v.slice(4, 6) - 1, +v.slice(6, 8), -1);
  }
  const m = v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s, z] = m;
  const utc = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  if (z) return utc;
  // Floating or TZID time. Lagos is the only zone we expect; other zones are approximated as Lagos.
  void params;
  return utc - 60 * 60_000;
}

async function calendarBusy(): Promise<Busy[]> {
  const url = process.env.CALENDAR_BUSY_ICS;
  if (!url) return [];
  if (busyCache && Date.now() - busyCache.at < 5 * 60_000) return busyCache.busy;
  try {
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`calendar feed ${res.status}`);
    const text = (await res.text()).replace(/\r?\n[ \t]/g, ''); // unfold lines
    const busy: Busy[] = [];
    for (const block of text.split('BEGIN:VEVENT').slice(1)) {
      const ev = block.split('END:VEVENT')[0];
      const get = (key: string) => ev.match(new RegExp(`^${key}((?:;[^:\\r\\n]*)?):(.*)$`, 'm'));
      if (/^TRANSP:TRANSPARENT/m.test(ev) || /^STATUS:CANCELLED/m.test(ev)) continue;
      const s = get('DTSTART');
      if (!s) continue;
      const start = parseIcsDate(s[2], s[1]);
      const e = get('DTEND');
      let end = e ? parseIcsDate(e[2], e[1]) : null;
      if (start === null) continue;
      if (end === null) end = /^\d{8}$/.test(s[2].trim()) ? start + 86_400_000 : start + 60 * 60_000;
      busy.push({ start, end });
    }
    busyCache = { at: Date.now(), busy };
    return busy;
  } catch (err) {
    console.error('calendar busy feed failed', err);
    return busyCache?.busy ?? [];
  }
}

/** Every slot in the booking window that can't be booked, as "YYYY-MM-DD HH:MM". */
export async function unavailableSlots(): Promise<string[]> {
  const dates = bookableDates();
  const [booked, busy] = await Promise.all([
    bookedSlots(dates).catch(err => { console.error('booked slots unavailable', err); return [] as string[]; }),
    calendarBusy(),
  ]);
  const taken = new Set(booked);
  for (const date of dates) {
    for (const time of SLOTS) {
      const s = slotStart(date, time).getTime();
      const e = s + CALL_MINUTES * 60_000;
      if (busy.some(b => b.start < e && b.end > s)) taken.add(`${date} ${time}`);
    }
  }
  return [...taken].sort();
}

/** Reserve a slot. Returns false if someone else already holds it. */
export async function reserveSlot(b: { date: string; time: string; name: string; email: string; phone: string; company: string; service: string; callType: string; notes: string }) {
  if ((await unavailableSlots()).includes(`${b.date} ${b.time}`)) return false;
  try {
    await query(
      `insert into call_bookings (slot_date, slot_time, name, email, phone, company, service, call_type, notes)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [b.date, b.time, b.name, b.email, b.phone, b.company, b.service, b.callType, b.notes],
    );
    return true;
  } catch (err) {
    if ((err as { code?: string }).code === '23505') return false; // unique slot index: taken a moment ago
    throw err;
  }
}

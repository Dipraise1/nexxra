import { createHash } from 'node:crypto';

/** Build an iCalendar (RFC 5545) meeting request for a booked call. Times are WAT (UTC+1, no DST). */
export function callInvite(opts: {
  isoDate: string; // YYYY-MM-DD in Lagos time
  time: string; // HH:MM, 24h, Lagos time
  minutes: number;
  organizer: { name: string; email: string };
  attendees: { name: string; email: string }[];
  summary: string;
  description: string;
  location?: string;
}) {
  const [y, mo, d] = opts.isoDate.split('-').map(Number);
  const [h, mi] = opts.time.split(':').map(Number);
  const start = new Date(Date.UTC(y, mo - 1, d, h - 1, mi)); // WAT → UTC
  const end = new Date(start.getTime() + opts.minutes * 60_000);
  const stamp = (t: Date) => t.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const cn = (s: string) => s.replace(/["\r\n]/g, '');
  const uid = createHash('sha256').update(`${opts.isoDate}T${opts.time}|${opts.attendees.map(a => a.email).join(',')}|${Date.now()}`).digest('hex').slice(0, 24) + '@nexxradigitals.com';

  const lines = [
    'BEGIN:VCALENDAR',
    'PRODID:-//Nexxra Digital//Website booking//EN',
    'VERSION:2.0',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(opts.summary)}`,
    `DESCRIPTION:${esc(opts.description)}`,
    ...(opts.location ? [`LOCATION:${esc(opts.location)}`] : []),
    `ORGANIZER;CN="${cn(opts.organizer.name)}":mailto:${opts.organizer.email}`,
    ...opts.attendees.map(a => `ATTENDEE;CN="${cn(a.name)}";ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${a.email}`),
    'STATUS:CONFIRMED',
    'SEQUENCE:0',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Call with Nexxra Digital',
    'TRIGGER:-PT15M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  // Fold lines longer than 75 octets, as the spec requires.
  const fold = (l: string) => {
    const out: string[] = [];
    while (Buffer.byteLength(l) > 75) {
      let cut = 75;
      while (Buffer.byteLength(l.slice(0, cut)) > 75) cut--;
      out.push(l.slice(0, cut));
      l = ' ' + l.slice(cut);
    }
    out.push(l);
    return out.join('\r\n');
  };
  return { ics: lines.map(fold).join('\r\n') + '\r\n', start, end };
}

import { NextResponse } from 'next/server';
import { sendNotification, sendInvite, field, EMAIL_RE, COMPANY_MAILBOX } from '@/lib/mail';
import { isBookable, reserveSlot, CALL_MINUTES } from '@/lib/booking';
import { callInvite } from '@/lib/calendar';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (field(body.website)) return NextResponse.json({ ok: true }); // honeypot

  const name = field(body.name, 100);
  const email = field(body.email, 150);
  const phone = field(body.phone, 40);
  const company = field(body.company, 120);
  const service = field(body.service, 80);
  const callType = field(body.callType, 40);
  const slotDate = field(body.slotDate, 10); // YYYY-MM-DD, Lagos
  const slotTime = field(body.slotTime, 5); // HH:MM, 24h
  const date = field(body.date, 40); // human-readable, for the email
  const time = field(body.time, 20);
  const notes = field(body.notes, 3000);

  if (!name || !EMAIL_RE.test(email) || !slotDate || !slotTime) {
    return NextResponse.json({ ok: false, error: 'Please fill in your name, a valid email, and pick a time.' }, { status: 400 });
  }
  if (!isBookable(slotDate, slotTime)) {
    return NextResponse.json({ ok: false, error: 'Calls are Monday to Friday, 9am to 5pm WAT. Please pick another time.' }, { status: 400 });
  }

  try {
    const reserved = await reserveSlot({ date: slotDate, time: slotTime, name, email, phone, company, service, callType, notes });
    if (!reserved) {
      return NextResponse.json({ ok: false, taken: true, error: 'Someone just booked that time. Please pick another slot.' }, { status: 409 });
    }
  } catch (err) {
    // If the database is down, still take the request by email rather than lose it.
    console.error('book: reserve failed', err);
  }

  try {
    await sendNotification({
      subject: `📅 Call request: ${name} — ${date}, ${time}`,
      title: 'New discovery call request',
      replyTo: email,
      rows: [
        ['When', `${date}, ${time} (WAT)`],
        ['Call via', callType],
        ['Name', name],
        ['Email', email],
        ['Phone', phone],
        ['Company', company],
        ['Interested in', service],
        ['Notes', notes],
      ],
    });
  } catch (err) {
    console.error('book: send failed', err);
    return NextResponse.json({ ok: false, error: 'We could not send your request. Please message us on WhatsApp instead.' }, { status: 500 });
  }

  // Calendar invites: one to the owner's calendar, one to the person booking.
  // A failure here must not fail the booking; the email above already landed.
  const how = callType === 'Google Meet'
    ? 'Google Meet. The meeting link will be sent before the call.'
    : `${callType} on ${phone || 'the number you gave us'}.`;
  const organizer = { name: 'Nexxra Digital', email: COMPANY_MAILBOX };
  const calendarEmail = process.env.CALENDAR_EMAIL;
  const sends: Promise<unknown>[] = [];

  if (calendarEmail) {
    const { ics } = callInvite({
      isoDate: slotDate, time: slotTime, minutes: CALL_MINUTES, organizer,
      attendees: [{ name: 'Nexxra Digital', email: calendarEmail }],
      summary: `Discovery call: ${name}${company ? ` (${company})` : ''}`,
      description: [`Call via ${how}`, `Name: ${name}`, `Email: ${email}`, phone && `Phone: ${phone}`, company && `Company: ${company}`, service && `Interested in: ${service}`, notes && `Notes: ${notes}`].filter(Boolean).join('\n'),
      location: callType === 'Google Meet' ? 'Google Meet' : phone,
    });
    sends.push(sendInvite({ to: calendarEmail, subject: `Discovery call: ${name}, ${date}, ${time} WAT`, text: `New call booked from the website.\n\n${date}, ${time} WAT\n${callType}\n${name} <${email}> ${phone}`, ics, replyTo: email }));
  }

  {
    const { ics } = callInvite({
      isoDate: slotDate, time: slotTime, minutes: CALL_MINUTES, organizer,
      attendees: [{ name, email }],
      summary: 'Discovery call with Nexxra Digital',
      description: `Your ${CALL_MINUTES}-minute discovery call with Nexxra Digital.\nCall via ${how}\n\nNeed to change the time? Reply to this email or message us on WhatsApp.\nhttps://www.nexxradigitals.com`,
      location: callType === 'Google Meet' ? 'Google Meet' : callType,
    });
    sends.push(sendInvite({ to: email, subject: `Your call with Nexxra Digital: ${date}, ${time} WAT`, text: `Hi ${name},\n\nYour discovery call with Nexxra Digital is booked for ${date}, ${time} WAT (${callType}). The invite is attached so it goes straight into your calendar.\n\nNeed to change the time? Just reply to this email.\n\nNexxra Digital\nhttps://www.nexxradigitals.com`, ics }));
  }

  const results = await Promise.allSettled(sends);
  results.forEach(r => { if (r.status === 'rejected') console.error('book: invite failed', r.reason); });

  return NextResponse.json({ ok: true });
}

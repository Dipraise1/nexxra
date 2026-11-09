import { NextResponse } from 'next/server';
import { sendNotification, field, EMAIL_RE } from '@/lib/mail';
import { addApplication } from '@/lib/free-websites';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (field(body.website)) return NextResponse.json({ ok: true }); // honeypot

  const a = {
    name: field(body.name, 100),
    email: field(body.email, 150),
    phone: field(body.phone, 40),
    business: field(body.business, 120),
    category: field(body.category, 60),
    location: field(body.location, 120),
    about: field(body.about, 2000),
    presence: field(body.presence, 80),
    links: field(body.links, 500),
    goal: field(body.goal, 2000),
    contentReady: field(body.contentReady, 80),
    hosting: field(body.hosting, 80),
    source: field(body.source, 120),
  };
  if (!a.name || !EMAIL_RE.test(a.email) || !a.phone || !a.business || !a.about || !a.goal) {
    return NextResponse.json({ ok: false, error: 'Please fill in every field marked *.' }, { status: 400 });
  }

  // Save first (that's what we pick from), then email. Either one succeeding counts as received.
  let saved = false;
  try {
    await addApplication(a);
    saved = true;
  } catch (err) {
    console.error('free-website: save failed', err);
  }
  let mailed = false;
  try {
    await sendNotification({
      subject: `🌐 Free website application: ${a.business}`,
      title: `New free website application${saved ? '' : ' (NOT saved to the database — add it by hand)'}`,
      replyTo: a.email,
      rows: [
        ['Business', a.business], ['Category', a.category], ['Location', a.location], ['What they do', a.about],
        ['Online today', a.presence], ['Links', a.links], ['What the site should do', a.goal],
        ['Content ready', a.contentReady], ['Domain & hosting', a.hosting],
        ['Name', a.name], ['Email', a.email], ['Phone / WhatsApp', a.phone], ['Heard about us', a.source],
      ],
    });
    mailed = true;
  } catch (err) {
    console.error('free-website: email failed', err);
  }
  if (!saved && !mailed) {
    return NextResponse.json({ ok: false, error: 'We could not send your application. Please message us on WhatsApp instead.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

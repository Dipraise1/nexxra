import type { Metadata } from 'next';
import PageShell from '@/components/forms/PageShell';
import FreeWebsiteForm from '@/components/forms/FreeWebsiteForm';
import { FREE_SPOTS, spotsLeft } from '@/lib/free-websites';

export const revalidate = 300; // keeps "spots left" fresh without hitting the DB on every view

export const metadata: Metadata = {
  title: '10 Free Websites for Nigerian Businesses',
  description: 'Nexxra Digital is designing and building 10 websites for free. Apply for your business, startup, church or NGO — we pick the projects where a website will make the biggest difference.',
  alternates: { canonical: '/free-website' },
  openGraph: {
    title: "We're building 10 websites for free",
    description: 'Apply for a free, custom-designed website for your business. 10 projects will be selected.',
    url: '/free-website',
  },
  twitter: { card: 'summary_large_image', title: "We're building 10 websites for free", description: 'Apply for a free, custom-designed website for your business. 10 projects will be selected.' },
};

const GET = [
  ['Custom design', 'Made for your brand, not a recycled template.'],
  ['Up to 5 pages', 'Home, about, services or menu, gallery, contact — whatever fits.'],
  ['Mobile-first and fast', 'Most of your visitors are on their phones. It will load quickly there.'],
  ['WhatsApp and contact form', 'Customers reach you in one tap.'],
  ['Found on Google', 'Basic SEO set up and linked to your Google Business profile.'],
  ['We launch it', 'We put it live on your domain and show you how to use it.'],
];

const ASK = [
  'You pay for your own domain name and hosting. We help you pick and set them up.',
  'You send your logo, photos and text on time (or tell us early if you need help).',
  'An honest review when we are done, and permission to show your site in our portfolio.',
];

const PICK = [
  'A real business, startup or community project that is already serving people',
  'No website yet, or one that is broken, outdated or holding you back',
  'A clear idea of what the website should do for you',
  'Ready to start within the next two weeks',
];

const STEPS = [
  ['Apply', 'Fill in the form. It takes about 3 minutes.'],
  ['Shortlist', 'We read every application and call the shortlisted ones.'],
  ['Build', 'Selected projects are designed and built in 2–3 weeks.'],
  ['Launch', 'Your site goes live and you get a short handover.'],
];

const FAQ = [
  ['Is it really free?', 'Yes. We design and build the website at no cost. The only thing you pay for is your domain name and hosting, which you own.'],
  ['Why are you doing this?', 'We want to help more small businesses get online properly, and we want real projects and honest reviews to show future clients.'],
  ['What is not included?', 'Online payments and full e-commerce stores, custom web apps, logo design, and changes after launch. If you need any of these, apply anyway and tell us — we can discuss it separately.'],
  ['What if I am not picked?', 'We will let you know either way. You can still book a regular project with us whenever you are ready.'],
  ['Can I apply for more than one business?', 'Send one application per business. Only one free website per person.'],
];

const h2: React.CSSProperties = { fontSize: 'clamp(1.4rem, 3.2vw, 1.9rem)', fontWeight: 700, lineHeight: 1.15, marginBottom: '1.25rem' };

export default async function FreeWebsitePage() {
  const left = await spotsLeft();
  const closed = left === 0;

  return (
    <PageShell>
      <section className="sec">
        <div className="container-center">
          <div className="g-2t">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
              <span className="sec-label" style={{ alignSelf: 'flex-start', marginBottom: 0 }}><span className="dot" /> Free · {FREE_SPOTS} spots</span>
              <h1 style={{ fontSize: 'clamp(2.1rem, 5.5vw, 3.5rem)', fontWeight: 700, lineHeight: 1.04 }}>We&apos;re building {FREE_SPOTS} websites for free.</h1>
              <p style={{ fontSize: '1.0625rem', color: 'var(--ink-2)', lineHeight: 1.8 }}>
                Nexxra Digital is giving {FREE_SPOTS} businesses, startups and community projects a professionally designed website at no cost.
                Apply below, and we&apos;ll pick the projects where a website will make the biggest difference.
              </p>
              {left !== null && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                  <div style={{ display: 'flex', gap: '4px' }} aria-hidden="true">
                    {Array.from({ length: FREE_SPOTS }, (_, i) => (
                      <span key={i} style={{ width: '14px', height: '22px', borderRadius: '4px', background: i < FREE_SPOTS - left ? 'var(--line-2)' : 'var(--accent)' }} />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.9375rem', fontWeight: 600 }}>
                    {closed ? 'All spots taken' : `${left} of ${FREE_SPOTS} spots left`}
                  </span>
                </div>
              )}

              <div>
                <h2 style={{ ...h2, fontSize: '1.125rem', marginBottom: '0.875rem' }}>What you get</h2>
                <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.875rem 1.25rem' }}>
                  {GET.map(([t, d]) => (
                    <li key={t} style={{ display: 'flex', gap: '0.625rem', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--accent)', fontWeight: 700, lineHeight: 1.5 }}>✓</span>
                      <span style={{ fontSize: '0.9375rem', lineHeight: 1.5 }}><strong>{t}.</strong> <span style={{ color: 'var(--ink-2)' }}>{d}</span></span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {closed ? (
              <div className="card" style={{ padding: 'clamp(1.5rem, 4vw, 2.5rem)', borderRadius: '20px', alignSelf: 'start' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem' }}>All {FREE_SPOTS} spots are taken.</h2>
                <p style={{ color: 'var(--ink-2)', lineHeight: 1.7, marginBottom: '1.5rem' }}>Thank you to everyone who applied. You can still work with us on a regular project.</p>
                <a href="/book" className="btn-primary">Book a free call</a>
              </div>
            ) : (
              <div id="apply" style={{ minWidth: 0 }}><FreeWebsiteForm /></div>
            )}
          </div>
        </div>
      </section>

      <section className="sec dash-top">
        <div className="container-center" style={{ display: 'grid', gap: '3rem', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          <div>
            <h2 style={h2}>How we pick the {FREE_SPOTS}</h2>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {PICK.map((t) => (
                <li key={t} style={{ display: 'flex', gap: '0.625rem', color: 'var(--ink-2)', lineHeight: 1.6 }}>
                  <span style={{ color: 'var(--accent)', fontWeight: 700 }}>→</span>{t}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 style={h2}>What we ask in return</h2>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {ASK.map((t) => (
                <li key={t} style={{ display: 'flex', gap: '0.625rem', color: 'var(--ink-2)', lineHeight: 1.6 }}>
                  <span style={{ color: 'var(--accent)', fontWeight: 700 }}>→</span>{t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sec dash-top">
        <div className="container-center">
          <h2 style={h2}>How it works</h2>
          <ol style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            {STEPS.map(([t, d], i) => (
              <li key={t} className="card" style={{ padding: '1.25rem 1.375rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.375rem' }}>0{i + 1}</div>
                <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{t}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--ink-2)', lineHeight: 1.6 }}>{d}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec dash-top">
        <div className="container-center" style={{ maxWidth: '820px' }}>
          <h2 style={h2}>Questions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {FAQ.map(([q, a]) => (
              <details key={q} className="card" style={{ padding: '1rem 1.25rem' }}>
                <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{q}</summary>
                <p style={{ marginTop: '0.625rem', color: 'var(--ink-2)', lineHeight: 1.7 }}>{a}</p>
              </details>
            ))}
          </div>
          {!closed && (
            <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
              <a href="#apply" className="btn-primary">Apply now</a>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}

'use client';

import { useState } from 'react';
import { labelStyle, WHATSAPP } from './PageShell';
import { CATEGORY_OPTIONS, CONTENT_OPTIONS, HOSTING_OPTIONS, PRESENCE_OPTIONS } from '@/lib/free-website-options';

const EMPTY = {
  name: '', email: '', phone: '', business: '', category: '', location: '', about: '',
  presence: '', links: '', goal: '', contentReady: '', hosting: '', source: '', website: '',
};

export default function FreeWebsiteForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending'); setError('');
    try {
      const res = await fetch('/api/free-website', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setStatus('done');
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.');
      setStatus('idle');
    }
  };

  if (status === 'done') {
    const waText = encodeURIComponent(`Hi Nexxra, I just applied for a free website for ${form.business}. My name is ${form.name}.`);
    return (
      <div className="card" style={{ padding: 'clamp(1.5rem, 4vw, 2.5rem)', borderRadius: '20px', textAlign: 'center' }}>
        <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'rgba(34,197,94,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Application received.</h2>
        <p style={{ fontSize: '0.9375rem', color: 'var(--ink-2)', lineHeight: 1.7, marginBottom: '1.75rem' }}>
          Thanks, {form.name.split(' ')[0]}. We read every application and will reach out to {form.email} if {form.business} is picked.
        </p>
        <a href={`https://wa.me/${WHATSAPP}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">Say hi on WhatsApp</a>
      </div>
    );
  }

  const select = (id: string, k: keyof typeof EMPTY, options: string[], placeholder: string, required = false) => (
    <select id={id} required={required} className="form-input" value={form[k]} onChange={set(k)} style={{ appearance: 'none', cursor: 'pointer' }}>
      <option value="">{placeholder}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
  const grid: React.CSSProperties = { display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' };

  return (
    <form onSubmit={submit} className="card" style={{ padding: 'clamp(1.25rem, 4vw, 2.25rem)', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '1.25rem', minWidth: 0 }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Apply for a free website</h2>

      <div style={grid}>
        <div>
          <label style={labelStyle} htmlFor="f-business">Business / project name *</label>
          <input id="f-business" required className="form-input" placeholder="Mama Tee's Kitchen" value={form.business} onChange={set('business')} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="f-category">Type of business</label>
          {select('f-category', 'category', CATEGORY_OPTIONS, 'Select…')}
        </div>
        <div>
          <label style={labelStyle} htmlFor="f-location">City / state</label>
          <input id="f-location" className="form-input" placeholder="Abuja" value={form.location} onChange={set('location')} />
        </div>
      </div>

      <div>
        <label style={labelStyle} htmlFor="f-about">What does your business do? *</label>
        <textarea id="f-about" required className="form-input" style={{ minHeight: '90px' }} placeholder="Who you serve, what you sell or offer, how long you've been running." value={form.about} onChange={set('about')} />
      </div>

      <div style={grid}>
        <div>
          <label style={labelStyle} htmlFor="f-presence">Where are you online today?</label>
          {select('f-presence', 'presence', PRESENCE_OPTIONS, 'Select…')}
        </div>
        <div>
          <label style={labelStyle} htmlFor="f-links">Links (Instagram, old site…)</label>
          <input id="f-links" className="form-input" placeholder="instagram.com/yourbusiness" value={form.links} onChange={set('links')} />
        </div>
      </div>

      <div>
        <label style={labelStyle} htmlFor="f-goal">What should the website do for you? *</label>
        <textarea id="f-goal" required className="form-input" style={{ minHeight: '90px' }} placeholder="e.g. let customers see our menu and order on WhatsApp, look credible to bigger clients, take bookings…" value={form.goal} onChange={set('goal')} />
      </div>

      <div style={grid}>
        <div>
          <label style={labelStyle} htmlFor="f-content">Logo, photos & text ready?</label>
          {select('f-content', 'contentReady', CONTENT_OPTIONS, 'Select…')}
        </div>
        <div>
          <label style={labelStyle} htmlFor="f-hosting">Domain & hosting</label>
          {select('f-hosting', 'hosting', HOSTING_OPTIONS, 'Select…')}
        </div>
      </div>

      <div style={grid}>
        <div>
          <label style={labelStyle} htmlFor="f-name">Your name *</label>
          <input id="f-name" required className="form-input" placeholder="John Doe" value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="f-email">Email *</label>
          <input id="f-email" required type="email" className="form-input" placeholder="john@business.com" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="f-phone">Phone / WhatsApp *</label>
          <input id="f-phone" required type="tel" className="form-input" placeholder="+234 800 000 0000" value={form.phone} onChange={set('phone')} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="f-source">How did you hear about this?</label>
          <input id="f-source" className="form-input" placeholder="Optional" value={form.source} onChange={set('source')} />
        </div>
      </div>

      {/* honeypot — hidden from people, filled by bots */}
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }} />

      {error && <p role="alert" style={{ fontSize: '0.875rem', color: '#dc2626' }}>{error}</p>}

      <button type="submit" disabled={status === 'sending'} className="btn-primary" style={{ width: '100%', minHeight: '52px', fontSize: '1rem', opacity: status === 'sending' ? 0.7 : 1 }}>
        {status === 'sending' ? 'Sending…' : 'Submit application'}
      </button>
    </form>
  );
}

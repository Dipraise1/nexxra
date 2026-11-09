import type { Metadata } from 'next';
import Link from 'next/link';
import { listApplications, FREE_SPOTS, APP_STATUSES, type AppStatus } from '@/lib/free-websites';
import { updateApplication } from '../../actions';
import CopyLink from './CopyLink';

export const metadata: Metadata = { title: 'Free website applications' };

const TONE: Record<AppStatus, { bg: string; fg: string }> = {
  new: { bg: 'var(--accent-soft)', fg: 'var(--accent)' },
  shortlisted: { bg: 'rgba(234,179,8,0.14)', fg: '#a16207' },
  selected: { bg: 'rgba(34,197,94,0.14)', fg: '#15803d' },
  declined: { bg: 'var(--surface-2)', fg: 'var(--ink-3)' },
};

type Props = { searchParams: Promise<{ status?: string }> };

export default async function ApplicationsPage({ searchParams }: Props) {
  const { status = 'all' } = await searchParams;
  const all = await listApplications();
  const count = (s: AppStatus) => all.filter((a) => a.status === s).length;
  const selected = count('selected');
  const rows = status === 'all' ? all.filter((a) => a.status !== 'declined') : all.filter((a) => a.status === status);

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', fontWeight: 700, lineHeight: 1.1 }}>Free website applications</h1>
          <p style={{ color: 'var(--ink-3)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {all.length} received · <strong style={{ color: selected >= FREE_SPOTS ? '#15803d' : 'var(--ink)' }}>{selected} of {FREE_SPOTS} selected</strong>
            {selected >= FREE_SPOTS && ' · the public page now shows "All spots taken"'}
          </p>
        </div>
        <CopyLink />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem' }}>
        {(['all', ...APP_STATUSES] as const).map((f) => (
          <Link key={f} href={`/admin/applications?status=${f}`}
            style={{ padding: '0.4rem 0.85rem', borderRadius: '999px', fontSize: '0.8125rem', fontWeight: 600, textTransform: 'capitalize',
              background: status === f ? 'var(--dark)' : 'var(--surface)', color: status === f ? '#fff' : 'var(--ink-2)', border: '1px solid var(--line)' }}>
            {f === 'all' ? 'Active' : f} {f !== 'all' && <span style={{ opacity: 0.6 }}>{count(f)}</span>}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--ink-2)' }}>
          {all.length ? 'Nothing here.' : 'No applications yet. Share the link to get some.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {rows.map((a) => (
            <details key={a.id} className="card" style={{ padding: '1.1rem 1.25rem' }}>
              <summary style={{ cursor: 'pointer', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', listStyle: 'none' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0.25rem 0.6rem', borderRadius: '6px', background: TONE[a.status].bg, color: TONE[a.status].fg }}>{a.status}</span>
                <span style={{ fontWeight: 700 }}>{a.business}</span>
                <span style={{ color: 'var(--ink-3)', fontSize: '0.85rem' }}>{[a.category, a.location].filter(Boolean).join(' · ')}</span>
                <span style={{ marginLeft: 'auto', color: 'var(--ink-3)', fontSize: '0.8rem' }}>{new Date(a.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
              </summary>
              <div style={{ marginTop: '1rem', display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', fontSize: '0.9rem', lineHeight: 1.6 }}>
                <div>
                  <Field k="What they do" v={a.about} />
                  <Field k="What the site should do" v={a.goal} />
                  <Field k="Online today" v={a.presence} />
                  <Field k="Links" v={a.links} />
                </div>
                <div>
                  <Field k="Contact" v={`${a.name}\n${a.email}\n${a.phone}`} />
                  <Field k="Content ready" v={a.contentReady} />
                  <Field k="Domain & hosting" v={a.hosting} />
                  <Field k="Heard about us" v={a.source} />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <a className="btn-ghost" style={{ minHeight: '36px', padding: '0 0.9rem', fontSize: '0.8rem' }} href={`https://wa.me/${a.phone.replace(/\D/g, '').replace(/^0/, '234')}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                    <a className="btn-ghost" style={{ minHeight: '36px', padding: '0 0.9rem', fontSize: '0.8rem' }} href={`mailto:${a.email}?subject=${encodeURIComponent(`Your free website application — ${a.business}`)}`}>Email</a>
                  </div>
                </div>
              </div>
              <form action={updateApplication} style={{ marginTop: '1.1rem', paddingTop: '1rem', borderTop: '1px solid var(--line)', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                <input type="hidden" name="id" value={a.id} />
                <input name="notes" defaultValue={a.notes} placeholder="Private notes…" className="form-input" style={{ flex: '1 1 220px', minHeight: '38px', background: 'var(--surface)' }} />
                {APP_STATUSES.filter((s) => s !== a.status).map((s) => (
                  <button key={s} name="status" value={s} disabled={s === 'selected' && selected >= FREE_SPOTS}
                    className={s === 'selected' ? 'btn-primary' : 'btn-ghost'} style={{ minHeight: '38px', padding: '0 0.95rem', fontSize: '0.8rem', textTransform: 'capitalize' }}>
                    {s === 'new' ? 'Back to new' : s === 'selected' ? 'Select ✓' : s === 'shortlisted' ? 'Shortlist' : 'Decline'}
                  </button>
                ))}
              </form>
            </details>
          ))}
        </div>
      )}
    </>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  if (!v) return null;
  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-3)' }}>{k}</div>
      <div style={{ whiteSpace: 'pre-wrap' }}>{v}</div>
    </div>
  );
}

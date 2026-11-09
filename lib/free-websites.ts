import { query } from '@/lib/db';

// "10 free websites" campaign: public applications, picked by hand in /admin/applications.
export const FREE_SPOTS = 10;

export const APP_STATUSES = ['new', 'shortlisted', 'selected', 'declined'] as const;
export type AppStatus = (typeof APP_STATUSES)[number];

export type Application = {
  id: string; status: AppStatus; name: string; email: string; phone: string; business: string;
  category: string; location: string; about: string; presence: string; links: string; goal: string;
  contentReady: string; hosting: string; source: string; notes: string; createdAt: string;
};

export { PRESENCE_OPTIONS, CONTENT_OPTIONS, HOSTING_OPTIONS, CATEGORY_OPTIONS } from '@/lib/free-website-options';

type Row = Record<string, unknown>;
const toApp = (r: Row): Application => ({
  id: String(r.id), status: r.status as AppStatus, name: String(r.name), email: String(r.email), phone: String(r.phone),
  business: String(r.business), category: String(r.category), location: String(r.location), about: String(r.about),
  presence: String(r.presence), links: String(r.links), goal: String(r.goal), contentReady: String(r.content_ready),
  hosting: String(r.hosting), source: String(r.source), notes: String(r.notes), createdAt: new Date(r.created_at as string).toISOString(),
});

export async function addApplication(a: Omit<Application, 'id' | 'status' | 'notes' | 'createdAt'>) {
  const rows = await query(
    `insert into free_site_applications (name, email, phone, business, category, location, about, presence, links, goal, content_ready, hosting, source)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning id`,
    [a.name, a.email, a.phone, a.business, a.category, a.location, a.about, a.presence, a.links, a.goal, a.contentReady, a.hosting, a.source],
  );
  return String(rows[0].id);
}

export async function listApplications() {
  return (await query('select * from free_site_applications order by created_at desc')).map(toApp);
}

export async function setApplicationStatus(id: string, status: AppStatus, notes?: string) {
  if (!APP_STATUSES.includes(status)) throw new Error('bad status');
  await query('update free_site_applications set status = $2, notes = coalesce($3, notes) where id = $1', [id, status, notes ?? null]);
}

/** Selected count, for the public "spots left" line. Never throws: the page must render even if the DB is down. */
export async function spotsLeft(): Promise<number | null> {
  try {
    const [r] = await query<{ n: string }>("select count(*)::text as n from free_site_applications where status = 'selected'");
    return Math.max(0, FREE_SPOTS - Number(r.n));
  } catch {
    return null;
  }
}

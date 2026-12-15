import Image from 'next/image';

type Project = {
  name: string;
  url: string;
  domain: string;
  sector: string;
  description: string;
  scope: string[];
  platform: string;
  status: 'Live' | 'In development';
  screen: string;
  screenAlt: string;
  theme: 'wayatix' | 'sawa' | 'ksanalysis';
};

const projects: Project[] = [
  {
    name: 'WayaTix',
    url: 'https://wayatix.com',
    domain: 'wayatix.com',
    sector: 'Events & ticketing',
    description: 'Ticketing that lives in WhatsApp. Guests find a night out, pay securely and keep one verified QR in the chat they already use.',
    scope: ['Product design', 'Web platform', 'Payments'],
    platform: 'Web + WhatsApp',
    status: 'Live',
    screen: '/work/wayatix.webp',
    screenAlt: 'WayaTix mobile home screen',
    theme: 'wayatix',
  },
  {
    name: 'Sawa Wallet',
    url: 'https://sawawallet.org',
    domain: 'sawawallet.org',
    sector: 'Fintech & digital assets',
    description: 'A phone-first, non-custodial wallet that makes sending crypto feel as familiar as sending a text, priced in naira.',
    scope: ['Mobile product', 'Fintech', 'Infrastructure'],
    platform: 'iOS + Android',
    status: 'Live',
    screen: '/sawa-dashboard.webp',
    screenAlt: 'Sawa Wallet portfolio dashboard',
    theme: 'sawa',
  },
  {
    name: 'KSANALYSIS',
    url: 'https://ksanalysis.com',
    domain: 'ksanalysis.com',
    sector: 'Sports data & subscriptions',
    description: 'A football-predictions platform rebuilt around trust: timestamped picks, verified results and a paid VIP tier.',
    scope: ['Product redesign', 'Mobile app', 'Subscriptions'],
    platform: 'Web + mobile app',
    status: 'In development',
    screen: '/work/ksanalysis.webp',
    screenAlt: 'KSANALYSIS daily predictions screen',
    theme: 'ksanalysis',
  },
];

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

function StatusIcon({ status }: { status: Project['status'] }) {
  if (status === 'Live') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M4 12h3l2-6 4 12 2-6h5" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v3M12 18v3M4.6 6.6l2.1 2.1M17.3 15.3l2.1 2.1M3 12h3M18 12h3M4.6 17.4l2.1-2.1M17.3 8.7l2.1-2.1" />
    </svg>
  );
}

export default function Projects() {
  return (
    <section id="work" className="sec-xl dash-bottom projects-section">
      <div className="container-wide">
        <div className="projects-heading reveal">
          <div>
            <span className="eyebrow">Selected work</span>
            <h2>Products built for real life.</h2>
          </div>
          <p>We pair product strategy with precise engineering to launch platforms people understand, trust and come back to.</p>
        </div>

        <div className="projects-grid">
          {projects.map((project, index) => (
            <article className={`project-card project-${project.theme} reveal-blur`} key={project.name} style={{ transitionDelay: `${index * 0.08}s` }}>
              <div className="project-visual">
                <div className="project-visual-meta" aria-hidden="true">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{project.platform}</span>
                </div>
                <div className="project-phone">
                  <div className="project-screen">
                    <Image
                      src={project.screen}
                      alt={project.screenAlt}
                      fill
                      sizes="(min-width: 1100px) 250px, 230px"
                      className="project-screen-img"
                    />
                  </div>
                </div>
              </div>

              <div className="project-copy">
                <div className="project-row">
                  <p className="project-kicker">{project.sector}</p>
                  <p className={`project-status ${project.status === 'Live' ? 'is-live' : 'is-building'}`}>
                    <StatusIcon status={project.status} />
                    {project.status}
                  </p>
                </div>
                <h3>{project.name}</h3>
                <p className="project-description">{project.description}</p>
                <p className="project-scope">{project.scope.join('  /  ')}</p>
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="project-link" aria-label={`Visit ${project.name}`}>
                  <span>{project.domain}</span><Arrow />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

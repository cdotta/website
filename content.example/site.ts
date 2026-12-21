// Copy this folder to `content/` and make it yours:
//
//     cp -r content.example content
//
// `content/` is gitignored, so your details never enter the repo. Everything the
// site shows — homepage, retro page, résumé PDF, llms.txt — is generated from
// this one file. Replace portrait.jpg and og.png alongside it.

export const site = {
  name: 'Robin Vahl',
  handle: 'robin vahl',
  role: 'Senior Backend Engineer',
  kicker: 'nine years · go, postgres, distributed systems',
  email: 'you@example.com',
  github: 'https://github.com/your-handle',
  githubLabel: 'github.com/your-handle',
  linkedin: 'https://www.linkedin.com/in/your-handle',
  linkedinLabel: 'linkedin.com/in/your-handle',
  availability:
    'Open to senior backend roles, remote across Europe.',
  // /retro footer only.
  brand: 'YOURBRAND',
  since: '2016',
  location: 'Lisbon, Portugal — remote, Europe',
  // Also set as `site` in astro.config.mjs.
  url: 'https://example.com',
  resumePdf: '/Robin-Vahl-Resume.pdf',
  description:
    'Senior backend engineer, nine years on payment infrastructure and distributed systems in Go and PostgreSQL. Most recently Staff Engineer at Kestrel Payments, running the ledger behind 40k transactions a day.',
};

// Headline rendered with the final clause in the accent color.
export const hero = {
  lines: ['senior software'],
  accentLine: 'engineer.',
  experienceHeading: 'where the work went.',
  stats: [
    { value: '40k', label: 'transactions / day' },
    { value: '4', label: 'engineers led' },
    { value: '<5', label: 'manual corrections / month' },
  ],
  // Rendered as HTML. <span class="text-fg"> lifts a phrase to the brighter ink.
  intro:
    "Backend engineer, nine years in, mostly Go and PostgreSQL. Most recently I ran the ledger at a payments company, where <span class=\"text-fg\">a double-counted event is somebody being paid twice</span>, so idempotency stopped being theory. Write your own version of this paragraph \u2014 two or three sentences, one of them concrete enough to argue with.",
};

// One list per row. The web joins items with ` · `, the résumé with `, ` — keep them
// as items so the two renderings can never drift apart again.
export const skills = [
  {
    label: 'Languages',
    items: ['Go', 'TypeScript / Node.js', 'Python', 'SQL'],
  },
  {
    label: 'Backend',
    items: [
      'Distributed systems',
      'REST & gRPC APIs',
      'event-driven processing (NATS, Postgres queues)',
      'PostgreSQL',
      'Redis',
    ],
  },
  {
    label: 'Infra & Ops',
    items: ['GCP', 'Terraform', 'Kubernetes', 'CI/CD', 'monitoring & alerting', 'on-call ownership'],
  },
];

// `bullets` may contain <em> markup to emphasise metrics in the accent ink color.
// The résumé strips it.
//
// Where an item appears: a job, a bullet or a project can carry `only` or `hide`,
// each a list of surfaces: 'web' (homepage, /retro, llms.txt) or a key of
// resume.variants. An untagged item shows everywhere. A bullet that needs a tag is
// an object, `{ text, only?, hide?, resume? }`.
// How it reads in print: `resume` on a bullet or a project is the wording every
// résumé PDF prints in place of `text` or `description`. The site never reads it.
export const experience = [
  {
    period: 'Mar 2021 — Present',
    org: 'Kestrel Payments',
    visibleBullets: 2,
    meta: 'Series B',
    role: 'Staff Engineer, Ledger',
    bullets: [
      'Led a 4-engineer team on the double-entry ledger behind every payout, <em>40k transactions a day</em>. Set technical direction and mentored two engineers into senior roles.',
      'Rebuilt settlement reconciliation as an idempotent event consumer, which took the monthly manual-correction count from 90 to under 5.',
      'Ran a zero-downtime Postgres 12 to 16 migration (logical replication, dual-read, gradual cutover) across four services.',
      {
        text: 'Wrote the runbook for payout incidents and ran the on-call rotation for the ledger team.',
        only: ['payments'],
      },
    ],
  },
  {
    period: '2019 — 2021',
    org: 'Vellum Studio',
    role: 'Backend Engineer',
    bullets: [
      'Built inventory and fulfilment APIs in Go for three retail clients, including a same-day delivery slot allocator.',
      'Introduced contract tests between services, ending a recurring class of deploy-order incidents.',
    ],
  },
];

export const caseStudies = [
  {
    eyebrow: 'Kestrel · reconciliation',
    title: 'Settlement that reconciles itself.',
    lead: 'Every payout run ended in a spreadsheet somebody corrected by hand.',
    processLabel: 'Rebuild sequence',
    process: ['Event log', 'Idempotent consumer', 'Cutover'],
    close: ['Monthly manual corrections went from 90 to under 5.'],
  },
  {
    eyebrow: 'Kestrel · migration',
    title: 'Postgres 12 to 16, nothing down.',
    lead: 'Four services shared one database and none of them could stop.',
    process: null,
    close: ['Logical replication, dual-read, then a service-by-service cutover.'],
  },
];

export const about = {
  heading: 'From the interface to production.',
  paragraphs: [
    'Two or three sentences on how you work. Keep one of them concrete enough to argue with.',
    'What you build outside the job, if anything. Name the actual things.',
  ],
};

export const projects = [
  {
    name: 'pgqueue',
    tag: 'open source',
    description:
      'A job queue that is just PostgreSQL — SKIP LOCKED, no broker, no separate deployment. Go library plus a small CLI.',
    stack: 'Go · PostgreSQL',
    href: 'https://github.com/your-handle/pgqueue',
    linkLabel: 'GitHub',
    resume: 'A PostgreSQL job queue built on SKIP LOCKED, with no separate broker. Go library and CLI.',
  },
  {
    name: 'Tideline',
    tag: 'live',
    description: 'Tide and swell forecasts for the Portuguese coast, scraped nightly and served as a static site.',
    stack: 'Go · SQLite · Astro',
    href: 'https://example.com/tideline',
    linkLabel: 'Visit',
    hide: ['payments'],
  },
];

// `role` and `years` stay separate so the web can render `role · years` and the
// résumé `role (years)` without either one being re-typed.
export const earlier = [
  {
    name: 'Northgate Logistics',
    role: 'Software Engineer',
    years: '2016 – 2019',
    body: 'Built route-planning and driver-facing services in Python and Go.',
  },
  {
    name: 'Freelance',
    role: 'Full-stack Developer',
    years: '2015 – 2016',
    body: 'Small business websites and internal tools; mostly Django and Postgres.',
  },
];

export const education = [
  { title: 'BSc Computer Science', org: 'University of Coimbra', year: '2015' },
];

// One PDF per entry. The first is the default: it is written to site.resumePdf and is
// the only one the site links to. The rest are served unlisted at /resume/<key>.
// Each has its own title and summary; every fact below them comes from the data above.
export const resume = {
  variants: {
    backend: {
      title: 'Senior Backend Engineer — Payments & Distributed Systems',
      summary:
        'Backend engineer, nine years in Go and PostgreSQL. Most recently Staff Engineer on the ledger at a Series B payments company, where a double-counted event is somebody being paid twice. Owns the whole thing: schema design, the zero-downtime migrations, the alerting, the on-call pager.',
    },
    payments: {
      title: 'Senior Backend Engineer | Payments Infrastructure',
      summary:
        'Backend engineer, nine years in Go and PostgreSQL, most recently on the double-entry ledger behind 40k transactions a day at a Series B payments company.',
      // Optional: skill row labels in print order. A row left out is not printed.
      skills: ['Backend', 'Languages'],
    },
  },
};

// public/llms.txt — what crawling agents read. `highlights` is an editorial
// greatest-hits selection, so it is written by hand; everything else is derived.
export const llms = {
  summary:
    'Senior Backend Engineer with nine years building payment infrastructure and distributed systems in Go and PostgreSQL. Most recently Staff Engineer on the ledger team at Kestrel Payments, owning the double-entry ledger behind 40k transactions a day. Open to senior backend roles, remote across Europe.',
  years: 'nine years',
  // Curated, not the full skills list — this is the 'if you read one line' answer.
  coreStack: 'Go, PostgreSQL, TypeScript / Node.js, NATS, Redis, GCP, Terraform, Kubernetes',
  differentiators:
    'double-entry ledger design; zero-downtime Postgres migrations at transaction volume; idempotent event processing',
  highlights: [
    'Staff Engineer on the ledger at Kestrel Payments, Mar 2021 – present — 40k transactions a day.',
    'Rebuilt settlement reconciliation as an idempotent event consumer; monthly manual corrections went from 90 to under 5.',
    'Ran a zero-downtime Postgres 12 to 16 migration across four services.',
  ],
};

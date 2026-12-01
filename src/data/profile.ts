// Profile content shared by Home and the consolidated About page.
// Transcribed from the earlier /about, /experience and /skills pages (Nov 2026).

export const intro =
  "I'm Nana Kwame Oparrey Kuhney, a lead backend engineer based in Accra. I design and build the parts of software systems that people don't see but depend on every day.";

export const about = [
  'I work on APIs, data systems and cloud infrastructure. That has meant approval workflows that keep a full change history, reporting queries brought down from minutes to under half a second, and the deploy pipelines that ship them.',
  "I'm Lead Backend Engineer at Effect Studios Limited, where I own the backend architecture and production operations for several platforms — including the backend for a scholarship programme, which runs the whole award lifecycle for applicants and 12 staff roles.",
  'Outside work I build local-first Android apps for the same conditions. Building for West African infrastructure and its network conditions has sharpened my instincts for systems that hold up in the real world.',
];

export const background = [
  'I learned to build software by building it — personal projects, then freelance work, then production responsibility at a company where the stakes were real and the margin for error was narrow.',
  "That gave me an early understanding of what it means for a system to fail in production, and the habit of designing so it doesn't. I've debugged slow queries at midnight and traced failures through distributed logs.",
  "My foundation is self-directed study and production work. I study database internals, follow releases of the frameworks I use, read other teams' post-mortems, and build things to test ideas.",
];

export const values = [
  { title: 'Reliability over cleverness', body: 'The most important property of a production system is that it works — consistently, predictably, even at 2am on a public holiday. I design for the failure modes first.' },
  { title: 'Observability from day one', body: 'A system you cannot see is a system you cannot trust. Logging, structured errors and monitoring are part of the design, not afterthoughts.' },
  { title: 'Simple architectures that scale', body: 'The right tool is usually the boring tool. I reach for complexity only when simplicity has run out of room.' },
  { title: 'Documentation is part of the work', body: 'A well-documented API and a clear README are a form of respect for the people who come after you — including future you.' },
];

export const role = {
  title: 'Lead Backend Engineer',
  company: 'Effect Studios Limited',
  period: '2022 — Present',
  location: 'Accra, Ghana',
  type: 'Full-time',
  // The bullet that counted the programme's letter types is left out: letter types are not described publicly.
  highlights: [
    'Lead engineer on the backend for a scholarship programme, covering the full award lifecycle from application to completion. Wrote about 98% of its 1,054 commits since May 2024.',
    'Built the multi-stage approval workflows as explicit state machines for applicants and 12 staff roles, with role-based permissions and row-level locking on concurrent state transitions.',
    'Kept full change history on 56 models so every decision can be audited, backed by 1,085 automated tests.',
    'Built a reporting and analytics engine on PostgreSQL materialized views and a read replica, cutting reporting queries from 2–5 minutes to under 500 ms.',
    'Ran production on Google Cloud (App Engine, Cloud Run, Cloud SQL, Secret Manager) with infrastructure in Terraform and GitHub Actions pipelines that cut deploys from 30 minutes by hand to 5 automated.',
    'Implemented error tracking (GlitchTip), structured logging and production performance monitoring across all services.',
    'Set API security practice across our platforms: token-based authentication, signed URLs for asset access, secret rotation via GCP Secret Manager, and rate limiting.',
    'Defined backend engineering standards, documentation practices and onboarding for the engineering team.',
    'Mentored developers on Django, API design, code review and production operations.',
  ],
  stack: ['Python', 'Django', 'DRF', 'PostgreSQL', 'GCP', 'App Engine', 'Cloud Run', 'Cloud SQL', 'Docker', 'GitHub Actions', 'Celery', 'Redis', 'GlitchTip', 'Sentry', 'Cloud Tasks', 'Terraform', 'REST APIs'],
};

/** Highlights not repeated in the case studies, labelled for the Home strip. */
export const beyondCaseStudies = [
  { k: 'Observability', v: role.highlights[5] },
  { k: 'Security', v: role.highlights[6] },
  { k: 'Standards', v: role.highlights[7] },
  { k: 'Mentoring', v: role.highlights[8] },
];

export const skills = [
  { title: 'Core backend', use: 'REST API design, workflow and business logic, background jobs and scheduled tasks, with large automated test suites.', tools: ['Python', 'Django', 'Django REST Framework', 'Celery', 'Cloud Tasks', 'pytest', 'OpenAPI'] },
  { title: 'Databases & storage', use: 'Data modelling, change history, indexing, materialized views and query optimisation, plus caching.', tools: ['PostgreSQL', 'Cloud SQL', 'Redis', 'Google Cloud Storage'] },
  { title: 'Cloud & infrastructure', use: 'Production on Google Cloud managed services and containers, with infrastructure defined in Terraform.', tools: ['GCP', 'App Engine', 'Cloud Run', 'Cloud SQL', 'Terraform', 'Docker', 'Linux'] },
  { title: 'CI/CD & automation', use: 'Pipelines that run the test suite on every change and deploy automatically, with rollback to the previous release.', tools: ['GitHub Actions', 'Docker', 'Git'] },
  { title: 'Observability', use: 'Error tracking, structured logging, slow-query analysis and health checks.', tools: ['GlitchTip / Sentry', 'Structured logging'] },
  { title: 'Security', use: 'Token auth with OTP, role-based permissions, secret management, signed URLs, rate limiting and encryption of sensitive fields.', tools: ['JWT', 'GCP Secret Manager', 'Signed URLs'] },
  { title: 'Mobile (personal projects)', use: 'Local-first Android apps that work offline, with on-device storage, idempotent writes and thorough automated tests.', tools: ['Expo', 'React Native', 'TypeScript', 'SQLite', 'Kotlin (Expo modules)'] },
];

export const lookingFor = [
  'Workflow-heavy systems where correctness and auditability matter',
  'Teams that care about reliability and correctness',
  'Remote, or on-site in Accra',
];

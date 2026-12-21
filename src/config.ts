// Stable import path for page code. The actual content lives in `content/site.ts`,
// which is gitignored — copy `content.example/` to `content/` and edit that.
export * from '../content/site';

import { experience as jobs, projects as allProjects } from '../content/site';
import { shows, webText } from './surfaces';

// Pages get only what the 'web' surface shows, bullets as plain strings: a résumé-only
// item must never reach the public site. These two take precedence over the star export above.
const web = shows('web');
export const experience = jobs
  .filter(web)
  .map((job) => ({ ...job, bullets: job.bullets.filter(web).map(webText) }));
export const projects = allProjects.filter(web);

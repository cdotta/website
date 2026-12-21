// Generates every derived view of content/site.ts:
//   public/llms.txt          — what crawling agents read
//   resume/print/<key>.html  — print source for resume/generate.sh, one per résumé variant
// and fills in any personal asset that is missing with the placeholder from
// content.example/, so a fresh clone builds without owning the real ones.
//
// Runs automatically before `npm run dev` and `npm run build`.

import { cp, mkdir, readFile, rm, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { printText, shows } from '../src/surfaces.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const exists = (p) => access(p).then(() => true, () => false);

// Bootstrap: a clone has content.example/ but no content/.
if (!(await exists(join(root, 'content')))) {
  await cp(join(root, 'content.example'), join(root, 'content'), { recursive: true });
  console.log('content/ created from content.example/ — edit content/site.ts');
}

// The Docker build excludes resume/ (see .dockerignore), so there is no résumé to
// build there.
const buildResume = await exists(join(root, 'resume/resume.css'));

// Images live in content/ but have to be served from public/, where they are
// gitignored. content/ wins; content.example/ only fills a gap, so a clone
// renders something instead of a broken image.
for (const [asset, target] of [
  ['portrait.jpg', 'public/portrait.jpg'],
  ['og.png', 'public/og.png'],
]) {
  const dest = join(root, target);
  const own = join(root, 'content', asset);
  const src = (await exists(own)) ? own : join(root, 'content.example', asset);
  if (src !== own && (await exists(dest))) continue;
  if (!(await exists(src))) continue;
  await mkdir(dirname(dest), { recursive: true });
  await cp(src, dest);
  if (src !== own) console.log(`placeholder ${target} (replace with content/${asset})`);
}

const { site, skills, experience, projects, earlier, education, resume, llms } =
  await import(join(root, 'content/site.ts'));

// Checked on every build, Docker included: a typo in a tag would print an item
// where it must not appear.
const variants = Object.entries(resume?.variants ?? {});
const surfaces = ['web', ...variants.map(([key]) => key)];
const fail = (msg) => {
  throw new Error(`content/site.ts: ${msg}`);
};
if (!variants.length) fail('resume.variants is missing or empty');
for (const [key, v] of variants) {
  if (key === 'web') fail("resume.variants cannot have a variant named 'web', the site's own surface");
  if (!v.title || !v.summary) fail(`resume.variants.${key} needs a title and a summary`);
  for (const label of v.skills ?? [])
    if (!skills.some((s) => s.label === label))
      fail(`resume.variants.${key}.skills names '${label}', which is not a label in skills`);
}
const tagged = [
  ...experience.flatMap((job) => [[job.org, job], ...job.bullets.map((b, i) => [`${job.org} bullet ${i + 1}`, b])]),
  ...projects.map((p) => [p.name, p]),
];
for (const [name, item] of tagged)
  for (const tag of [...(item.only ?? []), ...(item.hide ?? [])])
    if (!surfaces.includes(tag)) fail(`${name} is tagged '${tag}', which is neither 'web' nor a résumé variant`);

// Bullets carry <em> for the web accent colour; print drops it, then escapes.
const plain = (s) =>
  s.replace(/<\/?em>/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const enDash = (s) => s.replace(/ — /g, ' – ');

// ---------------------------------------------------------------- llms.txt
const llmsTxt = `# ${site.name}

> ${llms.summary}

## About

- **Role:** ${site.role}, high-scale APIs & distributed systems
- **Location:** ${site.location}
- **Experience:** ${llms.years}
- **Core stack:** ${llms.coreStack}
- **Differentiators:** ${llms.differentiators}

## Highlights

${llms.highlights.map((h) => `- ${h}`).join('\n')}

## Links

- [Website](${site.url})
- [Résumé (PDF)](${site.url}${site.resumePdf})
- [GitHub](${site.github})
- [LinkedIn](${site.linkedin})
- [Email](mailto:${site.email})

## Projects

${projects.filter(shows('web')).map((p) => `- [${p.name}](${p.href}): ${p.description}`).join('\n')}

## Contact

${site.availability ? `${site.availability} ` : ''}Best reached at ${site.email}.
`;
await writeFile(join(root, 'public/llms.txt'), llmsTxt);

// ------------------------------------------------------------ resume HTML
if (buildResume) {
  const css = await readFile(join(root, 'resume/resume.css'), 'utf8');
  const mono = "'Geist Mono',ui-monospace,monospace";
  const serif = "'Cormorant Garamond',serif";
  const link = (href, text) =>
    `<a href="${href}" style="color:inherit; text-decoration:none;">${text}</a>`;

  const entry = (job) => `
  <div class="rz-entry">
    <div class="rz-role" style="display:flex; justify-content:space-between; align-items:baseline; gap:16px;">
      <span style="font-family:${serif}; font-style:italic; font-weight:600; font-size:15pt; color:#312B3A;">${plain(job.org)}${job.meta ? ` <span style="font-size:10pt; color:#6E6574;">(${plain(job.meta)})</span>` : ''}, <span style="display:inline-block;">${plain(job.role)}</span></span>
      <span style="font-family:${mono}; font-size:8.5pt; color:#A8A2AE; white-space:nowrap;">${enDash(job.period)}</span>
    </div>
    <div style="display:grid; gap:5px; margin-top:7px;">
${job.bullets.map((b) => `      <div class="rz-bullet"><span>•</span><span>${plain(b)}</span></div>`).join('\n')}
    </div>
  </div>`;

  const row = (head, body) =>
    `    <div style="font-size:9.5pt; line-height:1.45; color:#3a3442;"><span style="font-weight:600; color:#312B3A;">${plain(head)}</span> ${plain(body)}</div>`;

  await rm(join(root, 'resume/print'), { recursive: true, force: true });
  await mkdir(join(root, 'resume/print'));
  for (const [key, v] of variants) {
    const show = shows(key);
    const jobs = experience
      .filter(show)
      .map((job) => ({ ...job, bullets: job.bullets.filter(show).map(printText) }));
    const skillRows = v.skills ? v.skills.map((label) => skills.find((s) => s.label === label)) : skills;
    const projectRows = [
      ...projects.filter(show).map((p) => row(`${p.name} (${p.href.replace(/^https?:\/\//, '')}).`, p.resume ?? p.description)),
      ...jobs.filter((job) => job.sideProject).map((job) => row(`${job.org} (${job.period}).`, job.bullets.join(' '))),
    ];

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${site.name} · Résumé</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
${css.trimEnd()}
</style>
</head>
<body>
  <header style="display:flex; justify-content:space-between; align-items:center; gap:22px; border-bottom:1.5px solid #312B3A; padding-bottom:15px; margin-bottom:20px;">
    <div>
      <div style="font-family:${serif}; font-style:italic; font-weight:600; font-size:34pt; line-height:1; color:#312B3A; letter-spacing:-0.01em;">${plain(site.name)}</div>
      <div style="font-size:11pt; color:#7B6A92; margin-top:8px; font-weight:500;">${plain(v.title)}</div>
      <div style="font-family:${mono}; font-size:8.5pt; letter-spacing:0.02em; color:#6E6574; margin-top:10px;">${[
        link(`mailto:${site.email}`, site.email),
        link(site.url, site.url.replace(/^https?:\/\//, '')),
        link(site.github, site.githubLabel),
        link(site.linkedin, site.linkedinLabel),
      ].join('&nbsp;·&nbsp;')}</div>
      <div style="font-family:${mono}; font-size:8.5pt; letter-spacing:0.02em; color:#6E6574; margin-top:4px;">${plain(site.location)}</div>
    </div>
  </header>
  <p style="font-size:10pt; line-height:1.5; color:#3a3442; margin:0 0 18px;">
    ${plain(v.summary)}
  </p>
  <h2>Experience</h2>
${jobs.filter((job) => !job.sideProject).map(entry).join('\n')}
  <h2>Earlier Experience</h2>
  <div class="rz-rows" style="display:grid; gap:9px; margin-bottom:18px;">
${earlier.map((e) => row(`${e.name}, ${e.role} (${e.years}).`, e.body)).join('\n')}
  </div>
${projectRows.length ? `  <h2>Projects</h2>
  <div class="rz-rows" style="display:grid; gap:9px; margin-bottom:18px;">
${projectRows.join('\n')}
  </div>
` : ''}  <h2>Skills</h2>
  <div class="rz-rows" style="display:grid; gap:6px; margin-bottom:18px;">
${skillRows
  .map(
    (s) =>
      `    <div style="display:grid; grid-template-columns:120px 1fr; gap:16px; font-size:9.5pt; line-height:1.45; color:#3a3442;"><span style="font-weight:600; color:#312B3A;">${plain(s.label)}</span><span>${plain(s.items.join(', '))}</span></div>`
  )
  .join('\n')}
  </div>
  <h2>Education</h2>
  <div style="font-size:9.5pt; line-height:1.45; color:#3a3442;">
    ${education.map((ed) => `${plain(ed.title)}, ${plain(ed.org)}, ${ed.year}`).join('&nbsp;&nbsp;·&nbsp;&nbsp;')}
  </div>
</body>
</html>
`;
    await writeFile(join(root, `resume/print/${key}.html`), html);
  }
}

// Variant PDFs are committed nowhere: the /resume/<key> route bundles whatever
// `npm run resume` last wrote here.
for (const [key] of variants.slice(1))
  if (!(await exists(join(root, `resume/pdf/${key}.pdf`))))
    console.warn(`warning: /resume/${key} will 404 until you run \`npm run resume\``);

console.log(
  `content built: public/llms.txt${buildResume ? variants.map(([key]) => `, resume/print/${key}.html`).join('') : ''}`
);

# Personal site + résumé

A single-page portfolio and a matching print-ready résumé PDF, both generated
from one file you fill in. Built with [Astro](https://astro.build) and Tailwind
CSS 4, self-hosted fonts (Geist, Geist Mono, Cormorant Garamond via Fontsource),
deployed to [Fly.io](https://fly.io).

Requires Node 22+ (`.nvmrc` pins 24 — run `nvm use`).

## Make it yours

```sh
cp -r content.example content   # your details; gitignored, never committed
npm install
npm run dev                     # http://localhost:4321
```

Edit **`content/site.ts`** — name, role, contact links, skills, experience,
projects, education, plus the résumé and llms.txt copy. It is the only file with
personal data in it. Replace the two placeholder images beside it:

| File | Used for |
|---|---|
| `content/portrait.jpg` | homepage hero (copied to `public/portrait.jpg`) |
| `content/og.png` | social share card (copied to `public/og.png`) |

Everything else is generated from `content/site.ts` by
`scripts/build-content.mjs`, which runs automatically before `dev` and `build`:

- `public/llms.txt` — the summary crawling agents read
- `resume/print/<key>.html` — print source for each résumé variant's PDF

Don't edit those by hand; they get overwritten. Layout and styling live in
`src/layouts/Layout.astro`, `src/styles/cv.css`, and `resume/resume.css`.

`/retro` is a hidden, `noindex` experiment — the same content as a
keyboard-driven old-game menu (`src/pages/retro.astro`). Not linked from
anywhere.

## The downloadable résumé (PDF)

The "download résumé" buttons link to a real, print-optimized PDF of at most two
pages, not a print dialog. After changing `content/site.ts`:

```sh
npm run resume    # regenerates resume/print/, then every PDF
```

It renders with a headless Chromium browser (Chrome / Brave / Edge / Chromium)
via `--print-to-pdf`. It needs the network: the print HTML loads its fonts from
Google Fonts.

### Variants

`resume.variants` holds one entry per PDF, each with its own `title`, `summary`
and, optionally, `skills`: the skill row labels in print order (a row left out
is not printed). The first entry is the default: it is written to the path set
in `site.resumePdf` and is the only one the site links to. Every other one is
written to `resume/pdf/<key>.pdf` and served at `/resume/<key>`, unlisted and
with `X-Robots-Tag: noindex`. `/resume` redirects to the default PDF.

Unlisted is not private: anyone who guesses the key gets the PDF.

Tags decide where an item appears. A job, a bullet or a project can carry
`only` or `hide`, a list of surfaces: `'web'` (homepage, `/retro`, `llms.txt`)
or a variant key. An untagged item shows everywhere. A bullet that needs a tag
is an object: `{ text, only?, hide?, resume? }`.

Print wording: `resume` on a bullet or a project is what every PDF prints in
place of `text` or `description`. The site never reads it.

`earlier` and `education` take neither, so employment history and education
are the same in every PDF. A typo in a tag, a variant named `web` or an
unknown skill label fails the build.

**`npm run resume` fails if any PDF runs past two pages.** It prints every
variant first, so one run names every one that overflows.

## Deploy to Fly

Deploys run from your machine, so the gitignored `content/` is in the build
context. There is no CI workflow — that is deliberate: CI builds from the git
checkout, which by design does not have your content in it.

```sh
cp fly.example.toml fly.toml   # then set a unique app name
fly launch --no-deploy         # keep the existing fly.toml + Dockerfile
npm run deploy
```

After that, `npm run deploy` is all you need. It runs `npm run resume` first, so
the PDFs it ships always match the content. Variant PDFs are bundled into the
server, so after a deploy check each one from outside:

```sh
curl -sI https://your-domain.com/resume/<key>   # expect 200 and x-robots-tag: noindex
```

For a custom domain:

```sh
fly certs add your-domain.com
```

Set that same domain as `site.url` in `content/site.ts` — `astro.config.mjs`
reads it from there for sitemap, canonical, and OG URLs.

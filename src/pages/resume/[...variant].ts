import type { APIRoute } from 'astro';
import { resume, site } from '../../config';

export const prerender = false;

// Variant PDFs are bundled into the server and never copied to public/: the static
// handler serves public/ files before this code runs and cannot add the headers below.
const pdfs = import.meta.glob<string>('/resume/pdf/*.pdf', { query: '?inline', import: 'default', eager: true });
const [fallback, ...others] = Object.keys(resume.variants);
const filename = site.resumePdf.split('/').pop();

export const GET: APIRoute = ({ params, redirect }) => {
  const key = params.variant ?? fallback;
  if (key === fallback) return redirect(site.resumePdf, 302);
  const data = others.includes(key) && pdfs[`/resume/pdf/${key}.pdf`];
  if (!data) return new Response(null, { status: 404 });
  return new Response(Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`,
      'X-Robots-Tag': 'noindex',
    },
  });
};

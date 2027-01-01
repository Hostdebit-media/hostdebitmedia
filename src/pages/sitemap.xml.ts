import { getPublishedContent } from "../lib/content";

export const prerender = true;

const staticPaths = [
  "/", "/software/", "/workflows/", "/templates/",
  "/topics/", "/topics/client-onboarding/", "/topics/client-reporting/", "/topics/content-approvals/",
  "/templates/client-approval-workflow-tracker/", "/templates/client-intake/",
  "/templates/client-onboarding-questionnaire/", "/templates/client-onboarding/",
  "/templates/monthly-client-reporting/",
  "/about/", "/advertise/", "/contact/", "/cookies/", "/disclosures/", "/editorial-policy/",
  "/how-we-test/", "/newsletter/", "/newsletter/privacy/", "/start-here/",
];

const escapeXml = (value: string) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&apos;");

export async function GET() {
  const published = await getPublishedContent();
  const entries = new Map<string, string | null>();
  for (const path of staticPaths) entries.set(path, null);
  for (const { data } of published) {
    const path = data.content.full_path;
    const modified = data.content.public_modified_at || data.content.published_at || data.published_revision.created_at;
    const parsed = modified ? new Date(modified) : null;
    const lastmod = parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString().slice(0, 10) : null;
    entries.set(path, lastmod);
  }
  const urls = [...entries.entries()].map(([path, lastmod]) => `  <url><loc>${escapeXml(`https://hostdebitmedia.com${path}`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}

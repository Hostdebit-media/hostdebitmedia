import { getPublishedContent } from "../lib/content";

export const prerender = true;

const SITE_URL = "https://hostdebitmedia.com";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function validDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function GET() {
  const published = await getPublishedContent();
  const items = published
    .map(({ data }) => {
      const date =
        validDate(data.content.public_modified_at) ??
        validDate(data.content.published_at) ??
        validDate(data.published_revision.created_at);

      return {
        title: data.published_revision.title,
        description: data.published_revision.excerpt,
        url: new URL(data.content.full_path, SITE_URL).toString(),
        date,
      };
    })
    .filter((item) => item.date !== null)
    .sort((a, b) => b.date!.getTime() - a.date!.getTime());

  const latestDate = items[0]?.date ?? new Date();
  const entries = items
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>
      <description>${escapeXml(item.description)}</description>
      <pubDate>${item.date!.toUTCString()}</pubDate>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Hostdebit Media</title>
    <link>${SITE_URL}/</link>
    <description>Software, workflows and templates for small digital agencies.</description>
    <language>en</language>
    <lastBuildDate>${latestDate.toUTCString()}</lastBuildDate>
${entries}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=900",
    },
  });
}

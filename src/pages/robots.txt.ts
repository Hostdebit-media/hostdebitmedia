export const prerender = false;

export function GET({ request }: { request: Request }) {
  const hostname = new URL(request.url).hostname;
  const isPreview = hostname.endsWith(".workers.dev");
  const body = isPreview
    ? "User-agent: *\nDisallow: /\n"
    : "User-agent: *\nAllow: /\n\nSitemap: https://hostdebitmedia.com/sitemap.xml\n";
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=300",
    },
  });
}

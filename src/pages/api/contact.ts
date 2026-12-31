import type { APIRoute } from "astro";

const retired: APIRoute = () => Response.json(
  { error: "Contact submissions are not available on this site. Please use the published contact email address." },
  { status: 410, headers: { "Cache-Control": "no-store" } },
);

export const GET = retired;
export const POST = retired;
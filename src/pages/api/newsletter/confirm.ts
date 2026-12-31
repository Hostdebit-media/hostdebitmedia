import type { APIRoute } from "astro";

const retired: APIRoute = () => Response.json(
  { error: "Newsletter confirmations are unavailable because subscriptions are currently disabled." },
  { status: 410, headers: { "Cache-Control": "no-store" } },
);

export const GET = retired;
export const POST = retired;
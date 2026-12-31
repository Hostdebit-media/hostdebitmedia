import type { APIRoute } from "astro";

const retired: APIRoute = () => Response.json(
  { error: "Newsletter subscriptions are currently disabled. See /newsletter/ for the current status." },
  { status: 410, headers: { "Cache-Control": "no-store" } },
);

export const GET = retired;
export const POST = retired;
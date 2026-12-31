import type { APIRoute } from "astro";

export const GET: APIRoute = () => new Response(
  "Newsletter confirmations are unavailable because subscriptions are currently disabled. Visit /newsletter/ for the current status.",
  {
    status: 410,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  },
);
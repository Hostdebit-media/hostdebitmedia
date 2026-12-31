import type { APIRoute } from "astro";

const retired: APIRoute = () => Response.json(
  { error: "Partnership submissions are not available. See /advertise/ for the current status." },
  { status: 410, headers: { "Cache-Control": "no-store" } },
);

export const GET = retired;
export const POST = retired;
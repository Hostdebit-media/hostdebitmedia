import type { APIRoute } from "astro";
import { getApprovedEditorialMediaEntries } from "../../../lib/media";

export const prerender = false;

const approved = new Map(getApprovedEditorialMediaEntries());

export const GET: APIRoute = async ({ params, locals }) => {
  const key = params.path ?? "";
  const parts = key.split("/");
  if (parts.length !== 3 || parts[0] !== "editorial" || parts.some((part) => !part || part === "." || part === "..")) {
    return new Response("Not found", { status: 404 });
  }

  const [namespace, imageId, filename] = parts;
  if (namespace !== "editorial" || approved.get(imageId) !== filename) {
    return new Response("Not found", { status: 404 });
  }

  const runtime = (locals as unknown as {
    runtime?: {
      env?: {
        MEDIA?: {
          get: (key: string) => Promise<{
            body: ReadableStream<Uint8Array>;
            httpMetadata?: { contentType?: string };
            httpEtag?: string;
          } | null>;
        };
      };
    };
  }).runtime;

  const bucket = runtime?.env?.MEDIA;
  if (!bucket) return new Response("Media storage is unavailable", { status: 503 });

  const object = await bucket.get(`editorial/${imageId}/${filename}`);
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  headers.set("Content-Type", object.httpMetadata?.contentType ?? "image/png");
  headers.set("Cache-Control", "public, max-age=86400, immutable");
  headers.set("X-Content-Type-Options", "nosniff");
  if (object.httpEtag) headers.set("ETag", object.httpEtag);

  return new Response(object.body, { status: 200, headers });
};
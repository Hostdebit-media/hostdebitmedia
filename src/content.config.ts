import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "zod";  // Astro 7: the astro:content z re-export is deprecated; use zod directly.

/**
 * These records are immutable, published-revision snapshots exported from
 * Cloudflare D1. The nested shape mirrors the source JSON; it is not a
 * simplified editorial model.
 */
const contentSnapshotSchema = z.looseObject({
  snapshot_date: z.string().min(1),
  source: z.string().min(1),
  note: z.string().optional(),
  content: z.looseObject({
    id: z.uuid(),
    full_path: z.string().regex(/^\/(?:.*\/)?$/, "Expected an absolute path ending in /"),
    version: z.number().int().nonnegative(),
    status: z.string().min(1),
    content_type: z.string().min(1),
    published_at: z.string().nullable().optional(),
    public_modified_at: z.string().nullable().optional(),
    noindex: z.union([z.literal(0), z.literal(1)]),
    nofollow: z.union([z.literal(0), z.literal(1)]),
  }),
  published_revision: z.looseObject({
    id: z.uuid(),
    revision_no: z.number().int().nonnegative(),
    title: z.string().min(1),
    excerpt: z.string(),
    body_markdown: z.string(),
    body_html: z.string(),
    image_id: z.uuid().nullable().optional(),
    created_at: z.string().min(1),
  }),
  seo: z.looseObject({
    seo_title: z.string().nullable().optional(),
    meta_description: z.string().nullable().optional(),
    focus_keyword: z.string().nullable().optional(),
    secondary_keywords: z.string().nullable().optional(),
    search_intent: z.string().nullable().optional(),
    canonical_url: z.string().nullable().optional(),
    robots_directive: z.string().nullable().optional(),
    og_title: z.string().nullable().optional(),
    og_description: z.string().nullable().optional(),
    og_image_id: z.uuid().nullable().optional(),
    twitter_card: z.string().nullable().optional(),
    schema_json: z.string().nullable().optional(),
  }),
});

const contentSnapshots = defineCollection({
  loader: glob({
    pattern: "**/*.json",
    base: "./migration/source-content",
  }),
  schema: contentSnapshotSchema,
});

export const collections = { contentSnapshots };

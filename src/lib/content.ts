import { getCollection, type CollectionEntry } from "astro:content";

export type ContentSnapshot = CollectionEntry<"contentSnapshots">;
export type ContentSnapshotData = ContentSnapshot["data"];

/**
 * Return all published snapshots in stable path order.
 * The source directory is intentionally kept immutable; transformations live
 * in application code rather than rewriting the exported JSON.
 */
export async function getPublishedContent(): Promise<ContentSnapshot[]> {
  const entries = await getCollection(
    "contentSnapshots",
    ({ data }) => data.content.status === "published",
  );

  return entries.sort((a, b) =>
    a.data.content.full_path.localeCompare(b.data.content.full_path),
  );
}

/** Find a published record by its original public path. */
export async function getPublishedContentByPath(
  fullPath: string,
): Promise<ContentSnapshot | undefined> {
  const normalizedPath = fullPath.startsWith("/") ? fullPath : `/${fullPath}`;
  const entries = await getPublishedContent();
  return entries.find(({ data }) => data.content.full_path === normalizedPath);
}

/**
 * secondary_keywords is stored in D1 as TEXT, not a guaranteed JSON array.
 * Current exports contain either "[]" or comma-separated text. Accept JSON
 * arrays as well so future exports remain compatible without changing source.
 */
export function parseSecondaryKeywords(
  value: string | null | undefined,
): string[] {
  if (!value?.trim() || value.trim() === "[]") return [];

  const trimmed = value.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string =>
          typeof item === "string" && item.trim().length > 0,
        ).map((item) => item.trim());
      }
    } catch {
      // Fall through to the legacy comma-separated representation.
    }
  }

  return trimmed
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
}

/** SEO fields remain nullable; do not fabricate missing source metadata. */
export function getSeoMetadata(snapshot: ContentSnapshotData) {
  return {
    title: snapshot.seo.seo_title ?? null,
    description: snapshot.seo.meta_description ?? null,
    focusKeyword: snapshot.seo.focus_keyword ?? null,
    secondaryKeywords: parseSecondaryKeywords(snapshot.seo.secondary_keywords),
    searchIntent: snapshot.seo.search_intent ?? null,
    canonicalUrl: snapshot.seo.canonical_url ?? null,
    robotsDirective: snapshot.seo.robots_directive ?? null,
    openGraphTitle: snapshot.seo.og_title ?? null,
    openGraphDescription: snapshot.seo.og_description ?? null,
    openGraphImageId: snapshot.seo.og_image_id ?? null,
    twitterCard: snapshot.seo.twitter_card ?? null,
    schemaJson: snapshot.seo.schema_json ?? null,
  };
}

/**
 * body_html is preserved verbatim for reconciliation only. Do not pass it to
 * Astro's set:html until it has been processed by an approved HTML sanitizer.
 */
export function getSourceHtml(snapshot: ContentSnapshotData): string {
  return snapshot.published_revision.body_html;
}


/**
 * Explicit migration-side taxonomy for legacy published records whose source
 * content_type is "unclassified". Source snapshots remain immutable.
 */
const contentTypeOverrides: Record<string, string> = {
  "/software/planable-vs-recurpost/": "commercial-guide",
  "/workflows/client-onboarding-email-template/": "workflow-guide",
  "/workflows/client-sign-off-template/": "workflow-guide",
  "/workflows/client-welcome-packet-template/": "workflow-guide",
  "/workflows/website-content-checklist-template/": "workflow-guide",
};

export function getEffectiveContentType(
  content: Pick<ContentSnapshotData["content"], "full_path" | "content_type">,
): string {
  return contentTypeOverrides[content.full_path] ?? content.content_type;
}

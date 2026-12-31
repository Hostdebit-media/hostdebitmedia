import { readdir, readFile } from "node:fs/promises";

const base = process.env.PREVIEW_URL || "https://hostdebitmedia-preview.hdmd.workers.dev";
const directory = new URL("../migration/source-content/", import.meta.url);
const names = (await readdir(directory)).filter(name => name.endsWith(".json")).sort();

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

function textFromTag(html, tag) {
  const match = html.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? decodeHtml(match[1].replace(/<[^>]*>/g, "").trim()) : "";
}

function attributeFromTag(html, tagPattern, attribute) {
  const tag = html.match(tagPattern)?.[0] || "";
  const doubleQuoted = tag.match(new RegExp("\\b" + attribute + "=\"([^\"]*)\"", "i"));
  const singleQuoted = tag.match(new RegExp("\\b" + attribute + "='([^']*)'", "i"));
  const match = doubleQuoted || singleQuoted;
  return match ? decodeHtml(match[1]) : "";
}

const failures = [];
let checked = 0;
for (const name of names) {
  const snapshot = JSON.parse(await readFile(new URL(name, directory), "utf8"));
  const { content, published_revision: revision, seo } = snapshot;
  if (content.status !== "published") continue;
  const path = content.full_path;
  const expectedTitle = seo.seo_title?.trim() || revision.title;
  const expectedDescription = seo.meta_description?.trim() || revision.excerpt;
  const expectedCanonical = seo.canonical_url?.trim()
    || new URL(path, "https://hostdebitmedia.com").toString();

  let response;
  try {
    response = await fetch(new URL(path, base), { redirect: "follow" });
  } catch (error) {
    failures.push({ path, error: String(error) });
    continue;
  }
  const html = await response.text();
  const title = textFromTag(html, "title");
  const h1 = textFromTag(html, "h1");
  const description = attributeFromTag(html, /<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/i, "content");
  const canonical = attributeFromTag(html, /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i, "href");
  const robots = attributeFromTag(html, /<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/i, "content");
  const ogTitle = attributeFromTag(html, /<meta\b(?=[^>]*\bproperty=["']og:title["'])[^>]*>/i, "content");
  const ogDescription = attributeFromTag(html, /<meta\b(?=[^>]*\bproperty=["']og:description["'])[^>]*>/i, "content");
  const ogUrl = attributeFromTag(html, /<meta\b(?=[^>]*\bproperty=["']og:url["'])[^>]*>/i, "content");
  const ogImage = attributeFromTag(html, /<meta\b(?=[^>]*\bproperty=["']og:image["'])[^>]*>/i, "content");
  const twitterCard = attributeFromTag(html, /<meta\b(?=[^>]*\bname=["']twitter:card["'])[^>]*>/i, "content");
  const twitterTitle = attributeFromTag(html, /<meta\b(?=[^>]*\bname=["']twitter:title["'])[^>]*>/i, "content");
  const twitterDescription = attributeFromTag(html, /<meta\b(?=[^>]*\bname=["']twitter:description["'])[^>]*>/i, "content");
  const twitterImage = attributeFromTag(html, /<meta\b(?=[^>]*\bname=["']twitter:image["'])[^>]*>/i, "content");
  const hasApprovedCover = Boolean(revision.image_id && html.includes("/media/editorial/" + revision.image_id + "/"));
  const expectedOgTitle = seo.og_title?.trim() || expectedTitle;
  const expectedOgDescription = seo.og_description?.trim() || expectedDescription;
  const expectedTwitterCard = seo.twitter_card?.trim() || "summary";
  const jsonLdMatch = html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
  let jsonLdValid = true;
  if (seo.schema_json?.trim()) {
    try {
      const expectedSchema = JSON.parse(seo.schema_json);
      const actualSchema = jsonLdMatch ? JSON.parse(jsonLdMatch[1]) : undefined;
      jsonLdValid = JSON.stringify(actualSchema) === JSON.stringify(expectedSchema);
    } catch {
      jsonLdValid = !jsonLdMatch;
    }
  }

  const checks = {
    status: response.status === 200,
    title: title === expectedTitle,
    h1: h1 === revision.title,
    description: !expectedDescription || description === expectedDescription,
    canonical: canonical === expectedCanonical,
    previewNoindex: /noindex/i.test(robots) && /nofollow/i.test(robots),
    openGraphTitle: ogTitle === expectedOgTitle,
    openGraphDescription: !expectedOgDescription || ogDescription === expectedOgDescription,
    openGraphUrl: ogUrl === expectedCanonical,
    openGraphImage: hasApprovedCover ? Boolean(ogImage && ogImage === twitterImage) : !ogImage && !twitterImage,
    twitterCard: twitterCard === expectedTwitterCard,
    twitterTitle: twitterTitle === expectedOgTitle,
    twitterDescription: !expectedOgDescription || twitterDescription === expectedOgDescription,
    sourceStructuredData: jsonLdValid,
  };
  checked++;
  if (Object.values(checks).some(value => !value)) {
    failures.push({ path, status: response.status, checks, expected: { title: expectedTitle, h1: revision.title, canonical: expectedCanonical }, actual: { title, h1, description, canonical, robots, ogTitle, ogDescription, ogUrl, ogImage, twitterCard, twitterTitle, twitterDescription, twitterImage } });
  }
}
console.log(JSON.stringify({ contentSnapshotCount: names.length, checked, failures: failures.length, details: failures }));
if (names.length !== 43 || checked !== 43 || failures.length) process.exitCode = 1;

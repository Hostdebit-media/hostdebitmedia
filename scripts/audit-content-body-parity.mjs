import { readdir, readFile } from "node:fs/promises";
import MarkdownIt from "markdown-it";

const directory = new URL("../migration/source-content/", import.meta.url);
const files = (await readdir(directory)).filter(name => name.endsWith(".json")).sort();
const markdown = new MarkdownIt({ html: false, linkify: false, typographer: false });

function decodeEntities(value) {
  const named = {
    amp: "&", quot: '"', apos: "'", nbsp: " ", lt: "<", gt: ">",
    ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”",
    ldquo: "“", hellip: "…", copy: "©", reg: "®", trade: "™",
    bull: "•", middot: "·"
  };
  return value
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
      if (code[0] === "#") {
        const hex = code[1]?.toLowerCase() === "x";
        const number = Number.parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
        return Number.isFinite(number) ? String.fromCodePoint(number) : entity;
      }
      return named[code] ?? entity;
    });
}

function plainText(html) {
  return decodeEntities(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  ).replace(/\s+/g, " ").trim();
}

function tokens(value) {
  return value.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

function countTokens(items) {
  const counts = new Map();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return counts;
}

const results = [];
for (const file of files) {
  const snapshot = JSON.parse(await readFile(new URL(file, directory), "utf8"));
  if (snapshot.content.status !== "published") continue;
  const source = tokens(plainText(snapshot.published_revision.body_html));
  const rendered = tokens(plainText(markdown.render(snapshot.published_revision.body_markdown)));
  const sourceCounts = countTokens(source);
  const renderedCounts = countTokens(rendered);
  let matched = 0;
  for (const [word, count] of sourceCounts) matched += Math.min(count, renderedCounts.get(word) ?? 0);
  const coverage = source.length ? matched / source.length : 1;
  const sourceOnly = [];
  for (const [word, count] of sourceCounts) {
    const missing = count - Math.min(count, renderedCounts.get(word) ?? 0);
    if (missing > 0) sourceOnly.push({ word, count: missing });
  }
  const renderedOnly = [];
  for (const [word, count] of renderedCounts) {
    const extra = count - Math.min(count, sourceCounts.get(word) ?? 0);
    if (extra > 0) renderedOnly.push({ word, count: extra });
  }
  results.push({
    path: snapshot.content.full_path,
    sourceWords: source.length,
    markdownWords: rendered.length,
    sourceCoverage: Number(coverage.toFixed(4)),
    sourceOnly: sourceOnly.slice(0, 12),
    markdownOnly: renderedOnly.slice(0, 12)
  });
}
const anomalies = results.filter(item => item.sourceCoverage < 0.97 || !item.sourceWords || !item.markdownWords);
console.log(JSON.stringify({
  publishedRecords: results.length,
  recordsCompared: results.length,
  below97PercentSourceCoverage: anomalies.length,
  averageSourceCoverage: Number((results.reduce((sum, item) => sum + item.sourceCoverage, 0) / Math.max(results.length, 1)).toFixed(4)),
  anomalies
}));

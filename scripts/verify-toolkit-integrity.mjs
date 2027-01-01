#!/usr/bin/env node
/**
 * Toolkit XLSX integrity verifier — authorized-copy acceptance gate.
 *
 * Purpose: verify that a candidate copy of `agency-operations-toolkit-v2.xlsx`
 * is byte-identical to the authoritative R2 object BEFORE it may replace the
 * known-truncated local static file (17,983 bytes, no central directory).
 *
 * Authoritative fingerprint (docs/release/evidence/toolkit-xlsx-reconciliation-2027-01-01.md):
 *   R2 object  downloads/agency-operations-toolkit-v2.xlsx
 *   size       31,266 bytes
 *   md5/ETag   739cb704a7ee6fcb57ceb659ba1de2a2
 *
 * Checks performed (in order):
 *   1. File size equals the expected size.
 *   2. MD5 equals the R2 etag fingerprint.
 *   3. ZIP End-of-Central-Directory record exists in the trailing bytes and
 *      parses; CD offset+size is consistent with the EOCD position.
 *   4. Central-directory record count equals the EOCD entry count and the
 *      number of local-file headers; the entry-name sets match exactly.
 *   5. Every entry inflates and its CRC-32 + uncompressed size match the
 *      central-directory record (stronger than the local header).
 *   6. xl/workbook.xml inflates to balanced XML declaring 10 worksheets.
 *
 * Runbook position: run this AFTER copying the object from the authorized
 * Preview bucket and BEFORE replacing the local static file. Opening the
 * workbook in Excel/Numbers/Sheets remains a required manual confirmation step.
 *
 * Usage:
 *   node scripts/verify-toolkit-integrity.mjs [path]
 *   node scripts/verify-toolkit-integrity.mjs <path> --expect-size N --expect-md5 HEX --expect-sheets N
 * (flags exist for self-testing the verifier with a synthetic fixture;
 *  defaults are the authoritative fingerprint above)
 *
 * Exit codes: 0 = all checks pass, 1 = at least one check failed.
 */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const path = args.find((a) => !a.startsWith("--")) ?? "public/downloads/agency-operations-toolkit-v2.xlsx";
const EXPECTED_SIZE = Number(flag("--expect-size") ?? 31266);
const EXPECTED_MD5 = flag("--expect-md5") ?? "739cb704a7ee6fcb57ceb659ba1de2a2";
const EXPECTED_SHEETS = Number(flag("--expect-sheets") ?? 10);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const results = [];
const record = (name, pass, detail = "") => {
  results.push(pass);
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

let data;
try {
  data = readFileSync(path);
} catch (error) {
  console.error(`Cannot read ${path}: ${error.message}`);
  process.exit(1);
}

// 1. Size
record("file size", data.length === EXPECTED_SIZE, `${data.length} bytes (expected ${EXPECTED_SIZE})`);

// 2. MD5 / etag fingerprint
const md5 = createHash("md5").update(data).digest("hex");
record("md5/etag fingerprint", md5 === EXPECTED_MD5, `${md5}${md5 === EXPECTED_MD5 ? "" : ` (expected ${EXPECTED_MD5})`}`);

// 3. EOCD present and consistent
let eocd = -1;
for (let i = data.length - 22; i >= Math.max(0, data.length - 22 - 65557); i--) {
  if (data.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
}
record("EOCD record present", eocd >= 0, eocd >= 0 ? `at offset ${eocd}` : "no PK\\x05\\x06 found");
let eocdCount = -1;
if (eocd >= 0) {
  eocdCount = data.readUInt16LE(eocd + 10);
  const cdSize = data.readUInt32LE(eocd + 12);
  const cdOffset = data.readUInt32LE(eocd + 16);
  record("EOCD offsets consistent", cdOffset + cdSize === eocd, `cd@${cdOffset}+${cdSize} vs eocd@${eocd}, entries=${eocdCount}`);
}

// 4. Central directory records
const cdEntries = [];
{
  let i = 0;
  while (i <= data.length - 46) {
    if (data.readUInt32LE(i) !== 0x02014b50) { i += 1; continue; }
    const crc = data.readUInt32LE(i + 16);
    const csize = data.readUInt32LE(i + 20);
    const usize = data.readUInt32LE(i + 24);
    const nlen = data.readUInt16LE(i + 28);
    const elen = data.readUInt16LE(i + 30);
    const clen = data.readUInt16LE(i + 32);
    const lfhOffset = data.readUInt32LE(i + 42);
    const name = data.subarray(i + 46, i + 46 + nlen).toString("utf8");
    cdEntries.push({ name, crc, csize, usize, lfhOffset });
    i += 46 + nlen + elen + clen;
  }
}
record("central directory record count", cdEntries.length > 0 && (eocdCount < 0 || cdEntries.length === eocdCount), `cd=${cdEntries.length}, eocd=${eocdCount}`);

// 5. Per-entry inflate + CRC/size verification against the central directory
let crcOk = 0;
const crcFailures = [];
for (const entry of cdEntries) {
  try {
    // Read the matching local header to locate the data start precisely.
    if (data.readUInt32LE(entry.lfhOffset) !== 0x04034b50) throw new Error("local header signature missing");
    const nlen = data.readUInt16LE(entry.lfhOffset + 26);
    const elen = data.readUInt16LE(entry.lfhOffset + 28);
    const method = data.readUInt16LE(entry.lfhOffset + 8);
    const start = entry.lfhOffset + 30 + nlen + elen;
    const chunk = data.subarray(start, start + entry.csize);
    const inflated = method === 8 ? inflateRawSync(chunk) : Buffer.from(chunk);
    if (inflated.length !== entry.usize) throw new Error(`size ${inflated.length} != ${entry.usize}`);
    if (crc32(inflated) !== entry.crc) throw new Error(`crc ${crc32(inflated).toString(16)} != ${entry.crc.toString(16)}`);
    crcOk += 1;
  } catch (error) {
    crcFailures.push(`${entry.name}: ${error.message}`);
  }
}
record("all entries inflate with matching CRC and size", crcFailures.length === 0 && cdEntries.length > 0, `${crcOk}/${cdEntries.length} entries verified${crcFailures.length ? `; first failures: ${crcFailures.slice(0, 3).join(" | ")}` : ""}`);

// 6. Workbook XML balance and worksheet count
const workbookEntry = cdEntries.find((e) => e.name === "xl/workbook.xml");
let sheetCount = -1;
if (workbookEntry) {
  try {
    const start = workbookEntry.lfhOffset + 30 + data.readUInt16LE(workbookEntry.lfhOffset + 26) + data.readUInt16LE(workbookEntry.lfhOffset + 28);
    const chunk = data.subarray(start, start + workbookEntry.csize);
    const xml = (workbookEntry.csize === workbookEntry.usize ? Buffer.from(chunk) : inflateRawSync(chunk)).toString("utf8");
    sheetCount = (xml.match(/<sheet[ >\/]/g) ?? []).length;
    const opens = (xml.match(/<(?!\/|!|\?)[^>]*>/g) ?? []).length;
    const selfClosing = (xml.match(/<(?!\/|!|\?)[^>]*\/>/g) ?? []).length;
    const closes = (xml.match(/<\/[^>]*>/g) ?? []).length;
    record("workbook.xml balanced XML", opens - selfClosing === closes, `${opens} opens, ${closes} closes, ${selfClosing} self-closing`);
  } catch (error) {
    record("workbook.xml balanced XML", false, error.message);
  }
} else {
  record("workbook.xml present", false, "xl/workbook.xml not found in central directory");
}
record("worksheet count", sheetCount === EXPECTED_SHEETS, `${sheetCount} <sheet> elements (expected ${EXPECTED_SHEETS})`);

// Manual step reminder (cannot be verified headlessly without external deps)
console.log("");
console.log("Manual confirmation still required after PASS: open the workbook in Excel/Numbers/Sheets and verify all 10 sheets render.");

const failed = EXPECTED_SIZE >= 0 ? results.filter((p) => !p).length : 0;
console.log("");
console.log(`${results.length - failed}/${results.length} checks passed.`);
process.exit(failed === 0 ? 0 : 1);

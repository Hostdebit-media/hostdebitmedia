# Toolkit XLSX discrepancy — forensic investigation and reconciliation proposal

Date: 2027-01-01 (UTC)
Branch: `arena/f3cb2cd1-hostdebitmedia`
Classification: **BLOCKED BY EXTERNAL REQUIREMENT** (recovery of the authoritative object requires an authorized R2 read; R2 was not modified)

## 1. The two artifacts

| Artifact | Size | md5 | Evidence |
|---|---:|---|---|
| Local static copy `public/downloads/agency-operations-toolkit-v2.xlsx` | 17,983 | `7228cbe0accc7eafc090cdafeca0aace` | committed once, `c181247` 2026-12-30 "assets: restore original download resources (batch 1)"; `git log --all --follow` shows no other version ever existed in this repository |
| Authoritative R2 object `downloads/agency-operations-toolkit-v2.xlsx` | **31,266** | etag `739cb704a7ee6fcb57ceb659ba1de2a2` (R2 etag = object md5 for non-multipart uploads) | `docs/release/evidence/step-02-download-object-matrix-2026-12-31.csv` row `agency-operations-toolkit-v2` (r2_size 31266, r2_etag, r2_last_modified `2026-11-25T19:23:32.137Z`); `src/pages/downloads/[slug].ts` handler expects size 31266 |

All 12 other local files in `public/downloads/` that exist in the object matrix match their matrix etags byte-for-byte (verified by md5 comparison). The toolkit file is the only divergent local copy.

## 2. Authoritative source determination

The authoritative artifact is the **R2 object** (31,266 bytes, etag `739cb704…`):

1. The download handler `src/pages/downloads/[slug].ts` serves from R2 (MEDIA binding) and declares `size: 31266`; the route is excluded from static assets in `dist/_routes.json`, so Production and Preview users always receive the R2 object.
2. The object matrix was reconciled from a read-only Production D1/R2 inventory: D1 record, R2 object, and handler expectation agree on 31,266 bytes.
3. The local static copy is not used by any route (only as a dev/workspace fallback) and was committed 2026-12-30 in a batch restore, i.e. it is a *copy* of the original, not the origin.

## 3. Why the sizes differ — forensic result

The local file is a **corrupt partial transfer**, not a different document version:

- It is not a valid ZIP/XLSX: it contains **14 local-file headers** (`PK\x03\x04`), **zero central-directory records** (`PK\x01\x02`) and **no End-of-Central-Directory record** (`PK\x05\x06`). A valid xlsx must end with the central directory + EOCD; this file ends mid-stream.
- 13 entries decompress completely with matching CRC-32 (`xl/workbook.xml`, `xl/styles.xml`, `xl/theme/theme1.xml`, `xl/sharedStrings.xml`, `xl/worksheets/sheet1.xml` … `sheet9.xml`).
- Entry 14, `xl/worksheets/sheet10.xml` (declared compressed size 1,179, uncompressed 5,451), is **cut off mid-stream**.
- The copy also contains none of the leading entries a normal xlsx has (`[Content_Types].xml`, `_rels/.rels`, `docProps/*`, `xl/_rels/workbook.xml.rels`) and no central directory, consistent with a transfer that was truncated and/or resumed incorrectly.
- Sheet count: the workbook declares 10 worksheets (`xl/worksheets/sheet1..10.xml`), consistent with the v2 toolkit's documented contents (task sheet, calculators, reporting and approval sheets).
- Root cause conclusion: the 2026-12-30 "batch 1" asset restore wrote a truncated/partial download of the original object. 17,983 / 31,266 ≈ 57.5% of the authoritative object was received.

## 4. Why the correct file is not prepared in this session

Reconstructing the missing bytes locally would produce a **new, different file** (different ZIP metadata, missing leading records), not the authoritative object — that would violate the "do not fabricate evidence" constraint. The exact object is recoverable only from an authorized read of R2 (Production `hdmedia-media-production` or the Preview bucket `hdmedia-media-preview`, which already holds verified copies of the 29 download objects per the migration manifest).

## 5. Reconciliation proposal (requires one-time authorization)

1. From an authorized session with Preview-bucket access, download object `downloads/agency-operations-toolkit-v2.xlsx` from `hdmedia-media-preview` (its SHA-256 was verified identical to the Production source on 2026-12-31 per `docs/MEDIA-MIGRATION-MANIFEST.md`).
2. Verify integrity: size **31,266** bytes and md5 **`739cb704a7ee6fcb57ceb659ba1de2a2`** (must equal the matrix etag). Also confirm valid ZIP structure (EOCD present) and that the workbook opens with 10 sheets.
3. Replace `public/downloads/agency-operations-toolkit-v2.xlsx` with that byte-exact copy (commit to the repository; no R2 modification).
4. Re-run `scripts/verify-preview-downloads.mjs` expectations and the download-object matrix comparison; the divergence row closes as FIXED AND TESTED.
5. Production behavior is unaffected either way: the handler reads R2, and the static copy is excluded from the Worker routes.

## 6. Safety boundary

No R2 object, D1 record, binding, DNS or secret was read from or written to any live system in this session. No file was deleted. Production approval remains false.

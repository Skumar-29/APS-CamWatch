// Downloads the official NSW fixed and red-light speed camera lists from
// Transport for NSW open data and converts them into src/data/cameras-nsw.json.
//
// RUN:    npm run import:nsw
// CHECK:  the summary printed at the end, then review the changes before uploading.
//
// Source: https://opendata.transport.nsw.gov.au/data/dataset/nsw-speed-cameras
// Licence: Creative Commons Attribution (attribution shown in the app).
// Never edit the output by hand: re-run this script instead.

import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { parseCsv } from "./csv.mjs";
import { convertNswRows } from "./nsw-convert.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const outFile = join(here, "..", "src", "data", "cameras-nsw.json");

const DATASET_PAGE = "https://opendata.transport.nsw.gov.au/data/dataset/nsw-speed-cameras";
const SOURCES = [
  {
    kind: "fixed",
    url: "https://opendata.transport.nsw.gov.au/data/dataset/fb34bd89-443a-448c-a4a5-7c8caab70c44/resource/bcf2f6f4-ecfb-40e1-a807-0d5eb5f51507/download/fixed-speed-cameras_1.csv",
  },
  {
    kind: "red_light",
    url: "https://opendata.transport.nsw.gov.au/data/dataset/fb34bd89-443a-448c-a4a5-7c8caab70c44/resource/debd70a9-f9f4-471c-81ae-c84098576ea6/download/red-light-speed-cameras_1.csv",
  },
];

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const previous = existsSync(outFile) ? JSON.parse(readFileSync(outFile, "utf8")) : { cameras: [] };
  const firstSeen = new Map(previous.cameras.map((c) => [c.id, c.firstRecorded]));

  const all = [];
  const rejected = [];
  for (const s of SOURCES) {
    const res = await fetch(s.url);
    if (!res.ok) throw new Error(`Download failed (${res.status}) for ${s.url}`);
    const rows = parseCsv(await res.text());
    const { cameras, problems } = convertNswRows(rows, s.kind, {
      sourceUrl: DATASET_PAGE,
      today,
      firstSeen,
    });
    all.push(...cameras);
    rejected.push(...problems);
  }

  const ids = new Set();
  for (const c of all) {
    if (ids.has(c.id)) throw new Error(`Duplicate camera id ${c.id}`);
    ids.add(c.id);
  }

  const before = new Set(previous.cameras.map((c) => c.id));
  const added = all.filter((c) => !before.has(c.id)).length;
  const missing = previous.cameras.filter((c) => !ids.has(c.id)).map((c) => c.id);

  writeFileSync(
    outFile,
    JSON.stringify({ importedOn: today, source: DATASET_PAGE, cameras: all }, null, 2) + "\n",
  );
  console.log(`NSW import finished: ${all.length} camera points written to src/data/cameras-nsw.json`);
  console.log(`  New since last import: ${added}`);
  console.log(`  Missing from the source since last import (review these, nothing was deleted from history): ${missing.length}`);
  if (missing.length) console.log("   ", missing.join(", "));
  console.log(`  Rows rejected: ${rejected.length}`);
  for (const p of rejected) console.log("   ", p);
}

main().catch((e) => {
  console.error("NSW import FAILED:", e.message);
  process.exit(1);
});

#!/usr/bin/env node
// Validate every digest JSON, then (unless --validate-only) deploy to Vercel prod.
// Usage:
//   npm run validate   -> checks only
//   npm run serve      -> checks, builds, and serves locally (no Vercel/account)
//   npm run deploy     -> checks, then `vercel --prod --yes`
// Hosting is your choice — Vercel is just the one-command path. To self-host,
// use `npm run serve` (own machine) or `npm run build && npm start` (any Node host).
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname);
const DIGEST_DIR = path.join(ROOT, "data", "digests");

const REQUIRED = ["date", "source", "window", "rankBy", "lanes", "tracks", "formats", "breakoutAccounts"];
const FLOOR = 100_000; // reel tables show 100K+ only — see data-contract.

function fail(msg) {
  console.error(`x ${msg}`);
  process.exit(1);
}

const files = fs.existsSync(DIGEST_DIR)
  ? fs.readdirSync(DIGEST_DIR).filter((f) => f.endsWith(".json"))
  : [];
if (files.length === 0) fail("no digest files found in data/digests/");

for (const f of files) {
  const p = path.join(DIGEST_DIR, f);
  let d;
  try {
    d = JSON.parse(fs.readFileSync(p, "utf-8"));
  } catch (e) {
    fail(`${f}: invalid JSON — ${e.message}`);
  }
  for (const k of REQUIRED) if (!(k in d)) fail(`${f}: missing required field "${k}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) fail(`${f}: date "${d.date}" is not YYYY-MM-DD`);
  if (path.basename(f, ".json") !== d.date) fail(`${f}: filename does not match "date" (${d.date})`);
  for (const lane of d.lanes) {
    for (const r of lane.reels || []) {
      if (typeof r.views !== "number") fail(`${f}: ${lane.label} item has non-numeric views`);
      if (!r.url) fail(`${f}: ${lane.label} / @${r.creator} missing url`);
      // Hardening: a reel with 0/missing followers renders "0 followers" and blanks
      // breakout. Usually a gap in the sweep (the source returned no count) — warn so
      // it's caught before publish; fetch the real count and fill it in.
      if (!r.followers)
        console.warn(`! ${f}: ${lane.label} / @${r.creator} has 0/missing followers — shows "0 followers" + blanks breakout. Fetch the real count before publishing.`);
      // Enrichment / breakdown-panel fields are optional, but must be the right shape when present.
      if ("outlier" in r && typeof r.outlier !== "number") fail(`${f}: ${lane.label} / @${r.creator} outlier must be a number`);
      if ("outlierMedian" in r && typeof r.outlierMedian !== "number") fail(`${f}: ${lane.label} / @${r.creator} outlierMedian must be a number`);
      if ("why" in r && typeof r.why !== "string") fail(`${f}: ${lane.label} / @${r.creator} why must be a string`);
      if ("transcript" in r && typeof r.transcript !== "string") fail(`${f}: ${lane.label} / @${r.creator} transcript must be a string`);
      if ("breakdown" in r && typeof r.breakdown !== "string") fail(`${f}: ${lane.label} / @${r.creator} breakdown must be a string`);
      if ("posted" in r && typeof r.posted !== "string") fail(`${f}: ${lane.label} / @${r.creator} posted must be a string`);
      if ("likes" in r && typeof r.likes !== "number") fail(`${f}: ${lane.label} / @${r.creator} likes must be a number`);
      if ("comments" in r && typeof r.comments !== "number") fail(`${f}: ${lane.label} / @${r.creator} comments must be a number`);
      if ("frames" in r && (!Array.isArray(r.frames) || r.frames.some((s) => typeof s !== "string")))
        fail(`${f}: ${lane.label} / @${r.creator} frames must be an array of strings (paths or URLs)`);
    }
    // Soft check: warn if a whole lane is below the display floor.
    const shown = (lane.reels || []).filter((r) => r.views >= FLOOR);
    if ((lane.reels || []).length > 0 && shown.length === 0) {
      console.warn(`! ${f}: lane "${lane.label}" has no items >= 100K views; it will render empty.`);
    }
  }
}
console.log(`ok — ${files.length} digest file(s) valid`);

if (process.argv.includes("--validate-only")) process.exit(0);

console.log("-> deploying to Vercel production...");
try {
  execSync("vercel --prod --yes", { cwd: ROOT, stdio: "inherit" });
} catch (e) {
  fail(`vercel deploy failed (run \`vercel login\` and \`vercel link\` once first, or self-host with \`npm run serve\`) — ${e.message}`);
}
console.log("ok — published");

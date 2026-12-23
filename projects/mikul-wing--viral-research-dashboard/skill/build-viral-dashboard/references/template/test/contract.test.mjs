// Contract tests — run with `npm test` (node --test), no dependencies.
// Cwd is the project root when npm runs this.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const run = (args) =>
  execFileSync("node", ["scripts/publish.mjs", ...args], { stdio: "pipe" });

test("the shipped digests pass the validator", () => {
  // --validate-only exits 0 when every data/digests/*.json is valid.
  assert.doesNotThrow(() => run(["--validate-only"]));
});

test("a malformed digest fails the validator", () => {
  const bad = path.join("data", "digests", "_test_bad.json");
  fs.writeFileSync(bad, JSON.stringify({ date: "not-a-date" })); // missing fields + bad date
  try {
    assert.throws(() => run(["--validate-only"]));
  } finally {
    fs.rmSync(bad, { force: true });
  }
});

test("site.json is valid JSON with a known platform", () => {
  const site = JSON.parse(fs.readFileSync("data/site.json", "utf-8"));
  const platforms = ["instagram", "tiktok", "youtube", "x", "linkedin", "threads", "reddit"];
  assert.ok(platforms.includes(site.platform), `unknown platform: ${site.platform}`);
});

test("each digest filename matches its date field", () => {
  const dir = "data/digests";
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf-8"));
    assert.equal(path.basename(f, ".json"), d.date, `${f} name != date ${d.date}`);
    assert.match(d.date, /^\d{4}-\d{2}-\d{2}$/);
  }
});

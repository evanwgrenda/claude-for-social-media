// Smoke tests for the gather scripts — they should fail cleanly (not crash) when
// credentials are missing. Run with `npm test`. No dependencies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

function runExpectingError(script, args, envOverride) {
  try {
    execFileSync("node", [script, ...args], {
      stdio: "pipe",
      env: { ...process.env, ...envOverride },
    });
    return { failed: false, stderr: "" };
  } catch (e) {
    return { failed: true, stderr: String(e.stderr || "") };
  }
}

test("fetch-youtube errors helpfully without an API key", () => {
  const r = runExpectingError(
    "scripts/fetch-youtube.mjs",
    ["--handle", "@example"],
    { YOUTUBE_API_KEY: "" }
  );
  assert.ok(r.failed, "expected non-zero exit");
  assert.match(r.stderr, /API key/i);
});

test("fetch-reddit errors helpfully without app credentials", () => {
  const r = runExpectingError(
    "scripts/fetch-reddit.mjs",
    ["--subreddit", "example"],
    { REDDIT_CLIENT_ID: "", REDDIT_CLIENT_SECRET: "" }
  );
  assert.ok(r.failed, "expected non-zero exit");
  assert.match(r.stderr, /credentials|client/i);
});

test("fetch-channel-youtube errors helpfully without an API key", () => {
  const r = runExpectingError(
    "scripts/fetch-channel-youtube.mjs",
    ["--handle", "@example"],
    { YOUTUBE_API_KEY: "" }
  );
  assert.ok(r.failed, "expected non-zero exit");
  assert.match(r.stderr, /API key/i);
});

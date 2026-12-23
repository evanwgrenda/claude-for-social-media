#!/usr/bin/env node
// Free Reddit research fetch. No dependencies (Node 18+). Prints candidate posts as JSON.
//
// Reddit blocks anonymous JSON now, so this uses a FREE app-only OAuth token
// (client-credentials). One-time setup:
//   1) https://www.reddit.com/prefs/apps -> "create another app" -> type "script"
//   2) Copy the client id (under the app name) and the secret
//   3) export REDDIT_CLIENT_ID=...   REDDIT_CLIENT_SECRET=...
// Read-only, light use only — keep volume low.
//
// Usage:
//   node fetch-reddit.mjs --subreddit espresso --time week [--limit 25] [--comments 0]
//   node fetch-reddit.mjs --query "niacinamide burning" --time month [--limit 25] [--comments 0]
//   (--time: hour|day|week|month|year|all)
//
// Output: JSON array, each item:
//   { title, subreddit, author, ups, numComments, url, permalink, createdUtc,
//     selftext, topComments? }

import fs from "node:fs";
loadEnvLocal();
const args = parseArgs(process.argv.slice(2));
const TIME = ["hour", "day", "week", "month", "year", "all"].includes(args.time)
  ? args.time
  : "week";
const LIMIT = clampInt(args.limit, 25, 1, 100);
const COMMENTS = clampInt(args.comments, 0, 0, 50);
const CLIENT_ID = args.id || process.env.REDDIT_CLIENT_ID;
const CLIENT_SECRET = args.secret || process.env.REDDIT_CLIENT_SECRET;
const UA = "viral-research-dashboard/0.2 (gather-research skill; read-only)";

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      out[k] = v;
    }
  }
  return out;
}
function clampInt(v, dflt, lo, hi) {
  const n = parseInt(v, 10);
  if (Number.isNaN(n)) return dflt;
  return Math.min(hi, Math.max(lo, n));
}
// Load .env.local from the current dir (no dependency) so keys can live in one file.
function loadEnvLocal() {
  try {
    const txt = fs.readFileSync(".env.local", "utf-8");
    for (const line of txt.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    /* no .env.local — fine */
  }
}

async function getToken() {
  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error(
      "Reddit needs free app credentials now (anonymous access is blocked).\n" +
        "Create a 'script' app at https://www.reddit.com/prefs/apps, then set\n" +
        "REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET (or pass --id / --secret)."
    );
    process.exit(1);
  }
  const basic = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64");
  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": UA,
    },
    body: "grant_type=client_credentials",
  });
  const body = await res.json();
  if (!res.ok || !body.access_token) {
    throw new Error(`Reddit auth failed (${res.status}): ${JSON.stringify(body)}`);
  }
  return body.access_token;
}

async function apiGet(path, token) {
  const res = await fetch(`https://oauth.reddit.com${path}`, {
    headers: { Authorization: `Bearer ${token}`, "User-Agent": UA },
  });
  if (!res.ok) throw new Error(`Reddit ${res.status} for ${path}`);
  return res.json();
}

async function topComments(permalinkPath, token, n) {
  try {
    const data = await apiGet(`${permalinkPath}.json?limit=${n}&sort=top`, token);
    const listing = data?.[1]?.data?.children || [];
    return listing
      .filter((c) => c.kind === "t1" && c.data?.body)
      .slice(0, n)
      .map((c) => ({ author: c.data.author, text: c.data.body, ups: c.data.ups }));
  } catch {
    return [];
  }
}

(async () => {
  try {
    const token = await getToken();
    let path;
    if (args.subreddit) {
      const sub = String(args.subreddit).replace(/^r\//, "");
      path = `/r/${sub}/top?t=${TIME}&limit=${LIMIT}`;
    } else if (args.query) {
      const q = encodeURIComponent(String(args.query));
      path = `/search?q=${q}&sort=top&t=${TIME}&limit=${LIMIT}`;
    } else {
      console.error("Provide --subreddit <name> or --query <text>");
      process.exit(1);
    }

    const data = await apiGet(path, token);
    const children = (data?.data?.children || []).filter((c) => c.kind === "t3");
    let out = children.map((c) => {
      const d = c.data;
      return {
        title: d.title,
        subreddit: d.subreddit,
        author: d.author,
        ups: d.ups,
        numComments: d.num_comments,
        url: d.url,
        permalink: `https://www.reddit.com${d.permalink}`,
        createdUtc: new Date(d.created_utc * 1000).toISOString(),
        selftext: (d.selftext || "").slice(0, 600),
      };
    });
    out.sort((a, b) => b.ups - a.ups);

    if (COMMENTS > 0) {
      const top = out.slice(0, Math.min(out.length, 10));
      for (const item of top) {
        const p = new URL(item.permalink).pathname.replace(/\/$/, "");
        item.topComments = await topComments(p, token, COMMENTS);
      }
    }
    process.stdout.write(JSON.stringify(out, null, 2) + "\n");
  } catch (e) {
    console.error(String(e.message || e));
    process.exit(1);
  }
})();

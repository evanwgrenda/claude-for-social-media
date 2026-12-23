#!/usr/bin/env node
// Fill data/channel.json from your OWN YouTube channel (free, YouTube Data API).
// Writes the home-page "Our channel" snapshot. No dependencies (Node 18+).
//
// Setup: same free key as fetch-youtube.mjs (YOUTUBE_API_KEY in .env.local or shell).
// Usage:
//   node scripts/fetch-channel-youtube.mjs --handle @yourchannel [--top 6]
//   node scripts/fetch-channel-youtube.mjs --channel UCxxxx       [--top 6]
//   (add --stdout to print instead of writing data/channel.json)
//
// Editorial fields (whatWorks / trialReels / recommendations) are left empty for you
// (or Claude) to fill — the API can't infer them.

import fs from "node:fs";
loadEnvLocal();
const args = parseArgs(process.argv.slice(2));
const KEY = args.key || process.env.YOUTUBE_API_KEY;
if (!KEY) {
  console.error("Missing API key. Set YOUTUBE_API_KEY (.env.local or shell) or pass --key.");
  process.exit(1);
}
const TOP = clampInt(args.top, 6, 1, 20);
const API = "https://www.googleapis.com/youtube/v3";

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
function loadEnvLocal() {
  try {
    const txt = fs.readFileSync(".env.local", "utf-8");
    for (const line of txt.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no .env.local */
  }
}
async function api(path, params) {
  const url = new URL(`${API}/${path}`);
  url.searchParams.set("key", KEY);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok) throw new Error(`YouTube API ${res.status}: ${body?.error?.message || ""}`);
  return body;
}

(async () => {
  try {
    let channelId = args.channel;
    if (!channelId && args.handle) {
      const h = String(args.handle).replace(/^@/, "");
      const r = await api("channels", { part: "id", forHandle: h });
      channelId = r.items?.[0]?.id;
      if (!channelId) throw new Error(`Could not resolve handle @${h}`);
    }
    if (!channelId) {
      console.error("Provide --handle @you or --channel UCxxxx");
      process.exit(1);
    }
    const ch = await api("channels", {
      part: "snippet,statistics,contentDetails",
      id: channelId,
    });
    const c = ch.items?.[0];
    if (!c) throw new Error(`Channel not found: ${channelId}`);
    const uploads = c.contentDetails.relatedPlaylists.uploads;

    const pl = await api("playlistItems", {
      part: "contentDetails",
      playlistId: uploads,
      maxResults: "25",
    });
    const ids = pl.items.map((i) => i.contentDetails.videoId);
    const vids = ids.length
      ? (await api("videos", { part: "statistics,snippet", id: ids.join(",") })).items
      : [];
    const topReels = vids
      .map((v) => ({
        title: v.snippet.title,
        plays: parseInt(v.statistics.viewCount || "0", 10),
        likes: parseInt(v.statistics.likeCount || "0", 10),
        comments: parseInt(v.statistics.commentCount || "0", 10),
        url: `https://www.youtube.com/watch?v=${v.id}`,
      }))
      .sort((a, b) => b.plays - a.plays)
      .slice(0, TOP);

    const channel = {
      handle: c.snippet.customUrl ? c.snippet.customUrl.replace(/^@/, "") : c.snippet.title,
      name: c.snippet.title,
      updated: new Date().toISOString().slice(0, 10),
      followers: parseInt(c.statistics.subscriberCount || "0", 10),
      posts: parseInt(c.statistics.videoCount || "0", 10),
      bio: (c.snippet.description || "").split("\n")[0].slice(0, 200),
      summary: "Auto-filled from YouTube. Edit whatWorks / trialReels / recommendations.",
      topReels,
      whatWorks: [],
      trialReels: [],
      recommendations: [],
    };

    if (args.stdout) {
      process.stdout.write(JSON.stringify(channel, null, 2) + "\n");
    } else {
      fs.mkdirSync("data", { recursive: true });
      fs.writeFileSync("data/channel.json", JSON.stringify(channel, null, 2) + "\n");
      console.error(
        `Wrote data/channel.json — ${channel.name}, ${channel.followers} subs, ${topReels.length} top videos.`
      );
    }
  } catch (e) {
    console.error(String(e.message || e));
    process.exit(1);
  }
})();

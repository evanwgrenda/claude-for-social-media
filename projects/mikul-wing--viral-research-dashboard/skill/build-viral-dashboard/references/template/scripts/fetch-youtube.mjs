#!/usr/bin/env node
// Free YouTube research fetch via the YouTube Data API v3.
// No dependencies (Node 18+ global fetch). Prints candidate videos as JSON on stdout.
//
// Setup (one-time, free):
//   1) Google Cloud Console -> new project -> enable "YouTube Data API v3"
//   2) Create an API key
//   3) export YOUTUBE_API_KEY=AIza...
//
// Usage:
//   node fetch-youtube.mjs --handle @channel [--max 25] [--days 0] [--comments 0]
//   node fetch-youtube.mjs --channel UCxxxx   [--max 25] [--days 0] [--comments 0]
//   node fetch-youtube.mjs --query "topic"    [--days 7] [--max 25] [--comments 0]
//   (--key AIza... overrides $YOUTUBE_API_KEY)
//
// Output: JSON array, each item:
//   { title, channel, channelId, subscribers, views, likes, comments, url,
//     publishedAt, baselineMedian, outlier, topComments? }

import fs from "node:fs";
loadEnvLocal();
const args = parseArgs(process.argv.slice(2));
const KEY = args.key || process.env.YOUTUBE_API_KEY;
if (!KEY) {
  console.error(
    "Missing API key. Set YOUTUBE_API_KEY or pass --key.\n" +
      "Get a free key: Google Cloud Console -> enable 'YouTube Data API v3' -> create API key."
  );
  process.exit(1);
}
const MAX = clampInt(args.max, 25, 1, 50);
const DAYS = clampInt(args.days, 0, 0, 3650);
const COMMENTS = clampInt(args.comments, 0, 0, 100);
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
function median(nums) {
  if (nums.length === 0) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}
async function api(path, params) {
  const url = new URL(`${API}/${path}`);
  url.searchParams.set("key", KEY);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok) {
    const msg = body?.error?.message || JSON.stringify(body);
    throw new Error(`YouTube API ${res.status}: ${msg}`);
  }
  return body;
}
const cutoffISO = DAYS > 0 ? new Date(Date.now() - DAYS * 864e5).toISOString() : null;

async function resolveChannelId() {
  if (args.channel) return args.channel;
  if (args.handle) {
    const h = String(args.handle).replace(/^@/, "");
    const r = await api("channels", { part: "id", forHandle: h });
    const id = r.items?.[0]?.id;
    if (!id) throw new Error(`Could not resolve handle @${h}`);
    return id;
  }
  return null;
}

async function videoIdsFromChannel(channelId) {
  const ch = await api("channels", { part: "contentDetails,statistics", id: channelId });
  const item = ch.items?.[0];
  if (!item) throw new Error(`Channel not found: ${channelId}`);
  const uploads = item.contentDetails.relatedPlaylists.uploads;
  const subs = parseInt(item.statistics.subscriberCount || "0", 10);
  const name = item.snippet?.title;
  const pl = await api("playlistItems", {
    part: "contentDetails",
    playlistId: uploads,
    maxResults: String(MAX),
  });
  let ids = pl.items.map((i) => i.contentDetails.videoId);
  if (cutoffISO) {
    ids = pl.items
      .filter((i) => i.contentDetails.videoPublishedAt >= cutoffISO)
      .map((i) => i.contentDetails.videoId);
  }
  return { ids, subsByChannel: { [channelId]: subs }, nameByChannel: { [channelId]: name } };
}

async function videoIdsFromQuery(q) {
  const params = {
    part: "snippet",
    q,
    type: "video",
    order: "viewCount",
    maxResults: String(MAX),
  };
  if (cutoffISO) params.publishedAfter = cutoffISO;
  const r = await api("search", params);
  const ids = r.items.map((i) => i.id.videoId);
  const channelIds = [...new Set(r.items.map((i) => i.snippet.channelId))];
  // batch-fetch subscriber counts for the channels in the result set
  const subsByChannel = {};
  const nameByChannel = {};
  if (channelIds.length) {
    const ch = await api("channels", { part: "statistics,snippet", id: channelIds.join(",") });
    for (const c of ch.items || []) {
      subsByChannel[c.id] = parseInt(c.statistics.subscriberCount || "0", 10);
      nameByChannel[c.id] = c.snippet?.title;
    }
  }
  return { ids, subsByChannel, nameByChannel };
}

async function statsFor(ids) {
  if (ids.length === 0) return [];
  const r = await api("videos", { part: "statistics,snippet", id: ids.join(",") });
  return r.items.map((v) => ({
    id: v.id,
    title: v.snippet.title,
    channelId: v.snippet.channelId,
    channel: v.snippet.channelTitle,
    publishedAt: v.snippet.publishedAt,
    views: parseInt(v.statistics.viewCount || "0", 10),
    likes: parseInt(v.statistics.likeCount || "0", 10),
    comments: parseInt(v.statistics.commentCount || "0", 10),
    url: `https://www.youtube.com/watch?v=${v.id}`,
  }));
}

async function topComments(videoId, n) {
  try {
    const r = await api("commentThreads", {
      part: "snippet",
      videoId,
      maxResults: String(Math.min(n, 100)),
      order: "relevance",
      textFormat: "plainText",
    });
    return (r.items || []).map((t) => {
      const c = t.snippet.topLevelComment.snippet;
      return { author: c.authorDisplayName, text: c.textDisplay, likes: c.likeCount };
    });
  } catch {
    return []; // comments can be disabled on a video
  }
}

(async () => {
  try {
    const channelId = await resolveChannelId();
    const src = channelId
      ? await videoIdsFromChannel(channelId)
      : args.query
      ? await videoIdsFromQuery(String(args.query))
      : null;
    if (!src) {
      console.error("Provide one of: --handle, --channel, or --query");
      process.exit(1);
    }
    const vids = await statsFor(src.ids);
    const baseline = median(vids.map((v) => v.views));
    let out = vids.map((v) => ({
      title: v.title,
      channel: v.channel || src.nameByChannel[v.channelId],
      channelId: v.channelId,
      subscribers: src.subsByChannel[v.channelId] ?? null,
      views: v.views,
      likes: v.likes,
      comments: v.comments,
      url: v.url,
      publishedAt: v.publishedAt,
      baselineMedian: baseline,
      outlier: baseline ? Number((v.views / baseline).toFixed(1)) : null,
    }));
    out.sort((a, b) => (b.outlier ?? 0) - (a.outlier ?? 0) || b.views - a.views);
    if (COMMENTS > 0) {
      const top = out.slice(0, Math.min(out.length, 10));
      for (const item of top) {
        const v = vids.find((x) => x.url === item.url);
        item.topComments = await topComments(v.id, COMMENTS);
      }
    }
    process.stdout.write(JSON.stringify(out, null, 2) + "\n");
  } catch (e) {
    console.error(String(e.message || e));
    process.exit(1);
  }
})();

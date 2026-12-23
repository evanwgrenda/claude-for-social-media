import fs from "node:fs";
import path from "node:path";

export type Reel = {
  rank: number;
  views: number;
  creator: string;
  followers: number;
  breakout: number; // views / followers — "punching above their size". 0 = not meaningful (renders "—").
  // Outlier score: views ÷ that account's OWN typical (median) recent views —
  // "unusually good FOR THEM", independent of audience size. Renders "—" when the
  // account's baseline isn't known. The gather skill computes this on every sweep.
  outlier?: number;
  // The baseline used for `outlier` (the account's median recent views) — lets the
  // breakdown panel show the actual math in the "how is this calculated?" popover.
  outlierMedian?: number;
  hook: string;
  format?: string; // template label
  track?: string; // identifiable track/sound, if any
  url: string;
  offBrand?: boolean;
  // Display override for the reach cell when raw plays aren't available
  // (e.g. an account that hides view counts → "26.4K likes").
  metric?: string;

  // ---- Per-post breakdown (opens in the slide-out detail panel) ----
  // Any post with at least one of breakdown/why/transcript/frames (or extra stats)
  // becomes clickable → a side panel with the full breakdown. All optional; the
  // gather skill's enrichment pass fills them for the top picks.
  breakdown?: string; // 1–3 sentences: what the post actually IS (the walkthrough / mechanic)
  why?: string; // one line: WHY it worked (hook mechanic, format, timing)
  transcript?: string; // spoken transcript (free local Whisper) — collapsed by default, copy button
  frames?: string[]; // screenshot paths served from /public (e.g. "/frames/2026-08-11/handle-1.png") or absolute URLs
  likes?: number; // optional extra stats for the panel's stat row (table doesn't need them)
  comments?: number;
  posted?: string; // human date for the panel, e.g. "Aug 11, 2026"
};

export type Lane = { label: string; reels: Reel[] };

export type Track = {
  // For named songs/sounds: the title. For unnamed/original audio: a short descriptor.
  title: string;
  artist?: string; // artist, or the audio owner's @handle if known
  kind?: string; // "remix" | "edit" | "original" | "mashup" | "original-audio" | "reused-audio"
  appearances: number; // best-effort count of items featuring it IN THIS SWEEP
  soundType?: "shared" | "original";
  soundReels?: number; // items using the shared sound, when soundType === "shared"
  exampleUrl?: string; // single example
  examples?: string[]; // multiple links when the same audio recurs
  needsId?: boolean; // name unknown — open in-app to identify
  note?: string;
};

/** Named songs/sounds vs unnamed "original/reused audio" (needs manual ID). */
export function isUnnamedAudio(t: Track): boolean {
  return (
    t.needsId === true ||
    t.kind === "original-audio" ||
    t.kind === "reused-audio"
  );
}

export type Format = {
  template: string;
  count: number; // recurrences across the top items
  medianViews: number;
  example?: string; // a representative hook
};

export type BreakoutAccount = {
  handle: string;
  followers: number;
  topViews: number;
  breakout: number; // topViews / followers
  note?: string;
};

export type TrendItem = { heading: string; body: string };

export type Digest = {
  date: string; // YYYY-MM-DD
  title?: string;
  source: string;
  window: string;
  rankBy: string;
  note?: string;
  soundNote?: string; // caveat about sound-usage counts (shown under the Tracks heading)
  lanes: Lane[];
  tracks: Track[];
  formats: Format[];
  breakoutAccounts: BreakoutAccount[];
  trendRead?: TrendItem[];
  excluded?: string;
};

export type ChannelReel = {
  title: string;
  plays: number;
  likes: number;
  comments: number;
  format?: string;
  note?: string;
  url: string;
};

export type Channel = {
  handle: string;
  name: string;
  verified?: boolean;
  updated: string;
  followers: number;
  posts: number;
  bio: string;
  summary: string;
  topReels: ChannelReel[];
  whatWorks: TrendItem[];
  trialReels: TrendItem[];
  recommendations: TrendItem[];
};

const DIGEST_DIR = path.join(process.cwd(), "data", "digests");
const CHANNEL_FILE = path.join(process.cwd(), "data", "channel.json");

export function getChannel(): Channel | null {
  if (!fs.existsSync(CHANNEL_FILE)) return null;
  return JSON.parse(fs.readFileSync(CHANNEL_FILE, "utf-8")) as Channel;
}

export function getDigests(): Digest[] {
  if (!fs.existsSync(DIGEST_DIR)) return [];
  return fs
    .readdirSync(DIGEST_DIR)
    .filter((f) => f.endsWith(".json"))
    .map(
      (f) =>
        JSON.parse(fs.readFileSync(path.join(DIGEST_DIR, f), "utf-8")) as Digest
    )
    .sort((a, b) => b.date.localeCompare(a.date)); // newest first
}

export function getDigest(date: string): Digest | undefined {
  return getDigests().find((d) => d.date === date);
}

// Display formatters live in lib/format.ts (no fs import) so client components can
// use them too. Re-exported here for server code that imports them from this module.
export { formatCount, formatRatio } from "./format";
